import { contactLinks } from "@/data/contact";

export const SITE_URL = "https://akanimates.com";

export const navigation = [
  { href: "/#stills", label: "Stills", match: "/stills" },
  { href: "/visualization", label: "Visualization", match: "/visualization" },
  { href: "/about", label: "About", match: "/about" },
] as const;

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
