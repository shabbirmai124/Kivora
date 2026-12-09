import React from "react";
import Link from "next/link";
import { ArrowRight, Building2, Factory, Package, Store, Landmark } from "lucide-react";
import { SectionHeading } from "./section-heading";

const FEATURED_SOLUTIONS = [
  {
    slug: "property-managers",
    icon: Building2,
    span: "lg:col-span-2",
    title: "Property Managers",
    subtitle: "Multi-site portfolios & seasonal oversight",
    desc: "Coordinate flood, heat, and wind assessments across dispersed buildings, schedule recurring inspections, and export clear reports for asset owners.",
  },
  {
    slug: "warehouses",
    icon: Factory,
    span: "lg:col-span-1",
    title: "Warehouses & Cold Storage",
    subtitle: "Dock drainage, power & refrigeration readiness",
    desc: "Protect loading aprons, electrical rooms, and cold-chain compressors with preventative maintenance intervals.",
  },
  {
    slug: "logistics",
    icon: Package,
    span: "lg:col-span-1",
    title: "Logistics & Supply Hubs",
    subtitle: "Hub exposure & proximity context",
    desc: "Map regional cross-docks against nearby waterways and emergency facilities using OpenStreetMap RiskMap layers.",
  },
  {
    slug: "businesses",
    icon: Store,
    span: "lg:col-span-1",
    title: "Commercial Businesses",
    subtitle: "Retail, clinics & workshops",
    desc: "Get plain-language preparedness checklists and indicative cost ranges without hiring dedicated climate specialists.",
  },
  {
    slug: "organizations",
    icon: Landmark,
    span: "lg:col-span-1",
    title: "Organizations, NGOs & Public Sites",
    subtitle: "Schools, health centers & governance",
    desc: "Operate with role-based permissions, source-backed guidance, and auditable action completion history.",
  },
];

export function SolutionGrid() {
  return (
    <section className="border-b border-[#DFE7E0] bg-[#F2F6F1] py-16 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="Industry Solutions"
            title="Tailored operational workflows for physical facilities"
            description="Every sector faces distinct failure modes—from recessed warehouse truck bays to basement clinic switchgear. Explore sector-specific workflows and limitations."
          />
          <Link
            href="/solutions"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B302A] hover:text-[#245D4D]"
          >
            View all solutions <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {FEATURED_SOLUTIONS.map(({ slug, icon: Icon, span, title, subtitle, desc }) => (
            <Link
              key={slug}
              href={`/solutions/${slug}`}
              className={`group flex flex-col justify-between rounded-xl border border-[#DFE7E0] bg-white p-6 transition hover:border-[#245D4D] ${span}`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <Icon className="h-5 w-5 text-[#245D4D]" strokeWidth={1.8} />
                  <span className="text-[11px] font-medium text-[#64736B]">{subtitle}</span>
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-[#0B302A] group-hover:text-[#245D4D]">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#64736B]">{desc}</p>
              </div>
              <div className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#0B302A] group-hover:translate-x-0.5 transition-transform">
                Explore {title} <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
