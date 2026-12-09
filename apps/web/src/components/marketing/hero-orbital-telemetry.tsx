"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Activity, ArrowRight, Droplets, Flame, MapPin, ShieldCheck, Wind } from "lucide-react";

interface HazardNode {
  id: "flood" | "heat" | "storm" | "drought";
  label: string;
  provider: string;
  sampleMetric: string;
  tier: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  summary: string;
}

const HAZARD_NODES: HazardNode[] = [
  {
    id: "flood",
    label: "Flood & Hydrology",
    provider: "GloFAS + Open-Meteo",
    sampleMetric: "412 m³/s · 68.4 mm",
    tier: "Elevated",
    href: "/platform/risk-map",
    icon: Droplets,
    summary: "Combines 7-day cumulative rain and river discharge percentiles with ground elevation and drainage quality.",
  },
  {
    id: "heat",
    label: "Extreme Heat Stress",
    provider: "Open-Meteo + ERA5",
    sampleMetric: "37.8 °C Peak",
    tier: "Elevated",
    href: "/platform/intelligence",
    icon: Flame,
    summary: "Evaluates multi-day temperature exceedance against roof insulation and critical cold-chain equipment.",
  },
  {
    id: "storm",
    label: "Storm & Wind Gusts",
    provider: "Open-Meteo Wind",
    sampleMetric: "62 km/h Gusts",
    tier: "Moderate",
    href: "/platform/assessments",
    icon: Wind,
    summary: "Benchmarks peak surface wind gusts alongside backup power availability and structural roof type.",
  },
  {
    id: "drought",
    label: "Drought & Dry Days",
    provider: "ERA5 Baseline",
    sampleMetric: "14 Dry Days",
    tier: "Low",
    href: "/data-and-methodology",
    icon: Activity,
    summary: "Tracks dry-spell persistence and water dependency across industrial, agricultural, and site cooling assets.",
  },
];

