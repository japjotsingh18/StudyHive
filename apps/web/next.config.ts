import type { NextConfig } from "next";

const apiOrigin = process.env.STUDYHIVE_API_ORIGIN;

const nextConfig: NextConfig = {
  async rewrites() {
    return apiOrigin
      ? [
          {
            source: "/api/v1/:path*",
            destination: `${apiOrigin}/api/v1/:path*`,
          },
        ]
      : [];
  },
  output: "standalone",
  reactStrictMode: true,
  transpilePackages: ["@studyhive/ui"],
  typedRoutes: true,
};

export default nextConfig;
