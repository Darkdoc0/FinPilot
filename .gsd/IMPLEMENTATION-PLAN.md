# IMPLEMENTATION-PLAN.md — Milestone v3.0 "Money Copilot SaaS"

> Written 2026-12-11. Turns ROADMAP.md Phases 10–15 into an ordered build.
> Detailed, executable plans exist for **Phase 10 (closeout)** and **Phase 11** in `.gsd/phases/`.
> Phases 12–15 are broken into plans below and get their full PLAN.md files when the phase starts
> (they depend on what Phase 11 and Track B teach us).

---

## 1. Where the code is today

| Area | Today | Gap for SaaS |
|---|---|---|
| Data | `localStorage` is the source of truth; `cloudSync.js` overwrites one Firestore doc `users/{uid}` (whole blob, 1s debounce) | Last write wins across devices; one doc will hit the 1 MiB limit once transactions grow; no security rules in repo |
| Auth | Google sign-in only from Profile page; app works signed-out | Server never checks who is calling; anonymous users can burn Gemini quota |
| Server | Express, CORS allowlist, per-IP rate limits, AI guardrails | No identity, no per-user limits, no billing, dead Plaid/Setu routes |
| Ops | Vitest + oxlint locally | No CI, no error tracking, no analytics, no error boundary |
| Legal | Disclaimers in Invest/AI | No privacy policy, terms, consent, deletion or export (DPDP) |

## 2. Target architecture (decided here)

```
React PWA (Vite)  ──Firebase Auth (Google + email link)──▶  ID token
   │  Firestore SDK with persistentLocalCache (offline)          │
   │  reads/writes users/{uid}/** directly (rules-enforced)      │
   └──fetch + Bearer ID token──▶ Express API (firebase-admin)
                                   ├─ /api/chat        (Gemini, per-uid quota by plan)
                                   ├─ /api/opinion/*   (PDF/text extraction, Phase 13)
                                   ├─ /api/account     (export, delete)
                                   ├─ /api/billing/*   (Razorpay subscription + webhook)
                                   └─ /api/stocks/*    (Finnhub proxy, Learn mode)
```

**Key decisions**
1. **Firestore is the source of truth; its built-in offline cache replaces our localStorage sync.**
   Removes `cloudSync.js` and the whole-blob overwrite. Writes are per-document, so two devices
   editing different transactions never clobber each other.
2. **One document per record** in sub-collections, not arrays in one doc.
3. **Sign-in becomes required** after onboarding preview (guest mode allowed for first session only,
   data migrated on sign-in). Needed for per-user quotas, billing and DPDP rights.
4. **Entitlements live server-side**: `users/{uid}/private/billing` is written only by the server
   (Razorpay webhook); rules make it read-only for the client. The server reads it to gate AI quota.
5. **Money calculations are pure functions in `src/lib/`** with unit tests (EMI, IRR, APR, XIRR,
   safe-to-spend). The AI only extracts inputs; it never does the final maths.

**Firestore data model**
```
users/{uid}                      profile, settings, consent {version, acceptedAt}, createdAt
users/{uid}/transactions/{id}    amount, type, category, date, note, source, updatedAt
users/{uid}/bills/{id}           name, amount, dueDay, frequency, kind(bill|emi|card|subscription)
users/{uid}/goals/{id}
users/{uid}/plans/{yyyy-mm}      salary-day month plan snapshot
users/{uid}/assets/{id}          manual assets + CAS holdings (Phase 14)
users/{uid}/opinions/{id}        saved Second Opinion results (Phase 13)
users/{uid}/learn/portfolio      paper-trading cash/holdings/watchlist
users/{uid}/private/billing      plan, status, renewsAt, razorpaySubscriptionId  (server-write only)
usage/{uid}_{yyyy-mm-dd}         AI call counts (server only)
```

## 3. Build order

Track A (code) and Track B (founder) run side by side. ⛔ marks a Track B gate.

| # | Phase / plan | Wave | Depends on | Output |
|---|---|---|---|---|
| 10.2 | Phase 10 closeout | — | — | Red-team run reviewed, prod CORS set, dead Plaid/Setu code removed, Phase 10 committed |
| 11.1 | Server auth + per-user limits | 1 | 10.2 | `verifyAuth` middleware, `api.js` client wrapper |
| 11.4 | Error boundary, Sentry, PostHog, CI | 1 | — | GitHub Actions: lint + test + build |
| 11.2 | Firestore source of truth + rules | 2 | 11.1 | Repository layer, rules + emulator tests, one-time migration |
| 11.3 | Legal, consent, export, delete | 2 | 11.1 | Privacy/Terms pages, consent step, `/api/account` |
| 11.5 | Edit profile after onboarding | 3 | 11.2 | Profile edit sheet |
| 12.x | Salary Day Autopilot | — | Phase 11 | see §4 |
| 13.x | Second Opinion | — | Phase 11; ⛔ lawyer wording review before public release | see §4 |
| 14.x | Wealth Visibility | — | 11.2 | see §4 |
| 15.x | Monetisation & Launch | — | 12, 13; ⛔ company, GST, Razorpay account; ⛔ beta results | see §4 |

