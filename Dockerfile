# -----------------------------------------------------------------------------
# PKSP Next.js Staging Container
# -----------------------------------------------------------------------------
# Multi-stage build for the Persian RTL Next.js frontend (pksp-ops-web).
# Uses Bun for dependency install and build; Node.js alpine for the runtime
# stage to keep the final image small and compatible with Next.js standalone.
#
# Build:
#   docker build -t pksp-ops-web:staging -f pksp-ops-web/Dockerfile pksp-ops-web
#
# Run (with populated, uncommitted env file):
#   docker run --rm -p 3000:3000 --env-file deploy/staging/nextjs.env \
#     pksp-ops-web:staging
# -----------------------------------------------------------------------------

# Stage 1 — Dependencies
FROM oven/bun:1.2 AS deps
WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# Stage 2 — Builder
FROM oven/bun:1.2 AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Standalone output requires build-time env for Next.js internals only.
# Runtime secrets are NOT baked into the image.
ENV NODE_ENV=production
RUN bun run build

# Stage 3 — Runner
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Create non-root user
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Next.js standalone output
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]
