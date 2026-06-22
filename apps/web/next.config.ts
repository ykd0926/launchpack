import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  experimental: {
    externalDir: true,
  },
  transpilePackages: ["@ai-cold-start/personal-signal-research"],
  turbopack: {
    resolveAlias: {
      "@ai-cold-start/personal-signal-research":
        "./node_modules/@ai-cold-start/personal-signal-research/dist/index.js",
    },
  },
};

export default nextConfig;
