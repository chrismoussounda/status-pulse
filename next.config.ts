import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

import { version } from "./package.json";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  // Which StatusPulse this is, shown in the landing footer.
  env: {
    APP_VERSION: version,
    APP_COMMIT: (process.env.VERCEL_GIT_COMMIT_SHA ?? "").slice(0, 7),
  },
  // File tracing misses the Prisma query engine.
  outputFileTracingIncludes: {
    "/**": ["./app/generated/prisma/*.node"],
  },
};

export default withNextIntl(nextConfig);
