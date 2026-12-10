import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "standalone",
  allowedDevOrigins: [
    "localhost",
    "127.0.0.1",
    "**.run.app",
    "aistudio.google.com",
    "**.aistudio.google.com",
  ],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;

