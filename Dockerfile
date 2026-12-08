# syntax=docker/dockerfile:1
ARG CI_REGISTRY=gitlab.bitburger-braugruppe.de:5050

# -----------------------------------------------------------------------------
# 1. Base: docker-ci-worker node (Node.js 24, Alpine)
# -----------------------------------------------------------------------------
FROM $CI_REGISTRY/bitburger/gitlab/docker-ci-worker/node:node-24-alpine AS base
WORKDIR /app

# -----------------------------------------------------------------------------
# 2. Dependencies Stage
# -----------------------------------------------------------------------------
FROM base AS deps
COPY --link package.json package-lock.json ./
RUN --mount=type=cache,target=${NPM_CONFIG_CACHE} npm ci

# -----------------------------------------------------------------------------
# 3. Local Development Stage (Target: dev)
# -----------------------------------------------------------------------------
FROM base AS dev
ENV NODE_ENV=development
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
CMD ["npm", "run", "dev"]

# -----------------------------------------------------------------------------
# 4. Production Builder Stage (Target: builder)
# -----------------------------------------------------------------------------
FROM base AS builder
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
# NEXT_PUBLIC_* variables are inlined into the client bundle at build time
ARG NEXT_PUBLIC_SITE_URL=https://www.crewrepublic.de
ARG NEXT_PUBLIC_ALLOW_INDEXING=false
ARG NEXT_PUBLIC_ENABLE_ETRACKER=false
ARG NEXT_PUBLIC_ETRACKER_CODE=1BEBdV
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL}
ENV NEXT_PUBLIC_ALLOW_INDEXING=${NEXT_PUBLIC_ALLOW_INDEXING}
ENV NEXT_PUBLIC_ENABLE_ETRACKER=${NEXT_PUBLIC_ENABLE_ETRACKER}
ENV NEXT_PUBLIC_ETRACKER_CODE=${NEXT_PUBLIC_ETRACKER_CODE}

COPY --from=deps /app/node_modules ./node_modules
COPY --link . .
RUN --mount=type=cache,target=${NPM_CONFIG_CACHE} npm run build

# -----------------------------------------------------------------------------
# 5. Production Runner Stage (Default Target: runner)
# -----------------------------------------------------------------------------
FROM $CI_REGISTRY/bitburger/infrastruktur/docker-base-images/node/24-common:v1-alpine AS runner
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /var/www/html

COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static

# Runtime cache directory for the Next.js image optimizer and fetch cache.
# Mounted as tmpfs in docker-compose.yml, so it must exist in the image.
RUN mkdir -p .next/cache

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