export function HeroOrbitalTelemetry() {
  const [selectedId, setSelectedId] = useState<HazardNode["id"]>("flood");
  const active = HAZARD_NODES.find((n) => n.id === selectedId) || HAZARD_NODES[0];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#18483E] bg-[#0B302A] p-5 text-white shadow-[0_32px_80px_-28px_rgba(11,48,42,0.55)] kivora-grid-surface sm:p-6">
      {/* Top status bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#F2F6F1]">
          <MapPin className="h-4 w-4 text-[#BBD8C4]" />
          <span>Kivora Global Telemetry Engine</span>
        </div>
        <span className="rounded border border-white/20 bg-white/10 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#BBD8C4]">
          Illustrative Preview
        </span>
      </div>

      {/* Central Rotating Orbital Globe & Radar Composition */}
      <div className="relative my-5 grid items-center gap-5 sm:grid-cols-[230px_1fr]">
        <div className="relative mx-auto flex h-[220px] w-[220px] items-center justify-center">
          {/* Outer Clockwise Rotating Telemetry Ring */}
          <svg
            viewBox="0 0 220 220"
            aria-hidden="true"
            className="animate-kivora-orbit-cw absolute inset-0 h-full w-full"
          >
            <circle
              cx="110"
              cy="110"
              r="102"
              fill="none"
              stroke="rgba(187,216,196,0.28)"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
            <circle cx="110" cy="8" r="3.5" fill="#BBD8C4" />
            <circle cx="212" cy="110" r="3" fill="#DDA94F" />
            <circle cx="110" cy="212" r="2.5" fill="#3679A8" />
          </svg>

          {/* Counter-Rotating Precision Inner Ring */}
          <svg
            viewBox="0 0 220 220"
            aria-hidden="true"
            className="animate-kivora-orbit-ccw absolute inset-0 h-full w-full"
          >
            <circle
              cx="110"
              cy="110"
              r="78"
              fill="none"
              stroke="rgba(187,216,196,0.4)"
              strokeWidth="1.25"
              strokeDasharray="18 10 4 10"
            />
            <circle cx="32" cy="110" r="3" fill="#BBD8C4" />
            <circle cx="188" cy="110" r="3" fill="#27764F" />
          </svg>

          {/* Rotating Directional Radar Sweep */}
          <div
            aria-hidden="true"
            className="animate-kivora-radar-sweep absolute h-[156px] w-[156px] rounded-full opacity-45"
            style={{
              background:
                "conic-gradient(from 0deg, rgba(187,216,196,0.38) 0deg, rgba(187,216,196,0) 68deg, rgba(187,216,196,0) 360deg)",
            }}
          />

          {/* Globe Meridian Core */}
          <svg
            viewBox="0 0 140 140"
            aria-hidden="true"
            className="relative z-10 h-[126px] w-[126px] rounded-full border border-[#BBD8C4]/45 bg-[#103A33] shadow-inner"
          >
            <ellipse cx="70" cy="70" rx="28" ry="60" fill="none" stroke="rgba(187,216,196,0.28)" strokeWidth="1" />
            <ellipse cx="70" cy="70" rx="52" ry="60" fill="none" stroke="rgba(187,216,196,0.2)" strokeWidth="1" />
            <line x1="10" y1="70" x2="130" y2="70" stroke="rgba(187,216,196,0.3)" strokeWidth="1" />
            <line x1="16" y1="45" x2="124" y2="45" stroke="rgba(187,216,196,0.2)" strokeWidth="1" />
            <line x1="16" y1="95" x2="124" y2="95" stroke="rgba(187,216,196,0.2)" strokeWidth="1" />
            <line x1="70" y1="10" x2="70" y2="130" stroke="rgba(187,216,196,0.28)" strokeWidth="1" />
          </svg>

          {/* Center Score Callout */}
          <div className="relative z-20 flex flex-col items-center justify-center text-center pointer-events-none">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#BBD8C4]">
              {active.id}
            </span>
            <span className="font-mono text-xl font-bold text-white tabular-nums">
              {active.tier}
            </span>
          </div>
        </div>

        {/* Interactive Hazard Pillar Selector */}
        <div className="relative z-10 space-y-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#BBD8C4]">
            Select Environmental Layer
          </p>
          <div className="grid grid-cols-2 gap-2">
            {HAZARD_NODES.map((node) => {
              const Icon = node.icon;
              const isSelected = node.id === active.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedId(node.id)}
                  className={`rounded-lg border p-2.5 text-left transition-all duration-200 ${
                    isSelected
                      ? "border-[#BBD8C4] bg-white/15 shadow-sm"
                      : "border-white/10 bg-white/5 hover:border-white/30"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <Icon className="h-3.5 w-3.5 text-[#BBD8C4]" />
                    <span className="font-mono text-[10px] text-[#BBD8C4] tabular-nums">{node.tier}</span>
                  </div>
                  <div className="mt-1.5 text-xs font-semibold text-white">{node.label}</div>
                </button>
              );
            })}
          </div>

          <div className="rounded-lg border border-white/15 bg-[#103A33]/90 p-3.5 space-y-2 animate-kivora-fade-up">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#BBD8C4]">{active.provider}</span>
              <span className="font-mono font-bold text-white tabular-nums">{active.sampleMetric}</span>
            </div>
            <p className="text-[11px] leading-4 text-white/80">{active.summary}</p>
            <Link
              href={active.href}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#BBD8C4] hover:text-white"
            >
              Open {active.label} page <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Data Provenance Bar */}
      <div className="relative z-10 grid grid-cols-3 gap-2 border-t border-white/10 pt-3.5 text-[11px]">
        <div className="rounded border border-white/10 bg-white/5 px-2.5 py-2">
          <span className="block text-white/60">Sources</span>
          <span className="font-semibold text-white">4 Open APIs</span>
        </div>
        <div className="rounded border border-white/10 bg-white/5 px-2.5 py-2">
          <span className="block text-white/60">Output</span>
          <span className="font-semibold text-white">PDF · CSV · Map</span>
        </div>
        <div className="rounded border border-white/10 bg-white/5 px-2.5 py-2">
          <span className="flex items-center gap-1 text-white/60">
            <ShieldCheck className="h-3 w-3 text-[#BBD8C4]" /> Scope
          </span>
          <span className="font-semibold text-white">Tenant Isolated</span>
        </div>
      </div>
    </div>
  );
}
