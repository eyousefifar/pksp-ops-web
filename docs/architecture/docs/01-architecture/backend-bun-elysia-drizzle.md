# Backend Architecture: Bun + Elysia + Drizzle

## Purpose

Define the preferred backend architecture for new AI-backed products and services.

## Current Recommendation

Use a modular monolith in Bun, with one Elysia app per domain and Envoy as the
canonical front proxy. Backend domains use the same domain/usecase/entity/adapter
architecture as the React Native client, replacing screens and components with
controllers. Each domain owns its Drizzle entities, use cases, types, adapters,
validation model, and controller routes. The root server composes domains into
one API, and Envoy routes public traffic to the running Bun processes.

## Target Stack

| Concern | Default |
| --- | --- |
| Runtime | Bun |
| Language | TypeScript strict mode |
| HTTP framework | Elysia |
| ORM | Drizzle ORM |
| Validation | Elysia `t` / TypeBox at route boundaries |
| Front proxy | Envoy |
| Migrations | Drizzle Kit |
| Tests | `bun test` |
| API type sharing | Eden Treaty when useful |

## Domain Layout

```text
src/
  domains/
    <domain>/
      controllers/
        index.ts          # Elysia domain app, routes, validation, security
      usecases/
        create-thing.ts   # authorized business workflow
        index.ts
      entities/
        thing.ts          # Drizzle schema/table model and pure rules
        index.ts
      adapters/
        repositories/
        providers/
        parsers/
        index.ts
      types/
        index.ts          # DTOs, usecase inputs, domain unions
      gateways/
        index.ts          # optional public cross-domain surface
      model.ts            # Elysia/TypeBox route schemas
      db.ts               # optional domain-scoped Drizzle instance
      index.ts
  database/
    schema/
      index.ts            # Drizzle Kit global schema barrel
    migrations/
    sqlite.ts | postgres.ts
    utils.ts
  middleware/
    error-handler.ts
    errors.ts
    logger.ts
  server/
    app.ts                # root Elysia composition
    listen.ts
```

## Layer Rules

| Layer | Owns | Must Not Own |
| --- | --- | --- |
| Envoy | public ingress, TLS/headers, JWT verification, rate limits, request limits, routing, load balancing, access logs, overload protection | domain authorization |
| Controller | Elysia app, route setup, request/response validation, trusted proxy context checks, route permissions, domain authorization, calling use cases | domain algorithms, edge proxy policy |
| Use case | authorized business workflow, domain invariants, transactions | HTTP status handling, permission gates |
| Entity | Drizzle schema/table models, enums, pure rules | network calls, runtime side effects |
| Adapter | database queries, external providers, parsers | cross-domain policy decisions |
| Type | DTOs and contracts | runtime behavior |
| Gateway | explicit cross-domain access | deep imports into another domain |

## Domain Controller Pattern

```ts
import { Elysia } from "elysia";
import { ThingModel } from "../model";
import { createThing, listThings } from "../usecases";

export const thingRoutes = new Elysia({ prefix: "/things" })
  .get("/", ({ query }) => listThings(query), {
    query: ThingModel.listQuery,
  })
  .post("/", ({ body }) => createThing(body), {
    body: ThingModel.createBody,
  });
```

The controller is the API route surface and domain security gate. Envoy performs
edge enforcement first. The controller then validates the request, accepts only
trusted identity context from the known proxy path, enforces route permissions
and domain authorization, then calls use cases with authorized input. Other
domains should be mounted by the root server, not imported into this controller.

## Root Server Pattern

```ts
import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { swagger } from "@elysiajs/swagger";

import { errorHandler } from "../middleware/error-handler";
import { logger } from "../middleware/logger";
import { authRoutes } from "../domains/auth/controllers";
import { thingRoutes } from "../domains/things/controllers";

export const app = new Elysia({ prefix: "/api/v1" })
  .use(cors({ credentials: true }))
  .use(swagger())
  .use(errorHandler)
  .use(logger)
  .use(authRoutes)
  .use(thingRoutes);

export type App = typeof app;
```

## Envoy Deployment Pattern

All deployed Bun/Elysia services sit behind Envoy.

```text
internet/client
  -> Envoy listener
  -> Envoy route by host/path
  -> Envoy cluster for service
  -> Bun process port pool, one process per core
  -> Elysia root app
  -> domain controller
  -> use case
```

Default runtime topology:

