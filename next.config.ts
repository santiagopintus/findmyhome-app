import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // ZonaProp CDN
      { protocol: "https", hostname: "imgar.zonapropcdn.com", pathname: "/avisos/**" },
      // ArgenProp — images served from arbitrary hosts (http or https)
      { protocol: "https", hostname: "static1.sosiva451.com" },
      { protocol: "http",  hostname: "static1.sosiva451.com" },
      { protocol: "https", hostname: "www.argenprop.com", pathname: "/static-content/**" },
      // RE/MAX
      { protocol: "https", hostname: "img.remax.com.ar", pathname: "/listings/**" },
      // MercadoLibre
      { protocol: "https", hostname: "**.mlstatic.com" },
    ],
  },
};

export default nextConfig;
