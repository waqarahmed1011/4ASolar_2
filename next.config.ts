import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // The local preview uses `next start`, which doesn't work with standalone output.
  output: process.env.NEXT_PUBLIC_LOCAL_PREVIEW ? undefined : "standalone",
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
