import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: "standalone",
  async redirects() {
    return [
      { source: "/service-repairs", destination: "/maintenance", permanent: true },
      { source: "/jobs", destination: "/careers", permanent: true },
      { source: "/reviews", destination: "/testimonials", permanent: true },
    ];
  },
};

export default nextConfig;
