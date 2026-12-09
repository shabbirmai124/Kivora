import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SOLUTIONS_LIST } from "@/content/solutions";
import { buildMarketingMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import { ClosingCta } from "@/components/marketing/closing-cta";

export const metadata: Metadata = buildMarketingMetadata({
  title: "Industry Solutions",
  description:
    "How property managers, warehouses, logistics networks, commercial businesses, and public institutions apply Kivora.",
  path: "/solutions",
});

export default function SolutionsOverviewPage() {
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Solutions", path: "/solutions" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <section className="border-b border-[#DFE7E0] bg-[#0B302A] py-16 text-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#BBD8C4]">
            Solutions by Sector
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-bold tracking-tight sm:text-5xl">
            Operational resilience tailored to how physical sites operate
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-white/80">
            Different facilities fail in different ways. Explore dedicated workflows, capability mappings, and explicit scope boundaries across sectors.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 grid gap-6 md:grid-cols-2">
          {SOLUTIONS_LIST.map((sol) => (
            <Link
              key={sol.slug}
              href={`/solutions/${sol.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-[#DFE7E0] bg-white p-7 transition hover:border-[#245D4D]"
            >
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#245D4D]">
                  {sol.audience}
                </span>
                <h2 className="mt-2 font-display text-2xl font-bold text-[#0B302A] group-hover:text-[#245D4D]">
                  {sol.name}
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#64736B]">{sol.headline}</p>
                <p className="mt-4 text-xs leading-5 text-[#16231E] border-t border-[#DFE7E0] pt-4">
                  <strong>Problem addressed:</strong> {sol.problemStatement}
                </p>
              </div>
              <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B302A]">
                View {sol.name} workflow <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
