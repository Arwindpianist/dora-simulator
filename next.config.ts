import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dynamic Neon-backed cohort pages — skip Cache Components prerender constraints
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
