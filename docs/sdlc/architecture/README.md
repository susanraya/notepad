# Architecture

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Overview

### ARCH-STACK · approved · source: architecture:technology_decisions

Approved technology stack: React 19 frontend, FastAPI 0.115 backend, PostgreSQL 16 database, AWS cloud hosting, SendGrid for transactional email.

Frontend: React 19 (alternatives considered: Vue, Svelte) -- drives the responsive notes list, debounced auto-saving editor, and live search box as a single-page app; stores the opaque session token and sends it as a Bearer header. Backend: FastAPI 0.115 (alternatives considered: Django REST Framework, Flask) -- handles registration, email verification, token sessions, password reset, and per-user note CRUD/search with minimal plumbing. Database: PostgreSQL 16 (alternatives considered: MySQL, SQLite) -- relational users-and-notes model with one owner per note; built-in full-text search (tsvector + GIN) covers keyword search with no extra service. Cloud: AWS (alternatives considered: Google Cloud, Azure) -- S3+CloudFront for the SPA, ECS Fargate for the API, RDS PostgreSQL with automated backups and encryption at rest.

### ARCH-COMPONENTS · approved · source: architecture:components

Four components make up the system: a React SPA, a FastAPI service, a PostgreSQL database, and SendGrid for email delivery.

Frontend -- Notepad Web App (React 19): responsive SPA for registration, sign-in, password reset, the newest-first notes list, the auto-saving note editor, and keyword search; stores the opaque session token and sends it as Authorization: Bearer on every API call. API -- Notepad API (FastAPI 0.115): REST API for account registration, email verification, sign-in/sign-out with server-side sessions, password reset, and per-user note CRUD and keyword search; hashes passwords, issues and revokes opaque session tokens, and enforces that each user accesses only their own notes. Database -- Primary Database (PostgreSQL 16): stores users, session tokens, email verification and password-reset tokens, and notes; provides built-in full-text keyword search over note title and body. Email -- Transactional Email (SendGrid): sends account verification and password-reset emails reliably to users' inboxes.

### ARCH-DATA-MODEL · approved · source: architecture:entities

Four tables model the system: users, sessions, email_tokens, and notes.

users: id, email, password_hash, email_verified, created_at. sessions: id, user_id, token_hash, created_at, last_active_at, expires_at, revoked_at -- backs sign-in/sign-out. email_tokens: id, user_id, token_hash, purpose, expires_at, used_at, created_at -- backs email verification and password reset. notes: id, owner_id, title, body, search_tsv, created_at, last_edited_at -- backs note CRUD and full-text keyword search, with one owner per note enforced via owner_id.

**Related:** US-001, US-002, US-003, US-004, US-005, US-006, US-007, US-009, US-010, US-011, US-012, US-013

### ARCH-EP-REGISTER · approved · source: architecture:endpoints

POST /auth/register creates a new account and triggers a verification email.

Registers an account; rejects duplicate email or weak password; sends a verification email via SendGrid on success.

**Related:** US-001

### ARCH-EP-VERIFY-EMAIL · approved · source: architecture:endpoints

POST /auth/verify-email confirms an account's email address from a link token.

Verifies email from the link token and marks the account verified. Refuses expired or already-used tokens.

**Related:** US-002

### ARCH-EP-RESEND-VERIFICATION · approved · source: architecture:endpoints

POST /auth/resend-verification lets a user request a fresh verification email.

Issues a new verification email. Returns a generic response regardless of account state, so existence of an account cannot be inferred from the response.

**Related:** US-003

### ARCH-EP-LOGIN · approved · source: architecture:endpoints

POST /auth/login signs a verified user in and returns an opaque session token.

Verifies email and password; returns an opaque session token in the response body on success. Unverified users are told to verify first. Failure response is generic (does not reveal whether the email or password was wrong).

**Related:** US-004

### ARCH-EP-LOGOUT · approved · source: architecture:endpoints

POST /auth/logout ends the current session.

Revokes the caller's current session token server-side so it can no longer be used for authentication.

**Related:** US-005

### ARCH-EP-PASSWORD-RESET-REQUEST · approved · source: architecture:endpoints

POST /auth/password-reset/request starts the password-reset flow.

Requests a password reset; shows an identical on-screen message whether or not the account exists, to avoid leaking account existence.

**Related:** US-006

### ARCH-EP-PASSWORD-RESET-CONFIRM · approved · source: architecture:endpoints

POST /auth/password-reset/confirm sets a new password using the reset token.

Sets a new password using the reset token; refuses expired or already-used tokens and enforces password rules.

