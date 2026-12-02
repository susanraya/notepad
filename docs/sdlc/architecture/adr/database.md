<!-- sdlc:auto:start adr -->
# ADR-0003: Use PostgreSQL 16 for Database

Status: Accepted  
Date: 2026-12-02

## Context and Problem Statement

Which Database technology does the project use? Decided in architecture v1.

## Considered Options

- PostgreSQL 16
- MySQL
- SQLite

## Decision Outcome

Chosen option: PostgreSQL 16, because Approved stack. Relational users-and-notes model with one owner per note, and built-in full-text search (tsvector + GIN) covers the keyword search box with no extra service.

## Consequences

Full-text search is good for this scope but less tunable than a dedicated search engine, which is unnecessary here.
<!-- sdlc:auto:end adr -->