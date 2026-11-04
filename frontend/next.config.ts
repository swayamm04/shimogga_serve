import type { NextConfig } from "next";

const rawBackend = (process.env.BACKEND_URL || "http://localhost:5000").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${rawBackend}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
