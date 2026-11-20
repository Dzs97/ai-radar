import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { createRadarServer, readConfig } from './server.mjs';

const username = 'example-user';
const password = 'fictionalPasswordForTestFixturesOnly';
const id = '12345678-1234-4a56-8bcd-123456789012';
const env = {
  RADAR_USERNAME: username, RADAR_PASSWORD: password, NOTION_TOKEN: 'example-notion-token',
  NOTION_DATA_SOURCE_ID: id, RADAR_NOTION_URL: 'https://archive.example/',
  RADAR_BRIEF_URL: 'https://brief.example/',
};
const auth = 'Basic ' + Buffer.from(username + ':' + password).toString('base64');
const code = (n) => '12345678-1234-4a56-8bcd-' + String(n).padStart(12, '0');

async function serve(t, options) {
  const server = createRadarServer(options);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const url = 'http://127.0.0.1:' + server.address().port;
  return (path, { authHeader, method } = {}) => fetch(url + path, {
    method, headers: authHeader === undefined ? undefined : { Authorization: authHeader },
  });
}
function item(index, title = 'Test news ' + index, patch = {}, extra = {}) {
  return {
    object: 'page', id: code(index), created_time: '2026-11-19T23:35:00Z', ...extra, properties: {
      'Event': { type: 'title', title: [{ plain_text: title }] },
      'Event Date': { type: 'date', date: { start: '2026-11-19' } },
      'Category': { type: 'select', select: { name: 'People move' } },
      'Status': { type: 'select', select: { name: 'Reported' } },
      'Primary Source': { type: 'url', url: 'https://example.org/news' },
      'Recruiting Signal': { type: 'rich_text', rich_text: [{ plain_text: 'Fictional summary' }] },
      ...patch,
    },
  };
}
function list(results, next_cursor = null) {
  return Response.json({ results, has_more: next_cursor !== null, next_cursor });
}

test('missing or weak hosting credentials fail closed; health probe returns no content', async t => {
  assert.equal(readConfig({ ...env, RADAR_PASSWORD: 'weak' }), null);
  assert.equal(readConfig({ ...env, NOTION_DATA_SOURCE_ID: 'redirect.example/' }), null);
  const app = await serve(t, { env: {}, fetcher: () => assert.fail('no Notion query') });
  for (const path of ['/', '/archive', '/server.mjs', '/api/data']) {
    const r = await app(path);
    assert.equal(r.status, 503);
    assert.match(r.headers.get('cache-control'), /private, no-store/);
  }
  const health = await app('/_health');
  assert.equal(health.status, 204);
  assert.equal(await health.text(), '');
});

test('anonymous and bad-password requests never read or return Radar data', async t => {
  const app = await serve(t, { env, fetcher: () => assert.fail('no Notion query') });
  for (const [path, options] of [
    ['/', {}], ['/?password=secret', {}], ['/api/data', {}], ['/server.mjs', {}],
    ['/', { method: 'HEAD' }], ['/', { method: 'POST' }],
    ['/', { authHeader: 'Basic ' + Buffer.from('bad:invalid').toString('base64') }],
    ['/', { authHeader: 'Bearer ' + env.NOTION_TOKEN }],
    ['/', { authHeader: auth + '=' }],
  ]) {
    const r = await app(path, options);
    assert.equal(r.status, 401);
    assert.match(r.headers.get('www-authenticate'), /Basic realm="AI Radar"/);
    assert.match(r.headers.get('x-robots-tag'), /noindex/);
    assert.equal(r.headers.get('vary'), 'Authorization');
  }
  assert.equal((await app('/server.mjs', { authHeader: auth })).status, 404);
  assert.equal((await app('/', { authHeader: auth, method: 'POST' })).status, 405);
});

test('authenticated dashboard queries the expected Notion source, paginates, caches and refreshes', async t => {
  let ms = Date.parse('2026-11-20T02:00:00Z'), queries = 0, refreshed = false;
  const app = await serve(t, {
    env, now: () => ms,
    fetcher(url, req) {
      queries++;
      assert.equal(url, 'https://api.notion.com/v1/data_sources/' + id + '/query');
      assert.equal(req.method, 'POST');
      assert.equal(req.redirect, 'error');
      assert.equal(req.headers.Authorization, 'Bearer ' + env.NOTION_TOKEN);
      assert.equal(req.headers['Notion-Version'], '2026-03-11');
      const body = JSON.parse(req.body);
      assert.equal(body.page_size, 100);
      assert.deepEqual(body.sorts, [{ timestamp: 'created_time', direction: 'descending' }]);
      if (body.start_cursor) {
        assert.equal(body.start_cursor, 'test opaque cursor');
        return list([item(6), item(7, 'Archived page', {}, { archived: true })]);
      }
      return list([
        item(1, refreshed ? 'A refreshed Notion story' : 'Test news 1'),
        item(2), item(3), item(4), item(5),
      ], 'test opaque cursor');
    },
  });
  const [r, parallel] = await Promise.all([app('/', { authHeader: auth }), app('/', { authHeader: auth })]);
  assert.equal(r.status, 200);
  assert.equal(parallel.status, 200);
  assert.match(r.headers.get('content-type'), /text\/html/);
  assert.match(r.headers.get('cache-control'), /no-store/);
  const page = await r.text();
  assert.match(page, /Test news 1/);
  assert.match(page, /Test news 6/);
  assert.match(page, /Thursday, November 19, 2026/);
  assert.match(page, /People move · Reported/);
  assert.match(page, /Open curated brief/);
  assert.doesNotMatch(page, /Archived page/);
  for (const secret of [password, env.NOTION_TOKEN]) assert.equal(page.includes(secret), false);
  assert.equal(queries, 2);
  assert.equal((await app('/', { authHeader: auth })).status, 200);
  assert.equal(queries, 2);
  ms += 61000;
  refreshed = true;
  assert.match(await (await app('/', { authHeader: auth })).text(), /A refreshed Notion story/);
  assert.equal(queries, 4);
});

