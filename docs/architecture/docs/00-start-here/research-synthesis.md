# Research Synthesis

Last researched: 2026-05-27.

## Internet Research

The repo structure is based on a practical hybrid of these documentation systems:

| Source | What To Use |
| --- | --- |
| [C4 model](https://c4model.com/) | Use Context, Container, Component, and Code diagrams when explaining system shape at different zoom levels. |
| [arc42](https://arc42.org/) | Use consistent architecture sections: goals, constraints, context, building blocks, runtime view, deployment, decisions, risks. |
| [Architecture Decision Records](https://adr.github.io/) | Record significant architecture decisions as small dated documents with context, decision, and consequences. |
| [Diataxis](https://diataxis.fr/) | Separate tutorials, how-to guides, reference, and explanation so docs answer the reader's intent. |
| [Bun docs](https://bun.com/docs) | Treat Bun as runtime, package manager, test runner, and script runner unless a project requires Node-specific behavior. |
| [Elysia docs](https://elysiajs.com/) | Model each backend domain as a small Elysia app/plugin with route-local validation, domain authorization gates, and explicit composition. |
| [Drizzle docs](https://orm.drizzle.team/docs/overview) | Keep schema/table definitions typed and close to the domain as entities; use Drizzle Kit for migrations. |
| [Envoy docs](https://www.envoyproxy.io/docs/envoy/latest/) | Put Envoy in front of deployed Bun/Elysia services for routing, JWT verification, rate limiting, load balancing, health checks, overload protection, and access logs. |
| [Expo docs](https://docs.expo.dev/) | Use Expo as the React Native application platform, with Expo Router for modern route structure when starting new clients. |
| [MobX docs](https://mobx.js.org/observable-state) | Use observable domain state, computed values, and actions for client entities. |
| [Reanimated docs](https://docs.swmansion.com/react-native-reanimated/docs/fundamentals/getting-started) | Use Reanimated as the animation foundation when UI-thread performance matters. |
| [React Native Skia docs](https://shopify.github.io/react-native-skia/docs/getting-started/installation) | Use Skia for canvas-heavy graphics, shaders, charts, image effects, and custom drawing. |
| [Moti docs](https://moti.fyi/) | Use Moti for declarative transitions when it improves ergonomics on top of Reanimated. |

## Repo Research

### taskyn

Source: [ME-dynamics/taskyn develop](https://github.com/ME-dynamics/taskyn/tree/develop), cloned to `/tmp/taskyn-develop`.

The codebase is the clearest model for mobile domain structure. Its strongest pattern is not a specific library version; it is the separation inside each feature:

```text
app/<domain>/
  entities/
  usecases/
  adapters/
  types/
  components/
  screens/
  index.ts
```

Observed counts from the repo: 87 adapter files, 66 use case files, 45 type files, 27 entity files, 85 components, 67 screens, and 99 shared library files.

Adopt:

- domain folders as the unit of ownership,
- entity state separated from screens,
- use cases as named functions,
- adapters for network/parsing/platform behavior,
- screen components as orchestration surfaces rather than business logic containers,
- a shared library layer for storage, network, typography, inputs, events, and logging.

Do not adopt blindly:

- old Expo SDK and React Native versions,
- React Navigation-first assumptions when Expo Router is the modern target,
- global singleton details without checking the current client architecture.

### Ultra-Ralph

Source: `/Users/erfanyousefifar/Codes/ultra-ralph/docs`.

This is the strongest AI-agent architecture source. Adopt:

- research-first planning,
- explicit artifact loops,
- Planner / Thinker / Critic / Worker / Verifier / QA role separation,
- durable events,
- evidence bundles,
- skill registry,
- memory and knowledge separation,
- primitive agents as capability gates,
- Meta Harness as offline learning, not hot-path mutation.

### Ball Backend

Source: `/Users/erfanyousefifar/Codes/ball-app/backend/docs`.

This is the strongest current backend source. Adopt:

- Bun + Elysia + Drizzle + TypeScript strict mode,
- Envoy as the deployed front proxy for Bun/Elysia services,
- domain controllers as Elysia apps and domain security gates,
- route validation, trusted identity checks, permissions, and domain authorization in controllers,
- edge JWT verification, rate limiting, routing, load balancing, and proxy telemetry in Envoy,
- use cases as authorized business workflows and domain invariants,
- Drizzle schema/table models as entities,
- per-domain model schemas for validation,
- controlled gateway functions for cross-domain access,
- global app composition in the server entrypoint,
- docs that stay aligned with mounted runtime routes.

### Ball App

Source: `/Users/erfanyousefifar/Codes/ball-app/ball/docs`.

This is the strongest current Expo source. Adopt:

- web/PWA-first Expo shell where appropriate,
- token-driven UI foundation,
- domain stores/entities separated from side-effect actions,
- Persian and mixed-script layout readiness when needed,
- route guards that protect auth and role access without hiding legitimate empty states,
- docs split into decisions, gotchas, components, design-system, and specs.

### Memory Nexus

Source: `sixpath@192.168.254.4:/home/sixpath/Codes/memory-nexus`.

Adopt:

- provider injection for LLM/vector/database/graph backends,
- Result-style error contracts where useful,
- memory lifecycle: extract, search existing, decide ADD/UPDATE/SUPERSEDE/ARCHIVE/NOOP, execute,
- hybrid retrieval across semantic, keyword, graph, recency, and importance signals,
- graph-aware memory with typed edges,
- document processing pipelines with chunk, embed, analyze, cross-reference, expand, summarize, enrich, save.

### Lyra

Source: `sixpath@192.168.254.4:/home/sixpath/Codes/lyra`.

Adopt the "mini-app" framing for backend domains:

- isolated domain apps,
- interface-based communication,
- controller/use-case/entity/test/type layers,
- Bun + Elysia + Drizzle as a repeatable default.

### AI-CRM

Source: `sixpath@192.168.254.4:/home/sixpath/Codes/ai-crm`.

Adopt:

- focused agent pipeline with clear contracts,
- stateless agents where possible,
- rule-based fast paths before LLM calls,
- structured outputs and typed errors,
- cleanup discipline: remove old agent systems after migration instead of keeping v1 and v2 forever.

### Action Model

Source: `sixpath@192.168.254.4:/home/sixpath/Codes/action-model`.

Adopt:

- Main Agent Orchestrator pattern,
- task decomposition into few major objectives,
- CUA/output filtering through the main agent instead of direct worker-to-user chatter,
- human-in-the-loop for sensitive or scope-changing actions,
- action audit trails.

### PKSP Docs

Source: `/Users/erfanyousefifar/Codes/pksp`.

Adopt the documentation discipline:

- source document coverage,
- complete inventory,
- business-facing implementation standards,
- operations/runbooks/policies separated from architecture,
- archive docs kept but not treated as live truth.

## Main Recommendation

Use this repo as a synthesis hub with four stable pillars:

1. Architecture docs: current system shapes and constraints.
2. ADRs: decisions that should survive across projects.
3. Templates: repeatable authoring forms.
4. Skills: agent-readable guidance for future work.

This keeps the wheat from the chaff while preserving source traceability.
