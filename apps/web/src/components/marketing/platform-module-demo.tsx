"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck, CheckCircle2, FileSpreadsheet, FileText, ShieldCheck, Sliders } from "lucide-react";
import { ResilienceEChart } from "@/components/charts/resilience-echarts";

interface PlatformModuleDemoProps {
  moduleSlug: string;
}

export function PlatformModuleDemo({ moduleSlug }: PlatformModuleDemoProps) {
  if (moduleSlug === "assessments") return <AssessmentsSimulator />;
  if (moduleSlug === "action-management") return <ActionPlannerSimulator />;
  if (moduleSlug === "inspections") return <InspectionsSimulator />;
  if (moduleSlug === "reporting") return <ReportingSimulator />;
  return null;
}

function AssessmentsSimulator() {
  const [elevation, setElevation] = useState(0.5);
  const [drainage, setDrainage] = useState<"good" | "fair" | "poor">("fair");
  const [hasBasement, setHasBasement] = useState(true);
  const [backupPower, setBackupPower] = useState(false);
  const [coolRoof, setCoolRoof] = useState(false);

  const scores = useMemo(() => {
    const drainPenalty = drainage === "poor" ? 22 : drainage === "fair" ? 11 : 2;
    const elevFactor = elevation < 1 ? 16 : elevation < 2 ? 7 : 0;
    const flood = Math.min(95, Math.max(12, Math.round(32 + drainPenalty + elevFactor + (hasBasement ? 14 : 0))));
    const heat = Math.min(95, Math.max(14, Math.round(48 + (coolRoof ? -12 : 10) + (backupPower ? -4 : 6))));
    const storm = Math.min(95, Math.max(10, Math.round(28 + (backupPower ? -6 : 14) + (elevation < 1 ? 8 : 0))));
    const drought = Math.min(95, Math.max(12, Math.round(34 + (drainage === "poor" ? 6 : 0))));
    const overall = Math.round((flood * 0.35 + heat * 0.25 + storm * 0.25 + drought * 0.15) * 10) / 10;
    return { flood, heat, storm, drought, overall };
  }, [elevation, drainage, hasBasement, backupPower, coolRoof]);

  return (
    <section className="border-b border-[#DFE7E0] bg-[#F2F6F1]/75 py-14">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#245D4D]">
              Interactive Vulnerability Simulator
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-[#0B302A]">
              Test how physical building attributes modify hazard scores
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-5 text-[#64736B]">
              Adjust floor elevation, drainage quality, basement exposure, and backup power below to see deterministic vulnerability modifiers applied in real time.
            </p>
          </div>
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B302A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#245D4D]"
          >
            Run Live Site Assessment <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[0.42fr_0.58fr]">
          <div className="rounded-xl border border-[#DFE7E0] bg-white p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#DFE7E0] pb-3">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#0B302A]">
                <Sliders className="h-4 w-4 text-[#245D4D]" /> Site Construction Inputs
              </span>
              <span className="rounded border border-[#BBD8C4] bg-[#EEF6F1] px-2.5 py-0.5 font-mono text-xs font-bold text-[#0B302A] tabular-nums">
                Composite: {scores.overall}/100
              </span>
            </div>

            <div>
              <label className="flex items-center justify-between text-xs font-semibold text-[#16231E]">
                <span>Ground Floor Elevation</span>
                <span className="font-mono text-[#245D4D]">{elevation.toFixed(1)} m</span>
              </label>
              <input
                type="range"
                min={0}
                max={3.5}
                step={0.5}
                value={elevation}
                onChange={(e) => setElevation(Number(e.target.value))}
                className="mt-2 w-full accent-[#0B302A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#16231E]">Stormwater Drainage Condition</label>
              <div className="mt-1.5 grid grid-cols-3 gap-2 text-xs">
                {(["good", "fair", "poor"] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setDrainage(lvl)}
                    className={`rounded-md border py-1.5 font-semibold capitalize ${
                      drainage === lvl
                        ? "border-[#0B302A] bg-[#0B302A] text-white"
                        : "border-[#DFE7E0] bg-white text-[#16231E] hover:border-[#245D4D]"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 border-t border-[#DFE7E0] pt-3 text-xs text-[#16231E]">
              <label className="flex items-center justify-between">
                <span>Sub-grade basement / utility vault</span>
                <input
                  type="checkbox"
                  checked={hasBasement}
                  onChange={(e) => setHasBasement(e.target.checked)}
                />
              </label>
              <label className="flex items-center justify-between">
                <span>Elevated standby generator (backup power)</span>
                <input
                  type="checkbox"
                  checked={backupPower}
                  onChange={(e) => setBackupPower(e.target.checked)}
                />
              </label>
              <label className="flex items-center justify-between">
                <span>Reflective / insulated roof assembly</span>
                <input
                  type="checkbox"
                  checked={coolRoof}
                  onChange={(e) => setCoolRoof(e.target.checked)}
                />
              </label>
            </div>
          </div>

          <ResilienceEChart
            title="Live Simulated Multi-Hazard Pillar Profile"
            subtitle="Illustrative 0–100 hazard indices reacting to structural profile changes"
            xLabels={["Flood", "Extreme Heat", "Storm & Wind", "Drought", "Overall"]}
            yAxisLeftLabel="Score (0–100)"
            heightClass="h-[290px]"
            series={[
              {
                name: "Exposure Score",
                type: "bar",
                color: "#245D4D",
                showValueLabel: true,
                data: [scores.flood, scores.heat, scores.storm, scores.drought, scores.overall],
              },
            ]}
          />
        </div>
      </div>
    </section>
  );
}

const SAMPLE_KANBAN_ITEMS = [
  { id: "a1", title: "Install dock backflow check valves", cost: 850, priority: "critical", status: "open" as const },
  { id: "a2", title: "Elevate generator fuel manifold 1.2m", cost: 4800, priority: "high", status: "in_progress" as const },
  { id: "a3", title: "Coat warehouse roof with solar-reflective seal", cost: 2400, priority: "medium", status: "completed" as const },
  { id: "a4", title: "Flush perimeter stormwater retention culvert", cost: 600, priority: "medium", status: "open" as const },
];

function ActionPlannerSimulator() {
  const [items, setItems] = useState(SAMPLE_KANBAN_ITEMS);

  function cycleStatus(id: string, nextStatus: "open" | "in_progress" | "completed") {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, status: nextStatus } : it)));
  }

  const openBudget = items.filter((i) => i.status === "open").reduce((s, i) => s + i.cost, 0);
  const progressBudget = items.filter((i) => i.status === "in_progress").reduce((s, i) => s + i.cost, 0);
  const doneBudget = items.filter((i) => i.status === "completed").reduce((s, i) => s + i.cost, 0);

  return (
    <section className="border-b border-[#DFE7E0] bg-[#F2F6F1]/75 py-14">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#245D4D]">
              Interactive Mitigation Planner Sandbox
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-[#0B302A]">
              Progress sample mitigation tasks &amp; inspect budget burn-down
            </h2>
          </div>
          <Link
            href="/dashboard/actions"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B302A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#245D4D]"
          >
            Open Live Action Planner <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-2.5 rounded-xl border border-[#DFE7E0] bg-white p-5">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#DFE7E0] bg-[#F2F6F1]/60 p-3 text-xs"
              >
                <div>
                  <div className="font-semibold text-[#0B302A]">{item.title}</div>
                  <div className="mt-0.5 font-mono text-[11px] text-[#64736B]">
                    Est. USD {item.cost.toLocaleString()} · {item.priority.toUpperCase()}
                  </div>
                </div>
                <select
                  aria-label={`Sample status for ${item.title}`}
                  value={item.status}
                  onChange={(e) =>
                    cycleStatus(item.id, e.target.value as "open" | "in_progress" | "completed")
                  }
                  className="rounded border border-[#DFE7E0] bg-white px-2.5 py-1 text-xs font-semibold text-[#0B302A]"
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            ))}
          </div>

          <ResilienceEChart
            title="Mitigation Budget Allocation by Execution Stage"
            subtitle="Updates live as you advance sample task statuses on the left"
            xLabels={["Open Backlog", "In Progress", "Completed & Verified"]}
            yAxisLeftLabel="USD ($)"
            heightClass="h-[250px]"
            series={[
              {
                name: "Allocated Capital (USD)",
                type: "bar",
                color: "#245D4D",
                showValueLabel: true,
                data: [openBudget, progressBudget, doneBudget],
              },
            ]}
          />
        </div>
      </div>
    </section>
  );
}

function InspectionsSimulator() {
  const [intervalDays, setIntervalDays] = useState(90);
  const annualCycles = Math.round(365 / intervalDays);

  return (
    <section className="border-b border-[#DFE7E0] bg-[#F2F6F1]/75 py-14">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#245D4D]">
              Preventative Maintenance Cadence Explorer
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-[#0B302A]">
              Configure recurring asset inspection intervals
            </h2>
          </div>
          <Link
            href="/dashboard/maintenance"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B302A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#245D4D]"
          >
            Open Maintenance Centre <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-[#DFE7E0] bg-white p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0B302A]">
              <CalendarCheck className="h-4 w-4 text-[#245D4D]" /> Select Servicing Interval
            </div>
            <div className="grid grid-cols-4 gap-2 text-xs">
              {[30, 60, 90, 180].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setIntervalDays(d)}
                  className={`rounded-md border py-2 font-mono font-semibold ${
                    intervalDays === d
                      ? "border-[#0B302A] bg-[#0B302A] text-white"
                      : "border-[#DFE7E0] bg-white text-[#16231E] hover:border-[#245D4D]"
                  }`}
                >
                  {d}d
                </button>
              ))}
            </div>
            <div className="space-y-2 rounded-lg border border-[#DFE7E0] bg-[#F2F6F1] p-4 text-xs text-[#16231E]">
              <div className="flex items-center gap-2 font-semibold text-[#0B302A]">
                <CheckCircle2 className="h-4 w-4 text-[#27764F]" />
                {annualCycles} scheduled preventative cycles per year
              </div>
              <p className="text-[#64736B]">
                Every recurring schedule tracks asset linkage (pumps, chillers, generators), overdue alerts in the workspace bell drawer, and one-click completion logging.
              </p>
            </div>
          </div>

          <ResilienceEChart
            title="Quarterly Compliance Projection by Interval"
            subtitle="Planned preventative site checks across Q1–Q4"
            xLabels={["Q1", "Q2", "Q3", "Q4"]}
            yAxisLeftLabel="Scheduled Checks"
            heightClass="h-[230px]"
            series={[
              {
                name: "Scheduled Checks",
                type: "bar",
                color: "#3679A8",
                showValueLabel: true,
                data: [
                  Math.max(1, Math.round(90 / intervalDays)),
                  Math.max(1, Math.round(90 / intervalDays)),
                  Math.max(1, Math.round(90 / intervalDays)),
                  Math.max(1, Math.round(90 / intervalDays)),
                ],
              },
            ]}
          />
        </div>
      </div>
    </section>
  );
}

function ReportingSimulator() {
  const [format, setFormat] = useState<"pdf" | "csv">("pdf");

  return (
    <section className="border-b border-[#DFE7E0] bg-[#F2F6F1]/75 py-14">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#245D4D]">
              Interactive Dossier Package Inspector
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-[#0B302A]">
              Preview structured PDF executive briefs &amp; RFC 4180 CSV exports
            </h2>
          </div>
          <Link
            href="/dashboard/reports"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B302A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#245D4D]"
          >
            Open Reports &amp; Exports <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-[#DFE7E0] bg-white p-5 space-y-4">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setFormat("pdf")}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold ${
                  format === "pdf"
                    ? "border-[#0B302A] bg-[#0B302A] text-white"
                    : "border-[#DFE7E0] bg-white text-[#16231E]"
                }`}
              >
                <FileText className="h-3.5 w-3.5" /> PDF 1.4 Executive Brief
              </button>
              <button
                type="button"
                onClick={() => setFormat("csv")}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold ${
                  format === "csv"
                    ? "border-[#0B302A] bg-[#0B302A] text-white"
                    : "border-[#DFE7E0] bg-white text-[#16231E]"
                }`}
              >
                <FileSpreadsheet className="h-3.5 w-3.5" /> RFC 4180 CSV Ledger
              </button>
            </div>

            {format === "pdf" ? (
              <div className="rounded-lg border border-[#DFE7E0] bg-[#F2F6F1] p-4 font-mono text-[11px] leading-5 text-[#16231E]">
                <div className="flex items-center gap-2 font-sans text-xs font-bold text-[#0B302A]">
                  <ShieldCheck className="h-4 w-4 text-[#245D4D]" /> KIVORA PROPERTY RISK BRIEF (PDF)
                </div>
                <div className="mt-2">Site: Dhaka Central Cold Hub · 23.8103, 90.4125</div>
                <div>Composite Score: 44.8 / 100 (MODERATE) · Confidence: HIGH</div>
                <div>Observations: Open-Meteo Forecast (CC BY 4.0), GloFAS v4 Flood</div>
                <div>Disclaimer: Planning information only; not a safety certification.</div>
              </div>
            ) : (
              <pre className="overflow-x-auto rounded-lg border border-[#DFE7E0] bg-[#0B302A] p-4 font-mono text-[11px] leading-5 text-[#BBD8C4]">
{`property_name,hazard,priority,status,cost_min,cost_max,provider
Dhaka Central Cold Hub,flood,high,in_progress,900,2400,Open-Meteo + GloFAS
Dhaka Central Cold Hub,heat,medium,open,650,1500,Open-Meteo Forecast`}
              </pre>
            )}
          </div>

          <ResilienceEChart
            title="Sample Portfolio Resilience Closure Trend"
            subtitle="Open vs. Verified Completed mitigation tasks across facilities"
            xLabels={["Dhaka Hub", "Rotterdam Depot", "Houston Annex"]}
            yAxisLeftLabel="Action Count"
            heightClass="h-[235px]"
            series={[
              { name: "Open Actions", type: "bar", color: "#DDA94F", data: [2, 1, 2], showValueLabel: true },
              { name: "Completed", type: "bar", color: "#27764F", data: [3, 4, 2], showValueLabel: true },
            ]}
          />
        </div>
      </div>
    </section>
  );
}
