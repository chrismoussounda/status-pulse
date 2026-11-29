FROM node:22-bookworm-slim AS base
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*
RUN corepack enable
WORKDIR /app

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
RUN node -p "require('prisma/package.json').version" > /prisma-version

FROM base AS runner
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build /prisma-version /prisma-version
# For `prisma migrate deploy`, at the lockfile's version.
RUN npm install -g "prisma@$(cat /prisma-version)" && npm cache clean --force
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/prisma ./prisma
USER node
EXPOSE 3000
CMD ["node", "server.js"]
