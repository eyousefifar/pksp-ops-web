# Source Inventory

This page records the first pass through local, remote, and GitHub sources.

## Wheat

| Source | Location | Why It Matters | Use |
| --- | --- | --- | --- |
| Ultra-Ralph docs | `/Users/erfanyousefifar/Codes/ultra-ralph/docs` | Current AI-agent architecture: artifact loops, research, events, skills, memory, QA, contracts | Canonical AI system input |
| Ball backend docs | `/Users/erfanyousefifar/Codes/ball-app/backend/docs` | Current Bun/Elysia/Drizzle backend architecture and gotchas | Backend baseline |
| Ball app docs | `/Users/erfanyousefifar/Codes/ball-app/ball/docs` | Current Expo client decisions, design system, domain state direction | React Native baseline |
| taskyn develop | `https://github.com/ME-dynamics/taskyn/tree/develop` | Best mobile feature-folder architecture: entities/usecases/adapters/types/components/screens | Mobile structure baseline |
| Memory Nexus | `sixpath@192.168.254.4:/home/sixpath/Codes/memory-nexus` | AI memory, provider injection, graph/hybrid retrieval, document processing | Memory and knowledge systems |
| Lyra backend | `sixpath@192.168.254.4:/home/sixpath/Codes/lyra/backend` | Mini-app backend architecture in Bun/Elysia/Drizzle | Domain backend support |
| AI-CRM v2 | `sixpath@192.168.254.4:/home/sixpath/Codes/ai-crm` | Focused agent pipelines, structured output, cleanup discipline | Agent pipeline support |
| Action Model desktop | `sixpath@192.168.254.4:/home/sixpath/Codes/action-model` | Main Agent + CUA orchestration and human-in-loop design | Desktop automation support |
| PKSP docs | `/Users/erfanyousefifar/Codes/pksp` | Best example of source coverage, inventory, and operations docs | Documentation system support |

## Useful But Historical

| Source | Location | Preserve As |
| --- | --- | --- |
| Ultra-Ralph old | `/Users/erfanyousefifar/Codes/U-R/ultra-ralph-old` and remote mirror | Bun workspace, Metro, Expo, Electron, TDD gotchas |
| Ball archive docs | `/Users/erfanyousefifar/Codes/ball-app/docs/archive` | Historical product and implementation context only |
| Lyra older docs | `sixpath@192.168.254.4:/home/sixpath/Codes/lyra/docs` | Product/domain examples, not canonical target |
| Action Model implementation reports | remote `docs/implementation`, `docs/performance`, `docs/migration` | Specific lessons only when matching a future task |

## Chaff Or Reference Only

| Source Type | Examples | Rule |
| --- | --- | --- |
| Vendor mirrors | Next.js, Payload, MobX, Expo, Elysia copied docs | Do not import wholesale; link or summarize only when needed |
| Generated status reports | cleanup reports, implementation complete summaries, ad hoc migration notes | Mine for lessons, then exclude from canonical docs |
| Benchmark workspaces | Ultra-Ralph compare results and task files | Keep out unless writing benchmarking docs |
| Scrape/output data | sunbird clone content, scraper outputs, JSONL/log files | Exclude from architecture docs |
| Node modules, dist, coverage | all repos | Ignore |

## First-Pass Gaps

- Need a second pass over actual current source code in Ball backend and Ball app, not only docs.
- Need owner confirmation on whether future MobX clients should use singletons, a registry/facade, or another store wiring pattern.
- Backend gateways are optional until another domain needs a public cross-domain surface.
- Need a decision on publishing format: plain Markdown, GitBook, Docusaurus, MkDocs, or generated static site.

## Harvest Rule

When adding a new source, update this page before turning it into canonical guidance.
