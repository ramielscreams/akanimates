import type { Metadata, Viewport } from "next";
import { Roboto_Serif } from "next/font/google";
import localFont from "next/font/local";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { openGraph, SITE_URL, siteJsonLd } from "@/data/site";
import "./globals.css";

// Three open-licence families (SIL OFL 1.1, official Google Fonts releases), all served from this site: visitors make no
// request to Google. Licences: public/licenses/fonts.
// The two Google Sans families are local files because next/font/google has no metrics for them, so it cannot build their
// fallback fonts; ours are measured, in globals.css ("Google Sans … Fallback"). See docs/TYPOGRAPHY.md.
// next/font names a local family after its constant, so these two constants are the font-family names in the CSS.
// Google Sans Flex: display (landing words, section headings, archive years). Only the width axis is added: Flex has no
// grade axis, and optical size tripled the Latin file (120 KB -> 369 KB) and changed a word's width with its size.
const googleSansFlex = localFont({
  src: "./fonts/google-sans-flex-latin.woff2",
  weight: "1 1000",
  declarations: [{ prop: "font-stretch", value: "25% 151%" }],
  variable: "--font-display",
  display: "swap",
  adjustFontFallback: false,
});
// Google Sans: navigation, buttons, labels, metadata, media controls (variable weight 400-700).
const googleSans = localFont({
  src: "./fonts/google-sans-latin.woff2",
  weight: "400 700",
  variable: "--font-ui",
  display: "swap",
  adjustFontFallback: false,
});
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
    <html lang="en" className={`${googleSansFlex.variable} ${googleSans.variable} ${prose.variable}`}>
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
