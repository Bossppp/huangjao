# syntax=docker/dockerfile:1

# ── base ──────────────────────────────────────────────────────────────────
# Node 22 matches local dev. pnpm comes from corepack, pinned by the
# `packageManager` field in package.json, so CI, Docker and laptops all run
# the same pnpm.
FROM node:22-alpine AS base
RUN corepack enable
WORKDIR /app

# ── deps ──────────────────────────────────────────────────────────────────
# Lockfile first, source later: this layer is reused until dependencies
# change, so a code-only change skips the install entirely.
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# ── build ─────────────────────────────────────────────────────────────────
FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# NEXT_PUBLIC_* are inlined into the browser bundle at build time, so they
# must be here, not on the running container. Left empty, the app builds in
# log-only mode: every submit prints the payload instead of sending it.
ARG NEXT_PUBLIC_API_URL=""
ARG NEXT_PUBLIC_CKP_API_KEY=""
ARG NEXT_PUBLIC_HOSPITAL_PHONE=""
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_PUBLIC_CKP_API_KEY=$NEXT_PUBLIC_CKP_API_KEY \
    NEXT_PUBLIC_HOSPITAL_PHONE=$NEXT_PUBLIC_HOSPITAL_PHONE \
    NEXT_TELEMETRY_DISABLED=1

RUN pnpm build

# ── runner ────────────────────────────────────────────────────────────────
# Only the standalone output: a minimal server.js plus the node_modules files
# it actually loads (~40 MB, against ~650 MB for the full install). No pnpm,
# no dev tooling.
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

COPY --from=build --chown=node:node /app/.next/standalone ./
# Standalone leaves these two out on purpose (Next expects a CDN to serve
# them). Without them the page loads with no styles, scripts or icons.
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public

# The node image ships an unprivileged `node` user; no reason to run as root.
USER node
EXPOSE 3000
CMD ["node", "server.js"]
