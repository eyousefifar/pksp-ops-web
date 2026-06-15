# 0003 Bun Elysia Drizzle Backend Baseline

## Status

Accepted

## Date

2026-05-27

## Context

Future backend services should use Bun. Existing strong backend docs in Ball and
Lyra already converge on Bun, Elysia, TypeScript, Drizzle, use cases, entities,
adapters, and controllers.

## Decision

Use Bun + Elysia + Drizzle as the default backend baseline. Backend domains use
the same domain/usecase/entity/adapter architecture as React Native domains,
with Elysia controllers replacing screens/components.

Each domain owns:

- `controllers/` for its Elysia app/API routes, validation, trusted identity checks, permissions, and domain authorization,
- `usecases/` for authorized business workflows and domain invariants,
- `entities/` for Drizzle schema/table models and pure rules,
- `adapters/` for I/O,
- `types/` for contracts,
- `model.ts` for validation schemas,
- optional `gateways/` for cross-domain access.

The root server composes domain Elysia apps.

## Consequences

- Backend code stays modular without microservice overhead.
- Domains can be reviewed independently.
- Drizzle schema/table entities stay close to business ownership.
- Edge security is handled by Envoy; domain authorization remains visible at the controller boundary.
- Route docs must stay aligned with mounted Elysia controllers.

## Alternatives Considered

- Express or Fastify: rejected as default because existing projects and preferences favor Elysia on Bun.
- Microservices by default: rejected because modular monolith gives cleaner early velocity.
- Separate ORM entity models and Drizzle schemas: rejected as default because it creates duplication too early.

## Related

- `../01-architecture/backend-bun-elysia-drizzle.md`
- `0006-envoy-front-proxy-for-bun-elysia-deployment.md`
