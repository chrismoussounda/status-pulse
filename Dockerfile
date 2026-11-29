# StatusPulse, self-hosted: the app runs its own checks every minute (RUN_SCHEDULER=true).
# Built on the server itself, so Prisma's engine matches its CPU (arm64 on Oracle's A1).

FROM node:22-bookworm-slim AS base
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*
RUN corepack enable
WORKDIR /app

# Dependencies and the whole source: also the image the `migrate` service runs.
FROM base AS build
# prisma.config.ts reads DIRECT_URL even to generate the client; no database is needed here.
ENV DIRECT_URL=postgresql://build:build@localhost:5432/build
COPY package.json pnpm-lock.yaml ./
COPY prisma ./prisma
COPY prisma.config.ts ./
RUN pnpm install --frozen-lockfile
COPY . .
ARG GIT_COMMIT=""
ENV GIT_COMMIT=$GIT_COMMIT STANDALONE=true NEXT_TELEMETRY_DISABLED=1
# Not `pnpm build`: that also migrates, which the `migrate` service does at deploy time.
RUN pnpm exec next build

FROM base AS runner
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
USER node
EXPOSE 3000
CMD ["node", "server.js"]