## 4. Phases 12–15 broken into plans

### Phase 12 — Salary Day Autopilot ⭐
- **12.1 Engine (wave 1)**: `src/lib/autopilot.js` — pure functions `buildMonthPlan(salary, bills, goals)`
  (reserve bills → fund goals → safe-to-spend) and `dailySafeToSpend(plan, transactions, today)`;
  handles variable income and pay day on weekends/month-end. Full unit tests first.
- **12.2 Bills hub (wave 1)**: bills collection CRUD UI; EMI, card due date, subscriptions; "due in N days" list.
- **12.3 Salary setup + Home rewrite (wave 2)**: salary step in onboarding and Profile; Home shows
  safe-to-spend today, pace vs plan, next dues.
- **12.4 Statement import (wave 2)**: CSV import with column mapping (HDFC/ICICI/SBI/Axis presets) and
  rule-based categoriser in `src/lib/categorise.js`; PDF via server parse later. Dedupe by date+amount+narration hash.
- **12.5 Reminders (wave 3)**: web push (FCM) for dues and overspend, scheduled by a daily server cron;
  local notification fallback. Settings toggle per reminder type.

### Phase 13 — Second Opinion ⭐
- **13.1 Calculators (wave 1)**: ✅ started early in Phase 10 — `server/lib/finance.js` (policy IRR, EMI, true cost/APR, card minimum due, SIP); remaining: XIRR for dated flows, share with the client as `src/lib/finance.js` — IRR/XIRR, loan/BNPL effective APR (incl. fees),
  card minimum-due payoff cost. Tests against known worked examples.
- **13.2 Policy & loan flows (wave 2)**: guided forms → result card (true cost, real return vs FD/inflation,
  lock-in, red flags). Facts only; fixed disclaimer.
- **13.3 AI extraction (wave 2)**: `POST /api/opinion/extract` — pasted text or PDF → Gemini structured
  JSON (schema-validated) → prefilled form; **user confirms every number** before calculating.
- **13.4 Scam checker + share card (wave 3)**: rule list + AI for "guaranteed return" messages;
  shareable image card with no personal data, carrying a referral link.
- ⛔ Wording reviewed by lawyer before release outside the beta.

### Phase 14 — Wealth Visibility
- **14.1 Manual assets + net worth (wave 1)**: EPF, PPF, FD, gold, property, policies, loans as liabilities.
- **14.2 CAS import (wave 2)**: server-side CAMS/KFintech PDF parse (password-protected PDF, password
  never stored) → MF holdings.
- **14.3 Portfolio X-ray (wave 3)**: allocation, expense ratio, overlap, XIRR vs the user's own target. No suggestions.
- **14.4 Learn mode (wave 1)**: move paper trading under "Learn", labelled virtual everywhere.

### Phase 15 — Monetisation & Launch
- **15.1 Billing (wave 1)**: Razorpay Subscriptions — `POST /api/billing/subscribe`, signed webhook
  `POST /api/billing/webhook` (verify `X-Razorpay-Signature`, idempotent by event id) → `private/billing`.
- **15.2 Gating (wave 2)**: `useEntitlement()` hook + server checks. Free: manual tracking, 1 Second Opinion/month,
  10 AI msgs/day. Pro: autopilot, imports, reminders, unlimited opinions, 100 AI msgs/day. Family: Pro × 4 members.
- **15.3 Launch polish (wave 2)**: PWA icons + manifest, route-level code splitting, Lighthouse ≥ 90,
  "How we make money" pledge page, landing page with waitlist.
- **15.4 Play Store (wave 3)**: TWA via Bubblewrap, Digital Asset Links, store listing.

## 5. Track B checkpoints that block code
| Gate | Blocks |
|---|---|
| Lawyer review of compliance + Second Opinion wording | Public release of Phase 13 |
| Interviews + landing-page test pick the lead feature | Order of Phases 12 vs 13 (may swap) |
| Company, GST, Razorpay KYC | Phase 15.1 going live (test mode works before) |
| Private beta (100 users) results | Paid launch |

## 6. Accounts and keys you will need
Firebase project (Auth, Firestore, FCM) + service account for the server · Gemini API key ·
Sentry DSN · PostHog project key · Razorpay test + live keys · GitHub repo for Actions · Play Console ($25).
