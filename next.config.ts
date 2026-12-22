import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Запасной каталог читается с диска, поэтому его нужно положить в сборку.
  outputFileTracingIncludes: {
    "/**": ["./data/products.json"],
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
