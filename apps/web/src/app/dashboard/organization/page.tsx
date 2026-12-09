"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Shield, UserPlus } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { AuditLogOut, MemberOut, OrganizationDetailResponse } from "@/lib/types";

export default function OrganizationPage() {
  const [org, setOrg] = useState<OrganizationDetailResponse | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogOut[]>([]);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<MemberOut["role"]>("manager");
  const [tempPassword, setTempPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadOrg = useCallback(async () => {
    setError(null);
    try {
      const orgData = await apiFetch<OrganizationDetailResponse>("/organizations/current");
      setOrg(orgData);
      try {
        const logs = await apiFetch<AuditLogOut[]>("/audit-logs?limit=30");
        setAuditLogs(logs);
      } catch {
        setAuditLogs([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load organization.");
    }
  }, []);

  useEffect(() => {
    loadOrg();
  }, [loadOrg]);

  async function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await apiFetch<MemberOut>("/organizations/members", {
        method: "POST",
        body: JSON.stringify({
          email,
          full_name: fullName,
          role,
          temporary_password: tempPassword,
        }),
      });
      setEmail("");
      setFullName("");
      setTempPassword("");
      setMessage("Team member added cleanly.");
      await loadOrg();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to add member.");
    }
  }

  async function handleRoleChange(memberId: string, nextRole: MemberOut["role"]) {
    setError(null);
    try {
      await apiFetch(`/organizations/members/${memberId}`, {
        method: "PATCH",
        body: JSON.stringify({ role: nextRole }),
      });
      await loadOrg();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update role.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Organization, RBAC &amp; Security Audit</h1>
        <p className="text-sm text-slate-600">
          Manage team access roles and inspect immutable security events for your workspace.
        </p>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>
      ) : null}
      {message ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
          {message}
        </div>
      ) : null}

      {org ? (
        <div className="grid gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-500">Organization</div>
            <div className="mt-1 font-semibold text-slate-900">{org.name}</div>
            <div className="text-[11px] text-slate-400">
              {org.country_code} &middot; {org.currency_code}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-500">Members</div>
            <div className="mt-1 text-xl font-bold text-slate-900">{org.members.length}</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-500">Properties</div>
            <div className="mt-1 text-xl font-bold text-slate-900">{org.property_count}</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-500">Plan Tier</div>
            <div className="mt-1 text-xl font-bold capitalize text-emerald-700">{org.plan_tier}</div>
          </div>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <UserPlus className="h-4 w-4 text-emerald-700" />
            Add Team Member
          </div>
          <form onSubmit={handleAddMember} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="email"
                required
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as MemberOut["role"])}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="manager">Manager (Edit Properties &amp; Actions)</option>
                <option value="admin">Admin (Manage Team &amp; Audit)</option>
                <option value="viewer">Viewer (Read &amp; Reports Only)</option>
              </select>
              <input
                type="password"
                required
                minLength={10}
                placeholder="Temporary Password (10+ chars)"
                value={tempPassword}
                onChange={(e) => setTempPassword(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              Add Member
            </button>
          </form>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">Workspace Members</h2>
          <div className="divide-y divide-slate-100">
            {org?.members.map((m) => (
              <div key={m.membership_id} className="flex items-center justify-between py-2.5 text-xs">
                <div>
                  <div className="font-semibold text-slate-900">{m.full_name}</div>
                  <div className="text-slate-500">{m.email}</div>
                </div>
                <select
                  value={m.role}
                  onChange={(e) => handleRoleChange(m.membership_id, e.target.value as MemberOut["role"])}
                  className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium capitalize"
                >
                  <option value="owner">owner</option>
                  <option value="admin">admin</option>
                  <option value="manager">manager</option>
                  <option value="viewer">viewer</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Shield className="h-4 w-4 text-emerald-700" />
          Security Audit Log (Admins &amp; Owners)
        </div>
        {auditLogs.length === 0 ? (
          <p className="text-xs text-slate-500">
            No visible audit records (requires Owner or Admin role).
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3 font-medium">Timestamp</th>
                  <th className="py-2 pr-3 font-medium">Action</th>
                  <th className="py-2 pr-3 font-medium">Resource</th>
                  <th className="py-2 font-medium">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="text-slate-700">
                    <td className="py-2 pr-3 text-slate-500">{new Date(log.created_at).toLocaleString()}</td>
                    <td className="py-2 pr-3 font-mono font-medium">{log.action}</td>
                    <td className="py-2 pr-3">
                      {log.resource_type} {log.resource_id ? `(${log.resource_id.slice(0, 8)}...)` : ""}
                    </td>
                    <td className="py-2 font-mono text-slate-500">{log.ip_address}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
