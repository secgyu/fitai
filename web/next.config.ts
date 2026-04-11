import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "exercisedb.p.rapidapi.com",
      },
    ],
  },
};

export default nextConfig;
