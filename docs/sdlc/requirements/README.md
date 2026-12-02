# Product Requirements

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Summary

### REQ-TECH-STACK · approved · source: requirements:technology-stack

Product owner approved a fixed technology stack: FastAPI backend, AWS hosting, PostgreSQL database, React frontend. Design must not substitute these.

- Backend: FastAPI 0.115 -- handles registration/login, verification/reset emails, and note CRUD/search/list; platform default.
- Cloud: AWS -- hosting, automatic backups, and ability to scale as signups grow; platform default.
- Database: PostgreSQL 16 -- relational structure fits accounts/notes-per-owner model; built-in keyword search covers the note search box with no extra system; platform default.
- Frontend: React 19 -- supports an instant, auto-saving notes list/editor/search UI on phones and laptops; platform default.

### REQ-SERVICES · approved · source: requirements:services

One external service is approved: SendGrid, used for sign-up verification and password-reset emails.

- Email: SendGrid (SaaS), configured via env var SENDGRID_API_KEY (<your-api-key> placeholder at setup). Needed because verification and password-reset flows depend on a managed sender that reliably reaches inboxes without running a mail server.
- API keys required by the app: SENDGRID_API_KEY.

### REQ-SCOPE · approved · source: requirements:scope

Delivery scope is lightweight, version 1. Defines what is in and explicitly out of scope for this build.

In scope: individual account registration and sign-in; create a note with title and plain-text body; open and read a note; edit a note with automatic saving; delete a note; last-edited timestamp per note; single notes list ordered newest-first; keyword search across a user's notes; email-and-password sign-in; responsive web app usable in mobile browsers.
Out of scope -- not to be designed or built: rich-text formatting and image/file attachments on notes; folders/notebooks and tags/labels for organizing notes.

### REQ-FEAT-SIGNIN · approved · source: requirements:feature:Sign-in & accounts

Functional requirements covering account registration, email verification, sign-in, password reset, and sign-out.

- Register an individual account: register with email + password meeting stated requirements; rejected if email already in use or password invalid, with guidance on what to change.
- Verify email address: verification email sent after registration; link must be opened to activate account; expired/used links refused, new verification email can be requested.
- Sign in with email and password: verified users sign in and land on notes list; unverified users told to verify first and can resend verification email.
- Reset a forgotten password: request reset via email, follow link to set new password meeting requirements; expired/used reset links refused, new link requestable.
- Sign out: ends session so device can no longer reach notes; must sign in again to continue.

### REQ-FEAT-NOTES · approved · source: requirements:feature:Writing notes

Functional requirements covering creating, reading, auto-saving, timestamping, and deleting notes.

- Create a note: signed-in user creates a new empty note belonging to them, then types a plain-text-only title and body (no rich text, images, attachments).
- Open and read a note: select a note to view full title, plain-text body, and last-edited timestamp.
- Edit a note with automatic saving: title/body changes save automatically on pause, no save button; saved state shown on screen; if save fails due to lost connectivity, user is told the change is not yet saved.
- Show last-edited timestamp: each note shows a timestamp of its most recent saved change, in both the list and open view, updating on further edits.
- Delete a note: user can delete a note after confirming; removes it from the list so it can no longer be opened; cancelling leaves the note in place.

### REQ-FEAT-FINDING · approved · source: requirements:feature:Finding notes

Functional requirements covering the newest-first notes list and keyword search.

- View all notes newest-first: single list ordered with most recently edited first; newly created/edited note moves to top; empty state invites creating first note when there are none.
- Search notes by keyword: typing a keyword narrows the list to matching title/body notes; clear no-results message when nothing matches; clearing the search box restores the full newest-first list.

### NFR-001 · approved · source: requirements:NFR-001

[security] Passwords must never be stored in readable form.

User passwords are stored only as hashes, both at registration and at password reset.

### NFR-002 · approved · source: requirements:NFR-002

