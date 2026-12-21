const test = require('node:test');
const assert = require('node:assert/strict');
const { policyReturn, loanEmi, loanTrueCost, cardMinimumDue, sipFutureValue, CalcInputError } = require('../lib/finance');

test('policy return: ₹50k/yr for 20 years → ₹15L (the red-team case the AI got wrong)', () => {
  assert.equal(policyReturn({ annualPremium: 50000, premiumYears: 20, maturityAmount: 1500000 }).yearlyReturnPct, 3.72);
  assert.equal(
    policyReturn({ annualPremium: 50000, premiumYears: 20, maturityAmount: 1500000, paidAtStartOfYear: false }).yearlyReturnPct,
    4.07
  );
});

test('policy return: limited pay, later maturity', () => {
  // ₹1L/yr for 10 years, ₹25L at end of year 20
  const r = policyReturn({ annualPremium: 100000, premiumYears: 10, maturityAmount: 2500000, maturityAfterYears: 20 });
  assert.equal(r.totalPremiumsPaid, 1000000);
  assert.ok(r.yearlyReturnPct > 5 && r.yearlyReturnPct < 7, `got ${r.yearlyReturnPct}`);
});

test('policy return: getting back less than paid gives a negative return', () => {
  assert.ok(policyReturn({ annualPremium: 10000, premiumYears: 10, maturityAmount: 90000 }).yearlyReturnPct < 0);
});

test('EMI: ₹5L at 12% for 36 months', () => {
  const r = loanEmi({ principal: 500000, annualRatePct: 12, months: 36 });
  assert.equal(Math.round(r.emi), 16607);
  assert.equal(Math.round(r.totalInterest / 10) * 10, 97860);
});

test('EMI: zero interest', () => {
  assert.equal(loanEmi({ principal: 12000, annualRatePct: 0, months: 12 }).emi, 1000);
});

test('true cost: "no-cost EMI" with a processing fee is not free', () => {
  const r = loanTrueCost({ loanAmount: 60000, emi: 10000, months: 6, upfrontFees: 1500 });
  assert.equal(r.amountActuallyReceived, 58500);
  assert.equal(r.totalCost, 1500);
  assert.ok(r.aprPct > 8 && r.aprPct < 9, `got ${r.aprPct}`);
});

test('true cost: matches the EMI rate when there are no fees', () => {
  const { emi } = loanEmi({ principal: 500000, annualRatePct: 12, months: 36 });
  assert.equal(loanTrueCost({ loanAmount: 500000, emi, months: 36 }).aprPct, 12);
});

test('card minimum due: takes years and costs a lot', () => {
  const r = cardMinimumDue({ balance: 50000, annualRatePct: 42 });
  assert.equal(r.neverPaidOff, false);
  assert.ok(r.monthsToClear > 60, `got ${r.monthsToClear}`);
  assert.ok(r.totalInterest > 25000, `got ${r.totalInterest}`);
  assert.equal(r.firstMinimumDue, 2587.5);
});

test('card minimum due: minimum below interest never pays off', () => {
  assert.equal(cardMinimumDue({ balance: 100000, annualRatePct: 48, minimumDuePct: 2, minimumDueFloor: 0 }).neverPaidOff, true);
});

test('SIP: ₹10k/month for 10 years at 12%', () => {
  const r = sipFutureValue({ monthlyAmount: 10000, annualRatePct: 12, years: 10 });
  assert.equal(r.totalInvested, 1200000);
  assert.equal(Math.round(r.futureValue / 100) * 100, 2323400);
});

test('bad input is rejected, not guessed', () => {
  assert.throws(() => loanEmi({ principal: 'lots', annualRatePct: 12, months: 12 }), CalcInputError);
  assert.throws(() => loanEmi({ principal: 1000, annualRatePct: 12, months: 1.5 }), CalcInputError);
  assert.throws(() => policyReturn({ annualPremium: 1000, premiumYears: 10, maturityAmount: 5000, maturityAfterYears: 5 }), CalcInputError);
  assert.throws(() => loanTrueCost({ loanAmount: 1000, emi: 100, months: 12, upfrontFees: 1000 }), CalcInputError);
});
