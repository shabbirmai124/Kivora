import React from "react";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/lib/seo/metadata";
import {
  buildOrganizationJsonLd,
  buildSoftwareApplicationJsonLd,
  buildWebsiteJsonLd,
} from "@/lib/seo/structured-data";
import { HeroSection } from "@/components/marketing/hero-section";
import { ProductPreview } from "@/components/marketing/product-preview";
import { HomeDirectoryHub } from "@/components/marketing/home-directory-hub";
import { ClosingCta } from "@/components/marketing/closing-cta";

export const metadata: Metadata = buildMarketingMetadata({
  title: "Kivora — Global Climate Intelligence & Resilience Platform",
  description:
    "Changing the Future Is Our Mission. Turn environmental observations, site vulnerabilities, and mitigation actions into measurable operational resilience.",
  path: "/",
});

export default function HomePage() {
  const orgJsonLd = buildOrganizationJsonLd();
  const websiteJsonLd = buildWebsiteJsonLd();
  const softwareJsonLd = buildSoftwareApplicationJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([orgJsonLd, websiteJsonLd, softwareJsonLd]),
        }}
      />
      <HeroSection />
      <ProductPreview />
      <HomeDirectoryHub />
      <ClosingCta />
    </>
  );
}
