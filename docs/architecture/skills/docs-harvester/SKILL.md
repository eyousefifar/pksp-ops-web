---
name: docs-harvester
description: Use when mining local repos, remote machines, GitHub repos, or web research into canonical architecture docs while separating current signal from stale notes, vendor mirrors, generated reports, and other chaff.
---

# Docs Harvester

## Workflow

1. Inventory sources first: local paths, remote paths, GitHub repos, and web URLs.
2. Classify each source as canonical, adopted, historical, vendor reference, or chaff.
3. Read only high-signal docs and representative source files.
4. Extract reusable decisions, invariants, gotchas, and patterns.
5. Write concise canonical synthesis in `docs/`.
6. Add or update an ADR when a recommendation changes structure or behavior.
7. Update `docs/00-start-here/source-inventory.md`.

## Wheat Signals

- current README or docs index,
- architecture docs,
- ADRs,
- domain docs,
- gotchas,
- test and quality guides,
- source files that prove folder/layer patterns.

## Chaff Signals

- vendor docs mirrors,
- generated status reports,
- old migration reports,
- scrape outputs,
- benchmark task workspaces,
- `node_modules`, `dist`, `coverage`, logs.

## Guardrails

- Do not copy whole source docs into this repo.
- Preserve source paths and URLs.
- Mark historical material as historical.
- Prefer source-backed synthesis over model memory.
- Ask the user only when a missing decision materially changes architecture.
