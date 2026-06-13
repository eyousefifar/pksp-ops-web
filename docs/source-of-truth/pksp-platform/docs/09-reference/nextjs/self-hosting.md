# Next.js Self-Hosting Notes

- **Source**: <https://nextjs.org/docs/app/guides/self-hosting>
- **Snapshot date**: 2026-06-06

## PKSP-Relevant Points

- The PKSP frontend is a server-rendered Next.js app and must run as a Node.js service in deployed environments.
- `next build` produces the production build. `next start` can run the app after the build when using the default Next.js server.
- For containerized or lean server deployments, `output: "standalone"` in `next.config.ts` can create a smaller deployable server bundle.
- Reverse proxies and ingress should terminate TLS, forward the original host/protocol headers, and route browser traffic only to the Next.js frontend.
- Server-only environment values, including ERPNext credentials and session secrets, must be provided to the Node.js process and never exposed through `NEXT_PUBLIC_` variables.
- Cache behavior must be treated intentionally. Dynamic ERP/BFF pages should not rely on stale public cache for permissioned content.

## PKSP Deployment Interpretation

- The default MVP path can use `bun install --frozen-lockfile`, `bun run build`, and a Node/Bun-managed `next start` process.
- The production hardening path should add `output: "standalone"` only after validating the resulting image/container still serves all routes, BFF endpoints, fonts, and static assets.
- Health checks should hit a lightweight internal route such as `/api/erpnext/health` from the Next.js service and `/api/method/ping` from ERPNext.