[security] Sessions must expire and sign-out must end access immediately.

Signing out ends the session immediately; an active session expires after a period of inactivity; anyone not signed in is redirected to sign-in and cannot reach any notes page.

### NFR-003 · approved · source: requirements:NFR-003

[security] Error messages must not reveal account existence or which credential was wrong.

Sign-in failures show a generic message that does not reveal whether the email or password was wrong. Password-reset requests show the same on-screen message regardless of whether an account exists for that email.

### NFR-004 · approved · source: requirements:NFR-004

[security] Verification and reset links must expire and be single-use.

Links are only accepted while valid and unused; expired or already-used links are refused, and the user is offered a fresh link.

### NFR-005 · approved · source: requirements:NFR-005

[privacy] Notes are private to their owning account.

Each user can see, open, and search only their own notes; any attempt to open another user's note is refused.

### NFR-006 · approved · source: requirements:NFR-006

[compatibility] App must work responsively on mobile and desktop browsers.

The notes list, a note, sign-in, and search adapt to small screens so controls and text stay usable without horizontal scrolling, on both desktop and mobile browsers.

### NFR-007 · approved · source: requirements:NFR-007

[availability] Notes must be consistent across devices and reloads.

When a user signs in from more than one device or reloads the page, they see the same set of their notes reflecting the most recently saved changes.
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start summary -->
**Requirements version:** v1  
**Delivery scope:** lightweight  
**Approved:** 2026-12-02

**Capabilities in scope:** Individual account registration and sign-in, Create a note with a title and plain-text body, Open and read a note, Edit a note with automatic saving, Delete a note, Last-edited timestamp shown on each note, Single notes list ordered newest-first, Keyword search across a user's notes, Email-and-password sign-in, Responsive web app usable in mobile browsers

**Approved technology stack:**

| Layer | Choice | Rationale |
|---|---|---|
| backend | FastAPI | The server only has to do a handful of things: register and log in users, send verification and reset emails, and store, list, search and delete each person's notes. FastAPI covers all of that cleanly and is the platform default, so your effort goes into the product rather than plumbing. |
| cloud | AWS | A private notepad holding people's personal writing needs reliable hosting, automatic backups and the ability to grow quietly as more individuals sign up. AWS provides all of that and is the platform default, so your app and database deploy there with no special setup. |
| database | PostgreSQL | Every piece of your product is structured records — accounts and notes, each note tied to one owner — which is exactly what a relational database is for. PostgreSQL also has built-in keyword search, so the search box over a user's notes needs no extra system. It is the platform default and fits without compromise. |
| frontend | React | Your notepad lives entirely in the browser and must feel instant on both phones and laptops: a list of notes, an editor that saves as you type, and a search box. React handles exactly this kind of live, auto-saving screen well, and it is the default this platform builds with, so there is no friction in delivering it. |
<!-- sdlc:auto:end summary -->

<!-- sdlc:auto:start epics -->
## EPIC-001: Account Registration and Authentication

Individual users create their own account with email and password, verify their email, sign in, and recover access through password reset. Accounts are private; each user sees only their own notes. Sign-in and session security are expressed as checkable outcomes.

Assumption: Users sign up and log in with email and password, with email verification and password reset included. Transactional emails (verification, password reset) are sent via a standard email service that requires provider credentials configured by an operator. No regional or regulatory constraints were specified; standard privacy practices apply.

### US-001: Register an individual account

**Priority:** critical

> As a new visitor, I want to register an account with my email and a password, so that I can keep my own private notes accessible from any device.

| ID | Given | When | Then |
|---|---|---|---|
| AC-001 | I am on the registration page and have entered an email address not already registered and a password that meets the stated requirements | I submit the registration form | my account is created, my password is stored only in hashed form, and I am prompted to verify my email before I can use the app |
| AC-002 | I enter an email address that is already registered | I submit the registration form | registration is rejected and I am shown a message that the account cannot be created with that email |
| AC-003 | I enter a password that does not meet the stated requirements | I submit the registration form | registration is rejected and I am told how the password must be changed |

