---
phase: 11
plan: 3
wave: 2
gap_closure: false
---

# Plan 11.3: Legal Pages, Consent, Data Export and Account Deletion (DPDP)

## Objective
Meet the DPDP Act basics before any real user data is collected: clear notice, recorded consent,
a grievance contact, and self-serve export and deletion.

## Context
- .gsd/SPEC.md (Compliance boundaries)
- src/components/Onboarding.jsx, src/components/Profile.jsx
- server/index.js, server/auth.js (from 11.1)

## Tasks

<task type="auto">
  <name>Privacy, Terms and Disclaimer pages</name>
  <files>
    src/components/legal/Privacy.jsx (new)
    src/components/legal/Terms.jsx (new)
    src/components/legal/Disclaimer.jsx (new)
    src/legal/version.js (new)
    src/components/Profile.jsx
  </files>
  <action>
    Draft plain-language pages: what data we collect and why, processors (Firebase, Google Gemini,
    Sentry, PostHog, Razorpay), retention, user rights, grievance officer contact, not-investment-advice
    disclaimer, the No-Conflict Pledge. Export LEGAL_VERSION. Link from Profile and onboarding.
    Mark drafts "pending legal review" until the Track B lawyer signs off.
  </action>
  <verify>npm test && npm run build; screenshot of each page</verify>
  <done>Pages reachable signed-in and signed-out.</done>
</task>

<task type="auto">
  <name>Consent step in onboarding</name>
  <files>src/components/Onboarding.jsx, src/components/Onboarding.test.jsx</files>
  <action>
    Final step: unticked checkbox "I agree to the Privacy Policy and Terms" (required) and a separate
    optional "Help improve FinPilot with anonymous usage analytics" (controls PostHog in 11.4).
    Store `consent: {version, acceptedAt, analytics}` on users/{uid}. If LEGAL_VERSION changes, re-ask on next open.
  </action>
  <verify>npm test -- Onboarding</verify>
  <done>Cannot finish onboarding without agreeing; consent saved with version.</done>
</task>

<task type="auto">
  <name>Export and delete account</name>
  <files>server/account.js (new), server/index.js, server/test/account.test.js (new), src/components/Profile.jsx</files>
  <action>
    GET /api/account/export (verifyAuth) → JSON of users/{uid} and all sub-collections, as a download.
    DELETE /api/account (verifyAuth, requires recent sign-in: auth_time within 5 min) →
    `firestore.recursiveDelete(users/{uid})`, delete usage docs, cancel Razorpay subscription (Phase 15 hook),
    `admin.auth().deleteUser(uid)`. Profile gets "Download my data" and "Delete account" (typed confirmation).
  </action>
  <verify>cd server && node --test test/; manual run on a test account in the emulator</verify>
  <done>After delete, the user's docs and auth record are gone; export contains every collection.</done>
</task>

## Must-Haves
- [ ] Consent recorded with policy version before data collection
- [ ] User can export and delete everything without contacting us

## Success Criteria
- [ ] All tasks verified passing
- [ ] No regressions in tests
