import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  devIndicators: false,
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    qualities: [50, 75], // 50: decorative, dimmed archive covers only
  },
  // Legacy URLs from the /work era. Query strings pass through, so ?project= deep links survive.
  async redirects() {
    return [
      { source: "/work", has: [{ type: "query", key: "mode", value: "cgi" }], destination: "/visualization", permanent: true },
      { source: "/work", destination: "/", permanent: true },
      { source: "/work/stills/:year(\\d{4})/:collection", destination: "/?year=:year#archive", permanent: true },
      { source: "/archive", destination: "/", permanent: true },
      { source: "/archive/:year(\\d{4})", destination: "/?year=:year", permanent: true },
      { source: "/archive/:year(\\d{4})/:event", destination: "/?year=:year", permanent: true },
      { source: "/photography", destination: "/#stills", permanent: true },
      { source: "/photography/:event(goodwood|ultrace|formula-one)-:year(\\d{4})", destination: "/?year=:year#archive", permanent: true },
      { source: "/photography/:slug", destination: "/stills/:slug", permanent: true },
      { source: "/stills", destination: "/#stills", permanent: true },
      { source: "/cgi", destination: "/visualization", permanent: true },
      { source: "/design/:path*", destination: "/", permanent: true },
      { source: "/contact", destination: "/about#contact", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'none'; object-src 'none'" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
      // Originals are never overwritten (see CLAUDE.md), so a week of caching is safe; names carry no hash, so not immutable.
      ...["/photos/:path*", "/work/:path*"].map((source) => ({
        source,
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      })),
    ];
  },
};

export default nextConfig;