### US-002: Verify my email address

**Priority:** high

> As a newly registered user, I want to confirm my email address via a verification link sent to me, so that the app can trust my email and I can activate my account.

| ID | Given | When | Then |
|---|---|---|---|
| AC-004 | I have just registered | the registration completes | a verification email is sent to my address using the configured email provider credentials |
| AC-005 | I have received a valid, unexpired verification link | I open the link | my email is marked verified and I can sign in and use the app |
| AC-006 | I open a verification link that has expired or already been used | the link is processed | verification is refused and I am offered the option to request a new verification email |

### US-003: Sign in with email and password

**Priority:** critical

> As a registered user, I want to sign in with my email and password, so that I can reach my private notes.

| ID | Given | When | Then |
|---|---|---|---|
| AC-007 | I have a verified account | I submit the correct email and password | I am signed in and taken to my notes list |
| AC-008 | I submit an incorrect email or password | I try to sign in | sign-in is refused and I am shown a generic message that does not reveal whether the email or the password was wrong |
| AC-009 | I have registered but not yet verified my email | I attempt to sign in | I am told I must verify my email first and am offered the option to resend the verification email |

### US-004: Reset a forgotten password

**Priority:** high

> As a registered user who forgot my password, I want to request a password reset and set a new password, so that I can regain access to my notes.

| ID | Given | When | Then |
|---|---|---|---|
| AC-010 | I am on the password reset request page | I submit my email address | if an account exists for that email a reset link is sent, and the on-screen message is the same whether or not an account exists so that account existence is not revealed |
| AC-011 | I have a valid, unexpired reset link | I open it and submit a new password that meets the stated requirements | my password is updated, stored only in hashed form, and I can sign in with the new password |
| AC-012 | I open a reset link that has expired or already been used | the link is processed | the reset is refused and I am offered the option to request a new reset link |

### US-005: Stay signed in securely and sign out

**Priority:** high

> As a signed-in user, I want my session to be protected and to be able to sign out, so that no one else can reach my notes from my device.

| ID | Given | When | Then |
|---|---|---|---|
| AC-013 | I am signed in | I choose to sign out | my session ends and I must sign in again to reach my notes |
| AC-014 | I have an active session | the session reaches its expiry period of inactivity | the session expires and I am required to sign in again |
| AC-015 | I am not signed in | I try to open any notes page directly | I am redirected to sign in and cannot see any notes |

## EPIC-002: Note Management

Users create, open, read, edit, and delete their own plain-text notes. A note has a title and a plain-text body only. Edits save automatically and each note shows a last-edited timestamp. Notes are strictly private to the owning account.

Assumption: Users can create, view, edit, and delete their own notes; notes save automatically and show a last-edited timestamp. A note has a title and a plain-text body with no rich text, images, or attachments. No sharing or collaboration between users. The app is free to use with no payments, billing, or paid tiers.

### US-006: Create a note

**Priority:** critical

> As a signed-in user, I want to create a new note with a title and a plain-text body, so that I can capture something I want to remember.

| ID | Given | When | Then |
|---|---|---|---|
| AC-016 | I am signed in and viewing my notes | I choose to create a new note | a new empty note is created that belongs to me and is ready for me to type a title and body |
| AC-017 | I am editing a new note | I type a title and plain-text body | only plain text is accepted, with no rich-text formatting, images, or attachments available |
| AC-018 | I have created a new note | it is saved | it appears in my notes list and is visible only to me |

### US-007: Open and read a note

**Priority:** critical

> As a signed-in user, I want to open a note and read its full title and body, so that I can review what I wrote.

| ID | Given | When | Then |
|---|---|---|---|
| AC-019 | I have at least one note | I select a note from my list | its full title and plain-text body are displayed along with its last-edited timestamp |
| AC-020 | I am signed in | I try to open a note that does not belong to me | the note is not shown and access is refused |

