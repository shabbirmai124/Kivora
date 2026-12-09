import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { buildMarketingMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import { ClosingCta } from "@/components/marketing/closing-cta";

export const metadata: Metadata = buildMarketingMetadata({
  title: "About Kivora",
  description:
    "About Kivora: building transparent climate intelligence and resilience coordination software for physical facilities.",
  path: "/about",
});

export default function AboutPage() {
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "About Kivora", path: "/about" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <section className="border-b border-[#DFE7E0] bg-[#0B302A] py-16 text-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#BBD8C4]">
            About Kivora
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-bold sm:text-5xl">
            Engineering clarity for organizations facing changing environmental risks
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-white/80">
            Kivora was initiated by Md Shabbir Mia to bridge the gap between complex open climate datasets and everyday maintenance, preparedness, and operational decision-making.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="rounded-xl border border-[#DFE7E0] bg-white p-7 space-y-3">
              <h2 className="font-display text-xl font-bold text-[#0B302A]">What Guides Our Product</h2>
              <p className="text-sm leading-7 text-[#64736B]">
                Many businesses, schools, warehouses, and property operators struggle to translate abstract weather forecasts or dense hazard reports into concrete building maintenance steps. Kivora organizes environmental indicators, physical vulnerability inputs, and team accountability into one transparent workspace.
              </p>
            </div>
            <div className="rounded-xl border border-[#DFE7E0] bg-white p-7 space-y-3">
              <h2 className="font-display text-xl font-bold text-[#0B302A]">Honest Engineering Commitments</h2>
              <p className="text-sm leading-7 text-[#64736B]">
                We attribute every open data source, mark unavailable observations explicitly instead of interpolating silently, keep customer data strictly tenant-isolated, and state clear scientific boundaries alongside every assessment score.
              </p>
              <div className="pt-2">
                <Link href="/mission" className="text-xs font-semibold text-[#245D4D] hover:underline">
                  Read Mission &amp; Vision &rarr;
                </Link>
              </div>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                src: "/images/docs/05-portfolio.svg",
                title: "Multi-Site Portfolio Intelligence",
                desc: "Track risk exposure, equipment criticality, and mitigation backlog across distributed properties.",
              },
              {
                src: "/images/docs/06-evidence.svg",
                title: "Source-Attributed Evidence",
                desc: "Preserve provider licenses, metric units, and confidence notes on every retrieved reading.",
              },
              {
                src: "/images/docs/07-screens.svg",
                title: "Auditable Operational Workspace",
                desc: "Role-scoped dashboards, interactive maps, inspections, and exportable PDF/CSV briefs.",
              },
            ].map((item) => (
              <figure key={item.src} className="overflow-hidden rounded-xl border border-[#DFE7E0] bg-white p-4">
                <img
                  src={item.src}
                  alt={item.title}
                  className="w-full rounded-lg border border-[#DFE7E0] bg-[#F2F6F1]"
                  loading="lazy"
                />
                <figcaption className="mt-3">
                  <div className="font-display text-sm font-bold text-[#0B302A]">{item.title}</div>
                  <p className="mt-1 text-xs text-[#64736B]">{item.desc}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
