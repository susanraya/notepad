<!-- sdlc:auto:start adr -->
# ADR-0001: Use React 19 for Frontend

Status: Accepted  
Date: 2026-12-02

## Context and Problem Statement

Which Frontend technology does the project use? Decided in architecture v1.

## Considered Options

- React 19
- Vue
- Svelte

## Decision Outcome

Chosen option: React 19, because Approved stack. Drives the responsive notes list, the debounced auto-saving editor, and the live search box as a single-page app that stores the opaque session token and sends it as a Bearer header.

## Consequences

A SPA needs client-side routing and auth-gating of notes pages; served from its own origin separate from the API.
<!-- sdlc:auto:end adr -->