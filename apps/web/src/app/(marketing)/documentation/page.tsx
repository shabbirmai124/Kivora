import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { buildMarketingMetadata } from "@/lib/seo/metadata";
import { FaqSection } from "@/components/marketing/faq-section";

export const metadata: Metadata = buildMarketingMetadata({
  title: "Technical Documentation",
  description:
    "Platform usage documentation, property schema guidance, assessment outputs, and API endpoint overview.",
  path: "/documentation",
});

const DOC_SECTIONS = [
  {
    title: "1. Workspace Onboarding & Roles",
    body: "Organizations register a primary Owner account via /register. Owners and Admins can invite or update team roles across Owner, Admin, Manager, and Viewer tiers under Organization & Security.",
  },
  {
    title: "2. Property & Asset Registration",
    body: "Properties can be added using OpenStreetMap Nominatim address search or manual RiskMap coordinate picking. Optional structural parameters—ground floor elevation (m), basement presence, roof material, drainage condition, and backup power—adjust vulnerability scoring.",
  },
  {
    title: "3. Live Environmental Assessments & API Endpoints",
    body: "Assessments execute via POST /api/v1/properties/{id}/assessments, retrieving Open-Meteo Forecast, GloFAS River Discharge, ERA5 Baselines, and OSM Overpass proximity counts. Findings and prioritized Actions are generated automatically.",
  },
  {
    title: "4. Reports & Audit History",
    body: "PDF 1.4 executive briefs and RFC 4180 CSV datasets export via authenticated endpoints (/api/v1/properties/{id}/reports/pdf and /csv) and record an audit log entry.",
  },
];

export default function DocumentationPage() {
  return (
    <>
      <div className="border-b border-[#DFE7E0] py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
          <header className="rounded-xl border border-[#DFE7E0] bg-[#0B302A] p-8 text-white kivora-grid-surface">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#BBD8C4]">
              Platform Reference
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold">Kivora Technical Documentation</h1>
            <p className="mt-2 text-sm text-white/80">
              Operational guide to property schemas, live open-data endpoints, role permissions, and exports.
            </p>
          </header>

          <div className="space-y-4">
            {DOC_SECTIONS.map((sec) => (
              <section key={sec.title} className="rounded-xl border border-[#DFE7E0] bg-white p-6">
                <h2 className="font-display text-lg font-bold text-[#0B302A]">{sec.title}</h2>
                <p className="mt-2 text-sm leading-6 text-[#64736B]">{sec.body}</p>
              </section>
            ))}
          </div>

          <div className="rounded-xl border border-[#DFE7E0] bg-white p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-[#64736B]">
              Need deeper help evaluating data sources or onboarding a multi-site portfolio?
            </div>
            <div className="flex gap-3">
              <Link href="/data-and-methodology" className="text-xs font-semibold text-[#245D4D] hover:underline">
                Methodology Guide
              </Link>
              <Link href="/contact" className="text-xs font-semibold text-[#0B302A] hover:underline">
                Contact Engineering
              </Link>
            </div>
          </div>
        </div>
      </div>
      <FaqSection />
    </>
  );
}
