# syntax=docker/dockerfile:1

# -----------------------------------------------------------------------------
# 1. Base Node.js 20 Alpine Image
# -----------------------------------------------------------------------------
FROM node:20-alpine AS base
RUN apk add --no-cache libc6-compat
WORKDIR /app

# -----------------------------------------------------------------------------
# 2. Dependencies Stage
# -----------------------------------------------------------------------------
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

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
# 4. Production Builder Stage
# -----------------------------------------------------------------------------
FROM base AS builder
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ARG NEXT_PUBLIC_SITE_URL=https://crewrepublic.de
ARG NEXT_PUBLIC_ENABLE_ETRACKER=false
ARG NEXT_PUBLIC_ETRACKER_CODE=1BEBdV
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL}
ENV NEXT_PUBLIC_ENABLE_ETRACKER=${NEXT_PUBLIC_ENABLE_ETRACKER}
ENV NEXT_PUBLIC_ETRACKER_CODE=${NEXT_PUBLIC_ETRACKER_CODE}

COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# -----------------------------------------------------------------------------
# 5. Production Runner Stage (Default Target: runner)
# -----------------------------------------------------------------------------
FROM base AS runner
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

# Pre-create .next cache directory with proper permissions for next/image optimization
RUN mkdir .next && chown nextjs:nodejs .next

# Copy standalone server output and static assets
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]

