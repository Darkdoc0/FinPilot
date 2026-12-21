const test = require('node:test');
const assert = require('node:assert/strict');
const { createVerifyAuth } = require('../lib/auth');
const { fakeReq, run } = require('./helpers');

const GOOD = 'header.payload.signature-that-is-long-enough';
const verifyIdToken = async (token) => {
  if (token === GOOD) return { uid: 'user-1', auth_time: 1700000000 };
  throw new Error('invalid');
};
const verifyAuth = createVerifyAuth({ verifyIdToken });

test('no Authorization header → 401', async () => {
  const { res, nextCalled } = await run(verifyAuth, fakeReq());
  assert.equal(res.statusCode, 401);
  assert.equal(nextCalled, false);
});

test('malformed header → 401 without calling Firebase', async () => {
  let called = false;
  const mw = createVerifyAuth({ verifyIdToken: async () => ((called = true), { uid: 'x' }) });
  const { res } = await run(mw, fakeReq({ headers: { Authorization: 'Basic abc' } }));
  assert.equal(res.statusCode, 401);
  assert.equal(called, false);
});

test('invalid or revoked token → 401', async () => {
  const { res, nextCalled } = await run(verifyAuth, fakeReq({ headers: { Authorization: 'Bearer not-a-valid-token-at-all-xx' } }));
  assert.equal(res.statusCode, 401);
  assert.equal(nextCalled, false);
});

test('valid token → next() with req.uid set', async () => {
  const { req, nextCalled } = await run(verifyAuth, fakeReq({ headers: { Authorization: `Bearer ${GOOD}` } }));
  assert.equal(nextCalled, true);
  assert.equal(req.uid, 'user-1');
  assert.equal(req.authTime, 1700000000);
});

test('no Firebase configured → 503, not an open door', async () => {
  const { res, nextCalled } = await run(createVerifyAuth({ verifyIdToken: null }), fakeReq({ headers: { Authorization: `Bearer ${GOOD}` } }));
  assert.equal(res.statusCode, 503);
  assert.equal(nextCalled, false);
});

test('dev bypass works locally and is refused in production', async () => {
  const { req, nextCalled } = await run(createVerifyAuth({ verifyIdToken: null, devBypassUid: 'local-dev-user' }), fakeReq());
  assert.equal(nextCalled, true);
  assert.equal(req.uid, 'local-dev-user');
  assert.throws(() => createVerifyAuth({ verifyIdToken: null, devBypassUid: 'x', isProduction: true }));
});
