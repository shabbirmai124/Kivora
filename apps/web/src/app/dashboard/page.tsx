"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  FileSearch,
  Play,
  ShieldAlert,
  Wrench,
} from "lucide-react";
import { RiskBadge } from "@/components/RiskBadge";
import { ResilienceEChart } from "@/components/charts/resilience-echarts";
import { apiFetch } from "@/lib/api";
import type { ActionOut, FindingOut, InspectionOut, MaintenanceOut, PropertyOut } from "@/lib/types";

export default function DashboardOverviewPage() {
  const [properties, setProperties] = useState<PropertyOut[]>([]);
  const [actions, setActions] = useState<ActionOut[]>([]);
  const [findings, setFindings] = useState<FindingOut[]>([]);
  const [inspections, setInspections] = useState<InspectionOut[]>([]);
  const [maintenance, setMaintenance] = useState<MaintenanceOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [assessingId, setAssessingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [propsData, actionsData, findingsData, inspData, maintData] = await Promise.all([
        apiFetch<PropertyOut[]>("/properties"),
        apiFetch<ActionOut[]>("/actions"),
        apiFetch<FindingOut[]>("/findings"),
        apiFetch<InspectionOut[]>("/inspections"),
        apiFetch<MaintenanceOut[]>("/maintenance"),
      ]);
      setProperties(propsData);
      setActions(actionsData);
      setFindings(findingsData);
      setInspections(inspData);
      setMaintenance(maintData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleQuickAssess(propertyId: string) {
    setAssessingId(propertyId);
    setError(null);
    try {
      await apiFetch(`/properties/${propertyId}/assessments`, { method: "POST" });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Assessment failed.");
    } finally {
      setAssessingId(null);
    }
  }

  const openActions = actions.filter((a) => a.status !== "completed");
  const completedActions = actions.filter((a) => a.status === "completed");
  const openFindings = findings.filter((f) => f.status === "open");
  const upcomingInspections = inspections.filter((i) => i.status === "scheduled" || i.status === "in_progress");
  const overdueMaint = maintenance.filter((m) => m.status === "overdue");
  const highOrElevated = properties.filter(
    (p) => p.latest_assessment && ["high", "elevated"].includes(p.latest_assessment.overall_tier)
  );

  const assessedProps = properties.filter((p) => p.latest_assessment !== null);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B302A]">
            Portfolio Resilience Overview
          </h1>
          <p className="text-sm text-[#64736B]">
            Real-time operational snapshot across registered properties, findings, actions, inspections, and maintenance.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/map"
            className="rounded-lg border border-[#DFE7E0] bg-white px-3.5 py-2 text-xs font-semibold text-[#16231E] hover:bg-[#F2F6F1]"
          >
            Open RiskMap
          </Link>
          <Link
            href="/dashboard/assessments"
            className="rounded-lg border border-[#245D4D] bg-white px-3.5 py-2 text-xs font-semibold text-[#0B302A] hover:bg-[#F2F6F1]"
          >
            Run Assessment
          </Link>
          <Link
            href="/dashboard/properties"
            className="rounded-lg bg-[#0B302A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#245D4D]"
          >
            + Register Property
          </Link>
        </div>
      </div>

      {error ? (
        <div role="alert" className="rounded-lg border border-[#F3C6C6] bg-[#FDF2F2] p-3 text-xs font-medium text-[#9E2A2B]">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border border-[#DFE7E0] bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#64736B]">
            Properties <Building2 className="h-4 w-4 text-[#245D4D]" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-[#0B302A] tabular-nums">
            {properties.length}
          </div>
        </div>
        <div className="rounded-xl border border-[#DFE7E0] bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#64736B]">
            Elevated / High Sites <ShieldAlert className="h-4 w-4 text-[#DDA94F]" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-[#0B302A] tabular-nums">
            {highOrElevated.length}
          </div>
        </div>
        <div className="rounded-xl border border-[#DFE7E0] bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#64736B]">
            Open Findings <FileSearch className="h-4 w-4 text-[#C64D4D]" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-[#0B302A] tabular-nums">
            {openFindings.length}
          </div>
        </div>
        <div className="rounded-xl border border-[#DFE7E0] bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#64736B]">
            Open Actions <Wrench className="h-4 w-4 text-[#3679A8]" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-[#0B302A] tabular-nums">
            {openActions.length}
          </div>
        </div>
        <div className="rounded-xl border border-[#DFE7E0] bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#64736B]">
            Completed Actions <CheckCircle2 className="h-4 w-4 text-[#27764F]" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-[#0B302A] tabular-nums">
            {completedActions.length}
          </div>
        </div>
      </div>

      {assessedProps.length > 0 ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <ResilienceEChart
            title="Portfolio Exposure Scores vs. Open Actions"
            subtitle="Live scores computed from organizational property assessments (0–100 scale)"
            xLabels={assessedProps.map((p) => p.name)}
            yAxisLeftLabel="Score (0–100)"
            yAxisRightLabel="Actions"
            series={[
              {
                name: "Overall Exposure Score",
                type: "bar",
                color: "#245D4D",
                data: assessedProps.map((p) => Number((p.latest_assessment?.overall_score || 0).toFixed(1))),
                yAxisIndex: 0,
              },
              {
                name: "Open Actions",
                type: "line",
                color: "#DDA94F",
                data: assessedProps.map((p) => p.open_actions_count),
                yAxisIndex: 1,
              },
            ]}
          />
          <ResilienceEChart
            title="Portfolio Average Hazard Exposure by Pillar"
            subtitle="Mean 0–100 exposure index across assessed properties"
            xLabels={["Flood", "Extreme Heat", "Storm & Wind", "Drought"]}
            yAxisLeftLabel="Avg Score"
            series={[
              {
                name: "Mean Portfolio Score",
                type: "bar",
                color: "#3679A8",
                data: [
                  Number(
                    (
                      assessedProps.reduce((sum, p) => sum + (p.latest_assessment?.flood_score || 0), 0) /
                      assessedProps.length
                    ).toFixed(1)
                  ),
                  Number(
                    (
                      assessedProps.reduce((sum, p) => sum + (p.latest_assessment?.heat_score || 0), 0) /
                      assessedProps.length
                    ).toFixed(1)
                  ),
                  Number(
                    (
                      assessedProps.reduce((sum, p) => sum + (p.latest_assessment?.storm_score || 0), 0) /
                      assessedProps.length
                    ).toFixed(1)
                  ),
                  Number(
                    (
                      assessedProps.reduce((sum, p) => sum + (p.latest_assessment?.drought_score || 0), 0) /
                      assessedProps.length
                    ).toFixed(1)
                  ),
                ],
              },
            ]}
          />
        </div>
      ) : null}

      <div className="rounded-xl border border-[#DFE7E0] bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-[#0B302A]">Property Exposure Matrix</h2>
          <Link href="/dashboard/properties" className="text-xs font-semibold text-[#245D4D] hover:underline">
            Manage all properties
          </Link>
        </div>

        {loading ? (
          <div className="py-8 text-center text-sm text-[#64736B]">Loading portfolio...</div>
        ) : properties.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#DFE7E0] bg-[#F2F6F1] p-8 text-center">
            <p className="text-sm font-semibold text-[#0B302A]">No properties registered yet.</p>
            <p className="mt-1 text-xs text-[#64736B]">
              Add your first shop, warehouse, farm, or office to run live environmental risk assessments.
            </p>
            <Link
              href="/dashboard/properties"
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#0B302A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#245D4D]"
            >
              Register Your First Property <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#DFE7E0] text-xs text-[#64736B]">
                  <th className="py-2 pr-4 font-medium">Property</th>
                  <th className="py-2 pr-4 font-medium">Location</th>
                  <th className="py-2 pr-4 font-medium">Overall Risk</th>
                  <th className="py-2 pr-4 font-medium">Flood / Heat</th>
                  <th className="py-2 pr-4 font-medium">Open Tasks</th>
                  <th className="py-2 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DFE7E0]">
                {properties.map((prop) => (
                  <tr key={prop.id} className="hover:bg-[#F2F6F1]/50">
                    <td className="py-3 pr-4">
                      <Link
                        href={`/dashboard/properties/${prop.id}`}
                        className="font-semibold text-[#0B302A] hover:text-[#245D4D]"
                      >
                        {prop.name}
                      </Link>
                      <div className="text-xs capitalize text-[#64736B]">
                        {prop.building_type.replace(/_/g, " ")}
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-xs text-[#64736B]">
                      {[prop.city, prop.country].filter(Boolean).join(", ") ||
                        `${prop.latitude.toFixed(2)}, ${prop.longitude.toFixed(2)}`}
                    </td>
                    <td className="py-3 pr-4">
                      {prop.latest_assessment ? (
                        <RiskBadge
                          tier={prop.latest_assessment.overall_tier}
                          score={prop.latest_assessment.overall_score}
                        />
                      ) : (
                        <RiskBadge tier="unassessed" />
                      )}
                    </td>
                    <td className="py-3 pr-4 text-xs">
                      {prop.latest_assessment ? (
                        <div className="flex flex-wrap gap-1.5">
                          <RiskBadge tier={prop.latest_assessment.flood_tier} />
                          <RiskBadge tier={prop.latest_assessment.heat_tier} />
                        </div>
                      ) : (
                        <span className="text-[#64736B]">Run assessment</span>
                      )}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs font-medium text-[#16231E] tabular-nums">
                      {prop.open_actions_count} open
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleQuickAssess(prop.id)}
                          disabled={assessingId === prop.id}
                          className="inline-flex items-center gap-1 rounded-md border border-[#BBD8C4] bg-[#EEF6F1] px-2.5 py-1 text-xs font-medium text-[#0B302A] hover:bg-[#BBD8C4]/40 disabled:opacity-50"
                        >
                          <Play className="h-3 w-3" />
                          {assessingId === prop.id ? "Running..." : "Assess"}
                        </button>
                        <Link
                          href={`/dashboard/properties/${prop.id}`}
                          className="rounded-md border border-[#DFE7E0] px-2.5 py-1 text-xs font-medium text-[#16231E] hover:bg-[#F2F6F1]"
                        >
                          Open
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[#DFE7E0] bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#0B302A]">Priority Open Actions</h2>
            <Link href="/dashboard/actions" className="text-xs font-semibold text-[#245D4D] hover:underline">
              Action Planner
            </Link>
          </div>
          {openActions.length === 0 ? (
            <p className="text-xs text-[#64736B]">
              No pending actions. Assessments automatically generate tailored mitigation steps.
            </p>
          ) : (
            <div className="space-y-2">
              {openActions.slice(0, 5).map((act) => (
                <div
                  key={act.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#DFE7E0] bg-[#F2F6F1]/50 px-3.5 py-2.5"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#0B302A]">{act.title}</div>
                    <div className="text-[11px] text-[#64736B] font-mono tabular-nums">
                      {act.property_name} · Est. {act.currency_code} {act.estimated_cost_min.toFixed(0)}–
                      {act.estimated_cost_max.toFixed(0)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <RiskBadge tier={act.priority} />
                    <Link
                      href={`/dashboard/properties/${act.property_id}`}
                      className="text-xs font-semibold text-[#245D4D] hover:underline"
                    >
                      Manage
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[#DFE7E0] bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-[#0B302A]">
              <CalendarCheck className="h-4 w-4 text-[#245D4D]" /> Upcoming Inspections &amp; Maintenance
            </h2>
            <Link href="/dashboard/maintenance" className="text-xs font-semibold text-[#245D4D] hover:underline">
              Maintenance Centre
            </Link>
          </div>
          {upcomingInspections.length === 0 && overdueMaint.length === 0 ? (
            <p className="text-xs text-[#64736B]">
              No pending inspections or overdue maintenance items logged.
            </p>
          ) : (
            <div className="space-y-2 text-xs">
              {overdueMaint.slice(0, 3).map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between rounded-lg border border-[#F3C6C6] bg-[#FDF2F2] px-3.5 py-2.5"
                >
                  <div>
                    <div className="font-semibold text-[#9E2A2B]">Overdue: {m.title}</div>
                    <div className="text-[11px] text-[#64736B]">{m.property_name}</div>
                  </div>
                  <Link href="/dashboard/maintenance" className="font-semibold text-[#9E2A2B] hover:underline">
                    Review
                  </Link>
                </div>
              ))}
              {upcomingInspections.slice(0, 4).map((insp) => (
                <div
                  key={insp.id}
                  className="flex items-center justify-between rounded-lg border border-[#DFE7E0] bg-[#F2F6F1]/50 px-3.5 py-2.5"
                >
                  <div>
                    <div className="font-semibold text-[#0B302A]">{insp.property_name}</div>
                    <div className="text-[11px] text-[#64736B]">
                      Inspection ({insp.status}) {insp.next_due_at ? `· Due ${new Date(insp.next_due_at).toLocaleDateString()}` : ""}
                    </div>
                  </div>
                  <Link href="/dashboard/inspections" className="font-semibold text-[#245D4D] hover:underline">
                    Open
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
