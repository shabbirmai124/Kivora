import React from "react";
import type { Metadata } from "next";
import { COVERAGE_REGIONS } from "@/content/methodology";
import { buildMarketingMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import { ClosingCta } from "@/components/marketing/closing-cta";

export const metadata: Metadata = buildMarketingMetadata({
  title: "Geographic Coverage",
  description:
    "Supported regional weather, river discharge, and OpenStreetMap coverage details alongside regional limitations.",
  path: "/data-and-methodology/geographic-coverage",
});

export default function GeographicCoveragePage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Data & Methodology", path: "/data-and-methodology" },
    { name: "Geographic Coverage", path: "/data-and-methodology/geographic-coverage" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <section className="border-b border-[#DFE7E0] bg-[#0B302A] py-14 text-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#BBD8C4]">
            Coverage Directory
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
            Geographic Coverage &amp; Resolution Notes
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80">
            Weather and hydrological grids cover global coordinates, while vector infrastructure density and local storm-drain detail vary significantly by country and district.
          </p>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 overflow-hidden">
          <div className="overflow-x-auto rounded-xl border border-[#DFE7E0] bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#DFE7E0] bg-[#F2F6F1] text-[11px] uppercase tracking-wider text-[#64736B]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Region</th>
                  <th className="px-4 py-3 font-semibold">Weather &amp; Archive</th>
                  <th className="px-4 py-3 font-semibold">Hydrology</th>
                  <th className="px-4 py-3 font-semibold">Vector Completeness</th>
                  <th className="px-4 py-3 font-semibold">Planning Guidance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DFE7E0]">
                {COVERAGE_REGIONS.map((row) => (
                  <tr key={row.region} className="align-top">
                    <td className="px-4 py-4 font-semibold text-[#0B302A]">{row.region}</td>
                    <td className="px-4 py-4 text-[#16231E]">{row.weather}</td>
                    <td className="px-4 py-4 text-[#16231E]">{row.hydrology}</td>
                    <td className="px-4 py-4 text-[#64736B]">{row.osmDensity}</td>
                    <td className="px-4 py-4 text-[#64736B]">{row.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
