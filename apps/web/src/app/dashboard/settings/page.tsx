"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Building2, Save, Settings, ShieldCheck } from "lucide-react";
import { apiFetch, fetchCurrentSession, getStoredSession, saveSessionMeta } from "@/lib/api";
import type { OrganizationDetailResponse, OrganizationSettingsOut } from "@/lib/types";

export default function OrganizationSettingsPage() {
  const [settings, setSettings] = useState<OrganizationSettingsOut | null>(null);
  const [orgDetail, setOrgDetail] = useState<OrganizationDetailResponse | null>(null);
  const [userRole, setUserRole] = useState("viewer");

  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("");
  const [countryCode, setCountryCode] = useState("");
  const [currencyCode, setCurrencyCode] = useState("");
  const [timezone, setTimezone] = useState("UTC");
  const [measurementSystem, setMeasurementSystem] = useState<"metric" | "imperial">("metric");
  const [retentionDays, setRetentionDays] = useState("365");
  const [reminderDays, setReminderDays] = useState("14");
  const [emailAlerts, setEmailAlerts] = useState(true);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    setError(null);
    try {
      const [s, detail] = await Promise.all([
        apiFetch<OrganizationSettingsOut>("/organizations/settings"),
        apiFetch<OrganizationDetailResponse>("/organizations/current"),
      ]);
      setSettings(s);
      setOrgDetail(detail);
      setName(s.name);
      setIndustry(s.industry);
      setCountryCode(s.country_code);
      setCurrencyCode(s.currency_code);
      setTimezone(s.timezone);
      setMeasurementSystem(s.measurement_system);
      setRetentionDays(String(s.retention_days));
      setReminderDays(String(s.inspection_reminder_days));
      setEmailAlerts(s.email_alerts_enabled);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load organization settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const session = getStoredSession();
    if (session) {
      setUserRole(session.role);
    } else {
      void fetchCurrentSession().then((me) => {
        if (me) setUserRole(me.role);
      });
    }
    void loadSettings();
  }, [loadSettings]);

  const canEdit = userRole === "owner" || userRole === "admin";

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!canEdit) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const updated = await apiFetch<OrganizationSettingsOut>("/organizations/settings", {
        method: "PATCH",
        body: JSON.stringify({
          name: name.trim(),
          industry: industry.trim(),
          country_code: countryCode.trim().toUpperCase(),
          currency_code: currencyCode.trim().toUpperCase(),
          timezone: timezone.trim(),
          measurement_system: measurementSystem,
          retention_days: Number(retentionDays) || 365,
          inspection_reminder_days: Number(reminderDays) || 14,
          email_alerts_enabled: emailAlerts,
        }),
      });
      setSettings(updated);

      const session = getStoredSession();
      if (session) {
        saveSessionMeta({
          role: session.role,
          user: session.user,
          organization: {
            ...session.organization,
            name: updated.name,
            industry: updated.industry,
            country_code: updated.country_code,
            currency_code: updated.currency_code,
          },
        });
      }

      setMessage("Organization preferences saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#245D4D]">
          Governance
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#0B302A]">
          Organization Settings &amp; Workspace Preferences
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-[#64736B]">
          Configure regional defaults, measurement units, data retention, reminder thresholds, and inspect your active pilot workspace allocation.
        </p>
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

      {!canEdit ? (
        <div className="rounded-lg border border-[#EED39B] bg-[#FEF8EC] px-4 py-3 text-xs text-[#6B4A08]">
          You currently hold <strong className="uppercase">{userRole}</strong> access. Only workspace Owners and Admins can modify organization-wide defaults.
        </div>
      ) : null}

      {loading ? (
        <div className="rounded-xl border border-[#DFE7E0] bg-white p-10 text-center text-xs text-[#64736B]">
          Loading settings…
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <form onSubmit={handleSave} className="rounded-xl border border-[#DFE7E0] bg-white p-6 space-y-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0B302A]">
              <Settings className="h-4 w-4 text-[#245D4D]" /> Organization Profile &amp; Defaults
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="set-name" className="block text-xs font-semibold text-[#16231E]">
                  Organization Name
                </label>
                <input
                  id="set-name"
                  type="text"
                  required
                  disabled={!canEdit}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DFE7E0] px-3 py-2 text-xs disabled:bg-[#F2F6F1]"
                />
              </div>

              <div>
                <label htmlFor="set-industry" className="block text-xs font-semibold text-[#16231E]">
                  Primary Sector
                </label>
                <input
                  id="set-industry"
                  type="text"
                  required
                  disabled={!canEdit}
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DFE7E0] px-3 py-2 text-xs disabled:bg-[#F2F6F1]"
                />
              </div>

              <div>
                <label htmlFor="set-country" className="block text-xs font-semibold text-[#16231E]">
                  Primary Country Code (ISO)
                </label>
                <input
                  id="set-country"
                  type="text"
                  required
                  maxLength={8}
                  disabled={!canEdit}
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DFE7E0] px-3 py-2 text-xs font-mono uppercase disabled:bg-[#F2F6F1]"
                />
              </div>

              <div>
                <label htmlFor="set-currency" className="block text-xs font-semibold text-[#16231E]">
                  Default Cost Currency
                </label>
                <input
                  id="set-currency"
                  type="text"
                  required
                  maxLength={8}
                  disabled={!canEdit}
                  value={currencyCode}
                  onChange={(e) => setCurrencyCode(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DFE7E0] px-3 py-2 text-xs font-mono uppercase disabled:bg-[#F2F6F1]"
                />
              </div>

              <div>
                <label htmlFor="set-tz" className="block text-xs font-semibold text-[#16231E]">
                  Workspace Timezone
                </label>
                <input
                  id="set-tz"
                  type="text"
                  required
                  disabled={!canEdit}
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DFE7E0] px-3 py-2 text-xs font-mono disabled:bg-[#F2F6F1]"
                />
              </div>

              <div>
                <label htmlFor="set-units" className="block text-xs font-semibold text-[#16231E]">
                  Measurement System
                </label>
                <select
                  id="set-units"
                  disabled={!canEdit}
                  value={measurementSystem}
                  onChange={(e) => setMeasurementSystem(e.target.value as "metric" | "imperial")}
                  className="mt-1 w-full rounded-lg border border-[#DFE7E0] bg-white px-3 py-2 text-xs disabled:bg-[#F2F6F1]"
                >
                  <option value="metric">Metric (°C, mm, km/h, meters)</option>
                  <option value="imperial">Imperial (°F, in, mph, feet)</option>
                </select>
              </div>

              <div>
                <label htmlFor="set-retention" className="block text-xs font-semibold text-[#16231E]">
                  Audit &amp; Record Retention (Days)
                </label>
                <input
                  id="set-retention"
                  type="number"
                  min={30}
                  max={3650}
                  disabled={!canEdit}
                  value={retentionDays}
                  onChange={(e) => setRetentionDays(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DFE7E0] px-3 py-2 text-xs font-mono disabled:bg-[#F2F6F1]"
                />
              </div>

              <div>
                <label htmlFor="set-reminder" className="block text-xs font-semibold text-[#16231E]">
                  Inspection Reminder Window (Days)
                </label>
                <input
                  id="set-reminder"
                  type="number"
                  min={1}
                  max={90}
                  disabled={!canEdit}
                  value={reminderDays}
                  onChange={(e) => setReminderDays(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DFE7E0] px-3 py-2 text-xs font-mono disabled:bg-[#F2F6F1]"
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-[#16231E]">
              <input
                type="checkbox"
                disabled={!canEdit}
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
              />
              Enable digest alert routing for high-exposure assessments and overdue maintenance tasks
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DFE7E0] pt-4">
              {settings ? (
                <span className="font-mono text-[11px] text-[#64736B]">
                  Last updated {new Date(settings.updated_at).toLocaleString()}
                </span>
              ) : <span />}
              {canEdit ? (
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B302A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#245D4D] disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" />
                  {saving ? "Saving…" : "Save Organization Settings"}
                </button>
              ) : null}
            </div>
          </form>

          <aside className="space-y-4">
            <div className="rounded-xl border border-[#DFE7E0] bg-white p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0B302A]">
                <Building2 className="h-4 w-4 text-[#245D4D]" /> Workspace Plan &amp; Allocation
              </div>
              {orgDetail ? (
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between border-b border-[#DFE7E0] pb-2">
                    <span className="text-[#64736B]">Active Tier</span>
                    <span className="font-semibold uppercase text-[#0B302A]">{orgDetail.plan_tier}</span>
                  </div>
                  <div className="flex justify-between border-b border-[#DFE7E0] pb-2">
                    <span className="text-[#64736B]">Registered Properties</span>
                    <span className="font-mono font-semibold text-[#0B302A] tabular-nums">
                      {orgDetail.property_count}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-[#DFE7E0] pb-2">
                    <span className="text-[#64736B]">Workspace Members</span>
                    <span className="font-mono font-semibold text-[#0B302A] tabular-nums">
                      {orgDetail.members.length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64736B]">Open / Completed Actions</span>
                    <span className="font-mono font-semibold text-[#0B302A] tabular-nums">
                      {orgDetail.open_actions_count} / {orgDetail.completed_actions_count}
                    </span>
                  </div>
                </div>
              ) : null}
              <p className="text-[11px] leading-4 text-[#64736B]">
                Kivora pilot environments include full multi-hazard API assessments, team RBAC, and CSV/PDF reporting without card billing.
              </p>
              <Link
                href="/contact"
                className="inline-block text-xs font-semibold text-[#245D4D] hover:underline"
              >
                Request Enterprise Deployment &rarr;
              </Link>
            </div>

            <div className="rounded-xl border border-[#DFE7E0] bg-white p-5 space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0B302A]">
                <ShieldCheck className="h-4 w-4 text-[#245D4D]" /> Team Access &amp; Audit
              </div>
              <p className="text-xs leading-5 text-[#64736B]">
                Manage member invitations, role downgrades, and review immutable workspace audit events.
              </p>
              <Link
                href="/dashboard/organization"
                className="inline-block text-xs font-semibold text-[#0B302A] hover:underline"
              >
                Open Team &amp; Security Log &rarr;
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
