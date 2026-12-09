import React from "react";
import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import { buildMarketingMetadata } from "@/lib/seo/metadata";
import { DemoRequestForm } from "@/features/marketing/demo/demo-request-form";

export const metadata: Metadata = buildMarketingMetadata({
  title: "Request a Demo",
  description:
    "Schedule a tailored walkthrough of Kivora RiskMap, multi-hazard assessments, action workflows, and reporting exports.",
  path: "/request-demo",
});

export default function RequestDemoPage() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#245D4D]">
              Platform Walkthrough
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold text-[#0B302A] sm:text-4xl">
              Request a guided Kivora demonstration
            </h1>
            <p className="mt-3 text-sm leading-7 text-[#64736B]">
              Share your operating region, facility types, and primary resilience goals so we can prepare a relevant walkthrough using real open-data coverage examples.
            </p>
          </div>

          <div className="rounded-xl border border-[#DFE7E0] bg-[#0B302A] p-6 text-white space-y-3">
            <h2 className="font-display text-base font-bold text-[#BBD8C4]">
              What the walkthrough covers
            </h2>
            <ul className="space-y-2.5 text-xs leading-5 text-white/85">
              {[
                "Property registration via OpenStreetMap search and coordinate capture",
                "Live Open-Meteo, GloFAS flood, and ERA5 observation retrieval",
                "Vulnerability scoring, uncertainty transparency, and finding logs",
                "Action backlogs, inspections, maintenance schedules, and PDF/CSV exports",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#BBD8C4]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-xl border border-[#DFE7E0] bg-white p-6 sm:p-8">
          <h2 className="font-display text-lg font-bold text-[#0B302A]">Demonstration Request Form</h2>
          <p className="mt-1 mb-5 text-xs text-[#64736B]">
            All fields marked with * are required. Submissions receive an immediate reference confirmation.
          </p>
          <DemoRequestForm />
        </div>
      </div>
    </section>
  );
}
