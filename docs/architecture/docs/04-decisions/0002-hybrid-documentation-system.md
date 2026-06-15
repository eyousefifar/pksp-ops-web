# 0002 Hybrid Documentation System

## Status

Accepted

## Date

2026-05-27

## Context

No single documentation framework covers all needs. Architecture needs diagrams,
decisions, explanation, reference, and how-to material.

## Decision

Use a hybrid system:

- C4 for architecture zoom levels and diagrams.
- arc42-style sections for subsystem architecture docs.
- ADRs for significant decisions.
- Diataxis separation for tutorial, how-to, reference, and explanation intent.

## Consequences

- Readers can find the right kind of document.
- Decisions become durable and reviewable.
- Architecture pages have consistent shape without becoming rigid.
- The repo avoids mixing implementation how-to with deep rationale everywhere.

## Alternatives Considered

- Only ADRs: rejected because ADRs do not explain the whole system.
- Only arc42: rejected because short decisions and how-to guides need lighter forms.
- Only GitBook-style hierarchy: rejected because navigation does not define document intent.

## Related

- `../01-architecture/documentation-architecture.md`