test('Notion text is HTML-escaped, unsafe URLs are dropped, and CSP matches delivered assets', async t => {
  const app = await serve(t, {
    env, fetcher: () => list([item(2, '<img src=x onerror=alert(1)>', {
      'Primary Source': { type: 'url', url: 'javascript:alert(1)' },
      'Category': { type: 'select', select: { name: '" onload="alert(1)' } },
    })]),
  });
  const r = await app('/', { authHeader: auth });
  const page = await r.text();
  assert.match(page, /&lt;img/);
  assert.match(page, /data-category="&quot; onload=&quot;alert\(1\)"/);
  assert.doesNotMatch(page, /<img|javascript:/);
  const csp = r.headers.get('content-security-policy');
  assert.match(csp, /default-src 'none'/);
  assert.match(csp, /frame-ancestors 'none'/);
  for (const tag of ['script', 'style']) {
    const contents = page.split('<' + tag + '>')[1].split('</' + tag + '>')[0];
    const digest = createHash('sha256').update(contents).digest('base64');
    assert.ok(csp.includes(tag + "-src 'sha256-" + digest + "'"));
  }
});

test('upstream Notion errors are generic; private response/header details never pass through', async t => {
  const canary = 'NOTION_UPSTREAM_SECRET_TEST';
  const app = await serve(t, {
    env, fetcher: () => new Response(canary, { status: 403, headers: { 'x-private': canary } }),
  });
  const r = await app('/', { authHeader: auth });
  assert.equal(r.status, 503);
  assert.equal(r.headers.get('x-private'), null);
  assert.ok(!(await r.text()).includes(canary));
});

test('browser search combines multiple words and category, finds archive entries, and resets', async t => {
  const app = await serve(t, { env, fetcher: () => list([item(1)]) });
  const page = await (await app('/', { authHeader: auth })).text();
  const script = page.split('<script>')[1].split('</script>')[0];

  const node = fields => {
    const events = {};
    return { addEventListener: (name, cb) => { events[name] = cb; }, events, ...fields };
  };
  const q = node({ value: '', focus() { this.focused = true; } });
  const category = node({ value: '' });
  const status = node({ hidden: true });
  const clear = node({ hidden: true });
  const lead = node({ textContent: 'New GPU polling', dataset: { category: 'Product' } });
  const other = node({ textContent: 'Jane Example moves', dataset: { category: 'People move' } });
  const older = node({ textContent: 'GPU startup announced', dataset: { category: 'Funding' } });
  const storyDay = node({ open: false, querySelector: () => older.hidden ? null : older });
  const archive = node({ querySelectorAll: () => [storyDay] });
  const feed = node({ children: [other] });
  const index = node();
  const hero = node({ classList: { toggle() {} } });
  const form = node();
  const bySelector = {
    '#q': q, '#category': category, '#search': form, '#clear': clear, '#search-status': status,
    '.lead': lead, '.edition-main': hero, '.digest-index': index, '.feed': feed, '.archive': archive,
  };
  const document = {
    querySelector: name => bySelector[name],
    querySelectorAll: name => {
      assert.equal(name, '[data-story]');
      return [lead, other, older];
    },
  };
  runInNewContext(script, { document });

  q.value = 'startup GPU';
  q.events.input();
  assert.equal(hero.hidden, true);
  assert.equal(feed.hidden, true);
  assert.equal(storyDay.open, true);
  assert.equal(older.hidden, false);
  assert.equal(status.textContent, '1 story matches.');
  category.value = 'People move';
  category.events.change();
  assert.equal(archive.hidden, true);
  assert.equal(status.textContent, '0 stories match.');
  clear.events.click();
  assert.equal(q.focused, true);
  assert.equal(storyDay.open, false);
  assert.equal(older.hidden, false);
  assert.equal(lead.hidden, false);
  assert.equal(index.hidden, false);
  assert.equal(status.hidden, true);

  q.value = 'Jane Example';
  category.value = 'People move';
  let prevented = false;
  form.events.submit({ preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(other.hidden, false);
  assert.equal(older.hidden, true);
  assert.equal(status.textContent, '1 story matches.');
});
