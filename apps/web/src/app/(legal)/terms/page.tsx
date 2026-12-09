import React from "react";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMarketingMetadata({
  title: "Terms of Use",
  description: "Terms governing use of the Kivora corporate website and resilience management workspace.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <article className="rounded-xl border border-[#DFE7E0] bg-white p-8 sm:p-10 space-y-6">
      <header className="border-b border-[#DFE7E0] pb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#245D4D]">Legal Notice</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#0B302A]">Terms of Use</h1>
        <p className="mt-2 text-xs text-[#64736B]">Last updated: December 2026</p>
      </header>

      <section className="space-y-3 text-sm leading-7 text-[#16231E]">
        <h2 className="font-display text-lg font-semibold text-[#0B302A]">1. Planning Support Scope</h2>
        <p className="text-[#64736B]">
          Kivora provides analytical environmental indicators, organizational checklists, and preparedness documentation tools. Kivora is not an emergency warning system, civil defense service, or licensed structural engineering authority.
        </p>

        <h2 className="font-display text-lg font-semibold text-[#0B302A] pt-2">2. Third-Party Open Data</h2>
        <p className="text-[#64736B]">
          Environmental telemetry displayed in Kivora is retrieved from documented external sources including Open-Meteo (CC BY 4.0) and OpenStreetMap (ODbL). Source attribution and quality statuses appear alongside observations; organizations remain responsible for verifying critical site engineering decisions locally.
        </p>

        <h2 className="font-display text-lg font-semibold text-[#0B302A] pt-2">3. Acceptable Workspace Use</h2>
        <p className="text-[#64736B]">
          Account holders are responsible for maintaining credential security, configuring appropriate organization role permissions (Owner, Admin, Manager, Viewer), and refraining from automated scraping or abuse of API rate limits.
        </p>
      </section>
    </article>
  );
}