**Related:** US-007

### ARCH-EP-ME · approved · source: architecture:endpoints

GET /me returns the signed-in user's basic profile.

Returns the signed-in user's basic profile; used by the frontend to gate access to the notes pages.

**Related:** US-008

### ARCH-EP-LIST-NOTES · approved · source: architecture:endpoints

GET /notes lists the caller's notes newest-first, with optional keyword search.

Lists the caller's notes newest-first; an optional q parameter runs PostgreSQL full-text search over title and body, scoped to the caller's own notes.

**Related:** US-009

### ARCH-EP-CREATE-NOTE · approved · source: architecture:endpoints

POST /notes creates a new empty note owned by the caller.

Creates a new empty note owned by the authenticated caller.

**Related:** US-010

### ARCH-EP-READ-NOTE · approved · source: architecture:endpoints

GET /notes/{id} reads a single note's full content.

Returns a note's full title, body, and last-edited timestamp. Refuses notes not owned by the caller.

**Related:** US-011

### ARCH-EP-UPDATE-NOTE · approved · source: architecture:endpoints

PUT /notes/{id} auto-saves edits to a note's title and/or body.

Updates title and/or body, refreshes last_edited_at, and returns the saved state. Refuses notes not owned by the caller.

**Related:** US-012

### ARCH-EP-DELETE-NOTE · approved · source: architecture:endpoints

DELETE /notes/{id} deletes the caller's note.

Deletes the caller's note so it can no longer be opened.

**Related:** US-013

### ARCH-CP-SIGNIN · approved · source: architecture:critical_paths

Documented critical path: signing in and establishing a server-side session.

A verified user submits email and password; the API verifies the password hash, creates a server-side session with an opaque token, and returns the token in the response body. The frontend stores it and sends it as a Bearer token on subsequent calls. Unverified users are told to verify first.

**Related:** US-004, ARCH-EP-LOGIN

### ARCH-CP-AUTOSAVE · approved · source: architecture:critical_paths

Documented critical path: auto-saving a note edit while the user types.

While editing, the frontend debounces changes and sends the latest title and body. The API confirms the note belongs to the caller, updates it, refreshes last_edited_at, and returns the saved state so the UI can show 'saved' and the new timestamp. On a failed request the UI shows the change is not yet saved.

**Related:** US-012, ARCH-EP-UPDATE-NOTE

### ARCH-CP-SEARCH · approved · source: architecture:critical_paths

Documented critical path: keyword search across the caller's own notes.

The user types a keyword; the frontend calls the list endpoint with a query. The API runs PostgreSQL full-text search scoped to the caller's notes and returns matches newest-first, or an empty set that the UI renders as a no-results message.

**Related:** US-009, ARCH-EP-LIST-NOTES

### ARCH-DEPLOYMENT · approved · source: architecture:deployment_nodes

Four deployment nodes host the system on AWS.

Web SPA Host: React 19 static build served as static assets from S3 + CloudFront. API Service: FastAPI 0.115 on Uvicorn, running in a Python 3.12 container on ECS Fargate. Database: Amazon RDS for PostgreSQL 16. Email Provider: SendGrid (SaaS).
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start building-blocks -->
## Building Block View

| ID | Name | Technology | Responsibility | Depends on |
|---|---|---|---|---|
| frontend | Notepad Web App | React 19 | Responsive SPA for registration, sign-in, password reset, the newest-first notes list, the auto-saving note editor, and keyword search; stores the opaque session token and sends it as Authorization: Bearer on every API call. | api |
| api | Notepad API | FastAPI 0.115 | REST API for account registration, email verification, sign-in/sign-out with server-side sessions, password reset, and per-user note CRUD and keyword search; hashes passwords, issues and revokes opaque session tokens, and enforces that each user accesses only their own notes. | database, email |
| database | Primary Database | PostgreSQL 16 | Stores users, session tokens, email verification and password-reset tokens, and notes; provides built-in full-text keyword search over note title and body. | — |
| email | Transactional Email | SendGrid | Sends account verification and password-reset emails reliably to users' inboxes. | — |

```mermaid
graph TD
  c_frontend["Notepad Web App"]
  c_api["Notepad API"]
  c_database["Primary Database"]
  c_email["Transactional Email"]
  c_frontend --> c_api
  c_api --> c_database
  c_api --> c_email
```
<!-- sdlc:auto:end building-blocks -->

<!-- sdlc:auto:start runtime -->
## Runtime View

### Sign in and establish a session

