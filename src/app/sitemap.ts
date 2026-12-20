import type { MetadataRoute } from "next";
import { SITE_URL } from "@/data/site";
import { albums } from "@/data/stills";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, priority: 1 },
    { url: `${SITE_URL}/stills`, priority: 0.9 },
    { url: `${SITE_URL}/archive`, priority: 0.9 },
    { url: `${SITE_URL}/visualization`, priority: 0.8 },
    { url: `${SITE_URL}/about`, priority: 0.6 },
    { url: `${SITE_URL}/privacy`, priority: 0.4 },
    ...albums.map((a) => ({ url: `${SITE_URL}/stills/${a.slug}`, priority: 0.7 })),
  ];
}
