# SPEC.md — Project Specification (v3: "The money copilot that's only on your side")

> **Status**: `FINALIZED`
> **Supersedes**: v1/v2 spec (see git history). Finalized 2026-11-30.

## Vision
FinPilot is a mobile-first money copilot for India. It tells users what to do with every salary,
protects them from bad financial products, and **never sells them a financial product**.
It earns only from subscriptions, so it can say what conflicted apps can't.

## Positioning
- **One-liner**: "Your money's co-pilot. Never its salesman."
- **Core promise**: Know what to do with every rupee — and what never to sign.
- **Launch segment**: salaried first-job earners, 22–30. **First expansion**: freelancers / irregular income.

## The three pillars
1. **Salary Day Autopilot** (habit) — on salary day, build the month plan: bills & EMIs reserved,
   goals funded, card dues planned → one daily safe-to-spend number with nudges.
2. **Second Opinion** (differentiator) — analyse an insurance policy, loan/BNPL offer, credit-card
   statement or "guaranteed returns" message: true cost, real return (IRR), lock-ins, red flags.
   Facts and calculations only — never "buy/sell X".
3. **No-Conflict Pledge** (moat) — revenue only from subscriptions. No commissions, no lending
   referrals, no data sale. Published in-app ("How we make money").

## Goals
1. Daily safe-to-spend driven by real transactions, not onboarding estimates.
2. Bills, subscriptions and card-due tracking with reminders.
3. Second Opinion v1 for endowment/ULIP policies, loans/BNPL, credit-card minimum-due, scam messages.
4. Net worth + Portfolio X-ray from user-owned data (CAS upload, manual assets).
5. Educational AI assistant with hard guardrails.
6. Freemium SaaS: Free / Pro / Family plans via Razorpay; B2B pilots later.

## Compliance boundaries (non-negotiable)
- **No personalised investment advice** and **no buy/sell/target calls** on specific securities
  (SEBI IA / RA regulations). No mapping of risk profile → specific securities.
- **No commissions** of any kind (pledge + avoids distribution/advice conflict).
- Paper trading is labelled virtual/educational everywhere.
- Second Opinion outputs are factual analyses of terms the user supplies, with disclaimers.
- AI assistant refuses buy/sell/"which fund" questions and redirects to education.
- DPDP Act: explicit consent, privacy policy, deletion, grievance contact.
- Account Aggregator only via a regulated partner; uploads (statements, CAS) first.
- All of the above to be reviewed by a SEBI/fintech lawyer before public launch.

## Non-Goals
- Real-money trading, custody, order execution.
- Selling or distributing MFs, insurance, loans or cards.
- Stock tips, research reports, return guarantees.
- Licensed advice in-house (later: referral to SEBI-registered advisers only).

## Users & problems
| Problem | Pillar |
|---|---|
| Salary disappears by the 20th | Salary Day Autopilot |
| Missed card dues, forgotten subscriptions | Bills hub |
| Mis-sold policies, costly loans, scams | Second Opinion |
| Money scattered across apps | Net worth + CAS import |
| Tax scramble in March | Tax copilot (later) |
| Irregular freelance income | Freelancer mode (later) |

## Constraints
- Technical: React PWA (Vite), Node/Express backend, Firebase Auth + Firestore, Gemini for AI.
- Server must not trust the client: auth tokens verified, rate limits, strict CORS.
- UI: 4 themes, reduced-motion support, Indian number formatting.

## Success criteria (beta)
- [ ] 100 beta users; ≥40% return on their next salary day.
- [ ] ≥30% of beta users run at least one Second Opinion; ≥10% share a result.
- [ ] Zero compliance-boundary violations in AI red-team test set.
- [ ] ≥3% free → Pro conversion within 60 days of paid launch.
