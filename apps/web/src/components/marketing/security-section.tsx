import React from "react";
import Link from "next/link";
import { ArrowRight, KeyRound, Lock, ShieldCheck, Webhook } from "lucide-react";
import { SectionHeading } from "./section-heading";

const SECURITY_CONTROLS = [
  {
    title: "Tenant & Organization Isolation",
    desc: "Every property, assessment, finding, inspection, and report query enforces authenticated organization membership checks on the backend.",
  },
  {
    title: "Four-Tier Role Permissions (RBAC)",
    desc: "Distinct Owner, Admin, Manager, and Viewer roles separate configuration governance from daily operational entry and read-only oversight.",
  },
  {
    title: "Password Hashing & Isolated Sessions",
    desc: "Salted scrypt credential hashing, HttpOnly PostgreSQL-backed sessions, Google OAuth verification, and rate limiting protect workspace access.",
  },
  {
    title: "Audit Trail & Export Traceability",
    desc: "Account registrations, role updates, assessment runs, finding conversions, and report downloads write timestamped audit logs.",
  },
];

const INTEGRATIONS = [
  { name: "Open-Meteo Weather & Archive APIs", category: "Environmental Data", status: "Available" },
  { name: "GloFAS Hydrological River Model", category: "Hydrology Data", status: "Available" },
  { name: "OpenStreetMap Nominatim & Overpass", category: "Geospatial Data", status: "Available" },
  { name: "PDF 1.4 & RFC 4180 CSV Exports", category: "Document Output", status: "Available" },
  { name: "Organization API Keys & Webhooks", category: "Developer API", status: "Planned (Coming Soon)" },
  { name: "SAML / SSO Identity Federation", category: "Enterprise Identity", status: "Planned (Coming Soon)" },
];

export function SecuritySection() {
  return (
    <section className="border-b border-[#DFE7E0] bg-[#F2F6F1] py-16 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 grid gap-12 lg:grid-cols-2">
        <div>
          <SectionHeading
            eyebrow="Security & Governance"
            title="Implemented security controls without unverified certification claims"
            description="We describe the security engineering active in Kivora today—never inventing third-party certifications that have not been formally audited."
          />

          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            {SECURITY_CONTROLS.map((ctrl) => (
              <div key={ctrl.title} className="rounded-xl border border-[#DFE7E0] bg-white p-4">
                <ShieldCheck className="h-4 w-4 text-[#245D4D]" />
                <h3 className="mt-2.5 text-sm font-semibold text-[#0B302A]">{ctrl.title}</h3>
                <p className="mt-1.5 text-xs leading-5 text-[#64736B]">{ctrl.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <Link
              href="/security"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B302A] hover:text-[#245D4D]"
            >
              Review full security architecture <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="rounded-xl border border-[#DFE7E0] bg-white p-6">
          <div className="flex items-center justify-between border-b border-[#DFE7E0] pb-4">
            <div>
              <h3 className="font-display text-lg font-bold text-[#0B302A]">Integrations Centre</h3>
              <p className="text-xs text-[#64736B]">
                Live integrations separated clearly from planned roadmap capabilities
              </p>
            </div>
            <Webhook className="h-5 w-5 text-[#245D4D]" />
          </div>

          <div className="mt-4 divide-y divide-[#DFE7E0]">
            {INTEGRATIONS.map((item) => {
              const available = item.status === "Available";
              return (
                <div key={item.name} className="flex items-center justify-between gap-3 py-3 text-xs">
                  <div>
                    <div className="font-semibold text-[#16231E]">{item.name}</div>
                    <div className="text-[11px] text-[#64736B]">{item.category}</div>
                  </div>
                  <span
                    className={`shrink-0 rounded border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                      available
                        ? "border-[#BBD8C4] bg-[#EEF6F1] text-[#27764F]"
                        : "border-[#DFE7E0] bg-[#F2F6F1] text-[#64736B]"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex items-center justify-between rounded-lg border border-[#DFE7E0] bg-[#F2F6F1] p-3.5 text-xs">
            <div className="flex items-center gap-2 text-[#16231E]">
              <KeyRound className="h-4 w-4 text-[#245D4D]" />
              <span>REST API endpoints follow documented OpenAPI paths under <code className="font-mono">/api/v1</code>.</span>
            </div>
            <Link href="/documentation" className="shrink-0 font-semibold text-[#0B302A] hover:underline">
              Docs
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
