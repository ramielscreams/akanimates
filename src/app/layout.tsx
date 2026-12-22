import type { Metadata, Viewport } from "next";
import { Google_Sans, Google_Sans_Flex, Roboto_Serif } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { openGraph, SITE_URL, siteJsonLd } from "@/data/site";
import "./globals.css";

// Three open-licence families (SIL OFL 1.1, official Google Fonts releases; next/font downloads them at build time and
// serves them from this site, so visitors make no request to Google). Licences: public/licenses/fonts.
// Google Sans Flex: display (landing words, section headings, archive years). Only the width axis is added: Flex has no
// grade axis, and optical size tripled the Latin file (120 KB -> 369 KB) and changed a word's width with its size.
const display = Google_Sans_Flex({ subsets: ["latin"], axes: ["wdth"], variable: "--font-display", display: "swap" });
// Google Sans: navigation, buttons, labels, metadata, media controls (variable weight 400-700).
const ui = Google_Sans({ subsets: ["latin"], variable: "--font-ui", display: "swap" });
// Roboto Serif: biography and editorial paragraphs. Not preloaded: it sits below the first text on every page that uses it.
const prose = Roboto_Serif({ subsets: ["latin"], variable: "--font-prose", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "AKANIMATES — Automotive photography & CGI", template: "%s — AKANIMATES" },
  description: "Automotive and motorsport photography, CGI and animation by AK.",
  alternates: { canonical: "/" },
  openGraph: { ...openGraph, url: "/" },
  twitter: { card: "summary_large_image" }, // the image falls back to each page's openGraph image
};

export const viewport: Viewport = { themeColor: "#050307", colorScheme: "dark" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${ui.variable} ${prose.variable}`}>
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
