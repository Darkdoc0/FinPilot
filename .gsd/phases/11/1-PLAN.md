---
phase: 11
plan: 1
wave: 1
gap_closure: false
---

# Plan 11.1: Server Auth and Per-User Limits

## Objective
Every API call carries a Firebase ID token that the server verifies, so we know who is calling,
can rate-limit and later bill per user, and stop anonymous use of the Gemini key.

## Context
- .gsd/IMPLEMENTATION-PLAN.md (§2)
- server/index.js, server/package.json, server/.env.example
- src/utils/firebase.js, src/components/FinPilotAI.jsx, src/utils/marketApi.js

## Tasks

<task type="auto">
  <name>verifyAuth middleware with firebase-admin</name>
  <files>
    server/auth.js (new)
    server/index.js
    server/package.json
    server/.env.example
    server/test/auth.test.js (new)
  </files>
  <action>
    1. Add firebase-admin. Initialise from FIREBASE_SERVICE_ACCOUNT (base64 JSON env var).
    2. `verifyAuth(req,res,next)`: read `Authorization: Bearer <token>`, `admin.auth().verifyIdToken(token, true)`,
       set `req.uid`; 401 `{error:'Sign in required'}` on missing/invalid/revoked token.
    3. Apply to /api/chat (and future /api/account, /api/billing, /api/opinion). Keep /api/health public.
    4. Change rate limiter key from IP to `req.uid` for authed routes (IP stays for public ones).
    5. Add node:test tests with verifyIdToken stubbed: no header → 401, bad token → 401, good → next().
    AVOID: decoding the JWT yourself — always use verifyIdToken (checks signature, expiry, audience).
  </action>
  <verify>cd server && node --test test/</verify>
  <done>Unauthenticated POST /api/chat → 401; authenticated → 200; tests pass.</done>
</task>

<task type="auto">
  <name>Client API wrapper that attaches the ID token</name>
  <files>
    src/utils/api.js (new)
    src/utils/api.test.js (new)
    src/components/FinPilotAI.jsx
    src/utils/marketApi.js
  </files>
  <action>
    1. `apiFetch(path, options)`: base URL from VITE_BACKEND_URL, adds `Authorization` from
       `auth.currentUser.getIdToken()` when signed in, JSON helpers, maps 401 → throws `AuthRequiredError`,
       429 → `RateLimitedError` with Retry-After.
    2. Replace raw fetch calls to our backend. FinPilotAI shows "Sign in to use the assistant" on AuthRequiredError.
    3. Unit-test the wrapper with a mocked fetch and mocked auth.
  </action>
  <verify>npm test -- api</verify>
  <done>No direct `fetch(\`${backendUrl}` calls remain; assistant works signed in and prompts sign-in when signed out.</done>
</task>

<task type="auto">
  <name>Daily AI quota per user</name>
  <files>server/quota.js (new), server/index.js, server/test/quota.test.js (new)</files>
  <action>
    Count AI calls per uid per IST day in Firestore `usage/{uid}_{yyyy-mm-dd}` with a transaction
    (`FieldValue.increment`). Limit from env AI_DAILY_LIMIT_FREE (default 10). Over limit → 429
    `{error:'Daily assistant limit reached', resetsAt}`. Plan-based limits plug in at Phase 15.
  </action>
  <verify>cd server && node --test test/</verify>
  <done>11th call in a day returns 429 for a free user.</done>
</task>

## Must-Haves
- [ ] No Gemini call can be made without a verified Firebase user
- [ ] Limits are per user, not per IP, on authed routes

## Success Criteria
- [ ] All tasks verified passing
- [ ] No regressions in tests
