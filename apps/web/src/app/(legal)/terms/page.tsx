import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, FileCheck2, Scale } from "lucide-react";
import { buildMarketingMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMarketingMetadata({
  title: "Terms & Conditions — Kivora Legal & Trust Center",
  description:
    "Institutional Terms & Conditions governing use of the Kivora global website, live climate telemetry, and SaaS resilience workspace.",
  path: "/terms",
});

const SECTIONS = [
  { id: "acceptance", label: "1. Acceptance & Definitions" },
  { id: "planning-disclaimer", label: "2. Planning Scope & Limits" },
  { id: "accounts-rbac", label: "3. Workspaces & Permissions" },
  { id: "acceptable-use", label: "4. Acceptable Use & Quotas" },
  { id: "open-data", label: "5. Open Climate Data Terms" },
  { id: "ip-ownership", label: "6. Ownership & Exports" },
  { id: "ai-advisor", label: "7. Grounded AI Advisor Scope" },
  { id: "availability", label: "8. Availability & Changes" },
  { id: "liability", label: "9. Disclaimers & Liability" },
  { id: "governing-contact", label: "10. Legal Notices & Contact" },
];

export default function TermsPage() {
  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr] items-start">
      {/* Sticky Section Index */}
      <aside className="rounded-xl border border-[#DFE7E0] bg-white p-5 lg:sticky lg:top-28">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#245D4D]">
          Document Index
        </p>
        <nav aria-label="Terms and conditions sections" className="mt-3 space-y-1">
          {SECTIONS.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="block rounded-md px-2.5 py-1.5 text-xs font-medium text-[#64736B] transition hover:bg-[#F2F6F1] hover:text-[#0B302A]"
            >
              {sec.label}
            </a>
          ))}
        </nav>
        <div className="mt-5 border-t border-[#DFE7E0] pt-4 text-[11px] leading-5 text-[#64736B]">
          <div><strong>Effective:</strong> December 9, 2026</div>
          <div><strong>Version:</strong> 2.0 (Enterprise)</div>
          <Link href="/privacy" className="mt-2 inline-block font-semibold text-[#245D4D] hover:underline">
            Read Privacy Policy &rarr;
          </Link>
        </div>
      </aside>

      {/* Main Terms Document */}
      <article className="rounded-xl border border-[#DFE7E0] bg-white p-6 sm:p-10 space-y-8">
        <header className="border-b border-[#DFE7E0] pb-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#245D4D]">
              Service Agreement
            </span>
            <span className="font-mono text-xs text-[#64736B]">Updated Dec 9, 2026</span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B302A] sm:text-4xl">
            Terms &amp; Conditions of Service
          </h1>
          <p className="mt-3 text-sm leading-7 text-[#64736B]">
            These Terms &amp; Conditions govern access to and operation of the Kivora public climate intelligence platform, application programming interfaces, and multi-tenant workspace tools. By creating a workspace account or browsing platform demonstrations, you agree to be bound by these terms.
          </p>

          <div
            role="note"
            className="mt-6 flex items-start gap-3 rounded-lg border border-[#EED39B] bg-[#FEF8EC] p-4 text-xs leading-6 text-[#6B4A08]"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#8A5A00]" />
            <div>
              <strong>Essential Safety Boundary:</strong> Kivora provides structured environmental screening and operational preparedness tracking. Kivora does not provide life-safety emergency alerts, structural engineering seals, or regulated insurance underwriting certifications.
            </div>
          </div>
        </header>

        <section id="acceptance" className="scroll-mt-28 space-y-3 text-sm leading-7 text-[#16231E]">
          <h2 className="font-display text-xl font-bold text-[#0B302A]">1. Acceptance &amp; Key Definitions</h2>
          <ul className="list-disc pl-5 space-y-1.5 text-[#64736B]">
            <li><strong>&ldquo;Platform&rdquo;:</strong> The Kivora web application, spatial visualizations, REST APIs, and PDF/CSV export services.</li>
            <li><strong>&ldquo;Organization&rdquo;:</strong> The isolated multi-tenant workspace account registered by an Owner to manage properties, assets, and teams.</li>
            <li><strong>&ldquo;Customer Data&rdquo;:</strong> All property profiles, GPS coordinates, asset inventories, inspection findings, corrective action records, and maintenance logs entered by your authorized users.</li>
            <li><strong>&ldquo;Open Climate Data&rdquo;:</strong> Third-party meteorological, hydrological, and map datasets retrieved dynamically from public scientific endpoints.</li>
          </ul>
        </section>

        <section id="planning-disclaimer" className="scroll-mt-28 space-y-3 text-sm leading-7 text-[#16231E]">
          <h2 className="font-display text-xl font-bold text-[#0B302A]">
            2. Analytical Planning Scope &amp; Professional Verification
          </h2>
          <p className="text-[#64736B]">
            Exposure tiers, hazard scores (`0–100`), cost estimation ranges, and recommended resilience actions generated by Kivora are decision-support aids combining gridded environmental models with user-entered facility descriptors. Gridded models (such as `1–25 km` NWP and reanalysis grids) smooth micro-topography, urban storm-sewer capacity, and site-specific civil works. You remain solely responsible for engaging qualified civil, structural, electrical, or safety engineers prior to executing capital retrofits or emergency operational overrides.
          </p>
        </section>

        <section id="accounts-rbac" className="scroll-mt-28 space-y-3 text-sm leading-7 text-[#16231E]">
          <h2 className="font-display text-xl font-bold text-[#0B302A]">
            3. Workspace Accounts, Authority &amp; Access Controls
          </h2>
          <p className="text-[#64736B]">
            Organization Owners and Admins are responsible for safeguarding access tokens, assigning least-privilege workspace roles (`owner`, `admin`, `manager`, `member`, `viewer`), and promptly revoking access for departed personnel. You represent that you have proper organizational authority to register any facility locations or personnel emails within your workspace.
          </p>
        </section>

        <section id="acceptable-use" className="scroll-mt-28 space-y-3 text-sm leading-7 text-[#16231E]">
          <h2 className="font-display text-xl font-bold text-[#0B302A]">4. Acceptable Use &amp; System Integrity</h2>
          <p className="text-[#64736B]">When interacting with Kivora endpoints or UI modules, you agree NOT to:</p>
          <ul className="list-disc pl-5 space-y-1.5 text-[#64736B]">
            <li>Attempt cross-tenant authorization bypasses, automated credential stuffing, or unauthorized vulnerability scanning;</li>
            <li>Bypass API rate limits or use Kivora public endpoints as an uncached wholesale proxy for bulk scraping of upstream Open-Meteo or OpenStreetMap infrastructure;</li>
            <li>Upload unlawful, malicious executable code, or deceptive content into assessment notes or support forms.</li>
          </ul>
        </section>

        <section id="open-data" className="scroll-mt-28 space-y-3 text-sm leading-7 text-[#16231E]">
          <h2 className="font-display text-xl font-bold text-[#0B302A]">5. Third-Party Open Climate &amp; Map Licenses</h2>
          <p className="text-[#64736B]">
            Kivora integrates open public datasets strictly under their documented open licenses, including{" "}
            <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#245D4D] underline">
              Open-Meteo Forecast &amp; GloFAS APIs (CC BY 4.0)
            </a>{" "}
            and{" "}
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#245D4D] underline">
              OpenStreetMap Vector Data (ODbL)
            </a>. When deploying Kivora for high-volume commercial operations beyond public non-commercial rate thresholds, organizations must configure appropriate commercial upstream API credentials (`OPEN_METEO_API_KEY`) in accordance with provider terms.
          </p>
        </section>

        <section id="ip-ownership" className="scroll-mt-28 space-y-3 text-sm leading-7 text-[#16231E]">
          <h2 className="font-display text-xl font-bold text-[#0B302A]">6. Intellectual Property &amp; Customer Ownership</h2>
          <p className="text-[#64736B]">
            Your Organization retains 100% ownership and unrestricted export rights over all Customer Data, inspection evidence, and generated CSV/PDF site dossiers. Kivora retains all rights, title, and interest in its software architecture, interface design, scoring methodology formulations, and brand identity (`KIVORA` and the tagline <em>Changing the Future Is Our Mission.</em>).
          </p>
        </section>

        <section id="ai-advisor" className="scroll-mt-28 space-y-3 text-sm leading-7 text-[#16231E]">
          <h2 className="font-display text-xl font-bold text-[#0B302A]">7. AI Resilience Advisor Scope</h2>
          <p className="text-[#64736B]">
            Responses returned by the Kivora AI Advisor are explicitly grounded in the selected property&apos;s computed hazard profile, latest telemetry availability, and recorded action backlog. Advisory explanations are intended to summarize trade-offs and checklists for facility teams and must be human-reviewed prior to committing procurement or life-safety changes.
          </p>
        </section>

        <section id="availability" className="scroll-mt-28 space-y-3 text-sm leading-7 text-[#16231E]">
          <h2 className="font-display text-xl font-bold text-[#0B302A]">8. Service Continuity &amp; Upstream Dependencies</h2>
          <p className="text-[#64736B]">
            Real-time meteorological and river discharge metrics depend on upstream public scientific availability. When an external provider experiences latency or outage, Kivora truthfully reports `"Unavailable"` status rather than substituting synthetic placeholder readings. We may refine scoring calibrations and interface components to improve reliability and clarity.
          </p>
        </section>

        <section id="liability" className="scroll-mt-28 space-y-3 text-sm leading-7 text-[#16231E]">
          <h2 className="font-display text-xl font-bold text-[#0B302A]">9. Warranty Disclaimer &amp; Limitation of Liability</h2>
          <div className="rounded-lg border border-[#DFE7E0] bg-[#F2F6F1] p-4 text-xs leading-6 text-[#16231E]">
            <div className="flex items-center gap-1.5 font-semibold text-[#0B302A]">
              <Scale className="h-4 w-4 text-[#245D4D]" /> As-Is Planning Software
            </div>
            <p className="mt-1.5 text-[#64736B]">
              TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, THE KIVORA PLATFORM AND ENVIRONMENTAL INDICATORS ARE PROVIDED &ldquo;AS IS&rdquo; AND &ldquo;AS AVAILABLE&rdquo; WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, OR ABSOLUTE WEATHER ACCURACY. NEITHER KIVORA NOR ITS CREATOR SHALL BE LIABLE FOR INDIRECT, INCIDENTAL, CONSEQUENTIAL, OR PROPERTY DAMAGES RESULTING FROM WEATHER EVENTS, SITE FAILURES, OR RELIANCE ON PLANNING ESTIMATES WITHOUT INDEPENDENT ENGINEERING VERIFICATION.
            </p>
          </div>
        </section>

        <section id="governing-contact" className="scroll-mt-28 rounded-xl border border-[#BBD8C4] bg-[#F2F6F1] p-6 text-sm leading-7">
          <div className="flex items-center gap-2 font-display text-lg font-bold text-[#0B302A]">
            <FileCheck2 className="h-4 w-4 text-[#245D4D]" />
            <span>10. Updates &amp; Official Legal Contact</span>
          </div>
          <p className="mt-2 text-[#64736B]">
            Material updates to these Terms &amp; Conditions are reflected by the revision date at the top of this page. Questions concerning commercial licensing, partnership terms, or compliance inquiries should be directed to{" "}
            <a href="mailto:shabbirmia520@gmail.com" className="font-semibold text-[#0B302A] underline">
              shabbirmia520@gmail.com
            </a>{" "}
            or via our{" "}
            <Link href="/contact" className="font-semibold text-[#245D4D] underline">
              Contact page
            </Link>.
          </p>
        </section>
      </article>
    </div>
  );
}
