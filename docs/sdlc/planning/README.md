# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Account Registration and Authentication: individual users register with email/password, verify their email, sign in, and recover access via password reset, with private, per-user notes and checkable sign-in/session security outcomes.

Assumption noted in plan: email+password signup/login with email verification and password reset; transactional emails sent via a standard email provider requiring operator-configured credentials; no regional/regulatory constraints specified, standard privacy practices apply.

**Related:** US-001, US-002, US-003, US-004, US-005

### EPIC-002 · approved · source: planning:EPIC-002

Note Management: users create, open, read, edit, and delete their own plain-text notes (title + body only), with automatic saving, last-edited timestamps, and strict ownership privacy.

Assumption noted in plan: no rich text, images, or attachments; no sharing/collaboration between users; app is free to use with no payments, billing, or paid tiers.

**Related:** US-006, US-007, US-008, US-009, US-010

### EPIC-003 · approved · source: planning:EPIC-003

Finding Notes in a Single List: all of a user's notes appear in one newest-first list with a keyword search box; no folders, notebooks, or tags.

Assumption noted in plan: folders/notebooks and tags/labels for organizing notes are explicitly out of scope.

**Related:** US-011, US-012

### EPIC-004 · approved · source: planning:EPIC-004

Responsive Web Access: the product is a responsive web application usable from desktop and mobile browsers (not a native app), with web pages and API served from two different web addresses.

Assumption noted in plan: delivered as a responsive web app that works on mobile browsers rather than a native mobile or desktop app.

**Related:** US-013
<!-- sdlc:auto:end narrative -->
