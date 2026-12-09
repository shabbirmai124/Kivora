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
    sameAs: ["https://github.com/shabbirmai124/Kivora"],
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
    "@type": ["SoftwareApplication", "WebApplication"],
    name: "Kivora Resilience Platform",
    applicationCategory: "BusinessApplication",
    operatingSystem: "All",
    url: `${origin}/platform`,
    screenshot: `${origin}/images/screens/01-hero-orbital-telemetry.png`,
    description:
      "Multi-hazard environmental assessment, spatial RiskMap, action planning, inspection tracking, and grounded resilience documentation workspace.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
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

export function buildFaqJsonLd(items: Array<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildArticleJsonLd(article: {
  title: string;
  description: string;
  path: string;
  author: string;
  publishedAt: string;
  updatedAt: string;
  section: string;
}) {
  const origin = getSiteOrigin();
  const url = buildCanonicalUrl(article.path);
  return {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: article.title,
    description: article.description,
    url,
    mainEntityOfPage: url,
    articleSection: article.section,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    image: `${origin}/brand/og-social.png`,
    author: {
      "@type": "Organization",
      name: article.author || "Kivora",
    },
    publisher: {
      "@type": "Organization",
      name: "Kivora",
      logo: {
        "@type": "ImageObject",
        url: `${origin}/brand/kivora-wordmark.svg`,
      },
    },
  };
}
