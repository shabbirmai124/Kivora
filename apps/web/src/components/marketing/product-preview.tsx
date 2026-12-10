"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Bot,
  Building2,
  CalendarCheck,
  CheckCircle2,
  CheckSquare,
  FileText,
  Map as MapIcon,
  ShieldCheck,
} from "lucide-react";
import { SectionHeading } from "./section-heading";
import { ResilienceEChart } from "@/components/charts/resilience-echarts";

interface CapabilityTab {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  headline: string;
  summary: string;
  href: string;
  highlights: Array<{ label: string; value: string }>;
  previewTitle: string;
  previewRows: Array<{ left: string; middle: string; right: string }>;
  outcomes: string[];
}

const CAPABILITY_TABS: CapabilityTab[] = [
  {
    id: "intelligence",
    label: "Intelligence",
    icon: Activity,
    headline: "Multi-provider weather, flood, and historical baseline ingestion",
    summary:
      "Retrieve live Open-Meteo forecasts, GloFAS river discharge, and ERA5 baselines per site with exact metric units and provider attribution.",
    href: "/platform/intelligence",
    highlights: [
      { label: "Providers", value: "Open-Meteo, GloFAS, ERA5, OSM" },
      { label: "Attribution", value: "Unit, timestamp & license logged" },
      { label: "Reliability", value: "Explicit data quality status" },
    ],
    previewTitle: "Tracked Observation Metrics",
    previewRows: [
      { left: "7-Day Cumulative Rain", middle: "Open-Meteo Forecast", right: "68.4 mm" },
      { left: "Peak River Discharge", middle: "GloFAS Flood v4", right: "412 m³/s" },
      { left: "5-Yr Max Temp Norm", middle: "ERA5 Archive", right: "34.2 °C" },
    ],
    outcomes: [
      "Live 7-day rainfall, temperature, wind gust, and dry-day indicators per coordinate",
      "Explicit unavailable status flagging when upstream stations lack coverage",
    ],
  },
  {
    id: "riskmap",
    label: "RiskMap",
    icon: MapIcon,
    headline: "Spatial portfolio mapping and interactive pin capture",
    summary:
      "Visualize every registered property across OpenStreetMap layers with hazard tier filters and coordinate picking.",
    href: "/platform/risk-map",
    highlights: [
      { label: "Mapping", value: "OpenStreetMap Geospatial Layer" },
      { label: "Filtering", value: "Overall, Flood, Heat, City" },
      { label: "Scope", value: "Organization-isolated site pins" },
    ],
    previewTitle: "Regional Site Exposure",
    previewRows: [
      { left: "Chattogram Cold Hub", middle: "22.3569, 91.7832", right: "Flood: Elevated" },
      { left: "Dhaka Central Depot", middle: "23.8103, 90.4125", right: "Heat: High" },
      { left: "Sylhet Clinic Wing", middle: "24.8949, 91.8687", right: "Storm: Moderate" },
    ],
    outcomes: [
      "Spot regional clustering near mapped rivers, canals, and emergency corridors",
      "Capture exact coordinates via street search or direct map pin placement",
    ],
  },
  {
    id: "properties",
    label: "Properties",
    icon: Building2,
    headline: "Detailed building profiles and critical asset inventories",
    summary:
      "Capture construction features—floor elevation, basement status, drainage quality, roof material, occupants, and critical equipment.",
    href: "/platform/assessments",
    highlights: [
      { label: "Attributes", value: "Elevation, drainage, backup power" },
      { label: "Inventory", value: "Linked asset criticality & zones" },
      { label: "Lifecycle", value: "Notes, inspections & history" },
    ],
    previewTitle: "Facility Asset Inventory",
    previewRows: [
      { left: "Primary Chiller Compressor A", middle: "Cold Chain · Zone B1", right: "Critical" },
      { left: "Standby Diesel Generator 250kVA", middle: "Power · Exterior Pad", right: "Operational" },
      { left: "Dock Sump Pump Station", middle: "Drainage · Bay 3", right: "Attention Needed" },
    ],
    outcomes: [
      "Connect building vulnerabilities directly to power, cooling, and drainage assets",
      "Track structural occupancy, floor height, and historical assessment changes",
    ],
  },
  {
    id: "assessments",
    label: "Assessments",
    icon: ShieldCheck,
    headline: "Transparent multi-hazard scoring with confidence levels",
    summary:
      "Evaluate Flood, Extreme Heat, Storm, and Drought pillars (0–100) while documenting data confidence and site input completeness.",
    href: "/platform/assessments",
    highlights: [
      { label: "Pillars", value: "Flood, Heat, Storm, Drought" },
      { label: "Findings", value: "Auto-logged for Elevated/High tiers" },
      { label: "Transparency", value: "Uncertainty notes alongside score" },
    ],
    previewTitle: "Multi-Hazard Risk Breakdown",
    previewRows: [
      { left: "Flood Exposure", middle: "GloFAS + Drainage modifier", right: "64.0 · Elevated" },
      { left: "Extreme Heat", middle: "Forecast max + Roof profile", right: "71.5 · Elevated" },
      { left: "Confidence Level", middle: "All 4 upstream sources available", right: "HIGH" },
    ],
    outcomes: [
      "Normalize regional telemetry with site-specific drainage and elevation modifiers",
      "Auto-generate prioritized site findings with transparent uncertainty notes",
    ],
  },
  {
    id: "actions",
    label: "Action Planner",
    icon: CheckSquare,
    headline: "Convert findings into cost-estimated, verifiable tasks",
    summary:
      "Manage mitigation backlogs across Table, Kanban Board, and Deadline views with owners, budget ranges, and completion evidence.",
    href: "/platform/action-management",
    highlights: [
      { label: "Views", value: "Table, Board & Calendar" },
      { label: "Budgets", value: "Min–Max ranges in org currency" },
      { label: "Proof", value: "Evidence notes & completion dates" },
    ],
    previewTitle: "Corrective Mitigation Queue",
    previewRows: [
      { left: "Install dock backflow check valve", middle: "Flood · High Priority", right: "$450–$950" },
      { left: "Apply reflective cool-roof coating", middle: "Heat · Medium Priority", right: "$1,800–$3,400" },
      { left: "Verify generator fuel reserve test", middle: "Storm · Critical", right: "Completed" },
    ],
    outcomes: [
      "Promote elevated risk findings into budgeted actions with assigned deadlines",
      "Require completion notes and verification timestamps before closure",
    ],
  },
  {
    id: "inspections",
    label: "Inspections",
    icon: CalendarCheck,
    headline: "Digital site inspection logs and preventative maintenance",
    summary:
      "Schedule recurring physical inspections and asset maintenance intervals so critical drainage and power systems stay ready.",
    href: "/platform/inspections",
    highlights: [
      { label: "Cadence", value: "Scheduled, In Progress, Completed" },
      { label: "Maintenance", value: "Recurring interval reminders" },
      { label: "Field Notes", value: "Structured findings & next due date" },
    ],
    previewTitle: "Preventative Maintenance Schedule",
    previewRows: [
      { left: "Pre-Monsoon Roof & Gutter Check", middle: "Every 90 days", right: "Due in 6 days" },
      { left: "Generator Load Bank Test", middle: "Every 30 days", right: "Completed" },
      { left: "Basement Utility Vault Seal Check", middle: "Semi-annual", right: "Scheduled" },
    ],
    outcomes: [
      "Surface overdue drainage and backup power servicing before peak weather seasons",
      "Record structured field observations linked straight to facility assets",
    ],
  },
  {
    id: "advisor",
    label: "AI Advisor",
    icon: Bot,
    headline: "Source-grounded resilience guidance with citation transparency",
    summary:
      "Ask assessment interpretation or preparedness planning questions grounded in UNDRR, FEMA, WHO, IPCC, Ready.gov, and ISO documents.",
    href: "/platform/reporting",
    highlights: [
      { label: "Access", value: "Tenant-scoped inside workspace only" },
      { label: "Grounding", value: "Citations + observed metrics listed" },
      { label: "Fallback", value: "Deterministic retrieval mode supported" },
    ],
    previewTitle: "Grounded Resilience Brief",
    previewRows: [
      { left: "Question", middle: "Which mitigations address dock flood exposure?", right: "Grounded Q&A" },
      { left: "Citation 1", middle: "FEMA Utility Systems Flood Protection", right: "Verified ref" },
      { left: "Citation 2", middle: "UNDRR Words into Action Guidelines", right: "Verified ref" },
    ],
    outcomes: [
      "Retrieve standard-backed mitigation sequences tied to observed site scores",
      "Inspect exact document citations and data boundaries alongside every answer",
    ],
  },
  {
    id: "reporting",
    label: "Reporting",
    icon: FileText,
    headline: "Downloadable PDF executive briefs and CSV observation exports",
    summary:
      "Produce formatted PDF site reports and RFC 4180 CSV datasets with full provider attribution for stakeholders and audits.",
    href: "/platform/reporting",
    highlights: [
      { label: "Formats", value: "PDF 1.4 & RFC 4180 CSV" },
      { label: "Scope", value: "Property, observations & action logs" },
      { label: "Audit", value: "Downloads logged to audit history" },
    ],
    previewTitle: "Audit-Ready Report Package",
    previewRows: [
      { left: "Executive Risk Summary (PDF)", middle: "Scores, uncertainty & disclaimers", right: "Ready" },
      { left: "Observation Provenance (CSV)", middle: "Raw values, units & timestamps", right: "Ready" },
      { left: "Action Verification Ledger", middle: "Status, cost band & notes", right: "Ready" },
    ],
    outcomes: [
      "Share standardized executive dossiers with insurers, leadership, and auditors",
      "Preserve RFC 4180 formula-safe CSV history of raw observations and action closure",
    ],
  },
];

