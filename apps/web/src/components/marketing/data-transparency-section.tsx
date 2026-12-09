"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { DATA_PROVIDERS } from "@/content/methodology";
import { SectionHeading } from "./section-heading";

export function DataTransparencySection() {
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const filtered = DATA_PROVIDERS.filter((p) =>
    categoryFilter === "all" ? true : p.category === categoryFilter
  );

  return (
    <section className="border-b border-[#DFE7E0] bg-white py-16 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="Data Transparency"
            title="Open-data provider directory and explicit limits"
            description="We document every meteorological, hydrological, historical, and vector dataset Kivora connects to—including update cadence, spatial resolution, licensing, and known blind spots."
          />
          <Link
            href="/data-and-methodology/data-sources"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B302A] hover:text-[#245D4D]"
          >
            Full data documentation <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {["all", "Weather & Forecast", "Hydrology & Flood", "Historical Climate", "Geospatial Context"].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                categoryFilter === cat
                  ? "bg-[#0B302A] text-white"
                  : "border border-[#DFE7E0] bg-[#F2F6F1] text-[#16231E] hover:border-[#245D4D]"
              }`}
            >
              {cat === "all" ? "All Categories" : cat}
            </button>
          ))}
        </div>

        <div className="mt-6 overflow-hidden rounded-xl border border-[#DFE7E0]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#DFE7E0] bg-[#F2F6F1] text-[11px] uppercase tracking-wider text-[#64736B]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Provider</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Resolution &amp; Cadence</th>
                  <th className="px-4 py-3 font-semibold">Known Limitation</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DFE7E0] bg-white">
                {filtered.map((p) => (
                  <tr key={p.id} className="align-top">
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-[#0B302A]">{p.name}</div>
                      <a
                        href={p.attributionUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#245D4D] hover:underline"
                      >
                        {p.license} <ExternalLink className="h-3 w-3" />
                      </a>
                    </td>
                    <td className="px-4 py-3.5 text-[#16231E]">{p.category}</td>
                    <td className="px-4 py-3.5 text-[#64736B]">
                      <div className="font-medium text-[#16231E]">{p.resolution}</div>
                      <div>{p.updateFrequency}</div>
                    </td>
                    <td className="max-w-xs px-4 py-3.5 leading-5 text-[#64736B]">{p.limitations}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-block rounded border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          p.status === "Available"
                            ? "border-[#BBD8C4] bg-[#EEF6F1] text-[#27764F]"
                            : "border-[#DFE7E0] bg-[#F2F6F1] text-[#64736B]"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
