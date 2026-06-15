# 0005 Research-First Source Harvesting

## Status

Accepted

## Date

2026-05-27

## Context

Architecture planning repeatedly depends on current framework behavior, old repo
lessons, and external best practices. Model memory alone is not reliable enough.

## Decision

Use research-first source harvesting for architecture work.

Before writing or changing canonical architecture guidance:

1. Inventory local, remote, and web sources.
2. Classify sources as canonical, adopted, historical, vendor reference, or chaff.
3. Synthesize the reusable lesson.
4. Cite source paths or URLs.
5. Update ADRs or skills if the lesson becomes a durable rule.

## Consequences

- Planning becomes more accurate and traceable.
- Source inventories become first-class docs.
- Canonical pages stay smaller than the source material.
- Research can take longer, but the result is less likely to repeat stale mistakes.

## Alternatives Considered

- Write from memory first: rejected for architecture accuracy.
- Copy source docs wholesale: rejected because it recreates the chaff problem.

## Related

- `../00-start-here/source-inventory.md`
- `../00-start-here/research-synthesis.md`
- `../../skills/docs-harvester/SKILL.md`
