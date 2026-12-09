"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, Columns3, Plus, Table2 } from "lucide-react";
import { RiskBadge } from "@/components/RiskBadge";
import { apiFetch } from "@/lib/api";
import type { ActionOut, PropertyOut } from "@/lib/types";

const STATUS_COLUMNS: Array<{ key: ActionOut["status"]; label: string }> = [
  { key: "open", label: "Open" },
  { key: "in_progress", label: "In Progress" },
  { key: "completed", label: "Completed" },
  { key: "deferred", label: "Deferred" },
];

export default function ActionsPlannerPage() {
  const [actions, setActions] = useState<ActionOut[]>([]);
  const [properties, setProperties] = useState<PropertyOut[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [viewMode, setViewMode] = useState<"table" | "board" | "calendar">("table");
  const [showCreate, setShowCreate] = useState(false);

  const [propertyId, setPropertyId] = useState("");
  const [title, setTitle] = useState("");
  const [hazard, setHazard] = useState("flood");
  const [priority, setPriority] = useState("high");
  const [dueDate, setDueDate] = useState("");
  const [costMin, setCostMin] = useState("250");
  const [costMax, setCostMax] = useState("1200");

  const [error, setError] = useState<string | null>(null);

  const loadActions = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set("status", statusFilter);
      if (priorityFilter) params.set("priority", priorityFilter);
      const query = params.toString() ? `?${params.toString()}` : "";
      const [rows, props] = await Promise.all([
        apiFetch<ActionOut[]>(`/actions${query}`),
        apiFetch<PropertyOut[]>("/properties"),
      ]);
      setActions(rows);
      setProperties(props);
      if (props.length > 0) setPropertyId((prev) => prev || props[0].id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load actions.");
    }
  }, [statusFilter, priorityFilter]);

  useEffect(() => {
    void loadActions();
  }, [loadActions]);

  async function patchAction(actionId: string, payload: Record<string, unknown>) {
    setError(null);
    try {
      await apiFetch(`/actions/${actionId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      await loadActions();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    }
  }

  async function handleCreateAction(e: React.FormEvent) {
    e.preventDefault();
    if (!propertyId || title.trim().length < 3) return;
    setError(null);
    try {
      await apiFetch("/actions", {
        method: "POST",
        body: JSON.stringify({
          property_id: propertyId,
          title: title.trim(),
          hazard_category: hazard,
          priority,
          due_date: dueDate ? new Date(`${dueDate}T09:00:00Z`).toISOString() : null,
          estimated_cost_min: Number(costMin) || 0,
          estimated_cost_max: Number(costMax) || 0,
        }),
      });
      setTitle("");
      setDueDate("");
      setShowCreate(false);
      await loadActions();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create action.");
    }
  }

  function isOverdue(act: ActionOut): boolean {
    if (!act.due_date || act.status === "completed" || act.status === "deferred") return false;
    return new Date(act.due_date).getTime() < Date.now();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#245D4D]">
            Operations
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0B302A]">
            Organization Action Planner
          </h1>
          <p className="mt-1 text-sm text-[#64736B]">
            Track prioritized resilience mitigations, budgets, target dates, and verified completions across all sites.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-[#DFE7E0] bg-white p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 font-medium ${
                viewMode === "table" ? "bg-[#0B302A] text-white" : "text-[#64736B] hover:text-[#0B302A]"
              }`}
            >
              <Table2 className="h-3.5 w-3.5" /> Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode("board")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 font-medium ${
                viewMode === "board" ? "bg-[#0B302A] text-white" : "text-[#64736B] hover:text-[#0B302A]"
              }`}
            >
              <Columns3 className="h-3.5 w-3.5" /> Board
            </button>
            <button
              type="button"
              onClick={() => setViewMode("calendar")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 font-medium ${
                viewMode === "calendar" ? "bg-[#0B302A] text-white" : "text-[#64736B] hover:text-[#0B302A]"
              }`}
            >
              <Calendar className="h-3.5 w-3.5" /> Calendar
            </button>
          </div>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-[#DFE7E0] bg-white px-3 py-1.5 text-xs font-medium text-[#16231E]"
          >
            <option value="">All Statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="deferred">Deferred</option>
          </select>

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-lg border border-[#DFE7E0] bg-white px-3 py-1.5 text-xs font-medium text-[#16231E]"
          >
            <option value="">All Priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B302A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#245D4D]"
          >
            <Plus className="h-3.5 w-3.5" /> {showCreate ? "Close" : "New Action"}
          </button>
        </div>
      </div>

      {error ? (
        <div role="alert" className="rounded-lg border border-[#F3C6C6] bg-[#FDF2F2] p-3 text-xs font-medium text-[#9E2A2B]">
          {error}
        </div>
      ) : null}

      {showCreate ? (
        <form onSubmit={handleCreateAction} className="rounded-xl border border-[#DFE7E0] bg-white p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[#0B302A]">Add Custom Mitigation Action</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <select
              value={propertyId}
              onChange={(e) => setPropertyId(e.target.value)}
              required
              className="rounded-lg border border-[#DFE7E0] bg-white px-3 py-2 text-xs"
            >
              {properties.length === 0 ? <option value="">Register a property first</option> : null}
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              minLength={3}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Action title (e.g., Install flood barriers on dock doors)"
              className="rounded-lg border border-[#DFE7E0] px-3 py-2 text-xs lg:col-span-2"
            />
            <select
              value={hazard}
              onChange={(e) => setHazard(e.target.value)}
              className="rounded-lg border border-[#DFE7E0] bg-white px-3 py-2 text-xs"
            >
              <option value="flood">Flood</option>
              <option value="heat">Heat</option>
              <option value="storm">Storm</option>
              <option value="drought">Drought</option>
              <option value="general">General</option>
            </select>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="rounded-lg border border-[#DFE7E0] bg-white px-3 py-2 text-xs"
            >
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <input
              type="date"
              aria-label="Target due date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="rounded-lg border border-[#DFE7E0] px-3 py-2 text-xs font-mono"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#64736B]">
              <span>Est. Cost Range:</span>
              <input
                type="number"
                min={0}
                value={costMin}
                onChange={(e) => setCostMin(e.target.value)}
                className="w-24 rounded-md border border-[#DFE7E0] px-2 py-1 font-mono text-xs"
              />
              <span>to</span>
              <input
                type="number"
                min={0}
                value={costMax}
                onChange={(e) => setCostMax(e.target.value)}
                className="w-24 rounded-md border border-[#DFE7E0] px-2 py-1 font-mono text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={!propertyId}
              className="rounded-lg bg-[#0B302A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#245D4D] disabled:opacity-50"
            >
              Save Action
            </button>
          </div>
        </form>
      ) : null}

      {viewMode === "table" ? (
        <div className="overflow-hidden rounded-xl border border-[#DFE7E0] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#DFE7E0] bg-[#F2F6F1] text-[11px] uppercase tracking-wider text-[#64736B]">
                  <th className="px-4 py-3 font-semibold">Action</th>
                  <th className="px-4 py-3 font-semibold">Property</th>
                  <th className="px-4 py-3 font-semibold">Priority</th>
                  <th className="px-4 py-3 font-semibold">Target Due Date</th>
                  <th className="px-4 py-3 font-semibold">Est. Cost</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DFE7E0]">
                {actions.map((act) => {
                  const overdue = isOverdue(act);
                  const dateVal = act.due_date ? act.due_date.slice(0, 10) : "";
                  return (
                    <tr key={act.id} className={overdue ? "bg-[#FDF2F2]/40" : undefined}>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#0B302A]">{act.title}</div>
                        <div className="text-xs text-[#64736B]">{act.source_reference}</div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <Link
                          href={`/dashboard/properties/${act.property_id}`}
                          className="font-semibold text-[#245D4D] hover:underline"
                        >
                          {act.property_name}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <RiskBadge tier={act.priority} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <input
                            type="date"
                            aria-label={`Due date for ${act.title}`}
                            value={dateVal}
                            onChange={(e) =>
                              void patchAction(act.id, {
                                due_date: e.target.value
                                  ? new Date(`${e.target.value}T09:00:00Z`).toISOString()
                                  : null,
                              })
                            }
                            className="rounded border border-[#DFE7E0] bg-white px-2 py-1 font-mono text-xs text-[#16231E]"
                          />
                          {overdue ? (
                            <span className="rounded border border-[#F3C6C6] bg-[#FDF2F2] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[#9E2A2B]">
                              Overdue
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#16231E] tabular-nums">
                        {act.currency_code} {act.estimated_cost_min.toFixed(0)}&ndash;
                        {act.estimated_cost_max.toFixed(0)}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Status for ${act.title}`}
                          value={act.status}
                          onChange={(e) => void patchAction(act.id, { status: e.target.value })}
                          className="rounded-md border border-[#DFE7E0] bg-white px-2.5 py-1 text-xs font-medium text-[#16231E]"
                        >
                          <option value="open">Open</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                          <option value="deferred">Deferred</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
                {actions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-xs text-[#64736B]">
                      No matching action items found. Run a property assessment or create a custom action above.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      ) : viewMode === "board" ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {STATUS_COLUMNS.map((col) => {
            const colItems = actions.filter((a) => a.status === col.key);
            return (
              <div key={col.key} className="rounded-xl border border-[#DFE7E0] bg-white p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-[#DFE7E0] pb-2">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[#0B302A]">
                    {col.label}
                  </h2>
                  <span className="font-mono text-xs font-semibold text-[#64736B] tabular-nums">
                    {colItems.length}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {colItems.length === 0 ? (
                    <p className="py-4 text-center text-[11px] text-[#64736B]">No actions</p>
                  ) : (
                    colItems.map((act) => {
                      const overdue = isOverdue(act);
                      return (
                        <div
                          key={act.id}
                          className={`rounded-lg border p-3 space-y-2 ${
                            overdue ? "border-[#F3C6C6] bg-[#FDF2F2]/50" : "border-[#DFE7E0] bg-[#F2F6F1]/50"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="text-xs font-semibold text-[#0B302A]">{act.title}</div>
                            <RiskBadge tier={act.priority} />
                          </div>
                          <div className="text-[11px] text-[#64736B]">
                            <Link
                              href={`/dashboard/properties/${act.property_id}`}
                              className="font-medium text-[#245D4D] hover:underline"
                            >
                              {act.property_name}
                            </Link>
                            {act.due_date ? ` · Due ${new Date(act.due_date).toLocaleDateString()}` : ""}
                          </div>
                          <div className="flex items-center justify-between gap-2 pt-1">
                            <span className="font-mono text-[10px] text-[#64736B] tabular-nums">
                              {act.currency_code} {act.estimated_cost_min.toFixed(0)}–{act.estimated_cost_max.toFixed(0)}
                            </span>
                            <select
                              aria-label={`Move ${act.title}`}
                              value={act.status}
                              onChange={(e) => void patchAction(act.id, { status: e.target.value })}
                              className="rounded border border-[#DFE7E0] bg-white px-2 py-0.5 text-[11px]"
                            >
                              <option value="open">Open</option>
                              <option value="in_progress">In Progress</option>
                              <option value="completed">Completed</option>
                              <option value="deferred">Deferred</option>
                            </select>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              title: "Overdue & Immediate",
              tone: "border-[#F3C6C6] bg-[#FDF2F2]/60",
              items: actions.filter((a) => isOverdue(a)),
            },
            {
              title: "Scheduled Deadlines",
              tone: "border-[#DFE7E0] bg-white",
              items: [...actions]
                .filter((a) => a.due_date && !isOverdue(a))
                .sort((a, b) => new Date(a.due_date || 0).getTime() - new Date(b.due_date || 0).getTime()),
            },
            {
              title: "Unscheduled Backlog",
              tone: "border-[#DFE7E0] bg-[#F2F6F1]/50",
              items: actions.filter((a) => !a.due_date),
            },
          ].map((bucket) => (
            <div key={bucket.title} className={`rounded-xl border p-4 space-y-3 ${bucket.tone}`}>
              <div className="flex items-center justify-between border-b border-[#DFE7E0] pb-2">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#0B302A]">
                  {bucket.title}
                </h2>
                <span className="font-mono text-xs font-semibold text-[#64736B] tabular-nums">
                  {bucket.items.length}
                </span>
              </div>
              {bucket.items.length === 0 ? (
                <p className="py-6 text-center text-[11px] text-[#64736B]">No actions in this timeframe</p>
              ) : (
                <div className="space-y-2.5">
                  {bucket.items.map((act) => (
                    <div key={act.id} className="rounded-lg border border-[#DFE7E0] bg-white p-3 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold text-[#0B302A]">{act.title}</span>
                        <RiskBadge tier={act.priority} />
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-[#64736B]">
                        <Link
                          href={`/dashboard/properties/${act.property_id}`}
                          className="font-medium text-[#245D4D] hover:underline"
                        >
                          {act.property_name}
                        </Link>
                        <span className="font-mono">
                          {act.due_date ? new Date(act.due_date).toLocaleDateString() : "No date set"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 border-t border-[#DFE7E0]/70 pt-2">
                        <span className="font-mono text-[10px] text-[#64736B] tabular-nums">
                          {act.currency_code} {act.estimated_cost_min.toFixed(0)}–{act.estimated_cost_max.toFixed(0)}
                        </span>
                        <select
                          aria-label={`Calendar status for ${act.title}`}
                          value={act.status}
                          onChange={(e) => void patchAction(act.id, { status: e.target.value })}
                          className="rounded border border-[#DFE7E0] bg-white px-2 py-0.5 text-[11px] text-[#16231E]"
                        >
                          <option value="open">Open</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                          <option value="deferred">Deferred</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
