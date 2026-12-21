# ROADMAP.md

> **Current Milestone**: v3.0 — Money Copilot SaaS
> **Current Phase**: 10 (Compliance & Security Hardening)

---

## Milestones v1.0 & v2.0 — ✅ Complete (Phases 1–8)
Foundation, budgeting, market data, paper portfolio, Gemini AI, Firebase sync. See git history.

Phase 9 (Setu AA) is **superseded**: AA requires a regulated partner. Statement/CAS uploads come
first (Phase 14); AA moves to Later.

---

## Milestone v3.0 — Money Copilot SaaS

Two tracks run in parallel. **Track A** is code. **Track B** is validation and business work
(done by the founder) and gates the paid launch.

### Track A — Product

#### Phase 10: Compliance & Security Hardening
**Status**: 🔄 In progress
**Objective**: Remove everything that crosses the SEBI line and close the open security holes.
- [x] Remove risk-profile → stock suggestions from Invest; neutral "Explore" list + disclaimers
- [x] AI guardrails: educator role, refuse buy/sell/which-fund, profile passed as sanitised data
- [x] Server: CORS allowlist, rate limiting, body/message size caps, no internal errors leaked
- [x] Goals storage moved into `storage.js` and synced to cloud
- [x] AI red-team test set (prompts that must be refused) — `server/redteam/`
- [x] Run `npm run redteam` and review answers — compliance PASS; IRR maths wrong (see server/redteam/results-2026-12.md)
- [x] Fix AI maths: calculators in `server/lib/finance.js` exposed as Gemini tools; re-run all 21 checks PASS
- [ ] Set `ALLOWED_ORIGINS` to the production front-end URL on the deployed server

#### Phase 11: Platform Foundation
**Objective**: Make it a real multi-device SaaS backend.
- [x] Verify Firebase ID tokens on /api/chat (future account/billing routes reuse verifyAuth); per-user rate limit + daily AI quota (Plan 11.1). /api/stocks stays public for Learn mode. Needs FIREBASE_SERVICE_ACCOUNT on the deployed server.
- [ ] Firestore as source of truth (local cache for offline); conflict-safe sync via timestamps
- [ ] Legal pages: Privacy (DPDP), Terms, disclaimers, grievance contact; consent at onboarding
- [ ] Account deletion + data export
- [ ] Error boundary, Sentry, product analytics (PostHog), CI (lint + test + build)
- [ ] Edit profile after onboarding

#### Phase 12: Salary Day Autopilot ⭐
**Objective**: The daily habit loop.
- [ ] Salary setup (amount, pay day, variable-income flag)
- [ ] Recurring bills/EMIs/subscriptions + credit-card due dates
- [ ] Month plan generated on salary day: reserve bills → fund goals → safe-to-spend
- [ ] Daily safe-to-spend from actual transactions; pace vs plan
- [ ] Reminders (web push / local notifications) for dues and overspend
- [ ] Statement import (CSV/PDF) with auto-categorisation

#### Phase 13: Second Opinion v1 ⭐
**Objective**: The differentiator.
- [ ] Deterministic calculators: policy IRR, loan/BNPL effective APR, card minimum-due cost
- [ ] Gemini extraction of terms from pasted text / uploaded PDF → calculator inputs (user confirms)
- [ ] Red-flag checker for "guaranteed return" / scam messages
- [ ] Shareable result card (no personal data)
- [ ] Every output factual + disclaimer; legal review of wording

#### Phase 14: Wealth Visibility
- [ ] CAS (CAMS/KFintech) PDF import → mutual fund holdings
- [ ] Manual assets: EPF, FD, gold, property, policies → net worth
- [ ] Portfolio X-ray: allocation, expense ratio, overlap, XIRR vs user's own target
- [ ] Paper trading kept as "Learn" mode

#### Phase 15: Monetisation & Launch
- [ ] Plans: Free / Pro (₹99–149/mo, ₹999/yr) / Family (₹1,499/yr); Razorpay Subscriptions
- [ ] Feature gating + "How we make money" pledge page
- [ ] PWA icons, code splitting, Play Store via TWA
- [ ] Landing page + referral loop from Second Opinion shares

#### Later (post-launch)
- Freelancer mode (income smoothing, 44ADA, advance tax) · Tax copilot (old vs new regime, 80C/80D)
- Family/household budgets · Account Aggregator via regulated partner
- B2B: employer wellness, white-label for SEBI-registered advisers · RIA referral marketplace

### Track B — Validation & Business (founder)
- [ ] **Week 1–2**: 20 user interviews ("last financial product you regret")
- [ ] **Week 2**: Landing page test — Autopilot vs Second Opinion messaging, waitlist
- [ ] **Week 2–5**: Concierge Second Opinion for 50 people over WhatsApp
- [ ] **Week 4**: Lawyer review of compliance boundaries + Second Opinion wording
- [ ] **Week 6**: Company setup, GST, Razorpay account, privacy/grievance contacts
- [ ] **Week 8–10**: Private beta (100 users) → paid launch decision

## Indicative timeline
| Weeks | Track A | Track B |
|---|---|---|
| 1 | Phase 10 | Interviews |
| 2–3 | Phase 11 | Landing page, concierge starts |
| 4–6 | Phase 12 | Lawyer review |
| 6–8 | Phase 13 | Company + payments setup |
| 8–10 | Phase 14 + beta | Private beta |
| 10–12 | Phase 15 | Paid launch |
