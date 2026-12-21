# STATE.md

> **Current Status**: Milestone v3.0 — Phase 10 (Compliance & Security Hardening) in progress.

## Project Memory
- v1.0 and v2.0 (Phases 1–8) complete. Phase 9 (Setu AA) superseded.
- 2026-11-30: UI/animation overhaul shipped (design system in src/index.css, ui/ primitives: Sheet, Toast, AnimatedNumber).
- 2026-11-30: Spec v3 finalized — Salary Day Autopilot, Second Opinion, No-Conflict Pledge.
- Track B (validation, lawyer review) gates paid launch — see ROADMAP.
- 2026-12-11: Implementation plan written — .gsd/IMPLEMENTATION-PLAN.md; executable plans in phases/10/2-PLAN.md and phases/11/1–5-PLAN.md. Next: Plan 10.2.
- 2026-12-21: AI maths fixed — tested calculators as Gemini tools (server/lib/). Phase 10 left: production ALLOWED_ORIGINS, then commit.
- 2026-12-22: Plan 11.1 done — server verifies Firebase ID tokens (server/lib/auth.js), per-user rate limit, daily AI quota per IST day (server/lib/quota.js), client apiFetch wrapper (src/utils/api.js). Deploy needs FIREBASE_SERVICE_ACCOUNT. Next: Plan 11.4 (wave 1) then 11.2.
