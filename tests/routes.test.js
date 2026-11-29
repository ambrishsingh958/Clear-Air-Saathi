import test from 'node:test';
import assert from 'node:assert/strict';
import { createRateLimiter } from '../server/middleware/rateLimit.js';
import { resolveCallerId } from '../server/middleware/auth.js';
import { signSessionToken, toPublicUser } from '../server/utils/security.js';

test('toPublicUser strips private blockedUsers and mutedUsers lists', () => {
  const full = {
    id: 'u-1',
    username: 'test',
    displayName: 'Test',
    blockedUsers: ['u-2'],
    mutedUsers: ['u-3'],
  };
  const pub = toPublicUser(full);
  assert.equal(pub.id, 'u-1');
  assert.equal('blockedUsers' in pub, false);
  assert.equal('mutedUsers' in pub, false);
});

test('resolveCallerId verifies Bearer token and rejects tampered tokens', () => {
  const token = signSessionToken('u-meera');
  assert.equal(
    resolveCallerId({ headers: { authorization: `Bearer ${token}` } }),
    'u-meera'
  );
  assert.equal(
    resolveCallerId({ headers: { authorization: 'Bearer invalid.token' } }),
    null
  );
  assert.equal(
    resolveCallerId({ headers: { 'x-saathi-user': 'u-metro' } }),
    'u-metro'
  );
});

test('createRateLimiter enforces max requests per window and returns 429', () => {
  const limiter = createRateLimiter({ windowMs: 60_000, max: 2, message: 'Rate limited' });
  let nextCalls = 0;
  let statusCode = 200;
  let body = null;

  const req = { ip: '127.0.0.1', baseUrl: '/api', path: '/chat' };
  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(payload) {
      body = payload;
      return this;
    },
  };

  limiter(req, res, () => { nextCalls += 1; });
  limiter(req, res, () => { nextCalls += 1; });
  limiter(req, res, () => { nextCalls += 1; });

  assert.equal(nextCalls, 2);
  assert.equal(statusCode, 429);
  assert.equal(body.error, 'Rate limited');
});
