const test = require('node:test');
const assert = require('node:assert/strict');
const { declarations, runTool } = require('../lib/aiTools');

test('every tool is declared with a name, description and object parameters', () => {
  assert.equal(declarations.length, 5);
  for (const d of declarations) {
    assert.equal(d.type, 'function');
    assert.match(d.name, /^[a-z_]+$/);
    assert.ok(d.description.length > 10);
    assert.equal(d.parameters.type, 'object');
  }
});

test('runTool returns calculator results', () => {
  const { isError, result } = runTool('policy_return', { annualPremium: 50000, premiumYears: 20, maturityAmount: 1500000 });
  assert.equal(isError, false);
  assert.equal(result.yearlyReturnPct, 3.72);
});

test('runTool turns bad input and unknown tools into errors instead of throwing', () => {
  assert.deepEqual(runTool('loan_emi', { principal: 'abc', annualRatePct: 12, months: 12 }), {
    isError: true,
    result: { error: 'principal must be a number' },
  });
  assert.equal(runTool('delete_everything', {}).isError, true);
  assert.equal(runTool('loan_emi', undefined).isError, true);
});
