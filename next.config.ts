import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: "standalone",
  images: {
    qualities: [90],
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      { source: "/service-repairs", destination: "/maintenance", permanent: true },
      { source: "/jobs", destination: "/careers", permanent: true },
      { source: "/reviews", destination: "/testimonials", permanent: true },
    ];
  },
};

export default nextConfig;
