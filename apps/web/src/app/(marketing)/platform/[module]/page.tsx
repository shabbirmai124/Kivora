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

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <section className="border-b border-[#DFE7E0] bg-[#0B302A] py-14 text-white lg:py-20 kivora-grid-surface">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <Link
            href="/platform"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#BBD8C4] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Platform Overview
          </Link>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#BBD8C4]">
            {spec.navLabel}
          </p>
          <h1 className="mt-2 max-w-3xl font-display text-3xl font-bold tracking-tight sm:text-5xl text-balance">
            {spec.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-white/80">{spec.headline}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="rounded-lg bg-[#BBD8C4] px-5 py-2.5 text-sm font-semibold text-[#0B302A] transition hover:bg-white whitespace-nowrap"
            >
              Launch Workspace
            </Link>
            <Link
              href="/request-demo"
              className="rounded-lg border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 whitespace-nowrap"
            >
              Request a Demo
            </Link>
          </div>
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
              <h2 className="font-display text-lg font-bold text-[#0B302A]">Operational Challenge</h2>
              <p className="mt-2 text-sm leading-6 text-[#64736B]">{spec.problem}</p>
              <div className="mt-4 border-t border-[#DFE7E0] pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#245D4D]">
                  Who It Serves
                </h3>
                <p className="mt-1 text-sm text-[#16231E]">{spec.beneficiaries}</p>
              </div>
            </div>

            <div className="rounded-xl border border-[#DFE7E0] bg-white p-6">
              <h2 className="font-display text-lg font-bold text-[#0B302A]">How Kivora Works</h2>
              <p className="mt-2 text-sm leading-6 text-[#64736B]">{spec.howItWorks}</p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-xl border border-[#DFE7E0] bg-white p-6">
                <h2 className="font-display text-base font-bold text-[#0B302A]">Key Workflows</h2>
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
                <h2 className="font-display text-base font-bold text-[#0B302A]">Site Inputs</h2>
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
              <h2 className="font-display text-base font-bold text-[#0B302A]">Actionable Outputs</h2>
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
                <Info className="h-4 w-4" /> Scope &amp; Boundaries
              </h2>
              <ul className="mt-3 space-y-2 text-xs leading-5 text-[#6B4A08]">
                {spec.limitations.map((lim) => (
                  <li key={lim}>{lim}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#DFE7E0] bg-white p-6">
              <h2 className="font-display text-base font-bold text-[#0B302A]">Related Capabilities</h2>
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
