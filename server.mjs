import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { createGitHubAuth } from './auth.mjs';
import { loadFeed } from './feed.mjs';
import { render, secureHeaders } from './view.mjs';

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
    if (path === '/favicon.ico') return send(res, 204);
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
