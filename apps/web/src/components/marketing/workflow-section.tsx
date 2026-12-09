"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "./section-heading";

interface CycleStage {
  step: string;
  title: string;
  summary: string;
  inputs: string;
  output: string;
  workflowExample: string;
  moduleLabel: string;
  moduleHref: string;
}

const INTELLIGENCE_STAGES: CycleStage[] = [
  {
    step: "01",
    title: "Collect Evidence",
    summary: "Ingest timestamped environmental forecasts, hydrology, historical baselines, and site building attributes.",
    inputs: "Coordinates, street address, elevation (m), drainage condition, roof type, backup power.",
    output: "Verified observation records with provider attribution, units, and explicit quality status.",
    workflowExample: "Register a warehouse in Chittagong and retrieve Open-Meteo, GloFAS flood, and OSM context in one call.",
    moduleLabel: "Climate Intelligence",
    moduleHref: "/platform/intelligence",
  },
  {
    step: "02",
    title: "Understand Conditions",
    summary: "Interpret flood, extreme heat, storm wind, and drought indicators alongside confidence boundaries.",
    inputs: "7-day forecasts, multi-year ERA5 norms, and nearby river/waterway proximity.",
    output: "Normalized hazard pillars (Low to High) accompanied by uncertainty explanations.",
    workflowExample: "Identify an elevated monsoon rainfall & drainage anomaly without confusing gridded forecasts for a parcel survey.",
    moduleLabel: "Methodology Center",
    moduleHref: "/data-and-methodology/assessment-methodology",
  },
  {
    step: "03",
    title: "Assess Vulnerability",
    summary: "Combine external climate exposure with physical facility fragility and critical asset dependencies.",
    inputs: "Basement presence, floor height, cold-chain compressors, electrical switchgear placement.",
    output: "Structured facility assessment narrative and automatically logged Findings.",
    workflowExample: "Flag a basement transformer room beneath grade at a regional clinic as a high-consequence flood finding.",
    moduleLabel: "Property Assessments",
    moduleHref: "/platform/assessments",
  },
  {
    step: "04",
    title: "Prioritize Action",
    summary: "Convert elevated findings into prioritized mitigation steps with indicative budget bands.",
    inputs: "Severity rating, facility hazard profile, and public guidance citations (FEMA, UNDRR, WHO).",
    output: "Ordered action plan sorted by urgency, hazard category, and indicative cost.",
    workflowExample: "Promote a drainage finding directly into an assigned action with target budget and 14-day deadline.",
    moduleLabel: "Action Management",
    moduleHref: "/platform/action-management",
  },
  {
    step: "05",
    title: "Execute Action",
    summary: "Coordinate owners, site teams, recurring inspections, and preventative asset maintenance.",
    inputs: "Task assignees, maintenance intervals, inspection schedules, and field checklists.",
    output: "Active work queues across Table, Board, and Calendar views with overdue reminders.",
    workflowExample: "Dispatch a site supervisor to clear perimeter scuppers and test backup generator transfer switches.",
    moduleLabel: "Inspections & Maintenance",
    moduleHref: "/platform/inspections",
  },
  {
    step: "06",
    title: "Verify Progress",
    summary: "Document completion notes, inspection findings, and status reviews inside an immutable audit trail.",
    inputs: "Verification notes, technician sign-off timestamps, and updated asset readiness status.",
    output: "Audit-ready completion record linked back to the original risk finding.",
    workflowExample: "Attach sump-pump valve replacement confirmation notes before transitioning the action to Completed.",
    moduleLabel: "Security & Audit Logs",
    moduleHref: "/security",
  },
  {
    step: "07",
    title: "Measure Improvement",
    summary: "Compare re-assessments over time, export PDF and CSV evidence packs, and identify remaining gaps.",
    inputs: "Historical assessment snapshots, action completion rates, and inspection records.",
    output: "Executive PDF summaries, CSV observation tables, and grounded AI Advisor briefings.",
    workflowExample: "Generate a quarterly resilience export for leadership showing open vs. closed actions across 12 facilities.",
    moduleLabel: "Reporting & Exports",
    moduleHref: "/platform/reporting",
  },
];

export function WorkflowSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = INTELLIGENCE_STAGES[activeIndex];

  return (
    <section className="border-b border-[#DFE7E0] bg-[#F2F6F1] py-16 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="The Kivora Intelligence Cycle"
          title="Seven operational stages connecting raw observations to verified resilience"
          description="Select any stage below to inspect required inputs, resulting outputs, and how Kivora modules connect across the operational lifecycle."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-[0.42fr_0.58fr]">
          <div className="space-y-2" role="tablist" aria-label="Kivora 7-stage operational workflow">
            {INTELLIGENCE_STAGES.map((stage, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={stage.step}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveIndex(idx)}
                  className={`flex w-full items-center gap-4 rounded-xl border px-4 py-3.5 text-left transition ${
                    selected
                      ? "border-[#0B302A] bg-[#0B302A] text-white"
                      : "border-[#DFE7E0] bg-white text-[#16231E] hover:border-[#245D4D]"
                  }`}
                >
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums ${
                      selected ? "text-[#BBD8C4]" : "text-[#245D4D]"
                    }`}
                  >
                    {stage.step}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-sm font-semibold">{stage.title}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div
            key={current.step}
            role="tabpanel"
            className="animate-kivora-fade-up flex flex-col justify-between rounded-xl border border-[#DFE7E0] bg-white p-6 sm:p-8"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFE7E0] pb-4">
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#245D4D]">
                  Stage {current.step} of 07
                </span>
                <span className="rounded border border-[#DFE7E0] bg-[#F2F6F1] px-2.5 py-1 text-[11px] font-semibold text-[#0B302A]">
                  Module: {current.moduleLabel}
                </span>
              </div>

              <h3 className="mt-5 font-display text-2xl font-bold text-[#0B302A]">{current.title}</h3>
              <p className="mt-2.5 text-sm leading-7 text-[#64736B]">{current.summary}</p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-[#DFE7E0] bg-[#F2F6F1]/60 p-4">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#245D4D]">
                    Input Information
                  </div>
                  <p className="mt-1.5 text-xs leading-5 text-[#16231E]">{current.inputs}</p>
                </div>
                <div className="rounded-lg border border-[#DFE7E0] bg-[#F2F6F1]/60 p-4">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#245D4D]">
                    Resulting Output
                  </div>
                  <p className="mt-1.5 text-xs leading-5 text-[#16231E]">{current.output}</p>
                </div>
              </div>

              <div className="mt-4 rounded-lg border border-[#BBD8C4] bg-[#EEF6F1] p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0B302A]">
                  Example Operational Workflow
                </div>
                <p className="mt-1.5 text-xs leading-5 text-[#16231E]">{current.workflowExample}</p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#DFE7E0] pt-4">
              <Link
                href={current.moduleHref}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B302A] hover:text-[#245D4D]"
              >
                Explore {current.moduleLabel} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <span className="font-mono text-[11px] text-[#64736B]">
                Connected across organization workspace
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
