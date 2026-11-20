import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { createGitHubAuth } from './auth.mjs';

const HOST = 'ai-radar-1n3d.onrender.com';
const ORIGIN = 'https://' + HOST;
const CALLBACK = ORIGIN + '/auth/callback';
const ENV = {
  GITHUB_CLIENT_ID: 'test-demo-app-id',
  GITHUB_CLIENT_SECRET: 'x'.repeat(40),
  GITHUB_OWNER_ID: '42',
};

async function request(auth, url, overrides = {}) {
  let result;
  const handled = await auth.handle({
    method: 'GET', url, ...overrides, headers: { host: HOST, ...overrides.headers },
  }, null, (_res, status, body, headers) => { result = { status, body, headers }; });
  return { handled, ...result };
}

async function start(auth) {
  const login = await request(auth, '/auth/login');
  assert.equal(login.status, 303);
  const location = new URL(login.headers.Location);
  const mix = new URLSearchParams({ state: location.searchParams.get('state'), code: 'mock-code' });
  return {
    login, location, callback: '/auth/callback?' + mix,
    cookie: login.headers['Set-Cookie'].split(';')[0],
  };
}

function fixture(options = {}) {
  const calls = [];
  const fetcher = async (url, request) => {
    calls.push({ url, request });
    if (url === 'https://github.com/login/oauth/access_token') {
      return Response.json({
        access_token: 'intentional_mock_token', scope: options.scope ?? '', token_type: 'bearer',
      });
    }
    assert.equal(url, 'https://api.github.com/user');
    return Response.json({ id: options.user ?? 42, login: options.login ?? 'not-the-original-login', type: 'User' });
  };
  return { auth: createGitHubAuth({ env: ENV, fetcher, now: options.now }), calls };
}

test('OAuth setup fails closed; auth routes match only exact paths and host', async () => {
  const missing = createGitHubAuth({ env: {} });
  assert.equal(missing.configured, false);
  assert.equal(missing.authorized({ headers: { host: HOST } }), false);
  assert.equal((await request(missing, '/auth/login')).status, 503);
  const { auth } = fixture();
  assert.equal((await request(auth, '/auth/callback/extra')).handled, false);
  const wrongHost = await request(auth, '/auth/login', {
    headers: { host: 'alternate.invalid', 'x-forwarded-host': HOST },
  });
  assert.equal(wrongHost.status, 404);
  assert.equal((await request(auth, '/auth/login', { method: 'POST' })).status, 405);
});

test('OAuth uses random state, S256 PKCE and no private scope; pins immutable account ID', async () => {
  const { auth, calls } = fixture();
  const initial = await start(auth);
  const second = await start(auth);
  assert.notEqual(initial.cookie, second.cookie);
  assert.equal(initial.location.origin, 'https://github.com');
  assert.equal(initial.location.searchParams.get('redirect_uri'), CALLBACK);
  assert.equal(initial.location.searchParams.get('code_challenge_method'), 'S256');
  assert.equal(initial.location.searchParams.get('scope'), '');
  assert.doesNotMatch(initial.location.href, new RegExp(ENV.GITHUB_CLIENT_SECRET));
  assert.match(initial.login.headers['Set-Cookie'], /^__Host-radar-oauth=.* Max-Age=600; Path=\/; Secure; HttpOnly; SameSite=Lax$/);
  const result = await request(auth, initial.callback, { headers: { cookie: initial.cookie } });
  assert.equal(result.status, 303, result.body);
  assert.equal(result.headers.Location, '/');
  assert.equal(calls.length, 2);
  const exchange = calls[0].request;
  assert.equal(exchange.method, 'POST');
  assert.equal(exchange.redirect, 'error');
  assert.equal(exchange.body.get('redirect_uri'), CALLBACK);
  assert.equal(exchange.body.get('client_secret'), ENV.GITHUB_CLIENT_SECRET);
  assert.equal(
    createHash('sha256').update(exchange.body.get('code_verifier')).digest('base64url'),
    initial.location.searchParams.get('code_challenge'),
  );
  assert.equal(calls[1].request.headers.Authorization, 'Bearer intentional_mock_token');
  const session = result.headers['Set-Cookie'][1];
  assert.match(session, /^__Host-radar-session=.* Max-Age=28800; Path=\/; Secure; HttpOnly; SameSite=Lax$/);
  assert.doesNotMatch(JSON.stringify(result), /intentional_mock_token|mock-code|xxxx/);
  assert.equal(auth.authorized({ headers: { host: HOST, cookie: session.split(';')[0] } }), true);
  assert.equal(auth.authorized({ headers: { host: 'wrong.invalid', cookie: session } }), false);
});

