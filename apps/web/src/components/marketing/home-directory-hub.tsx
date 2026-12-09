import React from "react";
import Link from "next/link";
import { ArrowRight, Building2, Compass, Database, Layers, LockKeyhole, Map as MapIcon } from "lucide-react";
import { SectionHeading } from "./section-heading";

const DEDICATED_PAGES = [
  {
    icon: Layers,
    eyebrow: "01 · Platform & Workflow",
    title: "Platform Overview & 7-Stage Cycle",
    description:
      "Inspect the complete 7-stage operational workflow, 8-step onboarding journey, and pilot workspace structure on a dedicated platform page.",
    href: "/platform",
    cta: "Open Platform Page",
  },
  {
    icon: MapIcon,
    eyebrow: "02 · Spatial Intelligence",
    title: "Interactive Global RiskMap Explorer",
    description:
      "Switch between MapLibre spatial layers and structured site tables across regions with hazard filtering and provider attribution.",
    href: "/platform/risk-map",
    cta: "Open RiskMap Page",
  },
  {
    icon: Building2,
    eyebrow: "03 · Sector Workflows",
    title: "Industry-Specific Solutions",
    description:
      "Dedicated workflows for property managers, cold-chain warehouses, logistics networks, commercial sites, and public organizations.",
    href: "/solutions",
    cta: "Open Solutions Page",
  },
  {
    icon: Database,
    eyebrow: "04 · Open Science",
    title: "Data Sources & Scoring Methodology",
    description:
      "Review Open-Meteo, GloFAS, ERA5, and OpenStreetMap licenses, 0–100 scoring weights, geographic coverage, and explicit boundaries.",
    href: "/data-and-methodology",
    cta: "Open Methodology Page",
  },
  {
    icon: LockKeyhole,
    eyebrow: "05 · Governance",
    title: "Security, RBAC & Integration Controls",
    description:
      "Inspect scrypt hashing, tenant isolation, four-tier organizational roles, CSV injection protection, and immutable audit logs.",
    href: "/security",
    cta: "Open Security Page",
  },
  {
    icon: Compass,
    eyebrow: "06 · Knowledge Base",
    title: "Resource Centre, Guides & Technical Docs",
    description:
      "Browse preparedness guides, methodology notes, API documentation, and frequently asked operational questions.",
    href: "/resources",
    cta: "Open Resources Page",
  },
];

export function HomeDirectoryHub() {
  return (
    <section className="border-b border-[#DFE7E0] bg-[#F2F6F1] py-14 lg:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Dedicated Platform Pages"
          title="Navigate directly to every capability and operational module"
          description="Each Kivora domain runs on its own dedicated page and workspace route—select any module below to explore it in full detail."
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {DEDICATED_PAGES.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-[#DFE7E0] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#245D4D] hover:shadow-[0_24px_56px_-24px_rgba(11,48,42,0.22)]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#245D4D]">
                      {item.eyebrow}
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DFE7E0] bg-[#F2F6F1] text-[#0B302A] transition-transform duration-500 group-hover:rotate-12 group-hover:bg-[#0B302A] group-hover:text-white">
                      <Icon className="h-4 w-4" strokeWidth={1.8} />
                    </div>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-[#0B302A] group-hover:text-[#245D4D]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-[#64736B]">{item.description}</p>
                </div>

                <div className="mt-6 inline-flex items-center gap-1.5 border-t border-[#DFE7E0] pt-4 text-xs font-semibold text-[#0B302A]">
                  <span>{item.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
