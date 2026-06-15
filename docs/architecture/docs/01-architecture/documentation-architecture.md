# Documentation Architecture

## Purpose

Define how this repo organizes architecture knowledge without becoming another
pile of repeated architecture documents.

## Structure

```text
docs/
  00-start-here/      orientation, research, source inventory
  01-architecture/    canonical system architecture
  02-standards/       review rules and boundaries
  03-templates/       reusable document skeletons
  04-decisions/       ADRs
  05-skills/          skill catalog and usage notes
skills/
  <skill-name>/SKILL.md
```

## Documentation Types

| Type | Use For | Format |
| --- | --- | --- |
| System map | High-level shape | C4-style diagram and short explanation |
| Architecture doc | Stable subsystem design | arc42-inspired sections |
| Decision | A choice with consequences | ADR |
| How-to | Repeatable procedure | steps, commands, checks |
| Reference | Factual lookup | tables and contracts |
| Explanation | Why something works this way | prose and trade-offs |
| Skill | Agent behavior guidance | concise `SKILL.md` |

## Page Skeleton

Architecture pages should usually include:

- Purpose
- Current Recommendation
- Structure
- Invariants
- Source Notes
- Open Questions

Use the full [Architecture Doc Template](../03-templates/architecture-doc-template.md) when the topic is large.

## Canonicalization Flow

```mermaid
flowchart TD
  source[Source docs and code] --> inventory[Source Inventory]
  inventory --> synthesis[Canonical Synthesis]
  synthesis --> decision{Decision change?}
  decision -->|yes| adr[ADR]
  decision -->|no| docs[Docs Update]
  adr --> docs
  docs --> skill{Reusable agent guidance?}
  skill -->|yes| skillDoc[Skill]
  skill -->|no| done[Done]
```

## Invariants

- A doc that changes architecture must either link to an ADR or explain why no ADR is needed.
- A skill must be shorter and more procedural than the architecture doc it is based on.
- Source inventories should summarize stale documents instead of promoting them by accident.
- Docs should avoid copying large external pages. Link to official sources instead.

## Source Notes

This structure combines lessons from:

- PKSP source coverage and document inventory,
- Ultra-Ralph docs convention,
- C4 zoom levels,
- arc42 architecture sections,
- ADR decision records,
- Diataxis document separation.

## Open Questions

- Should docs include generated indexes for all skill frontmatter?
- Should every architecture page have an owner and review date?
