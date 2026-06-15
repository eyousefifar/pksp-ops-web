---
name: architecture-review
description: Use when reviewing a codebase, PR, or architecture document against this repo's backend, React Native, AI-agent, documentation, boundary, and definition-of-done standards.
---

# Architecture Review

## Review Order

1. Identify the affected domain or subsystem.
2. Read the matching architecture page under `docs/01-architecture`.
3. Check ADRs under `docs/04-decisions` for binding decisions.
4. Inspect source files that prove the actual structure.
5. Report bugs, boundary violations, missing tests, stale docs, and open risks.

## Findings First

Lead with concrete issues:

- severity,
- file/path,
- what is wrong,
- why it matters,
- what should change.

## Checks

- Backend: Envoy edge policy, controller-owned validation/domain authorization, authorized use cases, Drizzle entities, adapters, gateways.
- React Native: Expo Router thinness, MobX entity state, use cases/actions, adapters, UI states, library justification.
- AI agents: research sufficiency, artifacts, event trail, independent verification.
- Docs: source notes, ADRs, templates, inventory updates.

## Guardrails

- Do not suggest broad rewrites when a boundary fix is enough.
- Do not treat historical docs as current truth.
- Prefer repo conventions over generic advice.

## Reference

Read `docs/02-standards/review-and-done.md` and
`docs/02-standards/naming-and-boundaries.md`.
