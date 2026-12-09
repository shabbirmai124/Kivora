import React from "react";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMarketingMetadata({
  title: "Cookie & Storage Notice",
  description: "Minimal essential browser storage used by Kivora for authentication and UI preferences.",
  path: "/cookies",
});

export default function CookiesPage() {
  return (
    <article className="rounded-xl border border-[#DFE7E0] bg-white p-8 sm:p-10 space-y-6">
      <header className="border-b border-[#DFE7E0] pb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#245D4D]">Legal Notice</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#0B302A]">Cookie &amp; Browser Storage Notice</h1>
        <p className="mt-2 text-xs text-[#64736B]">Last updated: December 2026</p>
      </header>

      <section className="space-y-3 text-sm leading-7 text-[#64736B]">
        <p>
          Kivora avoids invasive cross-site advertising trackers. Essential browser storage is limited strictly to:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-[#16231E]">
          <li><strong>Workspace Authentication Session:</strong> Bearer token and organization session summary stored locally while signed into the SaaS workspace.</li>
          <li><strong>Notice Dismissal Preferences:</strong> Remembering whether you dismissed the corporate announcement banner or acknowledged this storage notice.</li>
        </ul>
      </section>
    </article>
  );
}
