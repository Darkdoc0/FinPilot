---
phase: 11
plan: 5
wave: 3
gap_closure: false
---

# Plan 11.5: Edit Profile After Onboarding

## Objective
Let users change income, expenses, mode, emergency-fund status and theme later, without redoing onboarding.

## Context
- src/components/Profile.jsx, src/components/Onboarding.jsx, src/components/ui/Sheet.jsx
- src/data/repo.js (from 11.2)

## Tasks

<task type="auto">
  <name>Edit profile sheet</name>
  <files>src/components/EditProfileSheet.jsx (new), src/components/EditProfileSheet.test.jsx (new), src/components/Profile.jsx</files>
  <action>
    Reuse the onboarding field components/validation (extract shared fields into
    src/components/profileFields.jsx rather than duplicating). Save to users/{uid} via repo;
    Home and Plan update live through the snapshot listener.
  </action>
  <verify>npm test -- EditProfileSheet</verify>
  <done>Changing income in the sheet updates Home's numbers without reload.</done>
</task>

<task type="checkpoint:human-verify">
  <name>Phase 11 walkthrough</name>
  <files>.gsd/phases/11/VERIFICATION.md (new)</files>
  <action>
    Fresh account on phone + laptop: onboarding with consent → add transactions offline → reconnect →
    both devices match → AI chat works → export → delete account. Screenshots into VERIFICATION.md.
  </action>
  <verify>User confirms each step</verify>
  <done>Phase 11 ticked in ROADMAP and committed.</done>
</task>

## Success Criteria
- [ ] All tasks verified passing
- [ ] No regressions in tests
