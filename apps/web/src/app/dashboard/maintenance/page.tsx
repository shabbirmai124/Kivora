"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CalendarClock, CheckCircle2, Plus, Wrench } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { AssetOut, MaintenanceOut, PropertyOut } from "@/lib/types";

const STATUS_BADGE: Record<MaintenanceOut["status"], string> = {
  scheduled: "border-[#BFD9EB] bg-[#EFF6FB] text-[#22567A]",
  overdue: "border-[#F3C6C6] bg-[#FDF2F2] text-[#9E2A2B]",
  completed: "border-[#BBD8C4] bg-[#EEF6F1] text-[#1E5C3D]",
};

function defaultDueDate(): string {
  const d = new Date(Date.now() + 14 * 86400_000);
  return d.toISOString().slice(0, 10);
}

export default function MaintenanceCentrePage() {
  const [tasks, setTasks] = useState<MaintenanceOut[]>([]);
  const [properties, setProperties] = useState<PropertyOut[]>([]);
  const [assets, setAssets] = useState<AssetOut[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | MaintenanceOut["status"]>("all");

  const [propertyId, setPropertyId] = useState("");
  const [assetId, setAssetId] = useState("");
  const [title, setTitle] = useState("");
  const [intervalDays, setIntervalDays] = useState("90");
  const [assignedTo, setAssignedTo] = useState("Facilities Team");
  const [dueDate, setDueDate] = useState(defaultDueDate);
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setError(null);
    try {
      const [maintRows, propRows, assetRows] = await Promise.all([
        apiFetch<MaintenanceOut[]>("/maintenance"),
        apiFetch<PropertyOut[]>("/properties"),
        apiFetch<AssetOut[]>("/assets"),
      ]);
      setTasks(maintRows);
      setProperties(propRows);
      setAssets(assetRows);
      if (propRows.length > 0) {
        setPropertyId((prev) => prev || propRows[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load maintenance schedule.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const propertyAssets = useMemo(
    () => assets.filter((a) => a.property_id === propertyId),
    [assets, propertyId]
  );

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!propertyId || title.trim().length < 3) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await apiFetch<MaintenanceOut>("/maintenance", {
        method: "POST",
        body: JSON.stringify({
          property_id: propertyId,
          asset_id: assetId || null,
          title: title.trim(),
          interval_days: Number(intervalDays) || 90,
          assigned_to_name: assignedTo.trim() || "Facilities Team",
          due_at: new Date(`${dueDate}T09:00:00Z`).toISOString(),
          notes: notes.trim(),
        }),
      });
      setTitle("");
      setAssetId("");
      setNotes("");
      setMessage("Preventative maintenance schedule added.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create maintenance schedule.");
    } finally {
      setSaving(false);
    }
  }

  async function updateTaskStatus(task: MaintenanceOut, nextStatus: MaintenanceOut["status"]) {
    setError(null);
    setMessage(null);
    try {
      await apiFetch<MaintenanceOut>(`/maintenance/${task.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      setMessage(nextStatus === "completed" ? `Completed: ${task.title}` : `Updated: ${task.title}`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update maintenance task.");
    }
  }

  const visible = tasks.filter((t) => (statusFilter === "all" ? true : t.status === statusFilter));
  const scheduledCount = tasks.filter((t) => t.status === "scheduled").length;
  const overdueCount = tasks.filter((t) => t.status === "overdue").length;
  const completedCount = tasks.filter((t) => t.status === "completed").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#245D4D]">
            Operations
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0B302A]">
            Preventative Maintenance Centre
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#64736B]">
            Schedule recurring drainage checks, roof inspections, generator load tests, and HVAC servicing tied directly to your facilities and critical assets.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Link
            href="/dashboard/inspections"
            className="rounded-lg border border-[#DFE7E0] bg-white px-3 py-2 font-semibold text-[#0B302A] hover:border-[#245D4D]"
          >
            Site Inspections &rarr;
          </Link>
          <span className="rounded-lg border border-[#DFE7E0] bg-white px-3 py-2 text-[#64736B]">
            <strong className="mr-1 font-mono text-[#0B302A] tabular-nums">{scheduledCount}</strong> scheduled
          </span>
          <span className="rounded-lg border border-[#F3C6C6] bg-[#FDF2F2] px-3 py-2 text-[#9E2A2B]">
            <strong className="mr-1 font-mono tabular-nums">{overdueCount}</strong> overdue
          </span>
          <span className="rounded-lg border border-[#BBD8C4] bg-[#EEF6F1] px-3 py-2 text-[#1E5C3D]">
            <strong className="mr-1 font-mono tabular-nums">{completedCount}</strong> completed
          </span>
        </div>
      </div>

      {error ? (
        <div role="alert" className="rounded-lg border border-[#F3C6C6] bg-[#FDF2F2] p-3 text-xs font-medium text-[#9E2A2B]">
          {error}
        </div>
      ) : null}
      {message ? (
        <div role="status" className="rounded-lg border border-[#BBD8C4] bg-[#EEF6F1] p-3 text-xs font-medium text-[#1E5C3D]">
          {message}
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-base font-semibold text-[#0B302A]">Maintenance Register</h2>
            <div className="flex items-center gap-2 text-xs">
              <label htmlFor="maint-filter" className="text-[#64736B]">
                Filter:
              </label>
              <select
                id="maint-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as "all" | MaintenanceOut["status"])}
                className="rounded-md border border-[#DFE7E0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#16231E]"
              >
                <option value="all">All tasks ({tasks.length})</option>
                <option value="overdue">Overdue ({overdueCount})</option>
                <option value="scheduled">Scheduled ({scheduledCount})</option>
                <option value="completed">Completed ({completedCount})</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="rounded-xl border border-[#DFE7E0] bg-white p-10 text-center text-xs text-[#64736B]">
              Loading maintenance schedule…
            </div>
          ) : visible.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#DFE7E0] bg-white px-6 py-12 text-center">
              <Wrench className="mx-auto h-8 w-8 text-[#BBD8C4]" />
              <p className="mt-3 text-sm font-semibold text-[#0B302A]">No maintenance schedules in this view</p>
              <p className="mt-1 text-xs text-[#64736B]">
                Create a preventative maintenance task to track servicing intervals before seasonal weather peaks.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {visible.map((task) => (
                <article
                  key={task.id}
                  className="rounded-xl border border-[#DFE7E0] bg-white p-4 flex flex-wrap items-start justify-between gap-4"
                >
                  <div className="min-w-[240px] flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-[#0B302A]">{task.title}</h3>
                      <span
                        className={`rounded border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${STATUS_BADGE[task.status]}`}
                      >
                        {task.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#64736B]">
                      <Link
                        href={`/dashboard/properties/${task.property_id}`}
                        className="font-semibold text-[#245D4D] hover:underline"
                      >
                        {task.property_name}
                      </Link>
                      {task.asset_name ? <span>Asset: {task.asset_name}</span> : null}
                      <span>Assignee: {task.assigned_to_name}</span>
                    </div>
                    {task.notes ? <p className="text-xs text-[#16231E]">{task.notes}</p> : null}
                    <div className="flex flex-wrap items-center gap-4 pt-1 font-mono text-[11px] text-[#64736B] tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <CalendarClock className="h-3.5 w-3.5 text-[#245D4D]" />
                        Due {new Date(task.due_at).toLocaleDateString()}
                      </span>
                      <span>Every {task.interval_days} days</span>
                      {task.completed_at ? (
                        <span className="text-[#1E5C3D]">
                          Completed {new Date(task.completed_at).toLocaleDateString()}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {task.status !== "completed" ? (
                      <button
                        type="button"
                        onClick={() => void updateTaskStatus(task, "completed")}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#0B302A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#245D4D]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Mark Complete
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void updateTaskStatus(task, "scheduled")}
                        className="rounded-md border border-[#DFE7E0] bg-white px-3 py-1.5 text-xs font-medium text-[#16231E] hover:bg-[#F2F6F1]"
                      >
                        Reopen Schedule
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <aside className="h-fit rounded-xl border border-[#DFE7E0] bg-white p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0B302A]">
            <Wrench className="h-4 w-4 text-[#245D4D]" /> Schedule Preventative Task
          </div>
          {properties.length === 0 ? (
            <p className="text-xs text-[#64736B]">
              Register a property first before scheduling recurring preventative maintenance.
            </p>
          ) : (
            <form onSubmit={handleCreate} className="space-y-3.5">
              <div>
                <label htmlFor="maint-prop" className="block text-xs font-semibold text-[#16231E]">
                  Property
                </label>
                <select
                  id="maint-prop"
                  required
                  value={propertyId}
                  onChange={(e) => {
                    setPropertyId(e.target.value);
                    setAssetId("");
                  }}
                  className="mt-1 w-full rounded-lg border border-[#DFE7E0] bg-white px-3 py-2 text-xs"
                >
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="maint-asset" className="block text-xs font-semibold text-[#16231E]">
                  Linked Asset <span className="font-normal text-[#64736B]">(optional)</span>
                </label>
                <select
                  id="maint-asset"
                  value={assetId}
                  onChange={(e) => setAssetId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DFE7E0] bg-white px-3 py-2 text-xs"
                >
                  <option value="">General facility check</option>
                  {propertyAssets.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="maint-title" className="block text-xs font-semibold text-[#16231E]">
                  Task Title
                </label>
                <input
                  id="maint-title"
                  type="text"
                  required
                  minLength={3}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Clear stormwater roof scuppers & sump pumps"
                  className="mt-1 w-full rounded-lg border border-[#DFE7E0] px-3 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="maint-due" className="block text-xs font-semibold text-[#16231E]">
                    Next Due Date
                  </label>
                  <input
                    id="maint-due"
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#DFE7E0] px-2.5 py-2 text-xs font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="maint-interval" className="block text-xs font-semibold text-[#16231E]">
                    Interval (Days)
                  </label>
                  <select
                    id="maint-interval"
                    value={intervalDays}
                    onChange={(e) => setIntervalDays(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#DFE7E0] bg-white px-2.5 py-2 text-xs"
                  >
                    <option value="30">Every 30 days</option>
                    <option value="60">Every 60 days</option>
                    <option value="90">Every 90 days</option>
                    <option value="180">Every 180 days</option>
                    <option value="365">Annually (365d)</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="maint-assignee" className="block text-xs font-semibold text-[#16231E]">
                  Assigned Team / Owner
                </label>
                <input
                  id="maint-assignee"
                  type="text"
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DFE7E0] px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label htmlFor="maint-notes" className="block text-xs font-semibold text-[#16231E]">
                  Procedure Notes
                </label>
                <textarea
                  id="maint-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Checklist items, safety lockout steps, or vendor contacts..."
                  className="mt-1 w-full rounded-lg border border-[#DFE7E0] px-3 py-2 text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={saving || !propertyId}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0B302A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#245D4D] disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                {saving ? "Saving Schedule…" : "Add Maintenance Schedule"}
              </button>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
}
