"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { RiskBadge } from "@/components/RiskBadge";
import { apiFetch } from "@/lib/api";
import type { ActionOut } from "@/lib/types";

export default function ActionsPlannerPage() {
  const [actions, setActions] = useState<ActionOut[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [error, setError] = useState<string | null>(null);

  const loadActions = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set("status", statusFilter);
      if (priorityFilter) params.set("priority", priorityFilter);
      const query = params.toString() ? `?${params.toString()}` : "";
      const rows = await apiFetch<ActionOut[]>(`/actions${query}`);
      setActions(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load actions.");
    }
  }, [statusFilter, priorityFilter]);

  useEffect(() => {
    loadActions();
  }, [loadActions]);

  async function toggleStatus(actionId: string, nextStatus: string) {
    try {
      await apiFetch(`/actions/${actionId}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      await loadActions();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Organization Action Planner</h1>
          <p className="text-sm text-slate-600">
            Track prioritized resilience mitigations, estimated budgets, and verified completions across all sites.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium"
          >
            <option value="">All Statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="deferred">Deferred</option>
          </select>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium"
          >
            <option value="">All Priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>
      ) : null}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                <th className="px-4 py-3 font-medium">Action</th>
                <th className="px-4 py-3 font-medium">Property</th>
                <th className="px-4 py-3 font-medium">Priority</th>
                <th className="px-4 py-3 font-medium">Est. Cost</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {actions.map((act) => (
                <tr key={act.id}>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{act.title}</div>
                    <div className="text-xs text-slate-500">{act.source_reference}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <Link
                      href={`/dashboard/properties/${act.property_id}`}
                      className="font-semibold text-emerald-700 hover:underline"
                    >
                      {act.property_name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <RiskBadge tier={act.priority} />
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700">
                    {act.currency_code} {act.estimated_cost_min.toFixed(0)}&ndash;
                    {act.estimated_cost_max.toFixed(0)}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={act.status}
                      onChange={(e) => toggleStatus(act.id, e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium"
                    >
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="deferred">Deferred</option>
                    </select>
                  </td>
                </tr>
              ))}
              {actions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-xs text-slate-500">
                    No matching action items found.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
