import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PLATFORM_MODULES } from "@/content/platform-modules";
import { buildMarketingMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildSoftwareApplicationJsonLd } from "@/lib/seo/structured-data";
import { PlatformOverview } from "@/components/marketing/platform-overview";
import { WorkflowSection } from "@/components/marketing/workflow-section";
import { ClosingCta } from "@/components/marketing/closing-cta";

export const metadata: Metadata = buildMarketingMetadata({
  title: "Platform Overview",
  description:
    "Explore Kivora's integrated capabilities across environmental intelligence, RiskMap, multi-hazard assessments, action management, inspections, and reporting.",
  path: "/platform",
});

export default function PlatformOverviewPage() {
  const modules = Object.values(PLATFORM_MODULES);
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Platform", path: "/platform" },
  ]);
  const appSchema = buildSoftwareApplicationJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumb, appSchema]) }}
      />
      <section className="border-b border-[#DFE7E0] bg-[#0B302A] py-16 text-white lg:py-20 kivora-grid-surface">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#BBD8C4]">
            Kivora Platform Architecture
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-bold tracking-tight sm:text-5xl">
            One connected operational system from environmental data to verified mitigation
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-white/80">
            Rather than isolating climate scores from daily facility management, Kivora links live open-data observations, physical building characteristics, structured findings, action backlogs, inspections, and exportable evidence packs.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/request-demo"
              className="rounded-lg bg-[#BBD8C4] px-5 py-2.5 text-sm font-semibold text-[#0B302A] transition hover:bg-white"
            >
              Request a Demo
            </Link>
            <Link
              href="/register"
              className="rounded-lg border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Launch Workspace
            </Link>
          </div>
        </div>
      </section>

      <section className="border-b border-[#DFE7E0] bg-[#F2F6F1] py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {modules.map((mod, idx) => (
              <Link
                key={mod.slug}
                href={`/platform/${mod.slug}`}
                className="group flex flex-col justify-between rounded-xl border border-[#DFE7E0] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#245D4D] hover:shadow-[0_20px_48px_-24px_rgba(11,48,42,0.22)]"
              >
                <div>
                  <span className="font-mono text-xs font-semibold text-[#245D4D]">
                    0{idx + 1} · {mod.navLabel}
                  </span>
                  <h2 className="mt-2 font-display text-lg font-bold text-[#0B302A] group-hover:text-[#245D4D]">
                    {mod.title}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-[#64736B]">{mod.headline}</p>
                </div>
                <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B302A]">
                  Read module specification <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <PlatformOverview />
      <WorkflowSection />
      <ClosingCta />
    </>
  );
}
