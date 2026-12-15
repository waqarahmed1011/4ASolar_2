import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { ARTICLES } from "@/content/articles";
import { CITIES } from "@/content/cities";

const PATHS = [
  "", "/residential", "/commercial", "/non-profits", "/batteries", "/ev-chargers", "/maintenance",
  "/solar-panel-repair", "/roof-repair", "/solar-incentives", "/careers", "/about", "/about-solar",
  "/testimonials", "/testimonials/all", "/resources", "/projects", "/financing", "/roof-check", "/book", "/service-area",
  "/how-solar-works", "/sustainability", "/privacy-policy", "/cookie-policy",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    ...PATHS.map((p) => ({ url: `${SITE.url}${p}`, lastModified: now, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.8 })),
    ...CITIES.map((c) => ({ url: `${SITE.url}/solar/${c.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...ARTICLES.map((a) => ({ url: `${SITE.url}/resources/${a.slug}`, lastModified: now, changeFrequency: "yearly" as const, priority: 0.6 })),
  ];
}
