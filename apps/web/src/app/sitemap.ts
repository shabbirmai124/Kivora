import type { MetadataRoute } from "next";
import { RESOURCE_ARTICLES } from "@/content/resources";
import { SOLUTIONS_LIST } from "@/content/solutions";
import { buildCanonicalUrl } from "@/lib/seo/canonical-url";

const STATIC_PUBLIC_PATHS = [
  "/",
  "/platform",
  "/platform/intelligence",
  "/platform/risk-map",
  "/platform/assessments",
  "/platform/action-management",
  "/platform/inspections",
  "/platform/reporting",
  "/solutions",
  "/data-and-methodology",
  "/data-and-methodology/data-sources",
  "/data-and-methodology/assessment-methodology",
  "/data-and-methodology/geographic-coverage",
  "/security",
  "/resources",
  "/resources/guides",
  "/resources/insights",
  "/resources/research",
  "/documentation",
  "/about",
  "/mission",
  "/partners",
  "/contact",
  "/request-demo",
  "/privacy",
  "/terms",
  "/cookies",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticEntries: MetadataRoute.Sitemap = STATIC_PUBLIC_PATHS.map((path) => ({
    url: buildCanonicalUrl(path),
    lastModified: now,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1.0 : path.startsWith("/platform") ? 0.85 : 0.75,
  }));

  const solutionEntries: MetadataRoute.Sitemap = SOLUTIONS_LIST.map((sol) => ({
    url: buildCanonicalUrl(`/solutions/${sol.slug}`),
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const resourceEntries: MetadataRoute.Sitemap = RESOURCE_ARTICLES.map((art) => ({
    url: buildCanonicalUrl(`/resources/${art.collection}/${art.slug}`),
    lastModified: new Date(art.updatedAt),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticEntries, ...solutionEntries, ...resourceEntries];
}
