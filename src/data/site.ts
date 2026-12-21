import { contactLinks } from "@/data/contact";

export const SITE_URL = "https://akanimates.com";
export const SITE_LAST_MODIFIED = "2026-12-21";

/**
 * Primary navigation: five independent sections. Home is the logo link; Stills (curated portfolio) and Archive
 * (chronological record) are separate destinations. `section` marks child routes that belong to an item.
 */
export const navigation: ReadonlyArray<{ href: string; label: string; section?: string }> = [
  { href: "/stills", label: "Stills", section: "/stills/" },
  { href: "/archive", label: "Archive" },
  { href: "/visualization", label: "Visualization" },
  { href: "/about", label: "About" },
];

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
