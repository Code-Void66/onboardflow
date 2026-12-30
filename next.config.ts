import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // cacheComponents is disabled for this MVP so dynamic auth/Prisma reads in
  // /dashboard and /portal/[token] don't trigger Next.js 16.5 blocking-route
  // dev warnings during development.
  cacheComponents: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
