import React from "react";
import type { Metadata } from "next";
import { ShieldCheck, Lock, FileCheck2, Activity } from "lucide-react";
import { buildMarketingMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import { SecuritySection } from "@/components/marketing/security-section";
import { ClosingCta } from "@/components/marketing/closing-cta";

export const metadata: Metadata = buildMarketingMetadata({
  title: "Security & Governance",
  description:
    "How Kivora enforces authentication, tenant isolation, role-based access control, rate limiting, and audit trails.",
  path: "/security",
});

const SECURITY_AREAS = [
  {
    icon: Lock,
    title: "Authentication & Session Protection",
    items: [
      "Salted cryptographic password hashing (scrypt) with timing-safe verification.",
      "HttpOnly, SameSite-protected session cookies persisted in PostgreSQL alongside Google OAuth sign-in.",
      "Rate-limited login, registration, geocode, contact, and demo submission endpoints.",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Tenant Isolation & Role-Based Permissions",
    items: [
      "Every API query filters strictly by authenticated organization_id derived from the verified session.",
      "Four explicit roles: Owner, Admin, Manager, and Viewer.",
      "Read-only Viewers cannot alter properties, trigger external assessments, or modify organization memberships.",
    ],
  },
  {
    icon: Activity,
    title: "Auditability & Operational Traceability",
    items: [
      "Structured audit logs capture actor identity, action key, resource type, IP address, and timestamp.",
      "Events recorded for registrations, logins, property changes, assessments, finding conversions, inspections, and exports.",
      "Sensitive secrets (passwords, signing keys, external API keys) are excluded from audit logs and client bundles.",
    ],
  },
  {
    icon: FileCheck2,
    title: "Safe Data & Export Boundaries",
    items: [
      "CSV exports sanitize formula-injection prefixes and adhere to RFC 4180 quoting.",
      "Downloadable reports reflect verified workspace snapshots scoped solely to authorized members.",
      "Public corporate website pages never access private customer organization records.",
    ],
  },
];

export default function SecurityPage() {
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Security & Governance", path: "/security" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <section className="border-b border-[#DFE7E0] bg-[#0B302A] py-14 text-white lg:py-20 kivora-grid-surface">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#BBD8C4]">
            Trust &amp; Engineering Controls
          </p>
          <h1 className="mt-2 max-w-3xl font-display text-3xl font-bold sm:text-5xl">
            Application security and organization governance
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-white/80">
            Kivora documents the concrete technical controls currently enforced in the platform. We never claim external compliance certifications prior to independent formal audit.
          </p>
        </div>
      </section>

      <section className="border-b border-[#DFE7E0] py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 grid gap-6 md:grid-cols-2">
          {SECURITY_AREAS.map(({ icon: Icon, title, items }) => (
            <article key={title} className="rounded-xl border border-[#DFE7E0] bg-white p-6">
              <div className="flex items-center gap-2.5 text-[#0B302A]">
                <Icon className="h-5 w-5 text-[#245D4D]" />
                <h2 className="font-display text-lg font-bold">{title}</h2>
              </div>
              <ul className="mt-4 space-y-2.5 text-sm leading-6 text-[#64736B]">
                {items.map((it) => (
                  <li key={it} className="border-b border-[#DFE7E0] pb-2.5 last:border-b-0 last:pb-0">
                    {it}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <SecuritySection />
      <ClosingCta />
    </>
  );
}
