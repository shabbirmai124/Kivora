"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bell, CheckCheck, CheckCircle2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { NotificationItemOut } from "@/lib/types";

const SEVERITY_STYLE: Record<NotificationItemOut["severity"], string> = {
  alert: "border-[#F3C6C6] bg-[#FDF2F2] text-[#9E2A2B]",
  warning: "border-[#EED39B] bg-[#FEF8EC] text-[#8A5A00]",
  info: "border-[#BFD9EB] bg-[#EFF6FB] text-[#22567A]",
};

export default function NotificationsCentrePage() {
  const [items, setItems] = useState<NotificationItemOut[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<"all" | NotificationItemOut["category"]>("all");
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadNotifications = useCallback(async () => {
    setError(null);
    try {
      const rows = await apiFetch<NotificationItemOut[]>("/notifications");
      setItems(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load workspace notifications.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  async function markRead(ids: string[]) {
    if (ids.length === 0) return;
    try {
      await apiFetch("/notifications", {
        method: "POST",
        body: JSON.stringify({ notification_ids: ids }),
      });
      await loadNotifications();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update notification status.");
    }
  }

  const unreadIds = items.filter((n) => !n.read).map((n) => n.id);
  const visible = items.filter((item) => {
    if (categoryFilter !== "all" && item.category !== categoryFilter) return false;
    if (onlyUnread && item.read) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#245D4D]">
            Governance
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0B302A]">
            Notification Centre
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#64736B]">
            Priority mitigation reminders, overdue maintenance flags, scheduled inspections, and recent assessment completions across your organization.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {unreadIds.length > 0 ? (
            <button
              type="button"
              onClick={() => void markRead(unreadIds)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#BBD8C4] bg-[#EEF6F1] px-3.5 py-2 text-xs font-semibold text-[#0B302A] hover:bg-[#BBD8C4]/40"
            >
              <CheckCheck className="h-3.5 w-3.5 text-[#245D4D]" />
              Mark all read ({unreadIds.length})
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFE7E0] bg-white px-3 py-2 text-xs text-[#64736B]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#27764F]" /> All caught up
            </span>
          )}
        </div>
      </div>

      {error ? (
        <div role="alert" className="rounded-lg border border-[#F3C6C6] bg-[#FDF2F2] p-3 text-xs font-medium text-[#9E2A2B]">
          {error}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DFE7E0] bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <label htmlFor="notif-cat" className="font-medium text-[#64736B]">
            Category:
          </label>
          <select
            id="notif-cat"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as "all" | NotificationItemOut["category"])}
            className="rounded-md border border-[#DFE7E0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#16231E]"
          >
            <option value="all">All categories</option>
            <option value="action">Actions</option>
            <option value="maintenance">Maintenance</option>
            <option value="inspection">Inspections</option>
            <option value="assessment">Assessments</option>
            <option value="organization">Organization</option>
          </select>

          <label className="inline-flex items-center gap-2 text-xs text-[#16231E] cursor-pointer">
            <input
              type="checkbox"
              checked={onlyUnread}
              onChange={(e) => setOnlyUnread(e.target.checked)}
              className="rounded border-[#DFE7E0]"
            />
            Unread only
          </label>
        </div>

        <span className="font-mono text-xs text-[#64736B] tabular-nums">
          Showing {visible.length} of {items.length}
        </span>
      </div>

      {loading ? (
        <div className="rounded-xl border border-[#DFE7E0] bg-white p-10 text-center text-xs text-[#64736B]">
          Loading notifications…
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#DFE7E0] bg-white px-6 py-12 text-center">
          <Bell className="mx-auto h-8 w-8 text-[#BBD8C4]" />
          <p className="mt-3 text-sm font-semibold text-[#0B302A]">No notifications matching this filter</p>
          <p className="mt-1 text-xs text-[#64736B]">
            Alerts appear automatically when assessments detect high exposure, actions are priority-flagged, or maintenance becomes due.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#DFE7E0] overflow-hidden rounded-xl border border-[#DFE7E0] bg-white">
          {visible.map((item) => (
            <article
              key={item.id}
              className={`flex flex-wrap items-center justify-between gap-4 px-5 py-4 ${
                item.read ? "bg-white" : "bg-[#F2F6F1]/70"
              }`}
            >
              <div className="min-w-[240px] flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${SEVERITY_STYLE[item.severity]}`}
                  >
                    {item.category}
                  </span>
                  <h2 className="text-sm font-semibold text-[#0B302A]">{item.title}</h2>
                  {!item.read ? (
                    <span className="font-mono text-[10px] font-semibold uppercase text-[#245D4D]">
                      Unread
                    </span>
                  ) : null}
                </div>
                <p className="text-xs text-[#64736B]">{item.detail}</p>
                <p className="font-mono text-[11px] text-[#64736B] tabular-nums">
                  {new Date(item.created_at).toLocaleString()}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {!item.read ? (
                  <button
                    type="button"
                    onClick={() => void markRead([item.id])}
                    className="rounded-md border border-[#DFE7E0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#16231E] hover:bg-[#F2F6F1]"
                  >
                    Mark read
                  </button>
                ) : null}
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1 rounded-md bg-[#0B302A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#245D4D]"
                >
                  Open <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
