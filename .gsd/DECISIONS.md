# DECISIONS.md

## Log
| Date | Decision | Rationale | Status |
|------|----------|-----------|--------|
| 2026-10-08 | Initialized React PWA architecture | Best fit for offline shell, fast UI, and mobile-first requirement | Accepted |
| 2026-10-08 | Excluded real money/brokerages from v1 | Validation of product experience without regulatory/advisory blockers | Accepted |
| 2026-11-30 | Repositioned as "money copilot that's only on your side" (v3 spec) | Unregulated core (budgeting, bills, product analysis) avoids SEBI IA/RA licensing; no-conflict model is a moat product-selling competitors can't copy | Accepted |
| 2026-11-30 | Revenue from subscriptions only; no commissions ever | Protects the No-Conflict Pledge, the core moat | Accepted |
| 2026-11-30 | Removed risk-profile → stock suggestions | Personalised security suggestions = investment advice requiring SEBI registration | Accepted |
| 2026-11-30 | Setu AA deferred; uploads (statements/CAS) first | AA data access requires a regulated partner | Accepted |
| 2026-12-11 | Firestore (per-record sub-collections + built-in offline cache) is the source of truth; drop localStorage blob sync | Whole-blob last-write-wins loses data across devices and hits the 1 MiB doc limit | Accepted |
| 2026-12-11 | Sign-in required beyond first guest session; server verifies Firebase ID tokens | Needed for per-user AI quota, billing and DPDP rights | Accepted |
| 2026-12-11 | Entitlements stored server-write-only at users/{uid}/private/billing | Client cannot grant itself Pro | Accepted |
| 2026-12-11 | Money maths are tested pure functions in src/lib; AI only extracts inputs | Correctness and compliance: AI never produces the final numbers | Accepted |
