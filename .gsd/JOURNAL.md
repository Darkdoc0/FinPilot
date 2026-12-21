# JOURNAL.md

## 2026-10-08
- Project FinPilot initialized.
- Captured deep requirements for the PWA containing Home, Transactions, Plan, Invest, Goals, and FinPilot AI.
- Defined boundaries for the first release (no real-money trading, delayed/seeded data).

## 2026-11-30
- Spec v3 finalized: money copilot (Salary Day Autopilot, Second Opinion, No-Conflict Pledge). Roadmap v3.0 with Track A (product) and Track B (validation/business).
- Phase 10 executed: removed risk-profile stock suggestions; AI system prompt rewritten with hard refusal rules and sanitised profile data (fixed wrong field names riskProfile/emergencyFundStatus); CORS allowlist, per-IP rate limits, 20kb body cap, 1000-char messages, symbol validation, generic errors; goals synced to cloud.
- Verification: 9/9 server rejection-path checks pass (scratch script); 15/15 frontend tests; build OK.
- Open: run red-team against live Gemini; set ALLOWED_ORIGINS in production.

