import React from "react";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import { ClosingCta } from "@/components/marketing/closing-cta";

export const metadata: Metadata = buildMarketingMetadata({
  title: "Mission & Vision",
  description: "Changing the Future Is Our Mission — why practical climate resilience requires accountable execution.",
  path: "/mission",
});

export default function MissionPage() {
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Mission & Vision", path: "/mission" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <section className="border-b border-[#DFE7E0] bg-[#0B302A] py-16 text-white lg:py-24">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#BBD8C4]">
            Mission &amp; Vision
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Changing the Future Is Our Mission.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-white/80">
            Environmental hazards threaten homes, clinics, cold-storage depots, and local livelihoods long before headline disasters occur. Practical software can make evidence clearer and readiness measurable.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                title: "Accessibility Over Complexity",
                body: "Teams of five people running a small logistics hub deserve the same clarity of meteorological and drainage context as large institutions.",
              },
              {
                title: "Evidence Over Speculation",
                body: "Preparedness investments require honest data attribution, clear timestamps, and documented uncertainty rather than black-box predictions.",
              },
              {
                title: "Action Over Static Reports",
                body: "Risk insight only matters when translated into an assigned task, a scheduled inspection, and verified completion on site.",
              },
            ].map((pillar) => (
              <div key={pillar.title} className="rounded-xl border border-[#DFE7E0] bg-white p-6">
                <h2 className="font-display text-lg font-bold text-[#0B302A]">{pillar.title}</h2>
                <p className="mt-2.5 text-sm leading-6 text-[#64736B]">{pillar.body}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                src: "/images/docs/01-mission.svg",
                title: "01 · Mission Blueprint",
                desc: "Turning open environmental signals into practical, site-level resilience planning.",
              },
              {
                src: "/images/docs/02-values.svg",
                title: "02 · Core Engineering Values",
                desc: "Scientific honesty, tenant isolation, and clear analytical boundaries.",
              },
              {
                src: "/images/docs/10-roadmap.svg",
                title: "10 · Platform Roadmap",
                desc: "Continuous integration of open meteorological, hydrological, and asset tracking tools.",
              },
            ].map((card) => (
              <figure key={card.src} className="overflow-hidden rounded-xl border border-[#DFE7E0] bg-white p-4">
                <img
                  src={card.src}
                  alt={card.title}
                  className="w-full rounded-lg border border-[#DFE7E0] bg-[#F2F6F1]"
                  loading="lazy"
                />
                <figcaption className="mt-3">
                  <div className="font-display text-sm font-bold text-[#0B302A]">{card.title}</div>
                  <p className="mt-1 text-xs text-[#64736B]">{card.desc}</p>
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
