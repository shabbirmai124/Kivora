"use client";

import React from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Database,
  Factory,
  FileText,
  Globe2,
  Handshake,
  Layers,
  LockKeyhole,
  Mail,
  Map as MapIcon,
  Radar,
  ShieldCheck,
  Target,
  Truck,
  Warehouse,
} from "lucide-react";
import type { NavGroup } from "@/design-system/navigation";

interface NavigationDropdownProps {
  group: NavGroup;
  pathname: string;
  alignRight?: boolean;
  onClose: () => void;
}

const SPOTLIGHT_BY_GROUP: Record<
  string,
  {
    kicker: string;
    title: string;
    body: string;
    ctaLabel: string;
    ctaHref: string;
    highlights: string[];
  }
> = {
  platform: {
    kicker: "Modular Architecture",
    title: "Connected Climate Ops",
    body: "Move from live Open-Meteo & GloFAS spatial screening straight into property action plans and PDF audit dossiers.",
    ctaLabel: "Explore Full Platform",
    ctaHref: "/platform",
    highlights: ["7-Stage Resilience Cycle", "Live Open-Meteo Telemetry", "Multi-Tenant Isolation"],
  },
  solutions: {
    kicker: "Industry Playbooks",
    title: "Built for Physical Assets",
    body: "Tailored hazard weighting and operational checklists across warehouses, transport fleets, offices, and civic sites.",
    ctaLabel: "Browse All Sectors",
    ctaHref: "/solutions",
    highlights: ["Sector Vulnerability Guides", "Preventive Maintenance Logs", "Role-Scoped Access"],
  },
  data: {
    kicker: "Scientific Provenance",
    title: "Transparent Data Boundaries",
    body: "Every hazard score documents exact source resolution, timestamps, and scientific uncertainty without black boxes.",
    ctaLabel: "Review Methodology",
    ctaHref: "/data-and-methodology",
    highlights: ["Open-Meteo Forecast", "GloFAS River Flood API", "ERA5 Climate Archive"],
  },
  resources: {
    kicker: "Knowledge Library",
    title: "Guides & Technical Specs",
    body: "Practical field handbooks, scoring specifications, and documentation for site managers and risk engineering teams.",
    ctaLabel: "Open Resource Centre",
    ctaHref: "/resources",
    highlights: ["Preparedness Manuals", "Methodology Briefings", "REST API Reference"],
  },
  company: {
    kicker: "Kivora Global",
    title: "Changing the Future Is Our Mission",
    body: "Founded to make structured environmental intelligence practical, auditable, and actionable for organizations worldwide.",
    ctaLabel: "Book Live Walkthrough",
    ctaHref: "/request-demo",
    highlights: ["Independent Methodology", "Open Data Commitment", "Global Partner Network"],
  },
};

function resolveItemIcon(href: string) {
  if (href === "/platform") return Layers;
  if (href.includes("intelligence")) return Radar;
  if (href.includes("risk-map")) return MapIcon;
  if (href.includes("assessments")) return ClipboardCheck;
  if (href.includes("action-management")) return CheckCircle2;
  if (href.includes("inspections")) return Activity;
  if (href.includes("property-managers")) return Building2;
  if (href.includes("warehouses")) return Warehouse;
  if (href.includes("logistics")) return Truck;
  if (href.includes("businesses")) return Factory;
  if (href.includes("organizations")) return Globe2;
  if (href.includes("data-sources")) return Database;
  if (href.includes("assessment-methodology")) return Target;
  if (href.includes("geographic-coverage")) return Compass;
  if (href.includes("security")) return LockKeyhole;
  if (href.includes("documentation")) return FileText;
  if (href.includes("resources")) return BookOpen;
  if (href.includes("mission")) return Target;
  if (href.includes("partners")) return Handshake;
  if (href.includes("contact")) return Mail;
  return ShieldCheck;
}

export function NavigationDropdown({
  group,
  pathname,
  alignRight = false,
  onClose,
}: NavigationDropdownProps) {
  const spotlight = SPOTLIGHT_BY_GROUP[group.id] || SPOTLIGHT_BY_GROUP.platform;

  return (
    /* Invisible pt-2 bridge ensures pointer never leaves menu container when gliding from button */
    <div
      role="region"
      aria-label={`${group.label} navigation`}
      className={`animate-kivora-dropdown absolute top-full z-50 w-[660px] max-w-[calc(100vw-2rem)] pt-2 ${
        alignRight ? "right-0" : "left-0"
      }`}
    >
      <div className="overflow-hidden rounded-2xl border border-[#DFE7E0] bg-white shadow-[0_28px_64px_-16px_rgba(11,48,42,0.28)] ring-1 ring-[#0B302A]/5">
        {/* Crisp gradient top hairline */}
        <div className="h-1 w-full bg-gradient-to-r from-[#0B302A] via-[#245D4D] to-[#BBD8C4]" />

        <div className="grid md:grid-cols-[1.65fr_1fr]">
          {/* Left Link Grid */}
          <div className="p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between border-b border-[#DFE7E0] pb-2.5">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#64736B]">
                {group.label} Directory
              </span>
              <Link
                href={group.href}
                onClick={onClose}
                className="group inline-flex items-center gap-1 text-xs font-semibold text-[#245D4D] transition-colors hover:text-[#0B302A]"
              >
                <span>View all</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {group.items.map((item) => {
                const Icon = resolveItemIcon(item.href);
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    className={`group flex items-start gap-2.5 rounded-xl border p-2.5 transition-all duration-200 ${
                      active
                        ? "border-[#245D4D] bg-[#EEF6F1] shadow-sm"
                        : "border-transparent hover:-translate-y-0.5 hover:border-[#DFE7E0] hover:bg-[#F2F6F1]/90"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition-colors duration-200 ${
                        active
                          ? "border-[#0B302A] bg-[#0B302A] text-white"
                          : "border-[#DFE7E0] bg-white text-[#245D4D] group-hover:border-[#245D4D] group-hover:bg-[#0B302A] group-hover:text-white"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:scale-110" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1 text-xs font-semibold leading-snug text-[#0B302A]">
                        <span>{item.label}</span>
                        <ArrowRight className="h-3 w-3 shrink-0 text-[#245D4D] opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100" />
                      </div>
                      {item.description ? (
                        <p className="mt-0.5 line-clamp-2 text-[11px] leading-4 text-[#64736B]">
                          {item.description}
                        </p>
                      ) : null}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Right Pine Spotlight Column */}
          <div className="flex flex-col justify-between border-t border-[#DFE7E0] bg-[#0B302A] p-5 text-white md:border-l md:border-t-0 kivora-grid-surface">
            <div>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#BBD8C4]">
                {spotlight.kicker}
              </span>
              <h3 className="mt-2 font-display text-base font-bold leading-snug text-white">
                {spotlight.title}
              </h3>
              <p className="mt-2 text-xs leading-5 text-[#DFE7E0]">{spotlight.body}</p>

              <ul className="mt-4 space-y-2 border-t border-white/15 pt-3 text-[11px] text-[#F2F6F1]">
                {spotlight.highlights.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#BBD8C4]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={spotlight.ctaHref}
              onClick={onClose}
              className="group mt-5 inline-flex w-full items-center justify-between rounded-lg border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-white transition-all duration-200 hover:border-[#BBD8C4] hover:bg-[#245D4D]"
            >
              <span>{spotlight.ctaLabel}</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
