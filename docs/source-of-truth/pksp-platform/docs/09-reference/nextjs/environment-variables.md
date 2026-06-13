# Next.js Environment Variables Notes

- **Source**: <https://nextjs.org/docs/app/guides/environment-variables>
- **Snapshot date**: 2026-06-06

## PKSP-Relevant Points

- Environment variables are loaded from `.env*` files for local development and from the deployment platform in staging/production.
- Variables without the `NEXT_PUBLIC_` prefix are available only on the server side.
- Variables prefixed with `NEXT_PUBLIC_` are bundled for browser use and must never contain secrets.
- Runtime secrets such as ERPNext API credentials and auth-session signing keys belong in the deployment secret store, not in source control.
- Production builds should fail fast when required runtime variables are absent or malformed.

## PKSP Deployment Interpretation

- `FRAPPE_BASE_URL`, `FRAPPE_API_KEY`, `FRAPPE_API_SECRET`, and `AUTH_SESSION_SECRET` must remain server-only.
- Do not introduce `NEXT_PUBLIC_FRAPPE_*`, `NEXT_PUBLIC_AUTH_*`, or equivalent aliases.
- `.env.example` documents names and safe placeholder values only. Real `.env`, `.env.local`, and platform secret values must stay uncommitted.
