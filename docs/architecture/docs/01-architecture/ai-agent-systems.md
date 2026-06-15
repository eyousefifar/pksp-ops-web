# AI Agent Systems

## Purpose

Define the preferred architecture for AI coding agents, research systems, memory
systems, and desktop automation loops.

## Current Recommendation

Use a research-first, event-driven, artifact-loop architecture.

The system should produce inspectable artifacts, review them, and advance only
when sufficiency gates pass or explicit accepted gaps are recorded.

## Operating Model

```mermaid
flowchart TD
  user[User Task] --> intake[Intake]
  intake --> research[Research Loop]
  research --> prd[PRD Loop]
  prd --> planning[Planning Loop]
  planning --> tickets[Ticket Core Loops]
  tickets --> qa[Runtime QA Loop]
  qa --> delivery[Delivery]
  delivery --> learning[Offline Learning]
```

## Core Roles

| Role | Responsibility |
| --- | --- |
| Researcher | Discover and synthesize source-backed knowledge |
| Clarifier | Ask targeted questions when missing input blocks progress |
| PRD Writer | Convert intent and research into concrete product requirements |
| Planner | Own task graph, dependencies, ticket state, and retry decisions |
| Thinker | Build a task-specific execution architecture and worker spec |
| Critic | Review the plan before execution |
| Worker | Execute the bounded ticket |
| Verifier | Independently judge evidence and acceptance criteria |
| QA Agent | Exercise the real product experience |
| Memory Agent | Curate durable operational memories |
| Skill Agent | Curate reusable skills |
| Meta Harness | Learn offline from completed runs through replay validation |

## Artifact Loop Pattern

Every major stage should follow:

1. Draft artifact.
2. Review artifact.
3. Issue sufficiency verdict.
4. Revise, escalate, or accept explicit gap.
5. Activate artifact for the next stage.

Artifacts include:

- research plan,
- research artifact,
- PRD,
- planning graph,
- ticket,
- worker spec,
- verifier verdict,
- QA report,
- delivery report,
- skill candidate.

## Event Backbone

Events are the source of truth for progress and recovery:

- lifecycle,
- research,
- planning,
- execution,
- verification,
- QA,
- human,
- memory,
- knowledge,
- operational.

Required metadata:

- event id,
- event type,
- timestamp,
- correlation id,
- causation id,
- producer,
- scope,
- payload,
- version,
- idempotency key.

## Memory And Knowledge

Keep memory and knowledge separate.

| System | Stores | Authority |
| --- | --- | --- |
| Knowledge | external docs, harvested sources, package docs, repo docs | source-backed reference |
| Memory | learned project conventions, user preferences, verifier lessons, failures | operational context |

Memory ingestion should follow the Memory Nexus pattern:

1. Extract memory candidates.
2. Search existing memories.
3. Decide add, supersede, archive, delete, link, or noop.
4. Execute structured operations.
5. Preserve provenance and history.

Retrieval should combine semantic, keyword, graph, recency, importance, and
freshness signals where useful.

## Skills

Skills are curated, versioned, reusable guidance.

Use progressive disclosure:

- Level 0: manifest metadata,
- Level 1: `SKILL.md`,
- Level 2: references or scripts only when needed.

Automatically generated skills must be validated through replay before becoming
active execution guidance.

## Main Agent Orchestration

For desktop automation or CUA-like systems, use a Main Agent Orchestrator:

- decompose tasks into a few large objectives,
- keep CUA/worker output filtered through the main agent,
- ask humans only for sensitive, risky, or scope-changing decisions,
- maintain intermediate results,
- preserve an action audit trail.

## Invariants

- No serious plan from model memory alone when framework or API facts matter.
- Research can ingest broadly, but execution context must stay small.
- Worker and Verifier must stay independent.
- Core agents should not call raw tools directly if primitive agents exist.
- Hidden state is risk; durable artifacts and events are preferred.
- Runtime QA is mandatory for user-facing behavior.
- Offline learning must not mutate the hot path without validation.

## Source Notes

This page synthesizes:

- `/Users/erfanyousefifar/Codes/ultra-ralph/docs`
- `sixpath@192.168.254.4:/home/sixpath/Codes/memory-nexus`
- `sixpath@192.168.254.4:/home/sixpath/Codes/ai-crm`
- `sixpath@192.168.254.4:/home/sixpath/Codes/action-model`

## Open Questions

- Which artifacts need independent LLM reviewers in v1?
- Should the event store start with SQLite, Postgres, or append-only files?
- Which memories should become skills rather than remaining recall-only context?
