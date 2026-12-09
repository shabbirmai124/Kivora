import type { Metadata } from "next";
import { buildCanonicalUrl, shouldIndexPublicPages } from "./canonical-url";

interface MarketingMetadataInput {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  publishedTime?: string;
}

export function buildMarketingMetadata({
  title,
  description,
  path,
  type = "website",
  publishedTime,
}: MarketingMetadataInput): Metadata {
  const canonical = buildCanonicalUrl(path);
  const indexable = shouldIndexPublicPages();

  return {
    title,
    description,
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
      title: `${title} | Kivora`,
      description,
      siteName: "Kivora",
      ...(publishedTime ? { publishedTime } : {}),
      images: [
        {
          url: "/brand/og-default.svg",
          width: 1200,
          height: 630,
          alt: `${title} — Kivora`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Kivora`,
      description,
      images: ["/brand/og-default.svg"],
    },
  };
}
