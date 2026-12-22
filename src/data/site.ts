import { contactLinks } from "@/data/contact";

export const SITE_URL = "https://akanimates.com";
export const SITE_LAST_MODIFIED = "2026-12-22";

type Section = { href: string; label: string; section?: string };

/**
 * The independent sections, defined once. Home is the logo link; Stills (curated portfolio) and Archive (chronological
 * record) are separate destinations. `section` marks child routes that belong to an item.
 */
export const sections = {
  stills: { href: "/stills", label: "Stills", section: "/stills/" },
  archive: { href: "/archive", label: "Archive" },
  visualization: { href: "/visualization", label: "Visualization" },
  about: { href: "/about", label: "About" },
} as const satisfies Record<string, Section>;

// Two surfaces, two orders (AK, 2026-12-21). They differ on purpose: never derive one from the other.
/** Global header, top right. */
export const navigation: readonly Section[] = [sections.archive, sections.stills, sections.visualization, sections.about];
/** Landing 2 × 2 grid, read left to right, top to bottom (DOM and tab order follow it). */
export const landingDestinations: readonly Section[] = [
  sections.stills,
  sections.archive,
  sections.visualization,
  sections.about,
];

/** Link-preview defaults. Next replaces a parent's `openGraph` instead of merging it, so every page spreads this. */
export const openGraph = {
  type: "website" as const,
  siteName: "AKANIMATES",
  images: [{ url: "/photos/film-red/f40laf_mc.jpg", width: 1080, height: 1440, alt: "Ferrari F40 and LaFerrari in red." }],
};

export const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": `${SITE_URL}/#site`, url: SITE_URL, name: "AKANIMATES" },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#ak`,
      name: "AK",
      url: SITE_URL,
      email: contactLinks.email.value,
      jobTitle: "Automotive photographer and CGI artist",
      sameAs: [contactLinks.instagram.href, contactLinks.linkedin.href],
    },
  ],
};
