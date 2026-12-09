import React from "react";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/lib/seo/metadata";
import { ContactForm } from "@/features/marketing/contact/contact-form";

export const metadata: Metadata = buildMarketingMetadata({
  title: "Partnerships",
  description:
    "Partner with Kivora across open geospatial research, facility implementation, and regional resilience programs.",
  path: "/partners",
});

export default function PartnersPage() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#245D4D]">
              Collaborations &amp; Pilots
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold text-[#0B302A] sm:text-4xl">
              Partner with Kivora
            </h1>
            <p className="mt-3 text-sm leading-7 text-[#64736B]">
              We welcome inquiries from open environmental data researchers, regional NGOs, engineering consultancies, and facility associations interested in structured resilience pilots.
            </p>
          </div>

          <div className="rounded-xl border border-[#DFE7E0] bg-white p-6 space-y-3 text-xs leading-6 text-[#64736B]">
            <h2 className="font-display text-sm font-bold text-[#0B302A]">Collaboration Focus Areas</h2>
            <p>1. Regional hydrological &amp; microclimate calibration datasets.</p>
            <p>2. Community facility and SME preparedness field validation.</p>
            <p>3. Open-standards engineering checklists and training materials.</p>
          </div>
        </div>

        <div className="rounded-xl border border-[#DFE7E0] bg-white p-6 sm:p-8">
          <h2 className="font-display text-lg font-bold text-[#0B302A]">Partnership Inquiry</h2>
          <p className="mt-1 mb-5 text-xs text-[#64736B]">
            Submissions are stored securely and reviewed directly by the Kivora team.
          </p>
          <ContactForm defaultType="partnership" />
        </div>
      </div>
    </section>
  );
}
