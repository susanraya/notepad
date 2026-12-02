# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Covers individual account registration, email verification, sign-in, password reset, and secure session handling/sign-out. Accounts are private so each user sees only their own notes.

Goal: let individual users create and access their own account with email and password, verify their email, sign in, recover access via password reset, and keep sessions secure with the ability to sign out. Assumption noted in the input: transactional emails (verification, password reset) are sent via a standard email service requiring operator-configured provider credentials; no regional/regulatory constraints were specified, so standard privacy practices apply.

**Related:** US-001, US-002, US-003, US-004, US-005

### EPIC-002 · approved · source: planning:EPIC-002

Covers creating, opening, editing (with autosave and last-edited timestamp), and deleting a user's own plain-text notes. Notes are strictly private to the owning account.

Goal: let signed-in users create, view, edit, and delete their own notes, where a note has only a title and a plain-text body (no rich text, images, or attachments). Edits save automatically and each note shows a last-edited timestamp. Assumption noted in the input: no sharing/collaboration between users, and the app is free with no payments, billing, or paid tiers.

**Related:** US-006, US-007, US-008, US-009, US-010

### EPIC-003 · approved · source: planning:EPIC-003

Covers presenting all of a user's notes in one newest-first list and letting them search that list by keyword. No folders, notebooks, or tags are in scope.

Goal: show all of a user's notes in a single list ordered newest-first, with a keyword search box to quickly locate a note. Assumption noted in the input: folders/notebooks and tags/labels are explicitly out of scope.

**Related:** US-011, US-012

### EPIC-004 · approved · source: planning:EPIC-004

Covers delivering the product as a responsive web app usable from desktop and mobile browsers rather than a native app, with separate web and API addresses.

Goal: ensure the notes list, note view, sign-in, and search all adapt usably to small screens, and that the same set of notes (reflecting latest saved changes) is visible across devices. Assumption noted in the input: this is a responsive web app, not a native mobile or desktop app.

**Related:** US-013

### SPRINT-1 · approved · source: planning:Sprint 1

First sprint of the approved v1 plan, capacity 20 points, goal: account registration, email verification, login, and password reset.

Sprint goal text matches EPIC-001's registration/verification/login/reset scope; story points for US-001 (5, backend-agent), US-002 (5, integration-agent), US-003 (5, backend-agent), and US-004 (5, integration-agent) sum to exactly the 20-point capacity, so these four stories are the inferred composition of this sprint. US-005 (session security/sign-out), though part of EPIC-001, is scoped to Sprint 2 per that sprint's goal wording.

**Related:** EPIC-001, US-001, US-002, US-003, US-004

### SPRINT-2 · approved · source: planning:Sprint 2

Second sprint of the approved v1 plan, capacity 20 points, goal: session security and core note create/read/delete with the notes list.

Sprint goal text matches US-005 (session security, 5 points, backend-agent), US-006 (create a note, 3 points, backend-agent), US-007 (open/read a note, 3 points, backend-agent), US-010 (delete a note, 3 points, backend-agent), and US-011 (view notes list newest-first, 3 points, frontend-agent) -- totaling 17 of the 20-point capacity. Autosave (US-008), timestamps (US-009), and search (US-012) are explicitly deferred to Sprint 3 per its goal wording.

**Related:** EPIC-001, EPIC-002, EPIC-003, US-005, US-006, US-007, US-010, US-011

### SPRINT-3 · approved · source: planning:Sprint 3

Third sprint of the approved v1 plan, capacity 20 points, goal: autosave editing, last-edited timestamps, keyword search, and mobile-responsive layout.

Sprint goal text matches US-008 (edit with automatic saving, 8 points, frontend-agent, broken into tasks US-008-T1 implement PUT /notes/{id} endpoint [backend-agent], US-008-T2 implement debounced autosave client logic [frontend-agent], and US-008-T3 implement save-status/offline-failure indicator [frontend-agent]), US-009 (last-edited timestamp, 2 points, frontend-agent), US-012 (keyword search, 5 points, backend-agent), and US-013 (mobile browser support, 5 points, frontend-agent) -- summing to exactly the 20-point capacity.

**Related:** EPIC-002, EPIC-003, EPIC-004, US-008, US-008-T1, US-008-T2, US-008-T3, US-009, US-012, US-013
<!-- sdlc:auto:end narrative -->
