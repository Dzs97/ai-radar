import { createHash, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { render, secureHeaders } from './view.mjs';

const UUID = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;
const WINDOW = 500;

export function readConfig(env) {
  const user = env.RADAR_USERNAME;
  const password = env.RADAR_PASSWORD;
  const token = env.NOTION_TOKEN;
  const id = env.NOTION_DATA_SOURCE_ID;
  if (!user || !/^[a-zA-Z0-9_.-]{1,64}$/.test(user)
      || !password || !/^[a-zA-Z0-9_-]{32,256}$/.test(password)
      || !token || !UUID.test(id ?? '')) return null;
  return {
    credential: hash(user + ':' + password), token, id,
    notionUrl: https(env.RADAR_NOTION_URL), briefUrl: https(env.RADAR_BRIEF_URL),
  };
}

const hash = value => createHash('sha256').update(value).digest();

function authorized(header, expected) {
  const match = /^Basic ([a-zA-Z0-9+/]{4,500}={0,2})$/i.exec(header ?? '');
  if (!match) return false;
  const bytes = Buffer.from(match[1], 'base64');
  return bytes.toString('base64') === match[1] && timingSafeEqual(hash(bytes), expected);
}

function https(value) {
  if (typeof value !== 'string') return '';
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch { return ''; }
}

function property(row, name, type) {
  const p = Object.hasOwn(row.properties ?? {}, name) && row.properties[name];
  return p && p.type === type ? p[type] : null;
}

function rich(parts) {
  return Array.isArray(parts)
    ? parts.map(p => p?.plain_text ?? p?.text?.content ?? '').join('').trim()
    : '';
}

function story(row) {
  if (!row || row.object !== 'page' || row.archived || row.in_trash) return null;
  const title = rich(property(row, 'Event', 'title'));
  if (!title || !UUID.test(row.id ?? '')) return null;
  return {
    id: row.id, title, created: row.created_time,
    date: property(row, 'Event Date', 'date')?.start,
    category: property(row, 'Category', 'select')?.name ?? '',
    status: property(row, 'Status', 'select')?.name ?? '',
    source: https(property(row, 'Primary Source', 'url')),
    organizations: rich(property(row, 'Organizations', 'rich_text')),
    people: rich(property(row, 'People', 'rich_text')),
    summary: rich(property(row, 'Recruiting Signal', 'rich_text')),
  };
}

async function query(config, fetcher, timeout = 12000) {
  const url = 'https://api.notion.com/v1/data_sources/' + config.id + '/query';
  const signal = AbortSignal.timeout(timeout);
  const rows = new Map();
  const cursors = new Set();
  let cursor;
  for (let page = 0; page < 5; page++) {
    const response = await fetcher(url, {
      method: 'POST', redirect: 'error', signal,
      headers: {
        Authorization: 'Bearer ' + config.token,
        'Notion-Version': '2026-03-11',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        page_size: 100,
        ...(cursor ? { start_cursor: cursor } : {}),
        sorts: [{ timestamp: 'created_time', direction: 'descending' }],
      }),
    });
    if (!response.ok) throw new Error('Notion query unavailable');
    const data = await response.json();
    if (!Array.isArray(data.results) || typeof data.has_more !== 'boolean') {
      throw new Error('Invalid Notion list response');
    }
    for (const row of data.results) {
      const entry = story(row);
      if (entry && !rows.has(entry.id)) rows.set(entry.id, entry);
    }
    if (!data.has_more) return { rows: Array.from(rows.values()), more: false };
    cursor = data.next_cursor;
    if (typeof cursor !== 'string' || !cursor || cursors.has(cursor)) {
      throw new Error('Invalid Notion pagination');
    }
    cursors.add(cursor);
  }
  return { rows: Array.from(rows.values()).slice(0, WINDOW), more: true };
}

function send(res, status, message = '', headers = {}) {
  res.writeHead(status, {
    ...secureHeaders, 'Content-Type': 'text/plain; charset=utf-8', ...headers,
  });
  res.end(message);
}

export function createRadarServer({ env = process.env, fetcher = fetch, now = Date.now } = {}) {
  const config = readConfig(env);
  let cache, inflight;
  async function data() {
    if (cache && (now() - cache.checked < 60000)) return cache;
    inflight ??= query(config, fetcher)
      .then(result => (cache = { ...result, checked: now() }))
      .finally(() => { inflight = undefined; });
    return inflight;
  }

  return createServer(async (req, res) => {
    const path = (req.url ?? '').split('?')[0];
    // Non-content health probe for the host; reveals no config, data, or service state.
    if (path === '/_health' && (req.method === 'GET' || req.method === 'HEAD')) {
      return send(res, 204);
    }
    if (!config) return send(res, 503, 'Radar is not configured.');
    if (!authorized(req.headers.authorization, config.credential)) {
      return send(res, 401, 'Sign in to view AI Radar.', {
        'WWW-Authenticate': 'Basic realm="AI Radar", charset="UTF-8"',
      });
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return send(res, 405, 'Method not allowed.', { Allow: 'GET, HEAD' });
    }
    if (path === '/favicon.ico') return send(res, 204);
    if (path !== '/') return send(res, 404, 'Not found.');
    if (req.method === 'HEAD') return send(res, 200, '', {
      'Content-Type': 'text/html; charset=utf-8',
    });
    try {
      const result = await data();
      return send(res, 200, render(result, config), { 'Content-Type': 'text/html; charset=utf-8' });
    } catch {
      return send(res, 503, 'Radar could not read Notion. Check the Notion connection and try again.', {
        'Retry-After': '60',
      });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createRadarServer().listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? '127.0.0.1',
    () => console.info('AI Radar server is ready.'));
}
