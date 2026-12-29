import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { createGitHubAuth } from './auth.mjs';
import { loadFeed } from './feed.mjs';
import { render, secureHeaders } from './view.mjs';

const FAVICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="1" y="1" width="62" height="62" rx="13" fill="#102820"/><circle cx="32" cy="32" r="23" fill="none" stroke="#8fffc1" stroke-width="3"/><circle cx="32" cy="32" r="13" fill="none" stroke="#8fffc1" stroke-width="2.5"/><path d="M32 32 48 16" stroke="#8fffc1" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="32" r="4.5" fill="#8fffc1"/><circle cx="48" cy="41" r="4" fill="#d6aaff"/></svg>';

function send(res, status, message = '', headers = {}) {
  res.writeHead(status, {
    ...secureHeaders, 'Content-Type': 'text/plain; charset=utf-8', ...headers,
  });
  res.end(message);
}

export function createRadarServer({
  env = process.env, fetcher = fetch, now = Date.now, load = loadFeed,
} = {}) {
  const auth = createGitHubAuth({ env, fetcher, now });
  const publicFeed = env.RADAR_ACCESS === 'public';
  return createServer(async (req, res) => {
    const path = (req.url ?? '').split('?')[0];
    const method = req.method;
    if (path === '/_health' && (method === 'GET' || method === 'HEAD')) {
      return send(res, 204);
    }
    if (!publicFeed && !auth.configured) return send(res, 503, 'Radar sign-in is not configured.');
    if (!publicFeed && path.startsWith('/auth/')) {
      try {
        if (await auth.handle(req, res, send)) return;
      } catch {
        if (!res.headersSent) return send(res, 503, 'Sign-in is temporarily unavailable.');
        return res.end();
      }
    }
    if (method !== 'GET' && method !== 'HEAD') {
      return send(res, 405, 'Method not allowed.', { Allow: 'GET, HEAD' });
    }
    if (path === '/favicon.svg' || path === '/favicon.ico') {
      return send(res, 200, method === 'HEAD' ? '' : FAVICON, {'Content-Type':'image/svg+xml'});
    }
    if (path !== '/') return send(res, 404, 'Not found.');
    if (!publicFeed && !auth.authorized(req)) {
      return send(res, 303, '', { Location: '/auth/login' });
    }
    try {
      const feed = await load();
      const headers = { 'Content-Type': 'text/html; charset=utf-8' };
      return send(res, 200, method === 'HEAD' ? '' : render(feed, { publicFeed }), headers);
    } catch {
      return send(res, 503, 'Radar feed is temporarily unavailable.', { 'Retry-After': '60' });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createRadarServer().listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? '127.0.0.1',
    () => console.info('AI Radar server is ready.'));
}
