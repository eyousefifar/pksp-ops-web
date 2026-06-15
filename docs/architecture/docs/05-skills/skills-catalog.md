# Skills Catalog

This repo includes repo-local skills. They are written as Codex-style `SKILL.md`
folders so future agents can load concise procedural guidance without loading
all architecture docs.

## Active Draft Skills

| Skill | Use When | Source |
| --- | --- | --- |
| [docs-harvester](../../skills/docs-harvester/SKILL.md) | Mining local, remote, or web docs into canonical architecture guidance | Source inventory, PKSP, Ultra-Ralph |
| [backend-bun-elysia-drizzle](../../skills/backend-bun-elysia-drizzle/SKILL.md) | Designing or reviewing Bun/Elysia/Drizzle backend domains behind Envoy | Ball backend, Lyra |
| [react-native-expo-domain](../../skills/react-native-expo-domain/SKILL.md) | Designing or reviewing Expo/React Native/MobX domain apps | taskyn, Ball app |
| [ai-agent-loop-architecture](../../skills/ai-agent-loop-architecture/SKILL.md) | Designing agent loops, memory, skills, research, verification, or QA systems | Ultra-Ralph, Memory Nexus, AI-CRM, Action Model |
| [architecture-review](../../skills/architecture-review/SKILL.md) | Reviewing a codebase or PR against this architecture system | Standards and ADRs |

## Promotion Rule

These skills are draft-active for this repo. Before installing them globally,
review:

- whether the frontmatter trigger is specific enough,
- whether the body is short enough,
- whether it references canonical docs instead of duplicating them,
- whether it has source provenance.

## Skill Writing Rule

Skills should tell the agent what to do, not reprint every architecture document.
If a skill needs detail, it should point to a doc under `docs/`.
