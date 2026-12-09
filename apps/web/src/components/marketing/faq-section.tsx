"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "Does Kivora replace official emergency weather alerts or engineering surveys?",
    a: "No. Kivora surfaces analytical environmental indicators and facility preparedness checklists for operational planning. Always follow official government warnings and commission licensed engineers for structural flood or electrical modifications.",
  },
  {
    q: "What environmental data providers does Kivora use today?",
    a: "Assessments retrieve live Open-Meteo 7-day forecasts, Open-Meteo GloFAS river discharge baselines, ERA5 historical climate context, and OpenStreetMap Nominatim/Overpass proximity context—each logged with provider attribution and quality status.",
  },
  {
    q: "How does Kivora handle missing or unreachable upstream data?",
    a: "If a meteorological or geospatial provider is temporarily unreachable or lacks grid coverage, Kivora marks that observation as unavailable and flags reduced confidence rather than inventing numbers.",
  },
  {
    q: "Does the public website AI Advisor preview access customer records?",
    a: "No. Public examples on the corporate site show illustrative workflows only. The operational AI Advisor runs strictly inside authenticated organization workspaces with tenant authorization checks.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="border-b border-[#DFE7E0] bg-[#F2F6F1] py-16">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#245D4D]">
            Questions &amp; Boundaries
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-[#0B302A] sm:text-3xl">
            Clear answers about scope and reliability
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#64736B]">
            Understanding what a climate resilience workspace can and cannot do is essential for responsible operational planning.
          </p>
        </div>

        <div className="space-y-2.5">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q} className="rounded-xl border border-[#DFE7E0] bg-white">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#0B302A]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#64736B] transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen ? (
                  <div className="animate-kivora-fade-up border-t border-[#DFE7E0] px-5 py-4 text-xs leading-6 text-[#64736B]">
                    {item.a}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