- each Bun/Elysia service runs one Bun process per available core,
- each process listens on its own local port,
- Envoy defines a named upstream cluster for that service's port pool,
- Envoy routes by host/path to the correct cluster,
- Envoy load-balances across the local Bun ports,
- each service exposes a health endpoint used by Envoy health checks.

Envoy owns edge behavior:

- JWT verification by issuer, audience, JWKS, and route rule,
- local or global rate limits, preferably per route or service,
- TLS termination, trusted forwarding headers, and header normalization,
- request size/time limits, safe retries/timeouts, and circuit breaking,
- overload protection and backpressure before requests reach Bun,
- access logs, proxy metrics, and edge telemetry.

Controllers own domain behavior after Envoy:

- reject requests missing the expected trusted identity context,
- validate route params, query, body, headers, cookies, and responses,
- enforce route permissions and domain authorization,
- call use cases only with authorized input.

Each service's docs must record its public route prefix, internal Bun port pool,
health endpoint, expected identity context, Envoy cluster name, and required
Envoy policies.

## Drizzle Entity Rule

Drizzle schema/table definitions are the domain entities. Do not create a second
parallel ORM/domain model unless the domain has a real mapping problem.

```text
src/domains/workouts/entities/exercise.ts
src/domains/workouts/entities/plan.ts
src/domains/workouts/schema.ts
src/database/schema/index.ts
```

`src/database/schema/index.ts` is for Drizzle Kit discovery. Runtime code should
prefer domain-owned schema exports.

## Cross-Domain Access

Default rule: no direct imports into another domain's use cases, repositories,
or entities.

Use one of:

- a domain gateway,
- a shared contract under `src/shared`,
- an application-level orchestration use case that coordinates multiple domains.

Gateways should return DTOs and validate inputs. They are not a shortcut to
another domain's internals.

## Invariants

- No `any` in production code.
- Envoy is required in front of deployed Bun/Elysia services.
- Envoy owns edge JWT verification, rate limiting, routing, load balancing, and proxy telemetry.
- Controllers own route setup, validation, trusted identity checks, permissions, and domain authorization.
- Use cases run authorized business workflows and enforce domain invariants.
- Adapters own I/O.
- Drizzle entities live in the owning domain.
- Migrations are generated, reviewed, and committed.
- Runtime routes and docs must stay aligned.
- Cookie auth requires aligned backend URL, CORS origins, and client API base URL.
- Service docs must keep Envoy routes, clusters, health checks, and Bun port pools aligned.

## Source Notes

This page synthesizes:

- `/Users/erfanyousefifar/Codes/ball-app/backend/docs/architecture.md`
- `/Users/erfanyousefifar/Codes/ball-app/backend/docs/database.md`
- `/Users/erfanyousefifar/Codes/ball-app/backend/docs/elysia-patterns.md`
- `/Users/erfanyousefifar/Codes/ball-app/backend/docs/gotchas.md`
- `sixpath@192.168.254.4:/home/sixpath/Codes/lyra/backend/CLAUDE.md`
- official Bun docs: `https://bun.com/docs`
- official Elysia validation docs: `https://elysiajs.com/essential/validation`
- official Elysia lifecycle docs: `https://elysiajs.com/essential/life-cycle`
- official Drizzle schema docs: `https://orm.drizzle.team/docs/sql-schema-declaration`
- official Drizzle migrations docs: `https://orm.drizzle.team/docs/migrations`
- official Envoy listener docs: `https://www.envoyproxy.io/docs/envoy/latest/configuration/listeners/listeners`
- official Envoy JWT authentication docs: `https://www.envoyproxy.io/docs/envoy/latest/configuration/http/http_filters/jwt_authn_filter.html`
- official Envoy rate limit docs: `https://www.envoyproxy.io/docs/envoy/latest/configuration/http/http_filters/rate_limit_filter.html`
- official Envoy local rate limit docs: `https://www.envoyproxy.io/docs/envoy/latest/configuration/http/http_filters/local_rate_limit_filter`
- official Envoy overload manager docs: `https://www.envoyproxy.io/docs/envoy/latest/configuration/operations/overload_manager/overload_manager`
- official Envoy access log docs: `https://www.envoyproxy.io/docs/envoy/latest/configuration/observability/access_log/usage.html`

## Resolved Defaults

- Envoy is the default front proxy for all deployed Bun/Elysia servers.
- Deployed services use a per-service Bun port pool, one process per core.
- Envoy owns edge enforcement; controllers own domain authorization before use cases run.
- Drizzle schema/table models are the domain entities.
- Gateways remain optional until another domain needs a public cross-domain surface.
