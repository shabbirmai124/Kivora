import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buildMarketingMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import { DataTransparencySection } from "@/components/marketing/data-transparency-section";
import { ClosingCta } from "@/components/marketing/closing-cta";

export const metadata: Metadata = buildMarketingMetadata({
  title: "Data & Methodology Overview",
  description:
    "Explore Kivora's open environmental data providers, transparent risk scoring methodology, geographic coverage, and scientific boundaries.",
  path: "/data-and-methodology",
});

export default function DataMethodologyOverviewPage() {
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Data & Methodology", path: "/data-and-methodology" },
  ]);
  const cards = [
    {
      title: "Data Sources Directory",
      desc: "Detailed inventory of Open-Meteo Forecasts, GloFAS hydrology, ERA5 baselines, and OpenStreetMap Overpass/Nominatim.",
      href: "/data-and-methodology/data-sources",
    },
    {
      title: "Assessment Methodology",
      desc: "How Flood, Extreme Heat, Storm, and Drought indicators combine weather signals with facility vulnerability inputs.",
      href: "/data-and-methodology/assessment-methodology",
    },
    {
      title: "Geographic Coverage",
      desc: "Regional grid resolution notes, vector completeness guidance, and known dataset constraints.",
      href: "/data-and-methodology/geographic-coverage",
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <section className="border-b border-[#DFE7E0] bg-[#0B302A] py-16 text-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#BBD8C4]">
            Data &amp; Scientific Integrity
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-bold tracking-tight sm:text-5xl">
            Every environmental indicator explained, attributed, and bounded
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-white/80">
            Resilience decisions depend on knowing both what datasets show and where gridded environmental models fall short.
          </p>
        </div>
      </section>

      <section className="border-b border-[#DFE7E0] bg-[#F2F6F1] py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 grid gap-6 md:grid-cols-3">
          {cards.map((c) => (
            <Link
              key={c.href}
              href={c.href}
              className="group flex flex-col justify-between rounded-xl border border-[#DFE7E0] bg-white p-6 transition hover:border-[#245D4D]"
            >
              <div>
                <h2 className="font-display text-lg font-bold text-[#0B302A] group-hover:text-[#245D4D]">
                  {c.title}
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#64736B]">{c.desc}</p>
              </div>
              <div className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#0B302A]">
                Open documentation <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <DataTransparencySection />
      <ClosingCta />
    </>
  );
}
