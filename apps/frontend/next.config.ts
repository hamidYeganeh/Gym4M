import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    const backend = process.env.AUTH_BACKEND_ORIGIN ?? "http://127.0.0.1:5038";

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

    return [
      "admin/auth",
      "business/auth",
      "admin/community",
      "business/community",
      "business/notifications",
      "account",
      "admin/users",
      "admin/businesses",
      "business-applications",
      "admin/business-applications",
      "business/businesses",
      "discovery",
      "payments",
      "admin/payments",
      "business/payments",
      "admin/catalog",
      "admin/overview",
      "admin/operations",
      "admin/resources",
      "business/resources",
      "admin/media",
      "business/media",
      "admin/account-requests",
    ].map((role) => ({
      source: `/api/v1/${role}/:action*`,
      destination: `${origin.origin}/api/v1/${role}/:action*`,
    }));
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
