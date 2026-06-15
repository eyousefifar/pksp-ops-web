# Naming And Boundaries

## Purpose

Keep projects predictable enough that agents and humans can navigate them quickly.

## File Naming

Default to kebab-case for new files:

```text
create-diet.ts
fetch-user-profile.ts
parse-passwordless-start.ts
```

When editing an existing directory, match its local style unless a broader
cleanup is explicitly in scope.

## Exports

- Use named exports for functions, types, schemas, and route apps.
- Use `index.ts` as the public barrel for each directory.
- Do not export internals just because another domain wants them.

## Backend Boundary Names

```text
controllers/   # Elysia route apps, validation, trusted identity, domain authorization
usecases/      # authorized business workflows and domain invariants
entities/      # Drizzle schema/table models and pure rules
adapters/      # I/O and external systems
types/         # DTOs and contracts
gateways/      # cross-domain boundary
model.ts       # route validation schemas
```

## React Native Boundary Names

```text
entities/      # MobX observable state and computed values
usecases/      # domain workflows and orchestration
adapters/      # network/storage/parsing/platform
types/         # contracts
components/    # feature UI components
screens/       # route-level screens
```

## Import Rules

Backend:

- Envoy -> Bun service clusters and local port pools
- controller -> usecases, model, trusted identity/auth helpers
- usecase -> entities, adapters, own-domain gateways, shared contracts
- adapter -> own-domain entities, database/provider clients
- gateway -> own-domain usecases/adapters/entities only

React Native:

- screen -> entity state, actions/usecases, components
- component -> props, UI foundation, local domain types
- usecase/action -> entities, adapters, utilities
- adapter -> API/storage/platform libraries

## Type Rules

- Avoid `any`.
- Use `unknown` at untrusted boundaries, then validate.
- Use interfaces for entity/DTO object shapes.
- Use type aliases for unions, utility types, and finite value sets.
- Keep runtime validation close to input boundaries.

## Cross-Domain Rule

If a domain needs another domain's data, use one of:

- gateway function,
- shared read model,
- app-level orchestration,
- event/projection.

Do not deep-import another domain's repository or entity table just to finish a use case faster.

## Deployment Boundary Rule

Deployed Bun/Elysia services sit behind Envoy. Envoy owns edge JWT validation,
rate limiting, routing, load balancing, request limits, and proxy telemetry.
Controllers must only trust identity context that came through the expected
Envoy path and must still enforce route permissions and domain authorization.
