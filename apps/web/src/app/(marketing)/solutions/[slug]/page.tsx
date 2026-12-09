import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Info } from "lucide-react";
import { SOLUTIONS_LIST } from "@/content/solutions";
import { buildMarketingMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import { ClosingCta } from "@/components/marketing/closing-cta";

export function generateStaticParams() {
  return SOLUTIONS_LIST.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const sol = SOLUTIONS_LIST.find((s) => s.slug === slug);
  if (!sol) {
    return buildMarketingMetadata({
      title: "Sector Solution",
      description: "Kivora sector workflow documentation.",
      path: `/solutions/${slug}`,
    });
  }
  return buildMarketingMetadata({
    title: `${sol.name} Solutions`,
    description: sol.headline,
    path: `/solutions/${sol.slug}`,
  });
}

export default async function SolutionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const sol = SOLUTIONS_LIST.find((s) => s.slug === slug);
  if (!sol) notFound();

  const breadcrumb = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Solutions", path: "/solutions" },
    { name: sol.name, path: `/solutions/${sol.slug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <section className="border-b border-[#DFE7E0] bg-[#0B302A] py-14 text-white lg:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <Link
            href="/solutions"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#BBD8C4] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All Solutions
          </Link>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#BBD8C4]">
            {sol.audience}
          </p>
          <h1 className="mt-2 max-w-3xl font-display text-3xl font-bold tracking-tight sm:text-5xl">
            {sol.name}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-white/80">{sol.headline}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={sol.ctaHref}
              className="rounded-lg bg-[#BBD8C4] px-5 py-2.5 text-sm font-semibold text-[#0B302A] hover:bg-white"
            >
              {sol.ctaLabel}
            </Link>
            <Link
              href="/platform"
              className="rounded-lg border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              Explore Platform Capabilities
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6">
            <div className="rounded-xl border border-[#DFE7E0] bg-white p-6">
              <h2 className="font-display text-lg font-bold text-[#0B302A]">Operational Challenge</h2>
              <p className="mt-2 text-sm leading-7 text-[#64736B]">{sol.problemStatement}</p>
            </div>

            <div className="rounded-xl border border-[#DFE7E0] bg-white p-6">
              <h2 className="font-display text-lg font-bold text-[#0B302A]">Step-by-Step Team Journey</h2>
              <ol className="mt-4 space-y-3">
                {sol.journey.map((step, i) => (
                  <li key={step} className="flex items-start gap-3 text-sm text-[#16231E]">
                    <span className="font-mono text-xs font-bold text-[#245D4D] tabular-nums">
                      0{i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-xl border border-[#BBD8C4] bg-[#EEF6F1] p-6">
              <h2 className="font-display text-base font-bold text-[#0B302A]">Example Operational Scenario</h2>
              <p className="mt-2 text-sm leading-6 text-[#16231E]">{sol.workflowExample}</p>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-xl border border-[#DFE7E0] bg-white p-6">
              <h2 className="font-display text-base font-bold text-[#0B302A]">Relevant Capabilities</h2>
              <ul className="mt-3 space-y-2.5 text-xs leading-5 text-[#16231E]">
                {sol.relevantFeatures.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#27764F]" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#DFE7E0] bg-white p-6">
              <h2 className="font-display text-base font-bold text-[#0B302A]">Operational Benefits</h2>
              <ul className="mt-3 space-y-2 text-xs leading-5 text-[#64736B]">
                {sol.benefits.map((b) => (
                  <li key={b} className="border-b border-[#DFE7E0] pb-2 last:border-b-0 last:pb-0">
                    {b}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#EED39B] bg-[#FEF8EC] p-6">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#8A5A00]">
                <Info className="h-4 w-4" /> Scope &amp; Limitations
              </h2>
              <p className="mt-2 text-xs leading-5 text-[#6B4A08]">{sol.limitations}</p>
            </div>
          </aside>
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
