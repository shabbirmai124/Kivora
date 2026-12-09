import React from "react";
import Link from "next/link";
import { ArrowRight, Compass, Eye, LockKeyhole, ShieldAlert, SlidersHorizontal } from "lucide-react";
import { SectionHeading } from "./section-heading";

const PRINCIPLES = [
  {
    icon: Eye,
    title: "Evidence with source references",
    description:
      "Every environmental observation records its provider, data license, metric unit, timestamp, and quality status.",
  },
  {
    icon: SlidersHorizontal,
    title: "Transparent assessment methodology",
    description:
      "Flood, Heat, Storm, and Drought scores blend external telemetry with documented facility construction attributes.",
  },
  {
    icon: Compass,
    title: "Organized operational workflows",
    description:
      "Findings connect directly to assigned actions, indicative budgets, recurring inspections, and completion notes.",
  },
  {
    icon: ShieldAlert,
    title: "Clear limitations and uncertainty",
    description:
      "Gridded forecasts never substitute for official civil alerts or engineering surveys. Missing inputs are flagged openly.",
  },
  {
    icon: LockKeyhole,
    title: "Secure organizational workspaces",
    description:
      "Every property, finding, and report stays strictly scoped to your organization via role-based access control.",
  },
];

const PIPELINE_DIMENSIONS = [
  { label: "Temporal Coverage", detail: "7-day forward weather forecast + 5-year ERA5 baseline context" },
  { label: "Spatial Resolution", detail: "~1–11 km weather grid, ~5 km GloFAS hydrology, OpenStreetMap vectors" },
  { label: "Quality & Freshness", detail: "Live pull timestamps with explicit 'available' vs 'unavailable' status" },
  { label: "Assessment Governance", detail: "Confidence levels, uncertainty notes, and full action/inspection audit logs" },
];

export function PlatformOverview() {
  return (
    <>
      {/* Trust and Product Principles */}
      <section className="border-b border-[#DFE7E0] bg-white py-14 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Platform Principles"
            title="Built for operational clarity and scientific honesty"
            description="Kivora avoids black-box scores and exaggerated claims. Teams see exactly where data originates, what building inputs shape exposure, and where confidence stops."
          />

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {PRINCIPLES.map(({ icon: Icon, title, description }) => (
              <article
                key={title}
                className="flex flex-col justify-between rounded-xl border border-[#DFE7E0] bg-[#F2F6F1]/50 p-5"
              >
                <div>
                  <Icon className="h-5 w-5 text-[#245D4D]" strokeWidth={1.8} />
                  <h3 className="mt-3.5 font-display text-sm font-semibold text-[#0B302A]">{title}</h3>
                  <p className="mt-2 text-xs leading-5 text-[#64736B]">{description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Environmental Intelligence & Assessment Architecture */}
      <section className="border-b border-[#DFE7E0] bg-[#0B302A] py-16 text-white lg:py-24">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-4 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:px-8">
          <div>
            <SectionHeading
              dark
              eyebrow="Environmental & Vulnerability Architecture"
              title="How external hazard signals become site-level assessments"
              description="Regional meteorology alone cannot measure operational risk. A warehouse with an elevated electrical room and clear perimeter drains behaves differently from a basement facility with neglected scuppers."
            />

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {PIPELINE_DIMENSIONS.map((item) => (
                <div key={item.label} className="rounded-lg border border-white/15 bg-white/5 p-4">
                  <div className="text-xs font-semibold text-[#BBD8C4]">{item.label}</div>
                  <p className="mt-1.5 text-xs leading-5 text-white/80">{item.detail}</p>
                </div>
              ))}
            </div>

            <div className="mt-7">
              <Link
                href="/data-and-methodology/assessment-methodology"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#BBD8C4] hover:text-white"
              >
                Read assessment scoring methodology <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-white/15 bg-[#103A33] p-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#BBD8C4]">
              Assessment Composition Breakdown
            </div>
            <div className="mt-4 space-y-3">
              {[
                {
                  stage: "1. Hazard Signal Ingestion",
                  detail: "Precipitation totals, river discharge percentiles, peak daily temperatures, wind gusts, and dry-day indicators.",
                },
                {
                  stage: "2. Physical Site Exposure",
                  detail: "Ground floor elevation (m), basement presence, roof durability, drainage condition, and backup power capacity.",
                },
                {
                  stage: "3. Surrounding Infrastructure Context",
                  detail: "OpenStreetMap counts of nearby mapped waterways (1.5 km) and emergency/health facilities (2 km).",
                },
                {
                  stage: "4. Structured Output & Governance",
                  detail: "0–100 indicators per pillar, Low/Moderate/Elevated/High tier labels, confidence level, findings, and prioritized actions.",
                },
              ].map((step) => (
                <div key={step.stage} className="rounded-lg border border-white/10 bg-[#0B302A]/70 p-4">
                  <div className="text-sm font-semibold text-white">{step.stage}</div>
                  <p className="mt-1 text-xs leading-5 text-white/75">{step.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
