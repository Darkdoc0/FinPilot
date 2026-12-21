const test = require('node:test');
const assert = require('node:assert/strict');
const { createDailyQuota, memoryStore, istDay, nextIstMidnight } = require('../lib/quota');
const { fakeReq, run } = require('./helpers');

test('IST day boundaries', () => {
  // 18:29 UTC = 23:59 IST, still the same day; 18:30 UTC = midnight IST, next day
  assert.equal(istDay(Date.parse('2026-12-22T18:29:00Z')), '2026-12-22');
  assert.equal(istDay(Date.parse('2026-12-22T18:30:00Z')), '2026-12-23');
  assert.equal(nextIstMidnight(Date.parse('2026-12-22T10:00:00Z')), '2026-12-22T18:30:00.000Z');
});

test('11th call in a day is refused for a free user; others are unaffected', async () => {
  const quota = createDailyQuota({ store: memoryStore(), limitFor: () => 10, now: () => Date.parse('2026-12-22T10:00:00Z') });
  for (let i = 0; i < 10; i++) {
    assert.equal((await run(quota, fakeReq({ uid: 'a' }))).nextCalled, true, `call ${i + 1}`);
  }
  const blocked = await run(quota, fakeReq({ uid: 'a' }));
  assert.equal(blocked.nextCalled, false);
  assert.equal(blocked.res.statusCode, 429);
  assert.equal(blocked.res.body.resetsAt, '2026-12-22T18:30:00.000Z');
  assert.equal((await run(quota, fakeReq({ uid: 'b' }))).nextCalled, true);
});

test('the count resets on the next IST day', async () => {
  let now = Date.parse('2026-12-22T18:00:00Z');
  const quota = createDailyQuota({ store: memoryStore(), limitFor: () => 1, now: () => now });
  assert.equal((await run(quota, fakeReq({ uid: 'a' }))).nextCalled, true);
  assert.equal((await run(quota, fakeReq({ uid: 'a' }))).nextCalled, false);
  now = Date.parse('2026-12-22T18:31:00Z');
  assert.equal((await run(quota, fakeReq({ uid: 'a' }))).nextCalled, true);
});

test('store failure → 503, never an unlimited pass', async () => {
  const quota = createDailyQuota({ store: { increment: async () => { throw new Error('down'); } }, limitFor: () => 10 });
  const orig = console.error;
  console.error = () => {};
  const { res, nextCalled } = await run(quota, fakeReq({ uid: 'a' }));
  console.error = orig;
  assert.equal(res.statusCode, 503);
  assert.equal(nextCalled, false);
});
