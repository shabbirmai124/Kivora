import type { Metadata } from "next";
import { buildCanonicalUrl, shouldIndexPublicPages } from "./canonical-url";

interface MarketingMetadataInput {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  publishedTime?: string;
  keywords?: string[];
  imagePath?: string;
}

const DEFAULT_KEYWORDS = [
  "climate intelligence",
  "physical asset resilience",
  "multi-hazard risk assessment",
  "flood risk management",
  "extreme heat planning",
  "Open-Meteo",
  "GloFAS",
  "facility preparedness",
  "Kivora",
];

export function buildMarketingMetadata({
  title,
  description,
  path,
  type = "website",
  publishedTime,
  keywords,
  imagePath = "/brand/og-social.png",
}: MarketingMetadataInput): Metadata {
  const canonical = buildCanonicalUrl(path);
  const indexable = shouldIndexPublicPages();
  const hasBrand = title.toLowerCase().includes("kivora");
  const fullTitle = hasBrand ? title : `${title} | Kivora`;

  return {
    title: hasBrand ? { absolute: title } : title,
    description,
    keywords: keywords && keywords.length > 0 ? keywords : DEFAULT_KEYWORDS,
    alternates: {
      canonical,
    },
    robots: {
      index: indexable,
      follow: indexable,
    },
    openGraph: {
      type,
      url: canonical,
      title: fullTitle,
      description,
      siteName: "Kivora",
      ...(publishedTime ? { publishedTime } : {}),
      images: [
        {
          url: imagePath,
          width: 1440,
          height: 900,
          alt: `${fullTitle} — Global Climate Intelligence`,
        },
        {
          url: "/brand/og-default.svg",
          width: 1200,
          height: 630,
          alt: `${fullTitle}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [imagePath],
    },
  };
}
