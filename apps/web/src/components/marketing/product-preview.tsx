"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Bot,
  Building2,
  CalendarCheck,
  CheckSquare,
  FileText,
  Maximize2,
  Map as MapIcon,
  ShieldCheck,
  X,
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
  screenshot: string;
  screenshotAlt: string;
  highlights: Array<{ label: string; value: string }>;
  previewTitle: string;
  previewRows: Array<{ left: string; middle: string; right: string }>;
}

const CAPABILITY_TABS: CapabilityTab[] = [
  {
    id: "intelligence",
    label: "Intelligence",
    icon: Activity,
    headline: "Multi-provider weather, flood, and historical baseline ingestion",
    summary:
      "Retrieve live Open-Meteo forecasts, GloFAS river discharge, and ERA5 baselines per site with exact metric units and provider licenses.",
    href: "/platform/intelligence",
    screenshot: "/images/screens/01-hero-orbital-telemetry.png",
    screenshotAlt: "Kivora live orbital telemetry and multi-provider weather feed",
    highlights: [
      { label: "Providers", value: "Open-Meteo, GloFAS, ERA5, OSM" },
      { label: "Attribution", value: "Unit, timestamp & license logged" },
      { label: "Failure mode", value: "Explicit unavailable flag" },
    ],
    previewTitle: "Sample Observation Ledger (Illustrative)",
    previewRows: [
      { left: "7-Day Cumulative Rain", middle: "Open-Meteo Forecast", right: "68.4 mm" },
      { left: "Peak River Discharge", middle: "GloFAS Flood v4", right: "412 m³/s" },
      { left: "5-Yr Max Temp Norm", middle: "ERA5 Archive", right: "34.2 °C" },
    ],
  },
  {
    id: "riskmap",
    label: "RiskMap",
    icon: MapIcon,
    headline: "Spatial portfolio mapping and interactive pin capture",
    summary:
      "Visualize every registered property on MapLibre with OpenStreetMap vector context, hazard tier filters, and coordinate picking.",
    href: "/platform/risk-map",
    screenshot: "/images/screens/04-global-intelligence-explorer.png",
    screenshotAlt: "Kivora Global Intelligence Explorer and RiskMap canvas",
    highlights: [
      { label: "Engine", value: "MapLibre GL JS + OSM" },
      { label: "Filtering", value: "Overall, Flood, Heat, City" },
      { label: "Scope", value: "Strictly tenant-isolated GeoJSON" },
    ],
    previewTitle: "Sample Spatial Distribution (Illustrative)",
    previewRows: [
      { left: "Chattogram Cold Hub", middle: "22.3569, 91.7832", right: "Flood: Elevated" },
      { left: "Dhaka Central Depot", middle: "23.8103, 90.4125", right: "Heat: High" },
      { left: "Sylhet Clinic Wing", middle: "24.8949, 91.8687", right: "Storm: Moderate" },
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
    screenshot: "/images/screens/06-dashboard-overview.png",
    screenshotAlt: "Kivora multi-tenant portfolio command center and property exposure matrix",
    highlights: [
      { label: "Attributes", value: "Elevation, drainage, backup power" },
      { label: "Inventory", value: "Linked asset criticality & zones" },
      { label: "Lifecycle", value: "Notes, inspections & history" },
    ],
    previewTitle: "Sample Facility Asset Registry (Illustrative)",
    previewRows: [
      { left: "Primary Chiller Compressor A", middle: "Cold Chain · Zone B1", right: "Critical" },
      { left: "Standby Diesel Generator 250kVA", middle: "Power · Exterior Pad", right: "Operational" },
      { left: "Dock Sump Pump Station", middle: "Drainage · Bay 3", right: "Attention Needed" },
    ],
  },
  {
    id: "assessments",
    label: "Assessments",
    icon: ShieldCheck,
    headline: "Transparent multi-hazard scoring with confidence levels",
    summary:
      "Evaluate Flood, Extreme Heat, Storm, and Drought pillars (0–100) while documenting data confidence and missing site inputs.",
    href: "/platform/assessments",
    screenshot: "/images/screens/07-property-dossier-ai.png",
    screenshotAlt: "Kivora site risk dossier, 7-day forecast charts, and AI Advisor",
    highlights: [
      { label: "Pillars", value: "Flood, Heat, Storm, Drought" },
      { label: "Findings", value: "Auto-logged for Elevated/High tiers" },
      { label: "Transparency", value: "Uncertainty notes alongside score" },
    ],
    previewTitle: "Sample Assessment Breakdown (Illustrative)",
    previewRows: [
      { left: "Flood Exposure", middle: "GloFAS + Drainage modifier", right: "64.0 · Elevated" },
      { left: "Extreme Heat", middle: "Forecast max + Roof profile", right: "71.5 · Elevated" },
      { left: "Confidence Level", middle: "All 4 upstream sources available", right: "HIGH" },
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
    screenshot: "/images/screens/08-actions-kanban-board.png",
    screenshotAlt: "Kivora interactive Kanban Action Planner",
    highlights: [
      { label: "Views", value: "Table, Board & Calendar" },
      { label: "Budgets", value: "Min–Max ranges in org currency" },
      { label: "Proof", value: "Evidence notes & completion dates" },
    ],
    previewTitle: "Sample Action Queue (Illustrative)",
    previewRows: [
      { left: "Install dock backflow check valve", middle: "Flood · High Priority", right: "$450–$950" },
      { left: "Apply reflective cool-roof coating", middle: "Heat · Medium Priority", right: "$1,800–$3,400" },
      { left: "Verify generator fuel reserve test", middle: "Storm · Critical", right: "Completed" },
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
    screenshot: "/images/screens/09-inspections-maintenance.png",
    screenshotAlt: "Kivora preventative maintenance and scheduled inspections register",
    highlights: [
      { label: "Cadence", value: "Scheduled, In Progress, Completed" },
      { label: "Maintenance", value: "Recurring interval reminders" },
      { label: "Field Notes", value: "Structured findings & next due date" },
    ],
    previewTitle: "Sample Inspection & Maintenance Log (Illustrative)",
    previewRows: [
      { left: "Pre-Monsoon Roof & Gutter Check", middle: "Every 90 days", right: "Due in 6 days" },
      { left: "Generator Load Bank Test", middle: "Every 30 days", right: "Completed" },
      { left: "Basement Utility Vault Seal Check", middle: "Semi-annual", right: "Scheduled" },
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
    screenshot: "/images/screens/07-property-dossier-ai.png",
    screenshotAlt: "Kivora grounded AI Resilience Advisor inside property dossier",
    highlights: [
      { label: "Access", value: "Tenant-scoped inside workspace only" },
      { label: "Grounding", value: "Citations + observed metrics listed" },
      { label: "Fallback", value: "Deterministic retrieval mode supported" },
    ],
    previewTitle: "Illustrative Advisor Query & Citation Preview",
    previewRows: [
      { left: "Prompt", middle: "Which mitigations address dock flood exposure?", right: "Sample only" },
      { left: "Citation 1", middle: "FEMA Utility Systems Flood Protection", right: "Verified ref" },
      { left: "Citation 2", middle: "UNDRR Words into Action Guidelines", right: "Verified ref" },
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
    screenshot: "/images/screens/10-reports-analytics-export.png",
    screenshotAlt: "Kivora portfolio resilience analytics and PDF/CSV export center",
    highlights: [
      { label: "Formats", value: "PDF 1.4 & RFC 4180 CSV" },
      { label: "Scope", value: "Property, observations & action logs" },
      { label: "Audit", value: "Downloads logged to audit history" },
    ],
    previewTitle: "Sample Report Package Contents (Illustrative)",
    previewRows: [
      { left: "Executive Risk Summary (PDF)", middle: "Scores, uncertainty & disclaimers", right: "Ready" },
      { left: "Observation Provenance (CSV)", middle: "Raw values, units & timestamps", right: "Ready" },
      { left: "Action Verification Ledger", middle: "Status, cost band & notes", right: "Ready" },
    ],
  },
];

const SHOWCASE_GALLERY = [
  {
    id: "01",
    title: "Hero & Orbital Telemetry Engine",
    route: "/",
    src: "/images/screens/01-hero-orbital-telemetry.png",
    summary: "Multi-ring azimuth radar and live Open-Meteo / GloFAS station telemetry.",
  },
  {
    id: "02",
    title: "Dual-Panel Enterprise Mega-Menus",
    route: "/platform",
    src: "/images/screens/02-enterprise-mega-menu.png",
    summary: "Five structured mega-menus pairing route grids with pine spotlight panels.",
  },
  {
    id: "03",
    title: "Interactive Capability Explorer",
    route: "/#preview",
    src: "/images/screens/03-capability-explorer-charts.png",
    summary: "8-module tab switcher paired with Apache ECharts dual-axis trajectories.",
  },
  {
    id: "04",
    title: "Global Intelligence Explorer",
    route: "/platform/risk-map",
    src: "/images/screens/04-global-intelligence-explorer.png",
    summary: "Filterable hazard layers, live station sync, and MapLibre GL JS switching.",
  },
  {
    id: "05",
    title: "Data Sources & Scientific Boundaries",
    route: "/data-and-methodology/data-sources",
    src: "/images/screens/05-data-sources-methodology.png",
    summary: "Grid resolution registry, CC BY 4.0 / ODbL licenses, and known limitations.",
  },
  {
    id: "06",
    title: "Multi-Tenant Portfolio Command Center",
    route: "/dashboard",
    src: "/images/screens/06-dashboard-overview.png",
    summary: "Tenant-isolated KPI metrics, ECharts exposure graphs, and property matrix.",
  },
  {
    id: "07",
    title: "Site Risk Dossier & AI Advisor",
    route: "/dashboard/properties",
    src: "/images/screens/07-property-dossier-ai.png",
    summary: "0–100 hazard indices, asset criticality, 7-day forecast, and grounded Q&A.",
  },
  {
    id: "08",
    title: "Kanban Action Planner & Table",
    route: "/dashboard/actions",
    src: "/images/screens/08-actions-kanban-board.png",
    summary: "Corrective mitigation backlogs with Table, Board, and Deadline views.",
  },
  {
    id: "09",
    title: "Preventative Maintenance & Inspections",
    route: "/dashboard/maintenance",
    src: "/images/screens/09-inspections-maintenance.png",
    summary: "Recurring equipment servicing intervals and field inspection findings.",
  },
  {
    id: "10",
    title: "Resilience Analytics & PDF/CSV Exports",
    route: "/dashboard/reports",
    src: "/images/screens/10-reports-analytics-export.png",
    summary: "Portfolio closure graphs alongside tenant-authorized PDF and CSV exports.",
  },
];

type PreviewMode = "portfolio" | "property" | "assessment" | "timeline" | "inspections";

export function ProductPreview() {
  const [activeTab, setActiveTab] = useState<string>("intelligence");
  const [previewMode, setPreviewMode] = useState<PreviewMode>("portfolio");
  const [activeScreenIdx, setActiveScreenIdx] = useState<number>(0);
  const [lightboxScreen, setLightboxScreen] = useState<{ src: string; title: string } | null>(null);

  const currentTab = CAPABILITY_TABS.find((t) => t.id === activeTab) || CAPABILITY_TABS[0];
  const currentScreen = SHOWCASE_GALLERY[activeScreenIdx] || SHOWCASE_GALLERY[0];

  return (
    <section id="preview" className="border-b border-[#DFE7E0] bg-white py-16 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Part 1: 8-Tab Platform Capability Explorer */}
        <div>
          <SectionHeading
            eyebrow="Platform Capability Explorer"
            title="Inspect every core module across the Kivora workspace"
            description="Select any module tab to inspect its operational role, real workspace screenshot, and sample observation structure."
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
                  className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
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
            className="mt-6 grid gap-6 rounded-xl border border-[#DFE7E0] bg-[#F2F6F1]/60 p-6 lg:grid-cols-[1fr_1.05fr] lg:p-8 animate-kivora-fade-up"
          >
            <div className="flex flex-col justify-between">
              <div>
                <h3 className="font-display text-xl font-bold text-[#0B302A]">{currentTab.headline}</h3>
                <p className="mt-2.5 text-sm leading-6 text-[#64736B]">{currentTab.summary}</p>

                <dl className="mt-6 grid gap-3 sm:grid-cols-3">
                  {currentTab.highlights.map((h) => (
                    <div key={h.label} className="rounded-lg border border-[#DFE7E0] bg-white p-3 transition hover:border-[#245D4D]">
                      <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#64736B]">
                        {h.label}
                      </dt>
                      <dd className="mt-1 text-xs font-semibold text-[#0B302A]">{h.value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-5 rounded-xl border border-[#DFE7E0] bg-white p-4">
                  <div className="flex items-center justify-between border-b border-[#DFE7E0] pb-2.5">
                    <span className="text-xs font-semibold text-[#0B302A]">{currentTab.previewTitle}</span>
                    <span className="rounded border border-[#DFE7E0] bg-[#F2F6F1] px-2 py-0.5 text-[10px] font-medium uppercase text-[#64736B]">
                      Sample UI
                    </span>
                  </div>
                  <div className="mt-2 divide-y divide-[#DFE7E0]">
                    {currentTab.previewRows.map((row) => (
                      <div key={row.left} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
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
              </div>

              <div className="mt-6 pt-4 border-t border-[#DFE7E0]">
                <Link
                  href={currentTab.href}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0B302A] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#245D4D]"
                >
                  <span>Open {currentTab.label} Page</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-[#DFE7E0] bg-white p-4">
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#0B302A]">
                    Verified Workspace Screen ({currentTab.label})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxScreen({ src: currentTab.screenshot, title: currentTab.screenshotAlt })
                    }
                    className="inline-flex items-center gap-1 rounded border border-[#DFE7E0] bg-[#F2F6F1] px-2 py-1 text-[10px] font-semibold text-[#0B302A] hover:border-[#245D4D]"
                  >
                    <Maximize2 className="h-3 w-3" /> Enlarge
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxScreen({ src: currentTab.screenshot, title: currentTab.screenshotAlt })
                  }
                  className="group relative block w-full overflow-hidden rounded-lg border border-[#DFE7E0] bg-[#0B302A]"
                >
                  <img
                    src={currentTab.screenshot}
                    alt={currentTab.screenshotAlt}
                    className="w-full object-cover transition duration-300 group-hover:scale-[1.01]"
                  />
                </button>
              </div>
              <p className="mt-3 text-[11px] text-[#64736B]">
                High-resolution platform capture from live Kivora workspace. Public previews never query private customer databases.
              </p>
            </div>
          </div>
        </div>

        {/* Part 2: Portfolio Intelligence Multi-Mode Switcher + ECharts Analytics */}
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div className="rounded-xl border border-[#DFE7E0] bg-[#F2F6F1]/70 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DFE7E0] pb-4">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0B302A]">
                  Portfolio Intelligence Preview
                </h3>
                <p className="text-xs text-[#64736B]">
                  Switch workspace perspectives (clearly labeled illustrative data)
                </p>
              </div>
              <span className="rounded border border-[#DFE7E0] bg-white px-2 py-0.5 text-[10px] font-semibold uppercase text-[#64736B]">
                Illustrative Demonstration
              </span>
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
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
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
                      <span className="text-[10px] text-[#64736B]">Sample Sites</span>
                      <div className="mt-1 font-mono text-base font-bold text-[#0B302A]">12</div>
                    </div>
                    <div className="rounded border border-[#DFE7E0] p-2.5">
                      <span className="text-[10px] text-[#64736B]">Open Findings</span>
                      <div className="mt-1 font-mono text-base font-bold text-[#9A6700]">9</div>
                    </div>
                    <div className="rounded border border-[#DFE7E0] p-2.5">
                      <span className="text-[10px] text-[#64736B]">Verified Actions</span>
                      <div className="mt-1 font-mono text-base font-bold text-[#27764F]">27</div>
                    </div>
                  </div>
                  <p className="text-[#64736B]">
                    Latest environmental pull freshness and open mitigation items appear together so facility teams focus on highest-consequence sites first.
                  </p>
                </div>
              ) : null}

              {previewMode === "property" ? (
                <div className="space-y-2.5">
                  <div className="font-semibold text-[#0B302A]">North Regional Cold Warehouse (Sample)</div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-[#64736B]">
                    <div>Elevation: <strong className="text-[#16231E]">1.4 m above grade</strong></div>
                    <div>Basement: <strong className="text-[#16231E]">None (Slab on grade)</strong></div>
                    <div>Drainage: <strong className="text-[#16231E]">Moderate (trench drains)</strong></div>
                    <div>Backup Power: <strong className="text-[#16231E]">250 kVA diesel unit</strong></div>
                  </div>
                  <p className="text-[#64736B]">
                    Asset inventory, site findings, and historical assessments live under dedicated property tabs inside the authenticated workspace.
                  </p>
                </div>
              ) : null}

              {previewMode === "assessment" ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#0B302A]">Multi-Hazard Score Sheet (Sample)</span>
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
                        <div className="font-mono text-sm font-bold text-[#0B302A]">{h.score}</div>
                        <div className="text-[10px] font-medium text-[#245D4D]">{h.tier}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {previewMode === "timeline" ? (
                <div className="space-y-2">
                  <div className="font-semibold text-[#0B302A]">Mitigation Execution Sequence (Sample)</div>
                  <ul className="space-y-1.5 text-[#64736B]">
                    <li>1. Finding logged: Perimeter dock drain obstruction &rarr; Assigned to Site Lead</li>
                    <li>2. Action created: Clear trench drains &amp; install grate guards ($300–$700)</li>
                    <li>3. Completion note attached &amp; verified in organization audit log</li>
                  </ul>
                </div>
              ) : null}

              {previewMode === "inspections" ? (
                <div className="space-y-2">
                  <div className="font-semibold text-[#0B302A]">Inspection Cadence (Sample)</div>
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
              title="Illustrative 7-Day Precipitation & Temperature Trajectory"
              subtitle="Apache ECharts dual-axis visualization showing forecast units and hazard trends"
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

        {/* Part 3: Complete 10-Screen Platform Visual Showcase */}
        <div className="rounded-2xl border border-[#DFE7E0] bg-[#F2F6F1]/75 p-6 lg:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DFE7E0] pb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#245D4D]">
                Platform Visual Showcase · 10 Screens
              </p>
              <h3 className="mt-1.5 font-display text-2xl font-bold text-[#0B302A]">
                Explore every screen of the Kivora platform
              </h3>
              <p className="mt-1 max-w-2xl text-xs leading-5 text-[#64736B]">
                Inspect the verified public pages and authenticated operational views—from orbital telemetry and RiskMap exploration to Kanban mitigation tracking and PDF/CSV reporting.
              </p>
            </div>
            <Link
              href={currentScreen.route}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B302A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#245D4D]"
            >
              <span>Visit {currentScreen.route}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[0.42fr_0.58fr] lg:items-start">
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
              {SHOWCASE_GALLERY.map((item, idx) => {
                const selected = idx === activeScreenIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveScreenIdx(idx)}
                    className={`flex items-start gap-3 rounded-lg border px-3.5 py-2.5 text-left transition ${
                      selected
                        ? "border-[#0B302A] bg-[#0B302A] text-white"
                        : "border-[#DFE7E0] bg-white text-[#16231E] hover:border-[#245D4D]"
                    }`}
                  >
                    <span
                      className={`mt-0.5 font-mono text-xs font-semibold tabular-nums ${
                        selected ? "text-[#BBD8C4]" : "text-[#245D4D]"
                      }`}
                    >
                      {item.id}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold">{item.title}</div>
                      <div
                        className={`mt-0.5 truncate text-[11px] ${
                          selected ? "text-white/75" : "text-[#64736B]"
                        }`}
                      >
                        {item.summary}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-[#DFE7E0] bg-white p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] font-semibold text-[#245D4D]">
                    Screen {currentScreen.id} / 10
                  </span>
                  <h4 className="font-display text-base font-bold text-[#0B302A]">
                    {currentScreen.title}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxScreen({ src: currentScreen.src, title: currentScreen.title })
                  }
                  className="inline-flex items-center gap-1 rounded border border-[#DFE7E0] bg-[#F2F6F1] px-2.5 py-1 text-[11px] font-semibold text-[#0B302A] hover:border-[#245D4D]"
                >
                  <Maximize2 className="h-3.5 w-3.5" /> Full Size
                </button>
              </div>
              <button
                type="button"
                onClick={() =>
                  setLightboxScreen({ src: currentScreen.src, title: currentScreen.title })
                }
                className="block w-full overflow-hidden rounded-lg border border-[#DFE7E0] bg-[#0B302A]"
              >
                <img
                  src={currentScreen.src}
                  alt={currentScreen.title}
                  className="w-full object-cover"
                />
              </button>
              <p className="mt-3 text-xs text-[#64736B]">{currentScreen.summary}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Screenshot Lightbox Modal */}
      {lightboxScreen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxScreen.title}
          onClick={() => setLightboxScreen(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-[#0B302A] p-3 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between px-2">
              <span className="text-xs font-semibold text-[#BBD8C4]">{lightboxScreen.title}</span>
              <button
                type="button"
                onClick={() => setLightboxScreen(null)}
                aria-label="Close image preview"
                className="rounded-md border border-white/20 p-1 text-white hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={lightboxScreen.src}
              alt={lightboxScreen.title}
              className="max-h-[80vh] w-full rounded-lg object-contain"
            />
          </div>
        </div>
      ) : null}
    </section>
  );
}
