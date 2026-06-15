---
name: backend-bun-elysia-drizzle
description: Use when designing, implementing, or reviewing a Bun TypeScript backend that uses Elysia domain apps, Drizzle ORM entities, use cases, adapters, types, controllers, and modular server composition.
---

# Backend Bun Elysia Drizzle

## Default Shape

Use one domain folder per bounded context:

```text
src/domains/<domain>/
  controllers/
  usecases/
  entities/
  adapters/
  types/
  gateways/
  model.ts
  index.ts
```

The root server composes domain Elysia apps under a versioned API prefix. This
uses the same domain/usecase/entity/adapter pattern as the React Native
architecture, with controllers replacing screens/components. Deployed services
run behind Envoy.

## Rules

- Use Bun commands: `bun`, `bun run`, `bun test`, `bunx`.
- Envoy owns edge JWT verification, rate limits, routing, load balancing, request limits, and proxy telemetry.
- Run deployed Bun/Elysia services as a per-service port pool, typically one Bun process per core.
- Controllers are Elysia route apps that own route setup, validation, trusted identity checks, permissions, and domain authorization.
- Use cases run authorized business workflows and enforce domain invariants.
- Drizzle schema/table definitions are the domain entities.
- Adapters own database, provider, parser, and external I/O.
- `model.ts` owns Elysia/TypeBox route validation schemas.
- Cross-domain access goes through gateways or shared contracts.
- Avoid `any`; validate unknown inputs at boundaries.

## Verification

- Run typecheck and tests with Bun.
- Check migrations when entity schemas change.
- Compare docs against mounted controller routes.
- Check deployed service docs include Envoy route prefix, cluster name, local Bun ports, health endpoint, identity context, and rate limit policy.

## Reference

Read `docs/01-architecture/backend-bun-elysia-drizzle.md` for full guidance.
