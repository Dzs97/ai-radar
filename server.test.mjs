import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { createRadarServer } from './server.mjs';

async function serve(t, options) {
  const server = createRadarServer(options);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  return (path, opts) => fetch('http://127.0.0.1:' + server.address().port + path, opts);
}

const publicEnv = { RADAR_ACCESS: 'public' };
const fixture = {
  checked: Date.parse('2026-11-19T20:00:00Z'), more: false,
  rows: [{id:'fixture', title:'Test story <script>hello', category:'Model or product', status:'Reported',
    source:'https://example.test/announcement', date:'2026-11-19', summary:'Public summary'}],
};

test('private-by-default refuses all content if credentials are missing', async t => {
  let reads = 0;
  const app = await serve(t, {env:{}, load:async()=>{reads++; return fixture;}});
  assert.equal((await app('/')).status, 503);
  assert.equal((await app('/', {method:'HEAD'})).status, 503);
  assert.equal((await app('/_health')).status, 204);
  assert.equal(reads, 0);
});

test('explicit public mode serves only the validated feed at the root and does not expose files', async t => {
  const app = await serve(t, {env:publicEnv, load:async()=>fixture});
  const response = await app('/');
  assert.equal(response.status, 200);
  const body = await response.text();
  assert.match(body, /Public-source feed/);
  assert.match(body, /Test story &lt;script&gt;hello/);
  assert.match(body, /Reported/);
  assert.match(body, /https:\/\/example\.test\/announcement/);
  for (const el of ['style','script']) {
    const source = body.split('<' + el + '>')[1].split('</' + el + '>')[0];
    const hash = createHash('sha256').update(source).digest('base64');
    assert.ok(response.headers.get('content-security-policy').includes("'sha256-" + hash + "'"));
  }
  assert.equal((await app('/radar-feed.json')).status, 404);
  assert.equal((await app('/auth/login')).status, 404);
  assert.equal((await app('/', {method:'POST'})).status, 405);
  assert.equal((await app('/', {method:'HEAD'})).status, 200);
});

test('feed errors expose no private exception details', async t => {
  const app = await serve(t, {env:publicEnv, load:async()=>{throw new Error('hidden-file-path');}});
  const response = await app('/');
  assert.equal(response.status, 503);
  assert.doesNotMatch(await response.text(), /hidden-file-path/);
});
test('browser search combines multiple words and category, finds archive entries, and resets', async t => {
  const app = await serve(t, {env:publicEnv, load:async()=>fixture});
  const page = await (await app('/')).text();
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
