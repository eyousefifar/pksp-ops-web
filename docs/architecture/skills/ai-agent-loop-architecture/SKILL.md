---
name: ai-agent-loop-architecture
description: Use when designing, implementing, or reviewing AI agent systems that involve research, PRDs, planning, worker execution, verification, QA, memory, knowledge, skills, event logs, or desktop automation.
---

# AI Agent Loop Architecture

## Default Operating Model

Use artifact loops:

1. Research.
2. PRD.
3. Planning.
4. Ticket execution.
5. Runtime QA.
6. Delivery.
7. Offline learning.

Each loop drafts an artifact, reviews it, issues a sufficiency verdict, then
revises, escalates, accepts an explicit gap, or activates it.

## Rules

- Do not plan serious work from model memory alone when current facts matter.
- Keep research ingestion broad but execution context small.
- Keep Worker and Verifier independent.
- Use durable events for externally visible state changes.
- Separate memory from knowledge.
- Treat skills as curated, versioned guidance with provenance.
- Ask humans only for material missing decisions, access, risk, or accepted gaps.
- Desktop/CUA systems should route worker output through a Main Agent Orchestrator.

## Verification

- Check artifacts have source notes and status.
- Check evidence proves acceptance criteria.
- Check memory and skills do not override source evidence.

## Reference

Read `docs/01-architecture/ai-agent-systems.md` for full guidance.
