# Phase 10 Plan: Compliance & Security Hardening

## 1. Remove advice-like features (Invest)
- Drop RISK_SECTORS mapping and "Suggested for your risk profile".
- Replace with a neutral "Explore" list (no ordering by user profile) + educational disclaimer.
- Verify: test asserts no "Suggested" heading renders.

## 2. AI guardrails (server)
- Rewrite system instruction: educator role, explicit refusals (buy/sell/hold, which fund/stock,
  return predictions, tips), redirect to how-to-evaluate education.
- Pass profile as sanitised JSON data (name stripped to letters/spaces, 40 chars; numbers coerced;
  enums whitelisted). Fix wrong field names (riskProfile, emergencyFundStatus).
- Verify: red-team prompt list in server/redteam-prompts.json for manual/automated runs.

## 3. Server hardening
- CORS allowlist from ALLOWED_ORIGINS env (defaults to local dev).
- In-memory rate limiter (per IP) on /api/chat and /api/stocks.
- express.json body limit; message length cap; generic error responses.
- Verify: node script hitting endpoints (413/429/400 responses).

## 4. Goals sync
- Move getGoals/saveGoals into utils/storage.js; saveGoals calls syncToCloud.
- Verify: tests pass; cloudSync payload already includes goals.