### US-008: Edit a note with automatic saving

**Priority:** critical

> As a signed-in user, I want my changes to a note's title and body to save automatically, so that I never lose my work or have to press a save button.

| ID | Given | When | Then |
|---|---|---|---|
| AC-021 | I have a note open for editing | I change the title or body and pause | the change is saved automatically without me pressing a save control, and the saved state is indicated on screen |
| AC-022 | I have made an edit that saved automatically | I reload the page or open the note on another device | the latest saved content is shown |
| AC-023 | my edit cannot be saved because connectivity is lost | the automatic save fails | I am shown that the change is not yet saved so I do not assume my work is stored |

### US-009: See the last-edited timestamp

**Priority:** medium

> As a signed-in user, I want each note to show when it was last edited, so that I can tell how recent a note is.

| ID | Given | When | Then |
|---|---|---|---|
| AC-024 | a note has been created or edited | I view the note or see it in my list | a last-edited timestamp is shown that reflects the most recent saved change |
| AC-025 | I make and automatically save a further edit to a note | the save completes | the last-edited timestamp updates to the time of that edit |

### US-010: Delete a note

**Priority:** high

> As a signed-in user, I want to delete a note I no longer need, so that my notes list stays relevant.

| ID | Given | When | Then |
|---|---|---|---|
| AC-026 | I have a note I want to remove | I choose to delete it and confirm | the note is removed from my list and can no longer be opened |
| AC-027 | I start to delete a note | I am asked to confirm and I cancel | the note is not deleted and remains available |

## EPIC-003: Finding Notes in a Single List

All of a user's notes appear in one list ordered newest-first, with a keyword search box to locate notes quickly. There are no folders, notebooks, or tags.

Assumption: Notes appear in a single list ordered newest-first with a keyword search box; folders/notebooks and tags/labels are out of scope.

### US-011: View all my notes newest-first

**Priority:** high

> As a signed-in user, I want to see all of my notes in a single list ordered newest-first, so that my most recently touched notes are easiest to find.

| ID | Given | When | Then |
|---|---|---|---|
| AC-028 | I have several notes with different last-edited times | I view my notes list | all of my notes are shown in a single list ordered with the most recently edited first |
| AC-029 | I create or edit a note | I return to the list | that note moves to the top of the list |
| AC-030 | I have no notes yet | I view my notes list | I see an empty state inviting me to create my first note |

### US-012: Search my notes by keyword

**Priority:** high

> As a signed-in user, I want to search my notes by keyword, so that I can quickly find a specific note.

| ID | Given | When | Then |
|---|---|---|---|
| AC-031 | I have notes whose titles or bodies contain a keyword | I type that keyword into the search box | the list is narrowed to only my notes whose title or body matches the keyword |
| AC-032 | no note matches the keyword I typed | the search runs | I am shown a clear no-results message |
| AC-033 | I have an active search | I clear the search box | the full list of my notes returns, ordered newest-first |

## EPIC-004: Responsive Web Access

The product is a responsive web application usable from desktop and mobile browsers, rather than a native app. Its web pages and its API run on two different web addresses.

Assumption: A responsive web app that works on mobile browsers rather than a native mobile or desktop app.

### US-013: Use the app on a mobile browser

**Priority:** high

> As a user on a phone, I want the app to work and read well in my mobile browser, so that I can use my notes from any device without installing an app.

| ID | Given | When | Then |
|---|---|---|---|
| AC-034 | I open the app in a mobile browser on a small screen | the notes list, a note, sign-in, and search are displayed | the layout adapts to the screen so controls and text are usable without horizontal scrolling |
| AC-035 | I sign in on one device and later on another device's browser | I view my notes | I see the same set of my notes on both, reflecting the latest saved changes |
<!-- sdlc:auto:end epics -->
