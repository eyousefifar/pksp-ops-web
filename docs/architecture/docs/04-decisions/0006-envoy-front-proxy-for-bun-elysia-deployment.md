# 0006 Envoy Front Proxy For Bun Elysia Deployment

## Status

Accepted

## Date

2026-05-27

## Context

Bun/Elysia services need a consistent deployment boundary for routing, load
balancing, JWT validation, rate limits, request limits, health checks, access
logs, overload protection, and other edge concerns.

## Decision

Deploy all Bun/Elysia servers behind Envoy.

Each service runs as a per-service Bun port pool, typically one Bun process per
core. Envoy exposes the public listener, routes by host/path to named clusters,
and load-balances across the service's local Bun ports.

Envoy owns edge enforcement:

- JWT verification,
- local or global rate limits,
- TLS and trusted forwarding headers,
- request limits, safe retries/timeouts, and overload protection,
- access logs, metrics, and edge telemetry.

Elysia controllers own domain enforcement after Envoy:

- trusted identity context checks,
- route validation,
- route permissions,
- domain authorization before use cases run.

## Consequences

- Bun processes stay simple and focused on application behavior.
- Edge policy is centralized and consistent across services.
- Controllers still protect domain authorization instead of trusting raw headers blindly.
- Service docs must record route prefixes, Envoy cluster names, local Bun ports, health endpoints, identity context, and rate limit policy.
- Envoy config must be reviewed when public routes, JWT requirements, rate limits, or service port pools change.

## Alternatives Considered

- Direct public Bun/Elysia exposure: rejected because edge security, load balancing, and overload behavior should be centralized.
- Node cluster or app-owned load balancing: rejected as default because Envoy is the deployment boundary.
- Full Envoy template in this repo: deferred; current guidance records architecture rules without prescribing one universal `envoy.yaml`.

## Related

- `../01-architecture/backend-bun-elysia-drizzle.md`
- `https://www.envoyproxy.io/docs/envoy/latest/configuration/http/http_filters/jwt_authn_filter.html`
- `https://www.envoyproxy.io/docs/envoy/latest/configuration/http/http_filters/rate_limit_filter.html`
- `https://www.envoyproxy.io/docs/envoy/latest/configuration/http/http_filters/local_rate_limit_filter`
- `https://www.envoyproxy.io/docs/envoy/latest/configuration/listeners/listeners`
- `https://www.envoyproxy.io/docs/envoy/latest/configuration/operations/overload_manager/overload_manager`
- `https://www.envoyproxy.io/docs/envoy/latest/configuration/observability/access_log/usage.html`
