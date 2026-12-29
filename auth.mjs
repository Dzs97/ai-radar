import { createHash, createHmac, hkdfSync, randomBytes, timingSafeEqual } from 'node:crypto';

const ORIGIN = 'https://ai-radar-1n3d.onrender.com';
const HOST = new URL(ORIGIN).host;
const CALLBACK = ORIGIN + '/auth/callback';
const AUTHORIZE = 'https://github.com/login/oauth/authorize';
const TOKEN = 'https://github.com/login/oauth/access_token';
const USER = 'https://api.github.com/user';
const STATE = '__Host-radar-oauth';
const SESSION = '__Host-radar-session';
const STATE_TTL = 600;
const SESSION_TTL = 8 * 60 * 60;
const RANDOM = /^[A-Za-z0-9_-]{43}$/;

function equal(a, b) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

const cookie = (name, value, ttl, sameSite) =>
  `${name}=${value}; Max-Age=${ttl}; Path=/; Secure; HttpOnly; SameSite=${sameSite}`;

function getCookie(req, name) {
  const prefix = name + '=';
  const values = (req.headers.cookie ?? '').split(';').map(part => part.trim())
    .filter(part => part.startsWith(prefix));
  return values.length === 1 ? values[0].slice(prefix.length) : '';
}

export function createGitHubAuth({ env = process.env, fetcher = fetch, now = Date.now } = {}) {
  const clientId = env.GITHUB_CLIENT_ID ?? '';
  const clientSecret = env.GITHUB_CLIENT_SECRET ?? '';
  const id = env.GITHUB_OWNER_ID ?? '';
  const configured = /^[A-Za-z0-9_-]{10,120}$/.test(clientId)
    && /^[A-Za-z0-9_-]{32,256}$/.test(clientSecret)
    && /^[1-9]\d{0,15}$/.test(id) && Number.isSafeInteger(Number(id));
  const tick = () => Math.floor(now() / 1000);
  const key = purpose => Buffer.from(hkdfSync(
    'sha256', clientSecret, ORIGIN, `radar:${purpose}:v1:${clientId}:${id}`, 32,
  ));
  const sessionKey = configured && key('session');
  const stateKey = configured && key('oauth-state');
  const sign = (k, p) => createHmac('sha256', k).update(p).digest('base64url');
  const encode = (k, obj) => {
    const p = Buffer.from(JSON.stringify(obj)).toString('base64url');
    return p + '.' + sign(k, p);
  };
  const decode = (k, raw) => {
    const parts = /^([A-Za-z0-9_-]{1,600})\.([A-Za-z0-9_-]{43})$/.exec(raw);
    if (!parts || !equal(sign(k, parts[1]), parts[2])) return null;
    try {
      const obj = JSON.parse(Buffer.from(parts[1], 'base64url'));
      if (obj && Number.isSafeInteger(obj.exp) && obj.exp > tick()) return obj;
    } catch { /* malformed cookie */ }
    return null;
  };

  const onHost = req => req.headers.host === HOST;
  const authorized = req => configured && onHost(req)
    && decode(sessionKey, getCookie(req, SESSION))?.id === id;

  async function handle(req, res, send) {
    const path = (req.url ?? '').split('?')[0];
    if (!['/auth/login', '/auth/callback', '/auth/logout'].includes(path)) return false;
    const finish = (status, message = '', headers = {}) => {
      send(res, status, message, { Vary: 'Cookie', ...headers });
      return true;
    };
    if (!configured) return finish(503, 'Radar sign-in is not configured.');
    if (!onHost(req)) return finish(404, 'Not found.');
    if (path === '/auth/logout') {
      if (req.method !== 'POST') return finish(405, 'Method not allowed.', { Allow: 'POST' });
      if (req.headers.origin !== ORIGIN) return finish(403, 'Sign-out origin denied.');
      return finish(303, '', {
        Location: '/auth/login', 'Set-Cookie': [
          cookie(SESSION, '', 0, 'Lax'), cookie(STATE, '', 0, 'Lax'),
        ],
      });
    }
    if (req.method !== 'GET') return finish(405, 'Method not allowed.', { Allow: 'GET' });
    if (path === '/auth/login') {
      if (authorized(req)) return finish(303, '', { Location: '/' });
      const state = randomBytes(32).toString('base64url');
      const verifier = randomBytes(32).toString('base64url');
      const challenge = createHash('sha256').update(verifier).digest('base64url');
      const uri = new URL(AUTHORIZE);
      uri.search = new URLSearchParams({
        client_id: clientId, redirect_uri: CALLBACK, state,
        code_challenge: challenge, code_challenge_method: 'S256',
        allow_signup: 'false', scope: '',
      });
      return finish(303, '', {
        Location: uri.href,
        'Set-Cookie': cookie(STATE, encode(stateKey, {
          state, verifier, exp: tick() + STATE_TTL,
        }), STATE_TTL, 'Lax'),
      });
    }

    const clear = cookie(STATE, '', 0, 'Lax');
    const fail = (status, message) => finish(status, message, { 'Set-Cookie': clear });
    const transaction = decode(stateKey, getCookie(req, STATE));
    const params = new URLSearchParams(req.url.includes('?') ? req.url.slice(req.url.indexOf('?') + 1) : '');
    const states = params.getAll('state');
    const codes = params.getAll('code');
    if (!transaction || states.length !== 1 || !RANDOM.test(states[0])
        || !RANDOM.test(transaction.state) || !equal(states[0], transaction.state)
        || !RANDOM.test(transaction.verifier)) return fail(400, 'Sign-in expired or invalid. Return to AI Radar and try again.');
    if (params.has('error') || codes.length !== 1 || !/^[A-Za-z0-9_.-]{1,256}$/.test(codes[0])) {
      return fail(400, 'GitHub sign-in was not completed.');
    }
    try {
      const signal = AbortSignal.timeout(10_000);
      const result = await fetcher(TOKEN, {
        method: 'POST', redirect: 'error', signal,
        headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: clientId, client_secret: clientSecret, redirect_uri: CALLBACK,
          code: codes[0], code_verifier: transaction.verifier,
        }),
      });
      if (!result.ok) return fail(502, 'GitHub sign-in unavailable. Try again.');
      const token = await result.json();
      if (token.error || token.scope !== '' || token.token_type?.toLowerCase() !== 'bearer'
          || typeof token.access_token !== 'string' || !/^[A-Za-z0-9_-]{8,512}$/.test(token.access_token)) {
        return fail(403, 'GitHub did not return a valid identity-only authorization.');
      }
      const user = await fetcher(USER, {
        method: 'GET', redirect: 'error', signal,
        headers: {
          Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token.access_token,
          'X-GitHub-Api-Version': '2026-03-10', 'User-Agent': 'AI-Radar',
        },
      });
      if (!user.ok) return fail(502, 'GitHub identity verification unavailable. Try again.');
      const account = await user.json();
      if (!Number.isSafeInteger(account.id) || String(account.id) !== id || account.type !== 'User') {
        return fail(403, 'This GitHub account is not authorized for AI Radar.');
      }
      // Only our short-lived session is retained. Never store or forward the GitHub token.
      const session = encode(sessionKey, { id, exp: tick() + SESSION_TTL, nonce: randomBytes(16).toString('base64url') });
      return finish(303, '', {
        Location: '/',
        // Lax allows the top-level redirect chain back from github.com to complete.
        'Set-Cookie': [clear, cookie(SESSION, session, SESSION_TTL, 'Lax')],
      });
    } catch {
      return fail(502, 'GitHub sign-in unavailable. Try again.');
    }
  }
  return { configured, authorized, handle };
}
