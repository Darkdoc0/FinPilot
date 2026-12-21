---
phase: 11
plan: 4
wave: 1
gap_closure: false
---

# Plan 11.4: Error Boundary, Sentry, PostHog, CI

## Objective
See crashes and usage in production and stop broken code from merging.

## Context
- src/main.jsx, src/App.jsx, package.json, vite.config.js, server/index.js

## Tasks

<task type="auto">
  <name>Error boundary and Sentry</name>
  <files>src/components/ui/ErrorBoundary.jsx (new), src/main.jsx, src/utils/monitoring.js (new), server/index.js, package.json, server/package.json</files>
  <action>
    @sentry/react on the client (only when VITE_SENTRY_DSN set), @sentry/node on the server.
    `sendDefaultPii: false`; beforeSend strips amounts, notes and names from breadcrumbs/extra.
    ErrorBoundary shows a friendly "Something went wrong — reload" screen and reports the error.
  </action>
  <verify>npm test && npm run build; throw in a test component → boundary renders</verify>
  <done>Errors reach Sentry with no financial data in the event.</done>
</task>

<task type="auto">
  <name>PostHog product analytics behind consent</name>
  <files>src/utils/analytics.js (new), components with key events</files>
  <action>
    posthog-js initialised only if consent.analytics is true (from 11.3; default off until then).
    Identify by uid, no email/name. Events: onboarding_completed, transaction_added, plan_viewed,
    opinion_run, ai_message_sent, paywall_viewed. Never send amounts or text.
  </action>
  <verify>npm test; network tab shows no PostHog calls when consent is off</verify>
  <done>Events visible in PostHog for a consenting test user only.</done>
</task>

<task type="auto">
  <name>GitHub Actions CI</name>
  <files>.github/workflows/ci.yml (new)</files>
  <action>
    On push and PR: Node 22, `npm ci`, `npm run lint`, `npm test`, `npm run build`; server job
    `cd server && npm ci && node --test test/`; rules job with the Firestore emulator (after 11.2).
  </action>
  <verify>Push a branch; workflow green</verify>
  <done>CI runs on every PR and blocks on failure.</done>
</task>

## Must-Haves
- [ ] Production errors are visible without leaking financial data
- [ ] Analytics only with consent
- [ ] Lint, tests and build run on every PR

## Success Criteria
- [ ] All tasks verified passing
