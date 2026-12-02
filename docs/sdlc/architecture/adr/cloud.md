<!-- sdlc:auto:start adr -->
# ADR-0004: Use AWS for Cloud

Status: Accepted  
Date: 2026-12-02

## Context and Problem Statement

Which Cloud technology does the project use? Decided in architecture v1.

## Considered Options

- AWS
- Google Cloud
- Azure

## Decision Outcome

Chosen option: AWS, because Approved stack. S3+CloudFront for the SPA, ECS Fargate for the API, and RDS PostgreSQL with automated backups and encryption at rest for reliable private hosting that grows as sign-ups increase.

## Consequences

More moving parts than a single PaaS, but matches the platform default and scales quietly.
<!-- sdlc:auto:end adr -->