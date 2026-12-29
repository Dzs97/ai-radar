// Validate the public-only deployment artifact before rendering any story.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { isIP } from 'node:net';

const BUNDLED_FEED = new URL('./radar-feed.json', import.meta.url);
export const MAX_ROWS = 250;
export const MAX_BYTES = 512 * 1024;
const CATEGORIES = new Set(['Funding','People','Deals','Models & tools','Policy','Markets','Compute','Hiring signal','Robotics','Security','Startups']);
const STATUSES = new Set(['Announced','Reported','Proposed','Published','Preview','Completed','Opening']);
const BLOCKED_HOSTS = [
  'chatgpt.com','openaiusercontent.com','notion.so','notion.com','notion.site','slack.com',
  'docs.google.com','drive.google.com','ashbyhq.com','mail.google.com','superhuman.com',
  'render.com','onrender.com','git.chatgpt-team.site','greptile.slack.com',
];
const BLOCKED_QUERY = /(?:token|secret|password|credential|auth|signature|session|access[_-]?key|^key$|^code$)/i;

function invalid() { throw new Error('Invalid Radar feed artifact'); }
function exactFields(value, fields) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === fields.length && fields.every(k => Object.hasOwn(value,k));
}

function plainText(value, max) {
  if (typeof value !== 'string') invalid();
  const clean = value.trim();
  if (!clean || clean.length > max || /[\u0000-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]/u.test(clean)) invalid();
  if (/<\/?[a-z][^>]*>/i.test(clean) || /(?:https?:\/\/|sandbox:|library-file:)/i.test(clean)) invalid();
  return clean;
}

function sourceUrl(value) {
  if (typeof value !== 'string' || value.length > 768 || /[\s\\]/u.test(value)) invalid();
  let url;
  try { url = new URL(value); } catch { invalid(); }
  const host = url.hostname;
  if (url.protocol !== 'https:' || url.username || url.password || url.port || url.hash ||
      !/^[a-z\d](?:[a-z\d-]*[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]*[a-z\d])?)*\.[a-z]{2,}$/i.test(host) ||
      isIP(host) || /\.(?:local|localhost|test|example|invalid|internal|corp|private|home|lan)$/i.test(host) ||
      BLOCKED_HOSTS.some(domain => host === domain || host.endsWith('.'+domain)) ||
      [...url.searchParams.keys()].some(key => BLOCKED_QUERY.test(key)) ||
      (url.pathname === '/' && !url.search)) invalid();
  return url.href;
}

function isoDay(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) invalid();
  const stamp = Date.parse(value + 'T00:00:00Z');
  if (!Number.isFinite(stamp) || new Date(stamp).toISOString().slice(0,10) !== value) invalid();
  return value;
}

export function parseFeed(raw) {
  if (typeof raw !== 'string' || Buffer.byteLength(raw) > MAX_BYTES) invalid();
  let data;
  try { data = JSON.parse(raw); } catch { invalid(); }
  if (!exactFields(data,['version','publishedAt','stories']) || data.version !== 1 ||
      typeof data.publishedAt !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(data.publishedAt) ||
      !Array.isArray(data.stories) || data.stories.length > MAX_ROWS) invalid();
  isoDay(data.publishedAt.slice(0,10));
  const checked = Date.parse(data.publishedAt);
  if (!Number.isFinite(checked) ||
      new Date(checked).toISOString().replace('.000Z','Z') !== data.publishedAt.replace('.000Z','Z')) invalid();
  const ids = new Set();
  const sources = new Set();
  const rows = data.stories.map(row => {
    if (!exactFields(row,['title','date','source','category','status','summary']) ||
        !CATEGORIES.has(row.category) || !STATUSES.has(row.status)) invalid();
    const title = plainText(row.title,160);
    const summary = plainText(row.summary,600);
    const date = isoDay(row.date);
    const source = sourceUrl(row.source);
    const id = createHash('sha256').update(date + '\n' + title.toLowerCase()).digest('hex').slice(0,20);
    if (ids.has(id) || sources.has(source)) invalid();
    ids.add(id);
    sources.add(source);
    return { id, title, date, source, category: row.category, status: row.status, summary };
  }).sort((a,b) => b.date.localeCompare(a.date));
  return { rows, checked, more: rows.length === MAX_ROWS };
}

export async function loadFeed(file = BUNDLED_FEED) {
  // read local release data, never user-supplied paths or URLs.
  return parseFeed(await readFile(file,'utf8'));
}