type PreviewMode = "portfolio" | "property" | "assessment" | "timeline" | "inspections";

export function ProductPreview() {
  const [activeTab, setActiveTab] = useState<string>("intelligence");
  const [previewMode, setPreviewMode] = useState<PreviewMode>("portfolio");

  const currentTab = CAPABILITY_TABS.find((t) => t.id === activeTab) || CAPABILITY_TABS[0];

  return (
    <section id="preview" className="border-b border-[#DFE7E0] bg-white py-16 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Core Platform Capabilities */}
        <div>
          <SectionHeading
            eyebrow="Platform Capabilities"
            title="Unified operational intelligence from hazard detection to verified action"
            description="Select a capability to explore how Kivora monitors site exposure, prioritizes mitigations, and coordinates field readiness."
          />

          <div
            role="tablist"
            aria-label="Platform capabilities"
            className="mt-8 flex flex-wrap gap-2 border-b border-[#DFE7E0] pb-4"
          >
            {CAPABILITY_TABS.map((tab) => {
              const Icon = tab.icon;
              const selected = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap ${
                    selected
                      ? "border-[#0B302A] bg-[#0B302A] text-white"
                      : "border-[#DFE7E0] bg-[#F2F6F1] text-[#16231E] hover:border-[#245D4D]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div
            key={currentTab.id}
            className="mt-6 grid gap-8 rounded-xl border border-[#DFE7E0] bg-[#F2F6F1]/60 p-6 lg:grid-cols-[1.05fr_0.95fr] lg:p-8 animate-kivora-fade-up"
          >
            <div className="flex flex-col justify-between">
              <div>
                <h3 className="font-display text-xl font-bold text-[#0B302A]">{currentTab.headline}</h3>
                <p className="mt-2.5 text-sm leading-6 text-[#64736B]">{currentTab.summary}</p>

                <dl className="mt-6 grid gap-4 border-t border-[#DFE7E0] pt-5 sm:grid-cols-3">
                  {currentTab.highlights.map((h) => (
                    <div key={h.label}>
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#64736B]">
                        {h.label}
                      </dt>
                      <dd className="mt-1 text-xs font-semibold text-[#0B302A]">{h.value}</dd>
                    </div>
                  ))}
                </dl>

                <ul className="mt-6 space-y-2 border-t border-[#DFE7E0] pt-5">
                  {currentTab.outcomes.map((outcome) => (
                    <li key={outcome} className="flex items-start gap-2 text-xs leading-5 text-[#16231E]">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#27764F]" />
                      <span>{outcome}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-[#DFE7E0]">
                <Link
                  href={currentTab.href}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0B302A] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#245D4D] whitespace-nowrap"
                >
                  <span>Explore {currentTab.label}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-[#DFE7E0] bg-white p-5">
              <div>
                <div className="flex items-center justify-between border-b border-[#DFE7E0] pb-3">
                  <span className="text-xs font-semibold text-[#0B302A]">{currentTab.previewTitle}</span>
                  <span className="text-[11px] font-medium text-[#64736B]">{currentTab.label}</span>
                </div>
                <div className="mt-2 divide-y divide-[#DFE7E0]">
                  {currentTab.previewRows.map((row) => (
                    <div key={row.left} className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs">
                      <div>
                        <div className="font-semibold text-[#16231E]">{row.left}</div>
                        <div className="text-[11px] text-[#64736B]">{row.middle}</div>
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#245D4D] tabular-nums">
                        {row.right}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#DFE7E0] pt-3 text-[11px] text-[#64736B]">
                <span>Organization-isolated operational record</span>
                <Link href="/register" className="font-semibold text-[#0B302A] hover:text-[#245D4D]">
                  Open in Workspace &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Portfolio Operations & Forecast Outlook */}
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div className="rounded-xl border border-[#DFE7E0] bg-[#F2F6F1]/70 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DFE7E0] pb-4">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0B302A]">
                  Portfolio Operations Workflow
                </h3>
                <p className="text-xs text-[#64736B]">
                  Follow site data from executive portfolio visibility to preventative maintenance
                </p>
              </div>
              <Link
                href="/register"
                className="text-xs font-semibold text-[#245D4D] hover:text-[#0B302A] whitespace-nowrap"
              >
                Launch Workspace &rarr;
              </Link>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {(
                [
                  { id: "portfolio", label: "Portfolio Overview" },
                  { id: "property", label: "Individual Property" },
                  { id: "assessment", label: "Assessment Details" },
                  { id: "timeline", label: "Action Timeline" },
                  { id: "inspections", label: "Inspection History" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPreviewMode(m.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition whitespace-nowrap ${
                    previewMode === m.id
                      ? "bg-[#0B302A] text-white"
                      : "border border-[#DFE7E0] bg-white text-[#16231E] hover:border-[#245D4D]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="mt-4 rounded-lg border border-[#DFE7E0] bg-white p-4 text-xs">
              {previewMode === "portfolio" ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded border border-[#DFE7E0] p-2.5">
                      <span className="text-[10px] text-[#64736B]">Monitored Sites</span>
                      <div className="mt-1 font-mono text-base font-bold text-[#0B302A] tabular-nums">12</div>
                    </div>
                    <div className="rounded border border-[#DFE7E0] p-2.5">
                      <span className="text-[10px] text-[#64736B]">Open Findings</span>
                      <div className="mt-1 font-mono text-base font-bold text-[#9A6700] tabular-nums">9</div>
                    </div>
                    <div className="rounded border border-[#DFE7E0] p-2.5">
                      <span className="text-[10px] text-[#64736B]">Verified Actions</span>
                      <div className="mt-1 font-mono text-base font-bold text-[#27764F] tabular-nums">27</div>
                    </div>
                  </div>
                  <p className="text-[#64736B]">
                    Latest environmental pull freshness and open mitigation items appear together so facility teams focus on highest-consequence sites first.
                  </p>
                </div>
              ) : null}

              {previewMode === "property" ? (
                <div className="space-y-2.5">
                  <div className="font-semibold text-[#0B302A]">North Regional Cold Warehouse</div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-[#64736B]">
                    <div>Elevation: <strong className="text-[#16231E]">1.4 m above grade</strong></div>
                    <div>Basement: <strong className="text-[#16231E]">None (Slab on grade)</strong></div>
                    <div>Drainage: <strong className="text-[#16231E]">Moderate (trench drains)</strong></div>
                    <div>Backup Power: <strong className="text-[#16231E]">250 kVA diesel unit</strong></div>
                  </div>
                  <p className="text-[#64736B]">
                    Asset inventory, site findings, and historical assessments live under dedicated property views inside your organization workspace.
                  </p>
                </div>
              ) : null}

              {previewMode === "assessment" ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#0B302A]">Multi-Hazard Score Sheet</span>
                    <span className="font-mono text-[11px] text-[#245D4D]">Confidence: HIGH</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {[
                      { name: "Flood", score: "64", tier: "Elevated" },
                      { name: "Heat", score: "58", tier: "Elevated" },
                      { name: "Storm", score: "41", tier: "Moderate" },
                      { name: "Drought", score: "28", tier: "Low" },
                    ].map((h) => (
                      <div key={h.name} className="rounded border border-[#DFE7E0] p-2">
                        <div className="text-[10px] text-[#64736B]">{h.name}</div>
                        <div className="font-mono text-sm font-bold text-[#0B302A] tabular-nums">{h.score}</div>
                        <div className="text-[10px] font-medium text-[#245D4D]">{h.tier}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {previewMode === "timeline" ? (
                <div className="space-y-2">
                  <div className="font-semibold text-[#0B302A]">Mitigation Execution Sequence</div>
                  <ul className="space-y-1.5 text-[#64736B]">
                    <li>1. Finding logged: Perimeter dock drain obstruction &rarr; Assigned to Site Lead</li>
                    <li>2. Action created: Clear trench drains &amp; install grate guards ($300–$700)</li>
                    <li>3. Completion note attached &amp; verified in organization audit log</li>
                  </ul>
                </div>
              ) : null}

              {previewMode === "inspections" ? (
                <div className="space-y-2">
                  <div className="font-semibold text-[#0B302A]">Preventative Inspection Cadence</div>
                  <ul className="space-y-1.5 text-[#64736B]">
                    <li>Completed — Pre-monsoon roof scupper check (Findings: 1 minor seal gap)</li>
                    <li>Scheduled — Backup generator transfer switch test (Due in 10 days)</li>
                  </ul>
                </div>
              ) : null}
            </div>
          </div>

          <div className="space-y-4">
            <ResilienceEChart
              title="7-Day Precipitation & Temperature Outlook"
              subtitle="Combined rainfall intensity and peak daily temperature tracking for operational planning"
              xLabels={["Day 1", "Day 2", "Day 3", "Day 4", "Day 5", "Day 6", "Day 7"]}
              yAxisLeftLabel="Rain (mm)"
              yAxisRightLabel="Temp (°C)"
              series={[
                {
                  name: "Precipitation (mm)",
                  type: "bar",
                  color: "#3679A8",
                  data: [12, 34, 48, 22, 8, 4, 16],
                  yAxisIndex: 0,
                },
                {
                  name: "Max Temp (°C)",
                  type: "line",
                  color: "#DDA94F",
                  data: [31, 30, 29, 32, 35, 36, 34],
                  yAxisIndex: 1,
                },
              ]}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
