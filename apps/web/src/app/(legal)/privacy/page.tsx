import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Database, Lock, Globe2, UserCheck, Mail } from "lucide-react";
import { buildMarketingMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMarketingMetadata({
  title: "Privacy Policy — Kivora Legal & Trust Center",
  description:
    "How Kivora collects, isolates, processes, and protects account, organization, facility, and coordinate telemetry records.",
  path: "/privacy",
});

const SECTIONS = [
  { id: "overview", label: "1. Controller & Scope" },
  { id: "data-collected", label: "2. Information We Process" },
  { id: "telemetry-boundaries", label: "3. Climate Lookup Boundaries" },
  { id: "legal-bases", label: "4. Purposes & Legal Bases" },
  { id: "tenant-isolation", label: "5. Tenant Isolation & Access" },
  { id: "retention", label: "6. Retention & Deletion" },
  { id: "rights", label: "7. Your Global Privacy Rights" },
  { id: "subprocessors", label: "8. Third-Party Services" },
  { id: "contact", label: "9. Privacy Inquiries" },
];

export default function PrivacyPage() {
  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr] items-start">
      {/* Sticky Section Index */}
      <aside className="rounded-xl border border-[#DFE7E0] bg-white p-5 lg:sticky lg:top-28">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#245D4D]">
          Document Index
        </p>
        <nav aria-label="Privacy policy sections" className="mt-3 space-y-1">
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
          <Link href="/terms" className="mt-2 inline-block font-semibold text-[#245D4D] hover:underline">
            Read Terms &amp; Conditions &rarr;
          </Link>
        </div>
      </aside>

      {/* Main Privacy Policy Document */}
      <article className="rounded-xl border border-[#DFE7E0] bg-white p-6 sm:p-10 space-y-8">
        <header className="border-b border-[#DFE7E0] pb-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#245D4D]">
              Global Privacy Notice
            </span>
            <span className="font-mono text-xs text-[#64736B]">Updated Dec 9, 2026</span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B302A] sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm leading-7 text-[#64736B]">
            Kivora respects organizational confidentiality and individual data protection rights. This Privacy Policy explains precisely what information is processed across our public corporate platform and authenticated SaaS resilience workspaces, how it is protected, and how you retain full control over your records.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-[#DFE7E0] bg-[#F2F6F1] p-3.5 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-[#0B302A]">
                <Lock className="h-3.5 w-3.5 text-[#245D4D]" /> Organization Scoped
              </div>
              <p className="mt-1 text-[#64736B]">Workspace records never leak across organization tenants or public routes.</p>
            </div>
            <div className="rounded-lg border border-[#DFE7E0] bg-[#F2F6F1] p-3.5 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-[#0B302A]">
                <Globe2 className="h-3.5 w-3.5 text-[#245D4D]" /> Coordinate-Only Lookups
              </div>
              <p className="mt-1 text-[#64736B]">External climate APIs receive only lat/lon coordinates—never customer names.</p>
            </div>
            <div className="rounded-lg border border-[#DFE7E0] bg-[#F2F6F1] p-3.5 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-[#0B302A]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#245D4D]" /> Zero Ad Trackers
              </div>
              <p className="mt-1 text-[#64736B]">No third-party behavioral ad pixels, retargeting networks, or data brokers.</p>
            </div>
          </div>
        </header>

        <section id="overview" className="scroll-mt-28 space-y-3 text-sm leading-7 text-[#16231E]">
          <h2 className="font-display text-xl font-bold text-[#0B302A]">1. Controller &amp; Scope</h2>
          <p className="text-[#64736B]">
            This Privacy Policy applies to all visitors of the Kivora public website, recipients of demonstration and contact forms, and authenticated members operating inside a Kivora organization workspace. Kivora is engineered and maintained by <strong>Md Shabbir Mia</strong>. Inquiries regarding data governance may be sent directly to{" "}
            <a href="mailto:shabbirmia520@gmail.com" className="font-semibold text-[#245D4D] underline">
              shabbirmia520@gmail.com
            </a>.
          </p>
        </section>

        <section id="data-collected" className="scroll-mt-28 space-y-4 text-sm leading-7 text-[#16231E]">
          <h2 className="font-display text-xl font-bold text-[#0B302A]">2. Information We Process</h2>
          <p className="text-[#64736B]">
            We minimize collection to information strictly necessary for operating assessments, coordinating corrective actions, and responding to inquiries:
          </p>
          <div className="overflow-x-auto rounded-lg border border-[#DFE7E0]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#DFE7E0] bg-[#F2F6F1] text-[#0B302A]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Specific Fields Processed</th>
                  <th className="px-4 py-3 font-semibold">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DFE7E0] text-[#64736B]">
                <tr>
                  <td className="px-4 py-3 font-semibold text-[#0B302A]">Account &amp; Identity</td>
                  <td className="px-4 py-3">Full name, work email address, cryptographic salted password hash, assigned RBAC role</td>
                  <td className="px-4 py-3">Provided during registration or team invite</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-[#0B302A]">Organization Profile</td>
                  <td className="px-4 py-3">Organization name, currency preference, timezone, membership directory</td>
                  <td className="px-4 py-3">Configured by workspace Owner/Admin</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-[#0B302A]">Facility &amp; Portfolio Data</td>
                  <td className="px-4 py-3">Site names, addresses, coordinates, building type, drainage/roof metadata, assets, findings, actions, maintenance schedules</td>
                  <td className="px-4 py-3">Entered explicitly by Manager/Admin/Owner</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-[#0B302A]">Public Inquiry Submissions</td>
                  <td className="px-4 py-3">Contact or demo form name, email, organization, portfolio size note, message</td>
                  <td className="px-4 py-3">Submitted via /contact or /request-demo</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-[#0B302A]">Audit &amp; Integrity Events</td>
                  <td className="px-4 py-3">Action event type, actor user ID, resource ID, event timestamps, non-sensitive metadata</td>
                  <td className="px-4 py-3">Generated automatically on state mutations</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section id="telemetry-boundaries" className="scroll-mt-28 space-y-3 text-sm leading-7 text-[#16231E]">
          <h2 className="font-display text-xl font-bold text-[#0B302A]">
            3. Environmental &amp; Geospatial Lookup Boundaries
          </h2>
          <p className="text-[#64736B]">
            When you inspect live public climate stations, geocode a street address, or execute a property exposure assessment, Kivora dispatches outbound requests strictly containing <strong>latitude/longitude coordinates</strong> or <strong>search strings</strong> to configured open-data interfaces (such as Open-Meteo Forecast, GloFAS River Discharge, ERA5 Archive, and OpenStreetMap/Nominatim/Overpass). Kivora <strong>never transmits</strong> customer names, internal asset notes, email addresses, or private risk scores to external environmental providers.
          </p>
        </section>

        <section id="legal-bases" className="scroll-mt-28 space-y-3 text-sm leading-7 text-[#16231E]">
          <h2 className="font-display text-xl font-bold text-[#0B302A]">4. Purposes &amp; Legal Bases for Processing</h2>
          <ul className="list-disc pl-5 space-y-2 text-[#64736B]">
            <li><strong>Contractual Service Delivery:</strong> Authenticating members, storing facility profiles, calculating exposure scores, tracking resilience tasks, and generating CSV/PDF dossiers.</li>
            <li><strong>Security &amp; Auditability:</strong> Maintaining organizational audit trails, enforcing role-based permissions, and rate-limiting abusive request volumes (legitimate interest in platform integrity).</li>
            <li><strong>Communication Requests:</strong> Responding to questions submitted via the Contact or Request Demo workflows (consent / pre-contractual inquiry).</li>
            <li><strong>No Secondary Commercial Sale:</strong> Kivora does not sell, rent, or broker customer facility data or personal details to insurers, marketers, or third parties.</li>
          </ul>
        </section>

        <section id="tenant-isolation" className="scroll-mt-28 space-y-3 text-sm leading-7 text-[#16231E]">
          <h2 className="font-display text-xl font-bold text-[#0B302A]">5. Multi-Tenant Isolation &amp; Access Controls</h2>
          <p className="text-[#64736B]">
            All workspace entities carry explicit organization scoping verified server-side on every authenticated API call using HttpOnly session cookies, verified identity tokens, and role checks (`owner`, `admin`, `manager`, `member`, `viewer`). Public marketing pages and public telemetry views are architecturally separated from tenant workspace storage. Passwords are stored using salted scrypt hashing rather than plaintext.
          </p>
        </section>

        <section id="retention" className="scroll-mt-28 space-y-3 text-sm leading-7 text-[#16231E]">
          <h2 className="font-display text-xl font-bold text-[#0B302A]">6. Retention, Cascading Deletion &amp; Backups</h2>
          <p className="text-[#64736B]">
            Organization properties, assessments, actions, and maintenance records remain active while your workspace operates. Deleting a property inside the workspace cascades deletion across linked child assets, findings, assessments, and maintenance records. Account closure or full-organization deletion requests are honored upon verified Owner request, subject only to essential security logs required to prevent abuse.
          </p>
        </section>

        <section id="rights" className="scroll-mt-28 space-y-3 text-sm leading-7 text-[#16231E]">
          <h2 className="font-display text-xl font-bold text-[#0B302A]">7. Your Global Privacy Rights</h2>
          <p className="text-[#64736B]">
            Depending on applicable data protection laws (including the GDPR, UK GDPR, and comparable regional privacy statutes), you have the right to:
          </p>
          <div className="grid gap-3 sm:grid-cols-2 pt-1 text-xs">
            <div className="rounded-lg border border-[#DFE7E0] p-3.5">
              <div className="flex items-center gap-1.5 font-semibold text-[#0B302A]">
                <Database className="h-3.5 w-3.5 text-[#245D4D]" /> Access &amp; Portability
              </div>
              <p className="mt-1 text-[#64736B]">Export property dossiers and action ledgers directly in CSV or PDF format anytime.</p>
            </div>
            <div className="rounded-lg border border-[#DFE7E0] p-3.5">
              <div className="flex items-center gap-1.5 font-semibold text-[#0B302A]">
                <UserCheck className="h-3.5 w-3.5 text-[#245D4D]" /> Rectification &amp; Erasure
              </div>
              <p className="mt-1 text-[#64736B]">Correct site metadata directly in-app or request full deletion of workspace accounts.</p>
            </div>
          </div>
        </section>

        <section id="subprocessors" className="scroll-mt-28 space-y-3 text-sm leading-7 text-[#16231E]">
          <h2 className="font-display text-xl font-bold text-[#0B302A]">8. Third-Party Open Services &amp; Infrastructure</h2>
          <p className="text-[#64736B]">
            Public map rendering uses MapLibre GL JS loading vector tiles from OpenFreeMap / OpenStreetMap infrastructure according to standard HTTP request headers. Review our{" "}
            <Link href="/data-and-methodology/data-sources" className="font-semibold text-[#245D4D] underline">
              Data Sources Registry
            </Link>{" "}
            and{" "}
            <Link href="/cookies" className="font-semibold text-[#245D4D] underline">
              Cookie &amp; Browser Storage Notice
            </Link>{" "}
            for full transparency.
          </p>
        </section>

        <section id="contact" className="scroll-mt-28 rounded-xl border border-[#BBD8C4] bg-[#F2F6F1] p-6 text-sm leading-7">
          <div className="flex items-center gap-2 font-display text-lg font-bold text-[#0B302A]">
            <Mail className="h-4 w-4 text-[#245D4D]" />
            <span>9. Privacy &amp; Data Protection Contact</span>
          </div>
          <p className="mt-2 text-[#64736B]">
            To exercise data access, correction, or deletion rights, or to report a security concern, contact{" "}
            <a href="mailto:shabbirmia520@gmail.com" className="font-semibold text-[#0B302A] underline">
              shabbirmia520@gmail.com
            </a>{" "}
            or submit a formal request via our{" "}
            <Link href="/contact" className="font-semibold text-[#245D4D] underline">
              Contact page
            </Link>.
          </p>
        </section>
      </article>
    </div>
  );
}
