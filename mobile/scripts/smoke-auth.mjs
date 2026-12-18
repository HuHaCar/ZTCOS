// End-to-end auth smoke test: RSA-encrypted login -> access/refresh -> rotation -> logout.
// Run with the backend on http://localhost:8080: node scripts/smoke-auth.mjs
import forge from 'node-forge';

const BASE = process.env.API_BASE_URL || 'http://localhost:8080';

async function jsonFetch(path, options = {}) {
  const res = await fetch(BASE + path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const text = await res.text();
  let body;
  try { body = text ? JSON.parse(text) : null; } catch { body = text; }
  return { status: res.status, body };
}

function encryptPassword(publicKeyPem, password) {
  const publicKey = forge.pki.publicKeyFromPem(publicKeyPem);
  const payload = JSON.stringify({ password, ts: Date.now() });
  return forge.util.encode64(publicKey.encrypt(payload, 'RSA-OAEP', {
    md: forge.md.sha256.create(),
    mgf1: { md: forge.md.sha256.create() },
  }));
}

function assert(cond, msg) {
  if (!cond) { console.error('FAIL:', msg); process.exit(1); }
  console.log('PASS:', msg);
}

const pk = await jsonFetch('/api/auth/public-key');
assert(pk.status === 200 && pk.body.publicKey, 'public key endpoint');

const wrong = await jsonFetch('/api/auth/login', {
  method: 'POST',
  body: JSON.stringify({ username: 'admin', encryptedPassword: encryptPassword(pk.body.publicKey, 'wrong-pass') }),
});
assert(wrong.status === 401 && wrong.body.code === 'INVALID_CREDENTIALS', 'wrong password rejected');

const login = await jsonFetch('/api/auth/login', {
  method: 'POST',
  body: JSON.stringify({ username: 'admin', encryptedPassword: encryptPassword(pk.body.publicKey, 'Ztcos@123') }),
});
assert(login.status === 200 && login.body.accessToken && login.body.refreshToken, 'login returns token pair');
assert(login.body.accessTokenExpiresIn === 1800, 'access token TTL is 30 minutes');
assert(login.body.refreshTokenExpiresIn === 172800, 'refresh token TTL is 2 days');

const claims = JSON.parse(Buffer.from(login.body.accessToken.split('.')[1], 'base64url').toString());
assert(claims.exp - claims.iat === 1800, 'JWT exp - iat is 1800s');

const me = await jsonFetch('/api/auth/me', { headers: { Authorization: 'Bearer ' + login.body.accessToken } });
assert(me.status === 200 && me.body.username === 'admin', '/me works with access token');

const meNoToken = await jsonFetch('/api/auth/me');
assert(meNoToken.status === 401, '/me without token is 401');

const refresh1 = await jsonFetch('/api/auth/refresh', {
  method: 'POST',
  body: JSON.stringify({ refreshToken: login.body.refreshToken }),
});
assert(refresh1.status === 200 && refresh1.body.refreshToken !== login.body.refreshToken, 'refresh rotates token');

const replayOld = await jsonFetch('/api/auth/refresh', {
  method: 'POST',
  body: JSON.stringify({ refreshToken: login.body.refreshToken }),
});
assert(replayOld.status === 401 && replayOld.body.code === 'INVALID_REFRESH_TOKEN', 'old refresh token rejected after rotation');

const logout = await jsonFetch('/api/auth/logout', {
  method: 'POST',
  body: JSON.stringify({ refreshToken: refresh1.body.refreshToken }),
});
assert(logout.status === 200, 'logout succeeds');

const afterLogout = await jsonFetch('/api/auth/refresh', {
  method: 'POST',
  body: JSON.stringify({ refreshToken: refresh1.body.refreshToken }),
});
assert(afterLogout.status === 401, 'refresh token rejected after logout');

console.log('ALL AUTH SMOKE TESTS PASSED');
