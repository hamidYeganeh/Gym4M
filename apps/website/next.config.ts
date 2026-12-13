import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    const backend = process.env.AUTH_BACKEND_ORIGIN;
    if (!backend) return [];

    const origin = new URL(backend);
    if (
      !["http:", "https:"].includes(origin.protocol) ||
      origin.username ||
      origin.password ||
      origin.pathname !== "/" ||
      origin.search ||
      origin.hash
    ) {
      throw new Error("AUTH_BACKEND_ORIGIN must be an HTTP(S) origin.");
    }

    return ["admin/auth", "business/auth", "account", "admin/users/roles"].map(
      (role) => ({
        source: `/api/v1/${role}/:action*`,
        destination: `${origin.origin}/api/v1/${role}/:action*`,
      }),
    );
  },
  experimental: {
    agentFeedback: true,
  },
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
