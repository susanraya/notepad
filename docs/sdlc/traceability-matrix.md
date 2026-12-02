# Traceability Matrix

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start legend -->
Built from recorded links, not written by a model: requirement key → plan item (`source_stable_key`) → development ticket (`stable_key`) → the ticket's test steps → the last live deployment that started after the work finished. **AC tests** counts the story's acceptance criteria that have a test case, and those whose test cases all passed in the latest finished E2E run. **Tests** counts the tests written for the story, and **Result** how many last passed, how many failed and when, as of this page's generation; the Documentation tab shows them live.
<!-- sdlc:auto:end legend -->

<!-- sdlc:auto:start matrix -->
| Requirement | Epic | Title | Plan items | Sprint | Design | Code | Commits | Ticket | Test step | Tests | Result | AC tests | Deployed |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| US-001 | EPIC-001 | Register an individual account | US-001 | 1 | POST /auth/register, api, database, frontend, users | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-002 | EPIC-001 | Verify my email address | US-002 | 1 | POST /auth/resend-verification, POST /auth/verify-email, api, database, email, email_tokens, users | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-003 | EPIC-001 | Sign in with email and password | US-003 | 1 | POST /auth/login, api, database, frontend, sessions, users | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-004 | EPIC-001 | Reset a forgotten password | US-004 | 1 | POST /auth/password-reset/confirm, POST /auth/password-reset/request, api, database, email, email_tokens, users | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-005 | EPIC-001 | Stay signed in securely and sign out | US-005 | 2 | GET /me, POST /auth/logout, api, database, frontend, sessions | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-006 | EPIC-002 | Create a note | US-006 | 2 | POST /notes, api, database, frontend, notes | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-007 | EPIC-002 | Open and read a note | US-007 | 2 | GET /notes/{id}, api, database, frontend, notes | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-008 | EPIC-002 | Edit a note with automatic saving | US-008, US-008-T1, US-008-T2, US-008-T3 | 3 | PUT /notes/{id}, api, database, frontend, notes | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-009 | EPIC-002 | See the last-edited timestamp | US-009 | 3 | GET /notes, GET /notes/{id}, frontend, notes | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-010 | EPIC-002 | Delete a note | US-010 | 2 | DELETE /notes/{id}, api, database, frontend, notes | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-011 | EPIC-003 | View all my notes newest-first | US-011 | 2 | GET /notes, api, database, frontend, notes | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-012 | EPIC-003 | Search my notes by keyword | US-012 | 3 | GET /notes, api, database, frontend, notes | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-013 | EPIC-004 | Use the app on a mobile browser | US-013 | 3 | frontend | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
<!-- sdlc:auto:end matrix -->
