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

const ARCHITECTURE_DIAGRAMS = [
  {
    title: "Modular Source-Aware Architecture",
    caption: "Separation of Next.js presentation/BFF layer, FastAPI analytical services, external open-data providers, and tenant-scoped persistence.",
    src: "/images/docs/08-architecture.svg",
  },
  {
    title: "Evidence-to-Action Operational Workflow",
    caption: "Five-stage progression connecting raw climate observations to risk evaluation, prioritization, field coordination, and verification.",
    src: "/images/docs/03-workflow.svg",
  },
  {
    title: "Core Platform Capabilities Matrix",
    caption: "Unified environmental risk pillars, site vulnerability profiles, action backlog management, and inspection tracking.",
    src: "/images/docs/04-capabilities.svg",
  },
  {
    title: "Dual-Runtime Local & Cloud Deployment",
    caption: "Consistent /api/v1 JSON contracts across integrated Next.js App Router endpoints and standalone Python FastAPI + PostGIS services.",
    src: "/images/docs/09-local-setup.svg",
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
              Platform Reference &amp; Architecture
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold">Kivora Technical Documentation</h1>
            <p className="mt-2 text-sm text-white/80">
              Operational guide to property schemas, live open-data endpoints, architecture diagrams, role permissions, and exports.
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

          <section className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#245D4D]">
                Visual System Diagrams
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#0B302A]">
                Architecture, Workflow &amp; Runtime Blueprints
              </h2>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              {ARCHITECTURE_DIAGRAMS.map((diag) => (
                <figure
                  key={diag.src}
                  className="overflow-hidden rounded-xl border border-[#DFE7E0] bg-white p-4"
                >
                  <img
                    src={diag.src}
                    alt={diag.title}
                    className="w-full rounded-lg border border-[#DFE7E0] bg-[#F2F6F1] object-cover"
                    loading="lazy"
                  />
                  <figcaption className="mt-3">
                    <div className="font-display text-sm font-bold text-[#0B302A]">{diag.title}</div>
                    <p className="mt-1 text-xs leading-5 text-[#64736B]">{diag.caption}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>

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
