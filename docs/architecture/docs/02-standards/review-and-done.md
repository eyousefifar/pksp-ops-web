# Review And Done

## Purpose

Define the acceptance standard for architecture and implementation work.

## Definition Of Done

A change is done when:

1. The requirement is clear.
2. The affected architecture page or ADR is updated.
3. The implementation follows the owning domain boundaries.
4. Tests or runtime checks cover the changed behavior.
5. User-facing flows have loading, error, empty, and permission states where relevant.
6. Operational or deployment risk is documented when relevant.
7. The reviewer can trace behavior back to source, docs, or a decision.

## Backend Review

Check:

- controller route handlers stay thin after validation/domain authorization gates,
- Envoy owns edge JWT verification, rate limits, routing, load balancing, and proxy telemetry,
- controller owns route validation, trusted identity context checks, permissions, and domain authorization,
- use case owns authorized business workflow and domain invariants,
- entity owns Drizzle schema/table models and pure rules,
- adapter owns I/O,
- cross-domain access uses gateway/shared contract,
- TypeBox/Elysia validation matches route shape,
- Drizzle migration is reviewed,
- Envoy route, cluster, health check, and rate limit policy are documented for deployed services,
- tests cover changed controller permissions/security and use case workflows,
- docs match mounted routes.

## React Native Review

Check:

- route files are not doing business logic,
- screens call actions/use cases rather than raw adapters,
- API payloads are parsed in adapters,
- entity/store state is not mixed with rendering details,
- shared UI uses tokens and consistent states,
- auth/role guards do not hide valid empty states,
- web/PWA auth origins are aligned,
- Expo dependency changes follow Expo's compatibility path.
- high-performance libraries such as Reanimated, Moti, and Skia are justified by the feature.

## AI Agent System Review

Check:

- research sufficiency is explicit,
- artifacts have status and provenance,
- Worker and Verifier are independent,
- events capture externally visible state changes,
- memory does not override source evidence,
- skills have provenance and validation notes,
- human questions are targeted and materially necessary.

## Documentation Review

Check:

- source notes exist,
- old docs are labeled historical when relevant,
- ADR exists for major recommendations,
- templates are updated if workflow changed,
- skills are concise and procedural.

## Source Notes

This standard is based on:

- PKSP implementation standards,
- Ball backend conventions,
- Ball app docs,
- Ultra-Ralph verification and QA docs,
- Memory Nexus validation policy.
