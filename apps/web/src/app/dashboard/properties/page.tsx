"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Building2, MapPin, Plus, Search } from "lucide-react";
import { RiskBadge } from "@/components/RiskBadge";
import { RiskMapCanvas } from "@/components/RiskMapCanvas";
import { apiFetch } from "@/lib/api";
import type { GeocodeResult, PropertyOut } from "@/lib/types";

const ASSET_OPTIONS = [
  "ground_inventory",
  "electrical_panels",
  "cold_storage",
  "server_room",
  "machinery",
  "water_supply",
];

export default function PropertiesPage() {
  const [properties, setProperties] = useState<PropertyOut[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [portfolioQuery, setPortfolioQuery] = useState("");
  const [geoResults, setGeoResults] = useState<GeocodeResult[]>([]);
  const [geoSearched, setGeoSearched] = useState(false);
  const [searching, setSearching] = useState(false);

  const [name, setName] = useState("");
  const [buildingType, setBuildingType] = useState("warehouse");
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [latitude, setLatitude] = useState("23.8103");
  const [longitude, setLongitude] = useState("90.4125");
  const [elevation, setElevation] = useState("0.3");
  const [hasBasement, setHasBasement] = useState(false);
  const [drainageCondition, setDrainageCondition] = useState("fair");
  const [roofType, setRoofType] = useState("concrete");
  const [backupPower, setBackupPower] = useState(false);
  const [criticalAssets, setCriticalAssets] = useState<string[]>(["electrical_panels", "ground_inventory"]);
  const [occupantsCount, setOccupantsCount] = useState("10");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProperties = useCallback(async () => {
    try {
      const rows = await apiFetch<PropertyOut[]>("/properties");
      setProperties(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load properties.");
    }
  }, []);

  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  async function handleGeocode() {
    if (searchQuery.trim().length < 2) return;
    setSearching(true);
    setGeoSearched(false);
    setError(null);
    try {
      const results = await apiFetch<GeocodeResult[]>(
        `/properties/geocode?q=${encodeURIComponent(searchQuery.trim())}`
      );
      setGeoResults(results);
      setGeoSearched(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Geocoding lookup failed.");
    } finally {
      setSearching(false);
    }
  }

  function applyGeocode(item: GeocodeResult) {
    setLatitude(item.latitude.toFixed(5));
    setLongitude(item.longitude.toFixed(5));
    setCity(item.city);
    setCountry(item.country);
    setAddressLine(item.display_name.slice(0, 200));
    setGeoResults([]);
  }

  function toggleAsset(asset: string) {
    setCriticalAssets((prev) =>
      prev.includes(asset) ? prev.filter((item) => item !== asset) : [...prev, asset]
    );
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch<PropertyOut>("/properties", {
        method: "POST",
        body: JSON.stringify({
          name,
          building_type: buildingType,
          address_line: addressLine,
          city,
          country,
          latitude: Number(latitude),
          longitude: Number(longitude),
          ground_floor_elevation_m: Number(elevation),
          has_basement: hasBasement,
          drainage_condition: drainageCondition,
          roof_type: roofType,
          backup_power: backupPower,
          critical_assets: criticalAssets,
          occupants_count: Number(occupantsCount) || 0,
        }),
      });
      setShowForm(false);
      setName("");
      await loadProperties();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to register property.");
    } finally {
      setSubmitting(false);
    }
  }

  const parsedLat = Number(latitude);
  const parsedLon = Number(longitude);
  const selectedCoords =
    !Number.isNaN(parsedLat) && !Number.isNaN(parsedLon)
      ? { lat: parsedLat, lon: parsedLon }
      : null;
  const visibleProperties = properties.filter((property) => {
    const query = portfolioQuery.trim().toLowerCase();
    if (!query) return true;
    return [property.name, property.building_type, property.city, property.country, property.address_line]
      .some((value) => value.toLowerCase().includes(query));
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Property Portfolio</h1>
          <p className="text-sm text-slate-600">
            Register commercial facilities, warehouses, shops, schools, or agricultural sites worldwide.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          <Plus className="h-4 w-4" />
          {showForm ? "Close Form" : "Register Property"}
        </button>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>
      ) : null}

      {showForm ? (
        <form onSubmit={handleCreate} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">New Facility Registration</h2>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <label className="block text-xs font-semibold text-slate-700">
              Locate Site via OpenStreetMap Search or Click on Map
            </label>
            <p className="text-[11px] leading-4 text-slate-500">
              Place searches are sent to OpenStreetMap Nominatim. Avoid confidential details;{" "}
              <a href="https://operations.osmfoundation.org/policies/nominatim/" target="_blank" rel="noopener noreferrer" className="font-medium text-emerald-800 underline underline-offset-2">view its usage limits</a>.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setGeoSearched(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void handleGeocode();
                  }
                }}
                placeholder="Search city, district, or street (e.g., Motijheel Dhaka, Manila, Rotterdam)..."
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600"
              />
              <button
                type="button"
                onClick={handleGeocode}
                disabled={searching}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
              >
                <Search className="h-3.5 w-3.5" />
                {searching ? "Searching..." : "Search"}
              </button>
            </div>

            {geoResults.length > 0 ? (
              <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
                {geoResults.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => applyGeocode(item)}
                    className="flex w-full items-center justify-between px-3 py-2 text-left text-xs hover:bg-emerald-50"
                  >
                    <span className="truncate font-medium text-slate-800">{item.display_name}</span>
                    <span className="ml-2 shrink-0 font-mono text-[11px] text-emerald-700">
                      {item.latitude.toFixed(3)}, {item.longitude.toFixed(3)}
                    </span>
                  </button>
                ))}
              </div>
            ) : geoSearched ? (
              <p className="text-xs text-slate-600">
                No matching locations returned. Click directly on the map below or enter latitude/longitude manually.
              </p>
            ) : null}

            <RiskMapCanvas
              heightClass="h-[260px]"
              selectedCoordinates={selectedCoords}
              onSelectCoordinates={(lat, lon) => {
                setLatitude(String(lat));
                setLongitude(String(lon));
              }}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">Property Name</label>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Warehouse A — Cold Chain"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Building Type</label>
              <select
                value={buildingType}
                onChange={(e) => setBuildingType(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="warehouse">Warehouse</option>
                <option value="retail_shop">Retail Shop</option>
                <option value="office">Office</option>
                <option value="apartment_building">Apartment Building</option>
                <option value="factory">Factory</option>
                <option value="school">School</option>
                <option value="farm_facility">Farm Facility</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Country</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Latitude</label>
              <input
                type="number"
                step="any"
                required
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Longitude</label>
              <input
                type="number"
                step="any"
                required
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Floor Elevation (m)</label>
              <input
                type="number"
                step="0.1"
                value={elevation}
                onChange={(e) => setElevation(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Drainage Condition</label>
              <select
                value={drainageCondition}
                onChange={(e) => setDrainageCondition(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="good">Good</option>
                <option value="fair">Fair</option>
                <option value="poor">Poor</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Roof Type</label>
              <select
                value={roofType}
                onChange={(e) => setRoofType(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="concrete">Concrete</option>
                <option value="metal_uninsulated">Metal (Uninsulated)</option>
                <option value="metal_insulated">Metal (Insulated)</option>
                <option value="flat_membrane">Flat Membrane</option>
                <option value="shingle">Shingle</option>
                <option value="tile">Tile</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Occupants / Staff</label>
              <input
                type="number"
                min="0"
                value={occupantsCount}
                onChange={(e) => setOccupantsCount(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 text-xs font-medium text-slate-700">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={hasBasement}
                onChange={(e) => setHasBasement(e.target.checked)}
              />
              Has Basement / Sub-grade Level
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={backupPower}
                onChange={(e) => setBackupPower(e.target.checked)}
              />
              Backup Power Available (Generator / Battery)
            </label>
          </div>

          <div>
            <div className="mb-1.5 text-xs font-semibold text-slate-700">Vulnerable Assets On-Site</div>
            <div className="flex flex-wrap gap-2">
              {ASSET_OPTIONS.map((asset) => {
                const active = criticalAssets.includes(asset);
                return (
                  <button
                    key={asset}
                    type="button"
                    onClick={() => toggleAsset(asset)}
                    className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "border-[#245D4D] bg-[#EEF6F1] text-[#0B302A]"
                        : "border-[#DFE7E0] bg-white text-[#64736B] hover:border-[#BBD8C4]"
                    }`}
                  >
                    {asset.replace(/_/g, " ")}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            {submitting ? "Saving..." : "Save Property"}
          </button>
        </form>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3">
        <label className="relative min-w-[240px] flex-1">
          <span className="sr-only">Search properties</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={portfolioQuery}
            onChange={(event) => setPortfolioQuery(event.target.value)}
            placeholder="Search by property, city, or building type"
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
          />
        </label>
        <span className="text-xs text-slate-500">{visibleProperties.length} of {properties.length} properties</span>
      </div>

      {visibleProperties.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <Building2 className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-800">{properties.length ? "No matching properties" : "Your portfolio is ready to begin"}</p>
          <p className="mt-1 text-xs text-slate-500">{properties.length ? "Try a different search term." : "Register a facility to start organizing site context and resilience work."}</p>
        </div>
      ) : (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleProperties.map((prop) => (
          <Link
            key={prop.id}
            href={`/dashboard/properties/${prop.id}`}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-400"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-slate-900">{prop.name}</h3>
                {prop.latest_assessment ? (
                  <RiskBadge
                    tier={prop.latest_assessment.overall_tier}
                    score={prop.latest_assessment.overall_score}
                  />
                ) : (
                  <RiskBadge tier="unassessed" />
                )}
              </div>
              <div className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5" />
                {[prop.city, prop.country].filter(Boolean).join(", ") ||
                  `${prop.latitude.toFixed(3)}, ${prop.longitude.toFixed(3)}`}
              </div>
              <div className="mt-3 text-xs capitalize text-slate-600">
                {prop.building_type.replace("_", " ")} &middot; Elevation {prop.ground_floor_elevation_m}m &middot; Drainage{" "}
                {prop.drainage_condition}
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
              <span className="text-slate-500">{prop.open_actions_count} open actions</span>
              <span className="font-semibold text-emerald-700">Inspect &rarr;</span>
            </div>
          </Link>
        ))}
      </div>
      )}
    </div>
  );
}
