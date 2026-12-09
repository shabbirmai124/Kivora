import { buildCanonicalUrl, getSiteOrigin } from "./canonical-url";

export function buildOrganizationJsonLd() {
  const origin = getSiteOrigin();
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Kivora",
    url: origin,
    logo: `${origin}/brand/kivora-wordmark.svg`,
    slogan: "Changing the Future Is Our Mission.",
    email: "shabbirmia520@gmail.com",
    description:
      "Global climate intelligence and operational resilience platform helping organizations connect environmental observations, site vulnerabilities, and verified mitigation actions.",
  };
}

export function buildWebsiteJsonLd() {
  const origin = getSiteOrigin();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Kivora",
    url: origin,
    description:
      "Global Climate Intelligence and Resilience Management Platform.",
  };
}

export function buildSoftwareApplicationJsonLd() {
  const origin = getSiteOrigin();
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Kivora Resilience Platform",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: `${origin}/platform`,
    description:
      "Multi-hazard environmental assessment, spatial RiskMap, action planning, inspection tracking, and grounded resilience documentation workspace.",
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path),
    })),
  };
}