A verified user submits email and password; the API verifies the password hash, creates a server-side session with an opaque token, and returns the token in the response body. The frontend stores it and sends it as a Bearer token thereafter. Unverified users are told to verify first.

- **Components:** frontend, api, database
- **Modules:** auth.router, auth.service, auth.security, sessions.repository
- **Key functions:** login(email, password), verify_password(password, password_hash), create_session(user_id), generate_opaque_token()

```mermaid
sequenceDiagram
  participant U as Browser
  participant A as API
  participant D as Database
  U->>A: POST /auth/login email and password
  A->>D: fetch user by email
  D-->>A: user row with password_hash
  A->>A: verify_password and check email_verified
  A->>D: insert session with opaque token
  A-->>U: 200 token in body
  U->>U: store token and send as Bearer next call
```

### Auto-save a note edit

While editing, the frontend debounces changes and sends the latest title and body. The API confirms the note belongs to the caller, updates it, refreshes last_edited_at, and returns the saved state so the UI can show 'saved' and the new timestamp. On a failed request the UI shows the change is not yet saved.

- **Components:** frontend, api, database
- **Modules:** notes.router, notes.service, notes.repository, auth.dependencies
- **Key functions:** update_note(note_id, title, body, current_user), get_owned_note(note_id, user_id), touch_last_edited(note)

```mermaid
sequenceDiagram
  participant U as Browser
  participant A as API
  participant D as Database
  U->>A: PUT /notes/{id} Bearer token with title and body
  A->>D: select note where id and owner_id match
  D-->>A: note row
  A->>D: update title body and last_edited_at
  D-->>A: updated row
  A-->>U: 200 saved note with last_edited_at
  U->>U: show saved indicator and timestamp
```

### Keyword search across own notes

The user types a keyword; the frontend calls the list endpoint with a query. The API runs PostgreSQL full-text search scoped to the caller's notes and returns matches newest-first, or an empty set that the UI renders as a no-results message.

- **Components:** frontend, api, database
- **Modules:** notes.router, notes.service, notes.repository
- **Key functions:** list_notes(current_user, query), search_notes(user_id, keyword)

```mermaid
sequenceDiagram
  participant U as Browser
  participant A as API
  participant D as Database
  U->>A: GET /notes?q=keyword Bearer token
  A->>D: full-text search where owner_id matches order by last_edited_at desc
  D-->>A: matching note rows
  A-->>U: 200 list of notes or empty
```
<!-- sdlc:auto:end runtime -->

<!-- sdlc:auto:start deployment-view -->
## Deployment View

| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| Web SPA Host | React 19 static build on S3 + CloudFront | Static assets | CDN-distributed | dev |
| API Service | FastAPI 0.115 (Uvicorn) on ECS Fargate | Python 3.12 container | 1 task in dev, horizontally scalable | dev |
| Database | Amazon RDS for PostgreSQL 16 | PostgreSQL 16 | Single instance with automated backups | dev |
| Email Provider | SendGrid | SaaS | Managed | dev |

| Source | Target | Protocol |
|---|---|---|
| Web SPA Host | API Service | HTTPS |
| API Service | Database | TLS/PostgreSQL |
| API Service | Email Provider | HTTPS |

```mermaid
graph LR
  n_Web_SPA_Host["Web SPA Host<br/>React 19 static build on S3 + CloudFront"]
  n_API_Service["API Service<br/>FastAPI 0.115 (Uvicorn) on ECS Fargate"]
  n_Database["Database<br/>Amazon RDS for PostgreSQL 16"]
  n_Email_Provider["Email Provider<br/>SendGrid"]
  n_Web_SPA_Host -->|"HTTPS"| n_API_Service
  n_API_Service -->|"TLS/PostgreSQL"| n_Database
  n_API_Service -->|"HTTPS"| n_Email_Provider
```
<!-- sdlc:auto:end deployment-view -->

<!-- sdlc:auto:start decisions -->
## Architecture Decisions

| Layer | Choice | ADR |
|---|---|---|
| Frontend | React 19 | [ADR-0001](adr/frontend.md) |
| Backend | FastAPI 0.115 | [ADR-0002](adr/backend.md) |
| Database | PostgreSQL 16 | [ADR-0003](adr/database.md) |
| Cloud | AWS | [ADR-0004](adr/cloud.md) |
<!-- sdlc:auto:end decisions -->

<!-- sdlc:auto:start links -->
## Related Documents

- [Data Model](data-model.md)
- [API Specification](api/openapi.yaml)
- [Architecture Decision Records](adr/README.md)
<!-- sdlc:auto:end links -->