test('callback rejects missing, forged, mixed, repeated and expired state before touching GitHub', async () => {
  let ms = 100_000;
  const { auth, calls } = fixture({ now: () => ms });
  const initial = await start(auth);
  const second = await start(auth);
  for (const [url, cookie] of [
    [initial.callback, ''],
    [initial.callback, initial.cookie + 'bogus'],
    [initial.callback, second.cookie],
    [initial.callback, initial.cookie + '; ' + second.cookie],
    [initial.callback + '&state=' + initial.location.searchParams.get('state'), initial.cookie],
    [initial.callback + '&code=second', initial.cookie],
    [initial.callback + '&error=access_denied', initial.cookie],
  ]) {
    assert.equal((await request(auth, url, { headers: { cookie } })).status, 400);
  }
  ms += 600_000;
  assert.equal((await request(auth, initial.callback, { headers: { cookie: initial.cookie } })).status, 400);
  assert.equal(calls.length, 0);
});

test('wrong numeric ID and elevated OAuth scopes never create sessions', async () => {
  for (const [opts, count] of [[{ user: 1337, login: 'Dzs97' }, 2], [{ scope: 'repo' }, 1]]) {
    const { auth, calls } = fixture(opts);
    const initial = await start(auth);
    const result = await request(auth, initial.callback, { headers: { cookie: initial.cookie } });
    assert.equal(result.status, 403);
    assert.doesNotMatch(result.headers['Set-Cookie'], /radar-session/);
    assert.equal(calls.length, count);
  }
});

test('sessions deny tampering, duplicate cookies, expiration and rotated app secret; logout is same origin', async () => {
  let ms = 100_000;
  const { auth } = fixture({ now: () => ms });
  const initial = await start(auth);
  const result = await request(auth, initial.callback, { headers: { cookie: initial.cookie } });
  const session = result.headers['Set-Cookie'][1].split(';')[0];
  const rotated = createGitHubAuth({
    env: { ...ENV, GITHUB_CLIENT_SECRET: 'y'.repeat(40) }, now: () => ms,
  });
  const [nameAndContent, signature] = session.split('.');
  const changed = nameAndContent + '.' + (signature.startsWith('A') ? 'B' : 'A') + signature.slice(1);
  const signedIn = { headers: { host: HOST, cookie: session } };
  assert.equal(auth.authorized(signedIn), true);
  assert.equal(rotated.authorized(signedIn), false);
  assert.equal(auth.authorized({ headers: { host: HOST, cookie: changed } }), false);
  assert.equal(auth.authorized({ headers: { host: HOST, cookie: session + '; ' + session } }), false);
  assert.equal((await request(auth, '/auth/logout', { method: 'GET' })).status, 405);
  assert.equal((await request(auth, '/auth/logout', { method: 'POST', headers: { origin: 'https://other.invalid' } })).status, 403);
  const logout = await request(auth, '/auth/logout', { method: 'POST', headers: { origin: ORIGIN, cookie: session } });
  assert.equal(logout.status, 303);
  assert.match(logout.headers['Set-Cookie'][0], /^__Host-radar-session=; Max-Age=0;/);
  ms += 28_800_000;
  assert.equal(auth.authorized(signedIn), false);
});
