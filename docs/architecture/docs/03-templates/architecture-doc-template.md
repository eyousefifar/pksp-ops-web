# Architecture Doc Template

~~~md
# <System Or Subsystem Name>

## Purpose

What this system exists to do.

## Current Recommendation

The preferred architecture in one or two paragraphs.

## Context

Relevant product, technical, operational, and team constraints.

## Structure

```text
src/
  ...
```

## Runtime View

How data/control moves through the system.

```mermaid
flowchart TD
  A --> B
```

## Contracts

Important inputs, outputs, schemas, events, or APIs.

## Invariants

Rules that must remain true.

## Alternatives Considered

What was rejected and why.

## Source Notes

Paths, URLs, docs, or owner decisions used to write this page.

## Open Questions

Questions that materially affect implementation or future decisions.
~~~
