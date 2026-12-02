<!-- sdlc:auto:start adr -->
# ADR-0002: Use FastAPI 0.115 for Backend

Status: Accepted  
Date: 2026-12-02

## Context and Problem Statement

Which Backend technology does the project use? Decided in architecture v1.

## Considered Options

- FastAPI 0.115
- Django REST Framework
- Flask

## Decision Outcome

Chosen option: FastAPI 0.115, because Approved stack. Handles registration, email verification, token sessions, password reset, and per-user note CRUD and search with minimal plumbing.

## Consequences

Session storage and token lifecycle are implemented explicitly rather than provided by a batteries-included framework.
<!-- sdlc:auto:end adr -->