import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false,
  async rewrites() {
    return [{ source: "/api/:path*", destination: `http://127.0.0.1:${process.env.API_PORT ?? "3101"}/api/:path*` }];
  },
};

export default config;
