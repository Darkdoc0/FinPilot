/** Minimal Express-like req/res doubles for middleware tests. */
function fakeReq({ headers = {}, uid } = {}) {
  const lower = Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]));
  return { uid, get: (name) => lower[name.toLowerCase()] };
}

function fakeRes() {
  const res = { statusCode: 200, body: undefined };
  res.status = (code) => ((res.statusCode = code), res);
  res.json = (body) => ((res.body = body), res);
  return res;
}

/** Runs one middleware; resolves to { res, nextCalled, req }. */
async function run(middleware, req) {
  const res = fakeRes();
  let nextCalled = false;
  await middleware(req, res, () => {
    nextCalled = true;
  });
  return { req, res, nextCalled };
}

module.exports = { fakeReq, fakeRes, run };
