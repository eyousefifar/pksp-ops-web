# 0001 Architecture Repo As Canonical Synthesis

## Status

Accepted

## Date

2026-05-27

## Context

Architecture notes exist across many local and remote repositories. Some are
current, some are historical, some are vendor mirrors, and some are generated
implementation reports. Copying all of them would make this repo harder to use.

## Decision

Use this repo as the canonical synthesis layer. Source docs remain in their
original repos and are referenced through inventories and source notes.

## Consequences

- This repo stays navigable.
- Old work remains traceable.
- Conflicting historical notes can be labeled instead of silently merged.
- Source inventories become part of the architecture system.

## Alternatives Considered

- Raw doc warehouse: rejected because it preserves volume instead of judgment.
- Per-project docs only: rejected because shared architecture lessons keep being rediscovered.

## Related

- `../00-start-here/source-inventory.md`
- `../00-start-here/research-synthesis.md`
