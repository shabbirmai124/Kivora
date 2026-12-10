import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { buildMarketingMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from "@/lib/seo/structured-data";
import { FaqSection } from "@/components/marketing/faq-section";

export const metadata: Metadata = buildMarketingMetadata({
  title: "Technical Documentation",
  description:
    "Platform usage documentation, system architecture diagrams, property schema guidance, assessment outputs, and REST API v1 reference.",
  path: "/documentation",
});

const DOC_SECTIONS = [
  {
    title: "1. Workspace Onboarding & RBAC Roles",
    body: "Organizations register a primary Owner account via /register. Owners and Admins can invite or update team roles across Owner, Admin, Manager, and Viewer tiers under Team & Security.",
  },
  {
    title: "2. Property & Critical Asset Registration",
    body: "Properties can be added using OpenStreetMap Nominatim address search or manual RiskMap coordinate picking. Optional structural parameters—ground floor elevation (m), basement presence, roof material, drainage condition, and backup power—adjust vulnerability scoring.",
  },
  {
    title: "3. Live Environmental Assessments & REST API v1",
    body: "Assessments execute via POST /api/v1/properties/{id}/assessments, retrieving Open-Meteo Forecast, GloFAS River Discharge, ERA5 Baselines, and OSM Overpass proximity counts. Findings and prioritized Actions are generated automatically.",
  },
  {
    title: "4. Reports, Exports & Immutable Audit History",
    body: "PDF 1.4 executive briefs and RFC 4180 CSV datasets export via authenticated endpoints (/api/v1/properties/{id}/reports/pdf and /csv) and record an immutable audit log entry.",
  },
];

const DOC_FAQS = [
  {
    question: "Does Kivora replace official emergency weather alerts or engineering surveys?",
    answer:
      "No. Kivora surfaces analytical environmental indicators and facility preparedness checklists for operational planning. Always follow official government warnings and commission licensed engineers for structural modifications.",
  },
  {
    question: "What environmental data providers does Kivora use today?",
    answer:
      "Assessments retrieve live Open-Meteo 7-day forecasts, Open-Meteo GloFAS river discharge baselines, ERA5 historical climate context, and OpenStreetMap Nominatim/Overpass proximity context.",
  },
  {
    question: "How does Kivora handle missing or unreachable upstream data?",
    answer:
      "If a meteorological or geospatial provider is temporarily unreachable or lacks grid coverage, Kivora marks that observation as unavailable and flags reduced confidence rather than inventing numbers.",
  },
];

export default function DocumentationPage() {
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Documentation", path: "/documentation" },
  ]);
  const faqSchema = buildFaqJsonLd(DOC_FAQS);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumb, faqSchema]) }}
      />
      <div className="border-b border-[#DFE7E0] py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-10">
          <header className="rounded-xl border border-[#DFE7E0] bg-[#0B302A] p-8 text-white kivora-grid-surface">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#BBD8C4]">
              Operational Reference
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold">Kivora Product Documentation</h1>
            <p className="mt-2 text-sm text-white/80">
              Guide to workspace onboarding, property risk profiles, live open-data assessments, role permissions, and exports.
            </p>
          </header>

          <div className="grid gap-4 md:grid-cols-2">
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
