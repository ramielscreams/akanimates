import type { Metadata, Viewport } from "next";
import { Google_Sans_Flex } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SITE_URL, siteJsonLd } from "@/data/site";
import "./globals.css";

// One variable family for every role (official Google Fonts release, OFL; self-hosted by next/font at build time).
// Weight is variable by default; the width axis gives the condensed display role. The optical-size axis is left out on
// purpose: it tripled the Latin file (120 KB -> 369 KB) and the display role needs one fixed proportion anyway.
const sans = Google_Sans_Flex({ subsets: ["latin"], axes: ["wdth"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "AKANIMATES — Automotive photography & CGI", template: "%s — AKANIMATES" },
  description: "Automotive and motorsport photography, CGI and animation by AK.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "AKANIMATES",
    url: "/",
    images: [{ url: "/photos/film-red/f40laf_mc.jpg", width: 1080, height: 1440, alt: "Ferrari F40 and LaFerrari in red." }],
  },
  twitter: {
    card: "summary_large_image",
    images: [{ url: "/photos/film-red/f40laf_mc.jpg", alt: "Ferrari F40 and LaFerrari in red." }],
  },
};

export const viewport: Viewport = { themeColor: "#050307", colorScheme: "dark" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={sans.variable}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }} />
      </body>
    </html>
  );
}
