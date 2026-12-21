---
phase: 11
plan: 2
wave: 2
gap_closure: false
---

# Plan 11.2: Firestore as Source of Truth

## Objective
Replace "localStorage + whole-blob upload" with per-record Firestore documents and Firestore's own
offline cache, so data is safe across devices, works offline, and scales past one 1 MiB document.

## Context
- .gsd/IMPLEMENTATION-PLAN.md (§2 data model)
- src/utils/firebase.js, src/utils/cloudSync.js, src/utils/storage.js, src/App.jsx
- Every component that imports from utils/storage.js (grep first)

## Tasks

<task type="auto">
  <name>Security rules and emulator tests</name>
  <files>
    firebase.json (new)
    firestore.rules (new)
    firestore.indexes.json (new)
    tests/rules/firestore.rules.test.js (new)
    package.json (scripts: test:rules)
  </files>
  <action>
    Rules: a user may read/write only `users/{uid}/**` where uid == request.auth.uid;
    `users/{uid}/private/**` and `usage/**` are read-only/denied for clients; validate field types and
    sizes on transactions/goals/bills (amount is number, note ≤ 200 chars); deny everything else.
    Test with @firebase/rules-unit-testing against the emulator.
    AVOID: `allow read, write: if request.auth != null` — lets any user read everyone's data.
  </action>
  <verify>npx firebase emulators:exec --only firestore "npm run test:rules"</verify>
  <done>Other-user read/write denied; client write to private/billing denied; tests green.</done>
</task>

<task type="auto">
  <name>Repository layer with offline cache</name>
  <files>
    src/utils/firebase.js
    src/data/repo.js (new)
    src/data/hooks.js (new)
    src/data/repo.test.js (new)
    src/utils/storage.js
    src/utils/cloudSync.js (delete)
    components using storage.js
  </files>
  <action>
    1. initializeFirestore with `persistentLocalCache({ tabManager: persistentMultipleTabManager() })`.
    2. repo.js: `list/watch/add/update/remove(collection)` for transactions, goals, bills, learn portfolio;
       every write sets `updatedAt: serverTimestamp()`; ids from `doc().id` so offline adds work.
    3. hooks.js: `useCollection(name)` with onSnapshot → React state (loading, data, error).
    4. Migrate components off storage.js getters/setters to the hooks. Keep storage.js only for
       guest mode (signed-out first session) and theme.
    AVOID: keeping both localStorage and Firestore as writable copies — that is the bug we are removing.
  </action>
  <verify>npm test && npm run build; manual: edit on two browsers, both update without overwriting each other</verify>
  <done>cloudSync.js gone; two devices editing different records both keep their changes; app works offline and syncs on reconnect.</done>
</task>

<task type="auto">
  <name>One-time migration from localStorage and old users/{uid} blob</name>
  <files>src/data/migrate.js (new), src/data/migrate.test.js (new), src/App.jsx</files>
  <action>
    On first sign-in: if `users/{uid}.schemaVersion` < 2, copy arrays from the old blob doc and any guest
    localStorage data into sub-collections in batched writes (≤ 500 ops per batch), dedupe by id, then set
    schemaVersion: 2 and delete the old array fields. Idempotent if interrupted.
  </action>
  <verify>npm test -- migrate</verify>
  <done>Existing test user's transactions, goals, portfolio appear in sub-collections; running twice changes nothing.</done>
</task>

## Must-Haves
- [ ] Users can only ever touch their own data (rules-tested)
- [ ] No data loss for existing users (migration tested)
- [ ] Offline edits sync on reconnect

## Success Criteria
- [ ] All tasks verified passing
- [ ] No regressions in tests
