import type { NextConfig } from "next";
import { archiveYears } from "./src/data/stills";

const nextConfig: NextConfig = {
  reactCompiler: true,
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  // Routes named page.dev.tsx (/loader-preview) exist only in `next dev`; a production build never sees them.
  pageExtensions: process.env.NODE_ENV === "development" ? ["dev.tsx", "tsx", "ts"] : ["tsx", "ts"],
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    qualities: [50, 75], // 50: decorative, dimmed archive covers only
  },
  // Legacy URLs from the /work era. Query strings pass through, so ?project= deep links survive.
  async redirects() {
    return [
      { source: "/work", has: [{ type: "query", key: "mode", value: "cgi" }], destination: "/visualization", permanent: true },
      { source: "/work", destination: "/stills", permanent: true },
      { source: "/work/stills/:year(\\d{4})/:collection", destination: "/archive?year=:year", permanent: true },
      { source: "/photography", destination: "/stills", permanent: true },
      { source: "/photography/:event(goodwood|ultrace|formula-one)-:year(\\d{4})", destination: "/archive?year=:year", permanent: true },
      { source: "/photography/:slug", destination: "/stills/:slug", permanent: true },
      { source: "/", has: [{ type: "query", key: "year", value: "(?<year>\\d{4})" }], destination: "/archive?year=:year", permanent: true },
      { source: "/archive/:year(\\d{4})", destination: "/archive?year=:year", permanent: true },
      { source: "/cgi", destination: "/visualization", permanent: true },
      { source: "/design/:path*", destination: "/", permanent: true },
      { source: "/contact", destination: "/about#contact", permanent: true },
    ];
  },
  // Each ?year= gets its own prerendered HTML (archive/[[...year]]), so a shared link never flashes the newest year.
  async rewrites() {
    const value = `(?<year>${archiveYears.map((y) => y.year).join("|")})`;
    return {
      beforeFiles: [{ source: "/archive", has: [{ type: "query", key: "year", value }], destination: "/archive/:year" }],
    };
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Content-Security-Policy",
            // Static pages cannot carry per-request nonces, so Next's inline bootstrap needs 'unsafe-inline'. React's
            // development build also needs eval (never used in production).
            value: `default-src 'self'; script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self'; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'none'; object-src 'none'`,
          },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
      // Originals are never overwritten (see CLAUDE.md), so a week of caching is safe; names carry no hash, so not immutable.
      ...["/photos/:path*", "/work/:path*"].map((source) => ({
        source,
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      })),
      // Dev only: from 2026-12-20 to 2026-12-21 this file marked /_next/static "immutable" for a year, and dev chunk URLs are
      // not content-hashed, so browsers kept the old header script (hydration mismatch). Every full page load in dev now
      // drops the HTTP cache. shortcut: remove after 2027-12-21, when those year-long entries have expired anyway.
      ...(process.env.NODE_ENV === "development"
        ? [{ source: "/:path*", has: [{ type: "header" as const, key: "sec-fetch-dest", value: "document" }], headers: [{ key: "Clear-Site-Data", value: '"cache"' }] }]
        : []),
    ];
  },
};

export default nextConfig;
