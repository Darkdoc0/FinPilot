/**
 * Deterministic money calculators. The AI assistant calls these as tools and must use their
 * numbers as-is; it never does this maths itself. Pure functions, no I/O.
 * All rates in and out are percentages (12 means 12%).
 */

const round = (n, dp = 2) => Math.round(n * 10 ** dp) / 10 ** dp;

class CalcInputError extends Error {}

function num(value, name, { min = 0, max = 1e12, integer = false, allowZero = false } = {}) {
  const n = Number(value);
  if (!Number.isFinite(n)) throw new CalcInputError(`${name} must be a number`);
  if (n < min || n > max || (!allowZero && n === 0)) throw new CalcInputError(`${name} is out of range`);
  if (integer && !Number.isInteger(n)) throw new CalcInputError(`${name} must be a whole number`);
  return n;
}

/** Net present value of periodic cash flows at rate r per period (flows[i] happens at period i). */
function npv(rate, flows) {
  return flows.reduce((sum, cf, i) => sum + cf / (1 + rate) ** i, 0);
}

/**
 * Internal rate of return per period, by bisection. Flows must change sign once
 * (money out first, money in later). Returns null when there is no rate in range.
 */
function irr(flows, lo = -0.99, hi = 10) {
  let fLo = npv(lo, flows);
  const fHi = npv(hi, flows);
  if (fLo * fHi > 0) return null;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    const fMid = npv(mid, flows);
    if (Math.abs(fMid) < 1e-9) return mid;
    if (fLo * fMid < 0) hi = mid;
    else {
      lo = mid;
      fLo = fMid;
    }
  }
  return (lo + hi) / 2;
}

/**
 * Real yearly return of an insurance/savings policy from its stated terms.
 * Premiums are paid for `premiumYears`; the maturity amount arrives at the end of `maturityAfterYears`.
 */
function policyReturn({ annualPremium, premiumYears, maturityAmount, maturityAfterYears, paidAtStartOfYear = true }) {
  const premium = num(annualPremium, 'annualPremium');
  const payYears = num(premiumYears, 'premiumYears', { max: 100, integer: true });
  const maturity = num(maturityAmount, 'maturityAmount');
  const term = maturityAfterYears === undefined ? payYears : num(maturityAfterYears, 'maturityAfterYears', { max: 100, integer: true });
  if (term < payYears) throw new CalcInputError('maturityAfterYears cannot be less than premiumYears');

  const flows = new Array(term + 1).fill(0);
  for (let y = 0; y < payYears; y++) flows[paidAtStartOfYear ? y : y + 1] -= premium;
  flows[term] += maturity;

  const r = irr(flows);
  const totalPaid = premium * payYears;
  return {
    yearlyReturnPct: r === null ? null : round(r * 100),
    totalPremiumsPaid: round(totalPaid),
    maturityAmount: round(maturity),
    gain: round(maturity - totalPaid),
    assumption: paidAtStartOfYear ? 'premiums paid at the start of each year' : 'premiums paid at the end of each year',
  };
}

/** Monthly EMI for a reducing-balance loan. */
function loanEmi({ principal, annualRatePct, months }) {
  const p = num(principal, 'principal');
  const rate = num(annualRatePct, 'annualRatePct', { max: 100, allowZero: true });
  const n = num(months, 'months', { max: 600, integer: true });
  const r = rate / 12 / 100;
  const emi = r === 0 ? p / n : (p * r * (1 + r) ** n) / ((1 + r) ** n - 1);
  return {
    emi: round(emi),
    totalPaid: round(emi * n),
    totalInterest: round(emi * n - p),
  };
}

/**
 * True cost of a loan, BNPL or "no-cost EMI": what you actually receive vs what you repay.
 * amountReceived = loan amount minus any upfront fees (processing fee, GST on fee, etc.).
 */
function loanTrueCost({ loanAmount, emi, months, upfrontFees = 0 }) {
  const amount = num(loanAmount, 'loanAmount');
  const payment = num(emi, 'emi');
  const n = num(months, 'months', { max: 600, integer: true });
  const fees = num(upfrontFees, 'upfrontFees', { allowZero: true });
  const received = amount - fees;
  if (received <= 0) throw new CalcInputError('upfrontFees must be less than loanAmount');

  const flows = [received, ...new Array(n).fill(-payment)];
  const monthly = irr(flows.map((f) => -f));
  const totalRepaid = payment * n;
  return {
    amountActuallyReceived: round(received),
    totalRepaid: round(totalRepaid),
    totalCost: round(totalRepaid - received),
    aprPct: monthly === null ? null : round(monthly * 12 * 100),
    effectiveAnnualRatePct: monthly === null ? null : round(((1 + monthly) ** 12 - 1) * 100),
  };
}

/** Cost of paying only the minimum due on a credit card, with no new spending. */
function cardMinimumDue({ balance, annualRatePct, minimumDuePct = 5, minimumDueFloor = 200 }) {
  let owed = num(balance, 'balance');
  const r = num(annualRatePct, 'annualRatePct', { max: 100 }) / 12 / 100;
  const pct = num(minimumDuePct, 'minimumDuePct', { max: 100 }) / 100;
  const floor = num(minimumDueFloor, 'minimumDueFloor', { allowZero: true });

  let months = 0;
  let interest = 0;
  const firstMinimum = Math.min(Math.max(floor, owed * (1 + r) * pct), owed * (1 + r));
  while (owed > 0.005 && months < 1200) {
    const monthInterest = owed * r;
    interest += monthInterest;
    owed += monthInterest;
    const pay = Math.min(Math.max(floor, owed * pct), owed);
    if (pay <= monthInterest) return { neverPaidOff: true, firstMinimumDue: round(firstMinimum) };
    owed -= pay;
    months++;
  }
  return {
    neverPaidOff: owed > 0.005,
    monthsToClear: months,
    yearsToClear: round(months / 12, 1),
    totalInterest: round(interest),
    totalPaid: round(num(balance, 'balance') + interest),
    firstMinimumDue: round(firstMinimum),
  };
}

/** Future value of a monthly SIP at a rate the user chooses (illustration, not a prediction). */
function sipFutureValue({ monthlyAmount, annualRatePct, years }) {
  const m = num(monthlyAmount, 'monthlyAmount');
  const rate = num(annualRatePct, 'annualRatePct', { max: 50, allowZero: true });
  const n = num(years, 'years', { max: 60 }) * 12;
  const r = rate / 12 / 100;
  const fv = r === 0 ? m * n : m * (((1 + r) ** n - 1) / r) * (1 + r);
  return {
    futureValue: round(fv),
    totalInvested: round(m * n),
    gain: round(fv - m * n),
    note: `illustration at an assumed ${rate}% a year; actual returns vary and are not guaranteed`,
  };
}

module.exports = { policyReturn, loanEmi, loanTrueCost, cardMinimumDue, sipFutureValue, irr, npv, CalcInputError };
