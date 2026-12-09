import type { MetadataRoute } from "next";
import { getSiteOrigin, shouldIndexPublicPages } from "@/lib/seo/canonical-url";

export default function robots(): MetadataRoute.Robots {
  const origin = getSiteOrigin();
  const allowPublic = shouldIndexPublicPages();

  return {
    rules: allowPublic
      ? [
          {
            userAgent: "*",
            allow: "/",
            disallow: ["/dashboard", "/login", "/register", "/api"],
          },
        ]
      : [
          {
            userAgent: "*",
            disallow: "/",
          },
        ],
    sitemap: `${origin}/sitemap.xml`,
  };
}
