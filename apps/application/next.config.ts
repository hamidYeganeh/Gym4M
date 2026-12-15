import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  transpilePackages: ["@repo/api"],
  async rewrites() {
    const origin = new URL(
      process.env.AUTH_BACKEND_ORIGIN || "http://127.0.0.1:5038",
    );
    if (
      !["http:", "https:"].includes(origin.protocol) ||
      origin.username ||
      origin.password ||
      origin.pathname !== "/" ||
      origin.search ||
      origin.hash
    )
      throw Error("Invalid AUTH_BACKEND_ORIGIN");
    return [
      "discovery",
      "account/auth",
      "account/community",
      "coach/community",
      "account/notifications",
      "payments",
    ].map((domain) => {
      const source = "/api/v1/" + domain + "/:path*";
      return { source, destination: origin.origin + source };
    });
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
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
