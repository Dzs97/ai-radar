import test from 'node:test';
import assert from 'node:assert/strict';
import { loadFeed, parseFeed, MAX_ROWS, MAX_BYTES } from './feed.mjs';

const article = {
  title: 'An AI model arrives',
  date: '2026-11-19',
  source: 'https://blog.google/example',
  category: 'Models & tools',
  status: 'Announced',
  summary: 'The company published details about the model.',
};
const feed = (stories = [article]) => ({
  version: 1, publishedAt: '2026-11-20T01:00:00Z', stories,
});
const parse = value => parseFeed(JSON.stringify(value));
const reject = value => assert.throws(() => parse(value), /^Error: Invalid Radar feed artifact$/);

test('the deployment artifact contains a bounded and dated public snapshot', async () => {
  const { rows, checked } = await loadFeed();
  assert(rows.length >= 1 && rows.length <= MAX_ROWS);
  assert(Number.isFinite(checked));
  assert.equal(parse(feed([{...article,status:'Reported'}])).rows[0].status,'Reported');
  assert(rows.every(row => new URL(row.source).protocol === 'https:'));
  assert(!rows.some(row => Object.hasOwn(row, 'people') || Object.hasOwn(row, 'organizations')));
});

test('sorts newest first without disturbing the order of equal dates', () => {
  const older = { ...article, date: '2026-11-17' };
  const first = { ...article, source:'https://www.blueorigin.com/news/project',title:'First story' };
  const second = { ...article, source:'https://beyer.house.gov/news/story',title:'Second story' };
  assert.deepEqual(parse(feed([older,first,second])).rows.map(r=>r.title), [
    'First story','Second story','An AI model arrives',
  ]);
  assert.equal(parse(feed([first])).rows[0].id, parse(feed([first])).rows[0].id);
});

test('only the six approved story fields enter the release artifact', () => {
  for (const extra of ['contact','people','notes','organizations','metadata']) {
    reject(feed([{ ...article, [extra]:'internal note' }]));
  }
  reject({ ...feed(), _secret: 'unused' });
});

test('rejects private, secret-bearing, non-web or ambiguous links', () => {
  for (const source of [
    'http://blog.google/example',
    'javascript:alert(1)',
    'https://docs.google.com/document/d/1',
    'https://chatgpt.com/share/17',
    'https://example.onrender.com/story',
    'https://foo.corp/article',
    'https://blog.google./example',
    'https://127.0.0.1/example',
    'https://[::1]/example',
    'https://blog.google:1234/example',
    'https://test:secret@blog.google/example',
    'https://blog.google/example?access_token=secret',
    'https://blog.google/example?X-Amz-Signature=secret',
    'https://blog.google/example#bad-fragment',
    'https://blog.google/',
    'https://blog.google\\example',
  ]) reject(feed([{...article,source}]));
  assert.equal(parse(feed([{ ...article,source:'https://news.ycombinator.com/item?id=1'}])).rows.length,1);
});

test('fails closed on malformed, duplicate or oversized artifacts', async () => {
  assert.throws(()=>parseFeed('{ broken JSON'), /Invalid Radar feed artifact/);
  assert.throws(()=>parseFeed(' '.repeat(MAX_BYTES+1)), /Invalid Radar feed artifact/);
  reject(feed(Array(MAX_ROWS+1).fill(article)));
  reject(feed([article,article]));
  reject(feed([{ ...article, date:'2026-02-31' }]));
  reject(feed([{ ...article, category:'private category' }]));
  reject(feed([{ ...article, status:'confirmed rumor' }]));
  reject(feed([{ ...article, summary:'<script>bad</script>' }]));
  reject(feed([{ ...article, summary:'Open https://app.notion.com/p/private' }]));
  reject(feed([{ ...article, title:'x'.repeat(161) }]));
  reject({ ...feed(), publishedAt:'2026-11-20T24:00:00Z' });
  await assert.rejects(loadFeed(new URL('./feed-not-there.json',import.meta.url)));
});
