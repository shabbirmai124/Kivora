import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Info } from "lucide-react";
import { PLATFORM_MODULES } from "@/content/platform-modules";
import { buildMarketingMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import { GlobalIntelligenceExplorer } from "@/features/marketing/home/global-intelligence-explorer";
import { PlatformModuleDemo } from "@/components/marketing/platform-module-demo";
import { ClosingCta } from "@/components/marketing/closing-cta";

const MODULE_SCREENSHOTS: Record<string, { src: string; caption: string }> = {
  intelligence: {
    src: "/images/screens/01-hero-orbital-telemetry.png",
    caption: "Live orbital environmental telemetry synced with Open-Meteo & GloFAS feeds",
  },
  "risk-map": {
    src: "/images/screens/04-global-intelligence-explorer.png",
    caption: "Global Intelligence Explorer & interactive MapLibre spatial layer",
  },
  assessments: {
    src: "/images/screens/07-property-dossier-ai.png",
    caption: "Facility-level multi-hazard assessment dossier & 7-day forecast charts",
  },
  "action-management": {
    src: "/images/screens/08-actions-kanban-board.png",
    caption: "Corrective action planner with Table, Kanban Board, and Deadline views",
  },
  inspections: {
    src: "/images/screens/09-inspections-maintenance.png",
    caption: "Preventative asset maintenance intervals and field inspection register",
  },
  reporting: {
    src: "/images/screens/10-reports-analytics-export.png",
    caption: "Portfolio resilience analytics with PDF dossiers and RFC 4180 CSV exports",
  },
};

export function generateStaticParams() {
  return Object.keys(PLATFORM_MODULES).map((module) => ({ module }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ module: string }>;
}): Promise<Metadata> {
  const { module } = await params;
  const spec = PLATFORM_MODULES[module];
  if (!spec) {
    return buildMarketingMetadata({
      title: "Platform Module",
      description: "Kivora platform capability specification.",
      path: `/platform/${module}`,
    });
  }
  return buildMarketingMetadata({
    title: spec.title,
    description: spec.headline,
    path: `/platform/${spec.slug}`,
    imagePath: MODULE_SCREENSHOTS[spec.slug]?.src,
  });
}

export default async function PlatformModulePage({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const { module } = await params;
  const spec = PLATFORM_MODULES[module];
  if (!spec) notFound();

  const breadcrumb = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Platform", path: "/platform" },
    { name: spec.navLabel, path: `/platform/${spec.slug}` },
  ]);

  const showInteractiveExplorer = spec.slug === "risk-map" || spec.slug === "intelligence";
  const screenshot = MODULE_SCREENSHOTS[spec.slug];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <section className="border-b border-[#DFE7E0] bg-[#0B302A] py-14 text-white lg:py-20 kivora-grid-surface">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <Link
              href="/platform"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#BBD8C4] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Platform Overview
            </Link>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#BBD8C4]">
              {spec.navLabel}
            </p>
            <h1 className="mt-2 max-w-3xl font-display text-3xl font-bold tracking-tight sm:text-5xl">
              {spec.title}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-white/80">{spec.headline}</p>
          </div>

          {screenshot ? (
            <figure className="overflow-hidden rounded-xl border border-white/15 bg-[#103A33] p-2.5 shadow-2xl">
              <img
                src={screenshot.src}
                alt={screenshot.caption}
                className="w-full rounded-lg border border-white/10 object-cover"
              />
              <figcaption className="mt-2 px-1 text-[11px] text-[#BBD8C4]">
                {screenshot.caption}
              </figcaption>
            </figure>
          ) : null}
        </div>
      </section>

      {showInteractiveExplorer ? (
        <GlobalIntelligenceExplorer />
      ) : (
        <PlatformModuleDemo moduleSlug={spec.slug} />
      )}

      <section className="py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            <div className="rounded-xl border border-[#DFE7E0] bg-white p-6">
              <h2 className="font-display text-lg font-bold text-[#0B302A]">1. Operational Problem Addressed</h2>
              <p className="mt-2 text-sm leading-6 text-[#64736B]">{spec.problem}</p>
              <div className="mt-4 border-t border-[#DFE7E0] pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#245D4D]">
                  2. Who Benefits
                </h3>
                <p className="mt-1 text-sm text-[#16231E]">{spec.beneficiaries}</p>
              </div>
            </div>

            <div className="rounded-xl border border-[#DFE7E0] bg-white p-6">
              <h2 className="font-display text-lg font-bold text-[#0B302A]">3. How It Works</h2>
              <p className="mt-2 text-sm leading-6 text-[#64736B]">{spec.howItWorks}</p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-xl border border-[#DFE7E0] bg-white p-6">
                <h2 className="font-display text-base font-bold text-[#0B302A]">4. What Users Actually Do</h2>
                <ul className="mt-3 space-y-2 text-xs leading-5 text-[#64736B]">
                  {spec.userActions.map((act) => (
                    <li key={act} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#27764F]" />
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-[#DFE7E0] bg-white p-6">
                <h2 className="font-display text-base font-bold text-[#0B302A]">5. Required Inputs</h2>
                <ul className="mt-3 space-y-2 text-xs leading-5 text-[#64736B]">
                  {spec.requiredInputs.map((inp) => (
                    <li key={inp} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#245D4D]" />
                      <span>{inp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-xl border border-[#DFE7E0] bg-white p-6">
              <h2 className="font-display text-base font-bold text-[#0B302A]">6. Resulting Outputs</h2>
              <ul className="mt-3 space-y-2.5 text-xs leading-5 text-[#16231E]">
                {spec.outputs.map((out) => (
                  <li key={out} className="rounded-lg border border-[#DFE7E0] bg-[#F2F6F1]/70 px-3 py-2">
                    {out}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#EED39B] bg-[#FEF8EC] p-6">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#8A5A00]">
                <Info className="h-4 w-4" /> 7. Explicit Limitations
              </h2>
              <ul className="mt-3 space-y-2 text-xs leading-5 text-[#6B4A08]">
                {spec.limitations.map((lim) => (
                  <li key={lim}>{lim}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#DFE7E0] bg-white p-6">
              <h2 className="font-display text-base font-bold text-[#0B302A]">8. Connected Kivora Modules</h2>
              <div className="mt-3 space-y-2">
                {spec.connectedModules.map((cm) => (
                  <Link
                    key={cm.href}
                    href={cm.href}
                    className="flex items-center justify-between rounded-lg border border-[#DFE7E0] px-3.5 py-2.5 text-xs font-semibold text-[#0B302A] hover:border-[#245D4D] hover:bg-[#F2F6F1]"
                  >
                    <span>{cm.label}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
