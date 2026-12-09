"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, CheckCircle2, Play, ShieldAlert, Wrench } from "lucide-react";
import { RiskBadge } from "@/components/RiskBadge";
import { apiFetch } from "@/lib/api";
import type { ActionOut, PropertyOut } from "@/lib/types";

export default function DashboardOverviewPage() {
  const [properties, setProperties] = useState<PropertyOut[]>([]);
  const [actions, setActions] = useState<ActionOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [assessingId, setAssessingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [propsData, actionsData] = await Promise.all([
        apiFetch<PropertyOut[]>("/properties"),
        apiFetch<ActionOut[]>("/actions"),
      ]);
      setProperties(propsData);
      setActions(actionsData);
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
  const highOrElevated = properties.filter(
    (p) =>
      p.latest_assessment &&
      ["high", "elevated"].includes(p.latest_assessment.overall_tier)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Business Resilience Overview</h1>
          <p className="text-sm text-slate-600">
            Monitor site exposure, execute prioritized mitigations, and track completion across your properties.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/dashboard/map"
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Open RiskMap
          </Link>
          <Link
            href="/dashboard/properties"
            className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            + Register Property
          </Link>
        </div>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            Registered Properties <Building2 className="h-4 w-4 text-emerald-700" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{properties.length}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            Elevated / High Risk Sites <ShieldAlert className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{highOrElevated.length}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            Open Actions <Wrench className="h-4 w-4 text-sky-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{openActions.length}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            Completed Actions <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{completedActions.length}</div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Property Exposure Matrix</h2>
          <Link href="/dashboard/properties" className="text-xs font-semibold text-emerald-700 hover:underline">
            Manage all properties
          </Link>
        </div>

        {loading ? (
          <div className="py-8 text-center text-sm text-slate-500">Loading portfolio...</div>
        ) : properties.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
            <p className="text-sm font-medium text-slate-700">No properties registered yet.</p>
            <p className="mt-1 text-xs text-slate-500">
              Add your first shop, warehouse, farm, or office to run live environmental risk assessments.
            </p>
            <Link
              href="/dashboard/properties"
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              Register Your First Property <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2 pr-4 font-medium">Property</th>
                  <th className="py-2 pr-4 font-medium">Location</th>
                  <th className="py-2 pr-4 font-medium">Overall Risk</th>
                  <th className="py-2 pr-4 font-medium">Flood / Heat</th>
                  <th className="py-2 pr-4 font-medium">Open Tasks</th>
                  <th className="py-2 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {properties.map((prop) => (
                  <tr key={prop.id}>
                    <td className="py-3 pr-4">
                      <Link
                        href={`/dashboard/properties/${prop.id}`}
                        className="font-semibold text-slate-900 hover:text-emerald-700"
                      >
                        {prop.name}
                      </Link>
                      <div className="text-xs capitalize text-slate-500">
                        {prop.building_type.replace("_", " ")}
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-600">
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
                        <span className="text-slate-400">Run assessment</span>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-xs font-medium text-slate-700">
                      {prop.open_actions_count} open
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleQuickAssess(prop.id)}
                          disabled={assessingId === prop.id}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
                        >
                          <Play className="h-3 w-3" />
                          {assessingId === prop.id ? "Running..." : "Assess"}
                        </button>
                        <Link
                          href={`/dashboard/properties/${prop.id}`}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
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

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Priority Open Actions</h2>
          <Link href="/dashboard/actions" className="text-xs font-semibold text-emerald-700 hover:underline">
            View all actions
          </Link>
        </div>
        {openActions.length === 0 ? (
          <p className="text-xs text-slate-500">No pending actions. Assessments automatically generate tailored steps.</p>
        ) : (
          <div className="space-y-2">
            {openActions.slice(0, 5).map((act) => (
              <div
                key={act.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5"
              >
                <div>
                  <div className="text-sm font-medium text-slate-900">{act.title}</div>
                  <div className="text-xs text-slate-500">
                    {act.property_name} &middot; Est. {act.currency_code} {act.estimated_cost_min.toFixed(0)}&ndash;
                    {act.estimated_cost_max.toFixed(0)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <RiskBadge tier={act.priority} />
                  <Link
                    href={`/dashboard/properties/${act.property_id}`}
                    className="text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    Manage
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
