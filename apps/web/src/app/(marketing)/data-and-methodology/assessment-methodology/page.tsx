import React from "react";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import { ResilienceEChart } from "@/components/charts/resilience-echarts";
import { ClosingCta } from "@/components/marketing/closing-cta";

export const metadata: Metadata = buildMarketingMetadata({
  title: "Assessment Methodology",
  description:
    "How Kivora calculates Flood, Extreme Heat, Storm, and Drought indicators using environmental data and building attributes.",
  path: "/data-and-methodology/assessment-methodology",
});

const PILLARS = [
  {
    name: "Flood Exposure",
    signals: "7-day cumulative rainfall, single-day peak precipitation, GloFAS river discharge peaks, nearby mapped waterways.",
    modifiers: "Ground floor elevation (m), basement presence, recorded drainage condition (good / moderate / poor).",
  },
  {
    name: "Extreme Heat",
    signals: "7-day peak daily temperature, consecutive hot days (>= 35°C), and ERA5 multi-year heatwave frequency.",
    modifiers: "Backup power readiness for cooling/cold chain and building roof thermal profile.",
  },
  {
    name: "Storm & Wind",
    signals: "Maximum forecasted wind gusts (km/h) and peak storm precipitation intensity.",
    modifiers: "Roof durability classification (reinforced concrete, metal sheet, tiled/flat) and backup electrical resilience.",
  },
  {
    name: "Drought & Moisture Stress",
    signals: "Forecast consecutive dry days, multi-year seasonal precipitation deficit, and ambient temperature baseline.",
    modifiers: "Site dependency on water utilities, cooling towers, or agricultural irrigation inputs.",
  },
];

export default function AssessmentMethodologyPage() {
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Data & Methodology", path: "/data-and-methodology" },
    { name: "Assessment Methodology", path: "/data-and-methodology/assessment-methodology" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <section className="border-b border-[#DFE7E0] bg-[#0B302A] py-14 text-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#BBD8C4]">
            Scoring Transparency
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
            Multi-Hazard Assessment Methodology
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80">
            Kivora produces normalized 0–100 planning indicators grouped into Low, Moderate, Elevated, and High tiers—always paired with confidence ratings and uncertainty notes.
          </p>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid gap-6 md:grid-cols-2">
            {PILLARS.map((pillar) => (
              <article key={pillar.name} className="rounded-xl border border-[#DFE7E0] bg-white p-6">
                <h2 className="font-display text-lg font-bold text-[#0B302A]">{pillar.name}</h2>
                <div className="mt-3 space-y-2 text-xs leading-5">
                  <div>
                    <strong className="text-[#245D4D]">Environmental Inputs:</strong>{" "}
                    <span className="text-[#64736B]">{pillar.signals}</span>
                  </div>
                  <div>
                    <strong className="text-[#245D4D]">Facility Modifiers:</strong>{" "}
                    <span className="text-[#64736B]">{pillar.modifiers}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <ResilienceEChart
            title="Composite Weighting & Structural Vulnerability Sensitivity Model"
            subtitle="Relative contribution of climate signals vs. facility modifiers across the 0–100 hazard index"
            xLabels={["Flood", "Extreme Heat", "Storm & Wind", "Drought"]}
            yAxisLeftLabel="Weight (%)"
            series={[
              {
                name: "Environmental Signal Weight (%)",
                type: "bar",
                color: "#245D4D",
                data: [62, 68, 65, 72],
              },
              {
                name: "Facility Attribute Modifier (%)",
                type: "bar",
                color: "#DDA94F",
                data: [38, 32, 35, 28],
              },
            ]}
          />

          <div className="rounded-xl border border-[#DFE7E0] bg-white p-6">
            <h2 className="font-display text-lg font-bold text-[#0B302A]">Confidence &amp; Tier Thresholds</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-4 text-xs">
              <div className="rounded-lg border border-[#BBD8C4] bg-[#EEF6F1] p-4">
                <div className="font-mono font-bold text-[#27764F]">0 – 29 · LOW</div>
                <p className="mt-1 text-[#64736B]">Maintain standard seasonal inspection cadence.</p>
              </div>
              <div className="rounded-lg border border-[#BFD9EB] bg-[#EFF6FB] p-4">
                <div className="font-mono font-bold text-[#22567A]">30 – 54 · MODERATE</div>
                <p className="mt-1 text-[#64736B]">Schedule routine preventive checks on drainage and utilities.</p>
              </div>
              <div className="rounded-lg border border-[#EED39B] bg-[#FEF8EC] p-4">
                <div className="font-mono font-bold text-[#8A5A00]">55 – 74 · ELEVATED</div>
                <p className="mt-1 text-[#64736B]">Prioritize documented site mitigations and asset protection.</p>
              </div>
              <div className="rounded-lg border border-[#F3C6C6] bg-[#FDF2F2] p-4">
                <div className="font-mono font-bold text-[#9E2A2B]">75 – 100 · HIGH</div>
                <p className="mt-1 text-[#64736B]">Urgent action planning and local engineering review advised.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
