import type { NextConfig } from "next";

const isWindows = process.platform === "win32";

const nextConfig: NextConfig = {
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  ...(isWindows
    ? {
        experimental: {
          turbopackPluginRuntimeStrategy: "workerThreads",
          cpus: 1,
          workerThreads: true,
          staticGenerationRetryCount: 3,
        },
      }
    : {}),
};

export default nextConfig;
