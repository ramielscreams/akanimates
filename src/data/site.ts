import { contactLinks } from "@/data/contact";

export const SITE_URL = "https://akanimates.com";

/** Primary navigation. `section` marks child routes that belong to an item (albums belong to the archive). */
export const navigation: ReadonlyArray<{ href: string; label: string; section?: string }> = [
  { href: "/", label: "Archive", section: "/stills/" },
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
