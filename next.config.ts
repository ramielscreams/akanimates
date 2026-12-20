import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  devIndicators: false,
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  // Legacy URLs from the /work era. Query strings pass through, so ?project= deep links survive.
  async redirects() {
    return [
      { source: "/work", has: [{ type: "query", key: "mode", value: "cgi" }], destination: "/visualization", permanent: true },
      { source: "/work", destination: "/", permanent: true },
      { source: "/work/stills/:year(\\d{4})/:collection", destination: "/#archive", permanent: true },
      { source: "/photography", destination: "/#stills", permanent: true },
      { source: "/photography/:slug((?:goodwood|ultrace|formula-one)-\\d{4})", destination: "/#archive", permanent: true },
      { source: "/photography/:slug",destination: "/stills/:slug", permanent: true },
      { source: "/stills", destination: "/#stills", permanent: true },
      { source: "/cgi", destination: "/visualization", permanent: true },
      { source: "/design/:path*", destination: "/", permanent: true },
      { source: "/contact", destination: "/about#contact", permanent: true },
    ];
  },
};

export default nextConfig;
