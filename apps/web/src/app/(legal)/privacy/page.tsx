import React from "react";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMarketingMetadata({
  title: "Privacy Policy",
  description: "How Kivora handles public inquiry submissions, workspace account records, and environmental assessments.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <article className="rounded-xl border border-[#DFE7E0] bg-white p-8 sm:p-10 space-y-6">
      <header className="border-b border-[#DFE7E0] pb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#245D4D]">Legal Notice</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#0B302A]">Privacy Policy</h1>
        <p className="mt-2 text-xs text-[#64736B]">Last updated: December 2026</p>
      </header>

      <section className="space-y-3 text-sm leading-7 text-[#16231E]">
        <h2 className="font-display text-lg font-semibold text-[#0B302A]">1. Information You Provide</h2>
        <p className="text-[#64736B]">
          When you submit a contact inquiry, demonstration request, or register an organization workspace, Kivora stores your name, work email, organization details, and any site profile parameters you explicitly enter.
        </p>

        <h2 className="font-display text-lg font-semibold text-[#0B302A] pt-2">2. Purpose &amp; Organization Isolation</h2>
        <p className="text-[#64736B]">
          Public inquiry submissions are reviewed strictly to respond to your request. Authenticated workspace records (properties, assessments, findings, actions, inspections, and reports) are strictly scoped to your organization and protected by server-side access checks.
        </p>

        <h2 className="font-display text-lg font-semibold text-[#0B302A] pt-2">3. External Environmental Lookups</h2>
        <p className="text-[#64736B]">
          When running an assessment or address search, Kivora transmits only geographic coordinates or address query strings to configured open-data providers (Open-Meteo and OpenStreetMap)—never private organization names or user credentials.
        </p>

        <h2 className="font-display text-lg font-semibold text-[#0B302A] pt-2">4. Contact</h2>
        <p className="text-[#64736B]">
          For privacy questions or deletion inquiries, contact{" "}
          <a href="mailto:shabbirmia520@gmail.com" className="font-semibold text-[#245D4D] underline">
            shabbirmia520@gmail.com
          </a>.
        </p>
      </section>
    </article>
  );
}
