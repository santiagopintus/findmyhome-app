import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // ZonaProp CDN
      { protocol: "https", hostname: "**.zonaprop.com.ar" },
      // ArgenProp CDN
      { protocol: "https", hostname: "**.argenprop.com" },
      // RE/MAX
      { protocol: "https", hostname: "**.remax.com.ar" },
      { protocol: "https", hostname: "**.remax.com" },
    ],
  },
};

export default nextConfig;
