import type { MetadataRoute } from "next";
import { SITE_LAST_MODIFIED, SITE_URL } from "@/data/site";
import { albums } from "@/data/stills";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, lastModified: SITE_LAST_MODIFIED, priority: 1 },
    { url: `${SITE_URL}/stills`, lastModified: SITE_LAST_MODIFIED, priority: 0.9 },
    { url: `${SITE_URL}/archive`, lastModified: SITE_LAST_MODIFIED, priority: 0.9 },
    { url: `${SITE_URL}/visualization`, lastModified: SITE_LAST_MODIFIED, priority: 0.8 },
    { url: `${SITE_URL}/about`, lastModified: SITE_LAST_MODIFIED, priority: 0.6 },
    { url: `${SITE_URL}/privacy`, lastModified: SITE_LAST_MODIFIED, priority: 0.4 },
    ...albums.map((a) => ({ url: `${SITE_URL}/stills/${a.slug}`, lastModified: SITE_LAST_MODIFIED, priority: 0.7 })),
  ];
}
