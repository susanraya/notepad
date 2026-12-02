# Sprint Plan

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start sprints -->
## Sprint 1: Sprint 1

Account registration, email verification, login, and password reset

Capacity: 20 points · Committed: 20

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-001 | Story | Register an individual account | 5 | backend-agent | — |
| US-002 | Story | Verify my email address | 5 | integration-agent | US-001 |
| US-003 | Story | Sign in with email and password | 5 | backend-agent | US-001, US-002 |
| US-004 | Story | Reset a forgotten password | 5 | integration-agent | US-001 |

## Sprint 2: Sprint 2

Session security and core note create/read/delete with the notes list

Capacity: 20 points · Committed: 17

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-005 | Story | Stay signed in securely and sign out | 5 | backend-agent | US-003 |
| US-006 | Story | Create a note | 3 | backend-agent | US-003 |
| US-007 | Story | Open and read a note | 3 | backend-agent | US-006 |
| US-010 | Story | Delete a note | 3 | backend-agent | US-006 |
| US-011 | Story | View all my notes newest-first | 3 | frontend-agent | US-006 |

## Sprint 3: Sprint 3

Autosave editing, last-edited timestamps, keyword search, and mobile-responsive layout

Capacity: 20 points · Committed: 20

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-008 | Story | Edit a note with automatic saving | 8 | frontend-agent | US-006 |
| ↳ US-008-T1 | Task | Implement PUT /notes/{id} endpoint | — | backend-agent | — |
| ↳ US-008-T2 | Task | Implement debounced autosave client logic | — | frontend-agent | — |
| ↳ US-008-T3 | Task | Implement save-status and offline-failure indicator | — | frontend-agent | — |
| US-009 | Story | See the last-edited timestamp | 2 | frontend-agent | US-008 |
| US-012 | Story | Search my notes by keyword | 5 | backend-agent | US-011 |
| US-013 | Story | Use the app on a mobile browser | 5 | frontend-agent | US-003, US-006, US-007, US-008, US-011, US-012 |

## Unscheduled

_Nothing unscheduled._
<!-- sdlc:auto:end sprints -->
