import type { NextConfig } from "next";

const apiTarget = process.env.SANAD_API_URL ?? "http://localhost:5140";

const nextConfig: NextConfig = {
  // Isolate production builds (.next-prod) from active dev server (.next) so `next build` never corrupts a running `next dev`!
  distDir: process.env.NODE_ENV === "production" ? ".next-prod" : ".next",
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: "/api/backend/:path*",
        destination: `${apiTarget}/:path*`,
      },
    ];
  },
};

export default nextConfig;
