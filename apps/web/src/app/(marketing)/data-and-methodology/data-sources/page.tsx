import React from "react";
import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { DATA_PROVIDERS } from "@/content/methodology";
import { buildMarketingMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import { ClosingCta } from "@/components/marketing/closing-cta";

export const metadata: Metadata = buildMarketingMetadata({
  title: "Data Sources & Attribution",
  description:
    "Complete directory of meteorological, hydrological, historical climate, and geospatial providers powering Kivora.",
  path: "/data-and-methodology/data-sources",
});

export default function DataSourcesPage() {
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Data & Methodology", path: "/data-and-methodology" },
    { name: "Data Sources", path: "/data-and-methodology/data-sources" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <section className="border-b border-[#DFE7E0] bg-[#0B302A] py-14 text-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#BBD8C4]">
            Provider Directory
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
            Environmental &amp; Geospatial Data Sources
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80">
            Kivora records exact provider attribution, license terms, timestamps, and quality statuses alongside every retrieved observation.
          </p>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-5">
          {DATA_PROVIDERS.map((p) => (
            <article key={p.id} className="rounded-xl border border-[#DFE7E0] bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#245D4D]">
                    {p.category}
                  </span>
                  <h2 className="mt-1 font-display text-xl font-bold text-[#0B302A]">{p.name}</h2>
                </div>
                <span
                  className={`rounded border px-2.5 py-1 text-xs font-semibold uppercase ${
                    p.status === "Available"
                      ? "border-[#BBD8C4] bg-[#EEF6F1] text-[#27764F]"
                      : "border-[#DFE7E0] bg-[#F2F6F1] text-[#64736B]"
                  }`}
                >
                  {p.status}
                </span>
              </div>

              <p className="mt-3 text-sm leading-6 text-[#64736B]">{p.description}</p>

              <dl className="mt-5 grid gap-4 border-t border-[#DFE7E0] pt-4 text-xs sm:grid-cols-4">
                <div>
                  <dt className="font-semibold text-[#16231E]">Coverage</dt>
                  <dd className="mt-1 text-[#64736B]">{p.coverage}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#16231E]">Spatial Resolution</dt>
                  <dd className="mt-1 text-[#64736B]">{p.resolution}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#16231E]">Update Cycle</dt>
                  <dd className="mt-1 text-[#64736B]">{p.updateFrequency}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#16231E]">License &amp; Link</dt>
                  <dd className="mt-1">
                    <a
                      href={p.attributionUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#245D4D] hover:underline"
                    >
                      {p.license} <ExternalLink className="h-3 w-3" />
                    </a>
                  </dd>
                </div>
              </dl>

              <div className="mt-4 rounded-lg border border-[#EED39B] bg-[#FEF8EC] px-4 py-3 text-xs text-[#6B4A08]">
                <strong>Known Limitation:</strong> {p.limitations}
              </div>
            </article>
          ))}
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
