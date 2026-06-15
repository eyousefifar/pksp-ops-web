# AI Architecture Docs

This repo is the canonical architecture knowledge base for my AI codebases.

It is not a dump of every old note. It is the curated layer above those notes:
the place where repeated architecture decisions, source-backed research,
domain patterns, backend/mobile conventions, agent-loop designs, and reusable
skills become stable enough to use across projects.

## Read First

1. [Docs Summary](docs/SUMMARY.md)
2. [Operating Model](docs/00-start-here/operating-model.md)
3. [Research Synthesis](docs/00-start-here/research-synthesis.md)
4. [Source Inventory](docs/00-start-here/source-inventory.md)
5. [Backend Architecture](docs/01-architecture/backend-bun-elysia-drizzle.md)
6. [React Native Architecture](docs/01-architecture/react-native-expo-domain.md)
7. [AI Agent Systems](docs/01-architecture/ai-agent-systems.md)
8. [Skills Catalog](docs/05-skills/skills-catalog.md)

## What Belongs Here

- Canonical architecture decisions and their rationale.
- The current preferred backend, mobile, and AI-agent structures.
- Templates for PRDs, ADRs, domain docs, architecture docs, and skills.
- Source inventories that explain which old docs are authoritative, useful, or stale.
- Reusable skills for future AI agents and coding assistants.

## What Does Not Belong Here

- Full vendor documentation mirrors.
- One-off status reports that no longer affect current architecture.
- Generated output, scrape results, benchmark workspaces, and historical logs.
- Large copied documents when a short source inventory and link are enough.

## Current Direction

- Backend: Bun, TypeScript, Elysia, Drizzle ORM, Envoy front proxy, per-core Bun port pools, domain Elysia apps, controllers for validation/domain authorization, use cases, adapters, types, and Drizzle schema/table entities per domain.
- Mobile: Expo / React Native / MobX, domain-first modules inspired by `taskyn`, Expo Router, and performance-minded libraries such as Reanimated, Moti, and React Native Skia when they fit the feature.
- AI systems: research-first, event-driven, artifact-loop architecture inspired by Ultra-Ralph, Memory Nexus, and taskyn-style separation.
- Docs: C4 for maps, arc42-style sections for architecture narratives, ADRs for decisions, and Diataxis-style separation between tutorials, how-to guides, reference, and explanation.

## Source Rule

Every synthesized page should make it clear where the idea came from:

- local path,
- remote path,
- GitHub repo,
- official docs,
- or explicit owner decision.

When a source is stale but useful, keep the lesson and label the source as historical.
