"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Box, Plus, Trash2 } from "lucide-react";
import { RiskBadge } from "@/components/RiskBadge";
import { apiFetch } from "@/lib/api";
import type { AssetOut, PropertyOut } from "@/lib/types";

export default function AssetsInventoryPage() {
  const [assets, setAssets] = useState<AssetOut[]>([]);
  const [properties, setProperties] = useState<PropertyOut[]>([]);
  const [propertyId, setPropertyId] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("power_backup");
  const [criticality, setCriticality] = useState<AssetOut["criticality"]>("high");
  const [locationZone, setLocationZone] = useState("");
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [assetRows, propRows] = await Promise.all([
        apiFetch<AssetOut[]>("/assets"),
        apiFetch<PropertyOut[]>("/properties"),
      ]);
      setAssets(assetRows);
      setProperties(propRows);
      if (propRows.length > 0) {
        setPropertyId((prev) => prev || propRows[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load asset inventory.");
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!propertyId || name.trim().length < 2) return;
    setError(null);
    try {
      await apiFetch("/assets", {
        method: "POST",
        body: JSON.stringify({
          property_id: propertyId,
          name: name.trim(),
          category,
          criticality,
          location_zone: locationZone.trim(),
        }),
      });
      setName("");
      setLocationZone("");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to add asset.");
    }
  }

  async function updateStatus(id: string, status: AssetOut["status"]) {
    try {
      await apiFetch(`/assets/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    }
  }

  async function removeAsset(id: string) {
    try {
      await apiFetch(`/assets/${id}`, { method: "DELETE" });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete requires owner/admin permissions.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0B302A]">Asset Inventory</h1>
        <p className="text-sm text-[#64736B]">
          Catalog critical equipment, cold storage units, switchgear, and flood protection systems across your properties.
        </p>
      </div>

      {error ? (
        <div role="alert" className="rounded-lg border border-[#F3C6C6] bg-[#FDF2F2] p-3 text-xs font-medium text-[#9E2A2B]">
          {error}
        </div>
      ) : null}

      <form onSubmit={handleCreate} className="rounded-xl border border-[#DFE7E0] bg-white p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#0B302A]">
          <Box className="h-4 w-4 text-[#245D4D]" /> Register Critical Asset
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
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
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Asset name (e.g., 250kVA Standby Generator)"
            className="rounded-lg border border-[#DFE7E0] px-3 py-2 text-xs"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border border-[#DFE7E0] bg-white px-3 py-2 text-xs"
          >
            <option value="power_backup">Backup Power / Electrical</option>
            <option value="hvac_cooling">HVAC / Cold Storage</option>
            <option value="drainage_pump">Drainage / Sump Pump</option>
            <option value="server_comms">IT / Network Rack</option>
            <option value="inventory_storage">Stock / Racking</option>
          </select>
          <input
            type="text"
            value={locationZone}
            onChange={(e) => setLocationZone(e.target.value)}
            placeholder="Zone (e.g., Ground Pad / Bay 2)"
            className="rounded-lg border border-[#DFE7E0] px-3 py-2 text-xs"
          />
          <div className="flex gap-2">
            <select
              value={criticality}
              onChange={(e) => setCriticality(e.target.value as AssetOut["criticality"])}
              className="flex-1 rounded-lg border border-[#DFE7E0] bg-white px-2.5 py-2 text-xs"
            >
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <button
              type="submit"
              disabled={!propertyId}
              className="inline-flex items-center gap-1 rounded-lg bg-[#0B302A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#245D4D] disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </div>
        </div>
      </form>

      <div className="overflow-hidden rounded-xl border border-[#DFE7E0] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#DFE7E0] bg-[#F2F6F1] text-[11px] uppercase tracking-wider text-[#64736B]">
              <tr>
                <th className="px-4 py-3 font-semibold">Asset</th>
                <th className="px-4 py-3 font-semibold">Property</th>
                <th className="px-4 py-3 font-semibold">Criticality</th>
                <th className="px-4 py-3 font-semibold">Operational Status</th>
                <th className="px-4 py-3 text-right font-semibold">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFE7E0]">
              {assets.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-[#64736B]">
                    No assets cataloged yet. Register equipment above to link maintenance schedules.
                  </td>
                </tr>
              ) : (
                assets.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#0B302A]">{a.name}</div>
                      <div className="text-[11px] capitalize text-[#64736B]">
                        {a.category.replace(/_/g, " ")} {a.location_zone ? `· ${a.location_zone}` : ""}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#16231E]">{a.property_name}</td>
                    <td className="px-4 py-3">
                      <RiskBadge tier={a.criticality} />
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={a.status}
                        onChange={(e) => updateStatus(a.id, e.target.value as AssetOut["status"])}
                        className="rounded border border-[#DFE7E0] bg-white px-2 py-1 text-xs"
                      >
                        <option value="operational">Operational</option>
                        <option value="attention_needed">Attention Needed</option>
                        <option value="offline">Offline</option>
                        <option value="retired">Retired</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => removeAsset(a.id)}
                        aria-label={`Delete ${a.name}`}
                        className="rounded p-1.5 text-[#64736B] hover:bg-[#FDF2F2] hover:text-[#C64D4D]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
