import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { buildMarketingMetadata } from "@/lib/seo/metadata";
import { ResourceDirectory } from "@/features/marketing/resources/resource-directory";
import { ClosingCta } from "@/components/marketing/closing-cta";

export const metadata: Metadata = buildMarketingMetadata({
  title: "Resource & Research Centre",
  description:
    "Preparedness guides, facility resilience insights, and transparent environmental data documentation.",
  path: "/resources",
});

export default function ResourcesIndexPage() {
  return (
    <>
      <section className="border-b border-[#DFE7E0] bg-[#0B302A] py-14 text-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#BBD8C4]">
            Resource Centre
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
            Guides, Operational Insights &amp; Research Notes
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80">
            Evidence-backed guidance for facility operators, property managers, and teams evaluating climate exposure data.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 text-xs">
            <Link href="/resources/guides" className="rounded-md border border-white/25 px-3 py-1.5 font-semibold text-white hover:bg-white/10">
              Guides Directory
            </Link>
            <Link href="/resources/insights" className="rounded-md border border-white/25 px-3 py-1.5 font-semibold text-white hover:bg-white/10">
              Insights Directory
            </Link>
            <Link href="/resources/research" className="rounded-md border border-white/25 px-3 py-1.5 font-semibold text-white hover:bg-white/10">
              Research Directory
            </Link>
            <Link href="/documentation" className="rounded-md bg-[#BBD8C4] px-3 py-1.5 font-semibold text-[#0B302A] hover:bg-white">
              Technical Docs
            </Link>
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <ResourceDirectory />
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
