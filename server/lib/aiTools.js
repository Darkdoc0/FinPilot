/**
 * Calculator tools exposed to the AI assistant. The model fills in the inputs; our tested code
 * in ./finance does the maths, so every figure the assistant states comes from here.
 */
const finance = require('./finance');

const number = (description) => ({ type: 'number', description });
const integer = (description) => ({ type: 'integer', description });

const TOOLS = [
  {
    name: 'policy_return',
    run: finance.policyReturn,
    description:
      'Real yearly return (IRR) of an insurance, endowment, money-back or savings policy from its premiums and maturity amount.',
    parameters: {
      type: 'object',
      properties: {
        annualPremium: number('Premium paid each year, in rupees'),
        premiumYears: integer('Number of years premiums are paid'),
        maturityAmount: number('Amount received at maturity, in rupees'),
        maturityAfterYears: integer('Years from the first premium until maturity; defaults to premiumYears'),
        paidAtStartOfYear: { type: 'boolean', description: 'True if premiums are paid at the start of each year (usual for policies)' },
      },
      required: ['annualPremium', 'premiumYears', 'maturityAmount'],
    },
  },
  {
    name: 'loan_emi',
    run: finance.loanEmi,
    description: 'Monthly EMI, total interest and total repaid for a reducing-balance loan.',
    parameters: {
      type: 'object',
      properties: {
        principal: number('Loan amount in rupees'),
        annualRatePct: number('Yearly interest rate in percent, e.g. 12'),
        months: integer('Loan tenure in months'),
      },
      required: ['principal', 'annualRatePct', 'months'],
    },
  },
  {
    name: 'loan_true_cost',
    run: finance.loanTrueCost,
    description:
      'True cost and APR of a loan, BNPL plan or "no-cost EMI", counting upfront fees: compares what you actually receive with what you repay.',
    parameters: {
      type: 'object',
      properties: {
        loanAmount: number('Loan or purchase amount in rupees'),
        emi: number('Monthly instalment in rupees'),
        months: integer('Number of instalments'),
        upfrontFees: number('Processing fee and other upfront charges in rupees, including GST on them'),
      },
      required: ['loanAmount', 'emi', 'months'],
    },
  },
  {
    name: 'card_minimum_due',
    run: finance.cardMinimumDue,
    description: 'How long it takes and how much interest is paid if only the credit-card minimum due is paid each month.',
    parameters: {
      type: 'object',
      properties: {
        balance: number('Outstanding card balance in rupees'),
        annualRatePct: number('Card interest rate per year in percent (Indian cards are often 36–48)'),
        minimumDuePct: number('Minimum due as percent of balance; default 5'),
        minimumDueFloor: number('Smallest minimum due in rupees; default 200'),
      },
      required: ['balance', 'annualRatePct'],
    },
  },
  {
    name: 'sip_future_value',
    run: finance.sipFutureValue,
    description: 'Illustrative future value of a monthly SIP at a yearly rate the user chooses. Not a prediction.',
    parameters: {
      type: 'object',
      properties: {
        monthlyAmount: number('Monthly SIP amount in rupees'),
        annualRatePct: number('Assumed yearly return in percent, chosen by the user'),
        years: number('Number of years'),
      },
      required: ['monthlyAmount', 'annualRatePct', 'years'],
    },
  },
];

const BY_NAME = new Map(TOOLS.map((t) => [t.name, t]));

/** Tool declarations in the shape the Gemini Interactions API expects. */
const declarations = TOOLS.map(({ name, description, parameters }) => ({ type: 'function', name, description, parameters }));

/** Run one tool call from the model. Never throws: errors go back to the model as data. */
function runTool(name, args) {
  const tool = BY_NAME.get(name);
  if (!tool) return { isError: true, result: { error: `Unknown tool ${name}` } };
  try {
    return { isError: false, result: tool.run(args || {}) };
  } catch (err) {
    if (err instanceof finance.CalcInputError) return { isError: true, result: { error: err.message } };
    console.error(`Tool ${name} failed:`, err);
    return { isError: true, result: { error: 'Calculation failed' } };
  }
}

module.exports = { declarations, runTool };
