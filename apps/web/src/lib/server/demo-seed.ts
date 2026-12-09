import { hashPassword } from "./security";
import { getStore, newId, nowIso, saveStore } from "./store";

export const DEMO_EMAIL = "demo@kivora.example";

function isoDaysOffset(days: number): string {
  return new Date(Date.now() + days * 86400_000).toISOString();
}

function makeForecastSeries(baseTemp: number, basePrecip: number, baseWind: number) {
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(Date.now() + i * 86400_000).toISOString().slice(0, 10);
    return {
      date,
      temp_max_c: Number((baseTemp + Math.sin(i * 0.9) * 2.4).toFixed(1)),
      temp_min_c: Number((baseTemp - 7.5 + Math.cos(i * 0.7) * 1.5).toFixed(1)),
      precipitation_mm: Number(Math.max(0, basePrecip * (0.6 + ((i * 3) % 5) * 0.25)).toFixed(1)),
      wind_gusts_kmh: Number((baseWind + ((i * 7) % 14)).toFixed(1)),
    };
  });
}

export function ensureDemoWorkspace() {
  const store = getStore();
  let user = store.users.find((u) => u.email === DEMO_EMAIL);
  if (user) {
    const membership = store.memberships.find((m) => m.user_id === user!.id);
    const org = membership
      ? store.organizations.find((o) => o.id === membership.organization_id)
      : undefined;
    if (membership && org) {
      return { user, membership, org };
    }
  }

  const now = nowIso();
  const userId = newId();
  const orgId = newId();
  const membershipId = newId();

  user = {
    id: userId,
    email: DEMO_EMAIL,
    full_name: "Amina Rahman",
    password_hash: hashPassword("KivoraDemoPass2026!"),
    is_active: true,
    created_at: now,
  };

  const org = {
    id: orgId,
    name: "Delta Cold Storage & Logistics (Demo)",
    slug: `delta-cold-demo-${orgId.slice(0, 6)}`,
    industry: "logistics",
    country_code: "BD",
    currency_code: "USD",
    plan_tier: "pilot",
    created_at: now,
  };

  const membership = {
    id: membershipId,
    user_id: userId,
    organization_id: orgId,
    role: "owner" as const,
    created_at: now,
  };

  store.users.push(user);
  store.organizations.push(org);
  store.memberships.push(membership);

  const prop1Id = newId();
  const prop2Id = newId();
  const prop3Id = newId();

  const properties = [
    {
      id: prop1Id,
      organization_id: orgId,
      name: "Dhaka Central Cold Hub",
      building_type: "warehouse",
      address_line: "14 Tejgaon Industrial Zone",
      city: "Dhaka",
      country: "Bangladesh",
      latitude: 23.7644,
      longitude: 90.4023,
      floor_area_sqm: 4200,
      ground_floor_elevation_m: 0.4,
      has_basement: false,
      roof_type: "metal_uninsulated",
      drainage_condition: "poor",
      backup_power: true,
      critical_assets: ["cold_storage", "electrical_panels", "ground_inventory"],
      occupants_count: 68,
      notes: "Primary regional cold-chain facility near low-lying stormwater trunk.",
      created_at: isoDaysOffset(-30),
      updated_at: isoDaysOffset(-1),
    },
    {
      id: prop2Id,
      organization_id: orgId,
      name: "Rotterdam Maasvlakte Depot",
      building_type: "warehouse",
      address_line: "Havennummer 8240",
      city: "Rotterdam",
      country: "Netherlands",
      latitude: 51.9583,
      longitude: 4.0342,
      floor_area_sqm: 7800,
      ground_floor_elevation_m: 2.8,
      has_basement: false,
      roof_type: "metal_insulated",
      drainage_condition: "good",
      backup_power: true,
      critical_assets: ["server_room", "electrical_panels"],
      occupants_count: 92,
      notes: "Coastal port cross-dock subject to North Sea autumn wind gusts.",
      created_at: isoDaysOffset(-25),
      updated_at: isoDaysOffset(-2),
    },
    {
      id: prop3Id,
      organization_id: orgId,
      name: "Houston Gulf Logistics Annex",
      building_type: "factory",
      address_line: "1420 Ship Channel Blvd",
      city: "Houston",
      country: "United States",
      latitude: 29.7405,
      longitude: -95.2177,
      floor_area_sqm: 5600,
      ground_floor_elevation_m: 1.1,
      has_basement: true,
      roof_type: "flat_membrane",
      drainage_condition: "fair",
      backup_power: false,
      critical_assets: ["machinery", "water_supply", "electrical_panels"],
      occupants_count: 54,
      notes: "Backup power upgrade pending; summer cooling demand peaks above 37 C.",
      created_at: isoDaysOffset(-18),
      updated_at: isoDaysOffset(-1),
    },
  ];
  store.properties.push(...properties);

  const a1Id = newId();
  const a2Id = newId();
  const a3Id = newId();

  const assessments = [
    {
      id: a1Id,
      organization_id: orgId,
      property_id: prop1Id,
      assessed_at: isoDaysOffset(-1),
      engine_version: "kivora-engine-v0.1",
      overall_score: 68.4,
      overall_tier: "elevated",
      flood_score: 76.2,
      flood_tier: "high",
      heat_score: 71.8,
      heat_tier: "elevated",
      storm_score: 48.0,
      storm_tier: "moderate",
      drought_score: 29.5,
      drought_tier: "low",
      confidence_level: "high",
      summary:
        "Elevated overall exposure (68.4/100) driven by low ground-floor elevation (0.4m), poor site drainage, and forecast heavy precipitation alongside uninsulated metal roofing.",
      uncertainty_notes: [
        "Municipal stormwater trunk geometry is not included in regional Open-Meteo/GloFAS cells.",
      ],
      forecast_series: makeForecastSeries(34.5, 18.2, 38),
      nearby_context: {
        status: "ok",
        provider: "OpenStreetMap Overpass",
        license: "ODbL",
        emergency_facilities_2km: 4,
        waterways_1500m: 3,
      },
    },
    {
      id: a2Id,
      organization_id: orgId,
      property_id: prop2Id,
      assessed_at: isoDaysOffset(-2),
      engine_version: "kivora-engine-v0.1",
      overall_score: 42.1,
      overall_tier: "moderate",
      flood_score: 34.0,
      flood_tier: "moderate",
      heat_score: 22.4,
      heat_tier: "low",
      storm_score: 66.5,
      storm_tier: "elevated",
      drought_score: 18.0,
      drought_tier: "low",
      confidence_level: "high",
      summary:
        "Moderate overall exposure (42.1/100). Elevated coastal wind-gust corridor balanced by 2.8m grade elevation, good drainage, and backup power.",
      uncertainty_notes: [],
      forecast_series: makeForecastSeries(17.5, 4.6, 62),
      nearby_context: {
        status: "ok",
        provider: "OpenStreetMap Overpass",
        license: "ODbL",
        emergency_facilities_2km: 3,
        waterways_1500m: 5,
      },
    },
    {
      id: a3Id,
      organization_id: orgId,
      property_id: prop3Id,
      assessed_at: isoDaysOffset(-1),
      engine_version: "kivora-engine-v0.1",
      overall_score: 63.8,
      overall_tier: "elevated",
      flood_score: 59.0,
      flood_tier: "elevated",
      heat_score: 78.4,
      heat_tier: "high",
      storm_score: 55.2,
      storm_tier: "elevated",
      drought_score: 41.0,
      drought_tier: "moderate",
      confidence_level: "high",
      summary:
        "Elevated overall exposure (63.8/100) driven by high extreme-heat stress, sub-grade basement level, and absence of standby generator capacity.",
      uncertainty_notes: [],
      forecast_series: makeForecastSeries(37.2, 6.4, 49),
      nearby_context: {
        status: "ok",
        provider: "OpenStreetMap Overpass",
        license: "ODbL",
        emergency_facilities_2km: 2,
        waterways_1500m: 2,
      },
    },
  ];
  store.assessments.push(...assessments);

  const obsRows = [
    {
      id: newId(),
      assessment_id: a1Id,
      provider_name: "Open-Meteo Weather Forecast",
      provider_url: "https://api.open-meteo.com/v1/forecast",
      license: "CC BY 4.0 (Open-Meteo)",
      data_category: "forecast",
      metric_name: "forecast_7d_precipitation_mm",
      metric_value: 112.4,
      metric_unit: "mm",
      observed_at: now,
      fetched_at: now,
      quality_status: "ok",
      raw_notes: "7-day cumulative forecast precipitation",
    },
    {
      id: newId(),
      assessment_id: a1Id,
      provider_name: "Open-Meteo GloFAS Flood API",
      provider_url: "https://flood-api.open-meteo.com/v1/flood",
      license: "CC BY 4.0 (Open-Meteo)",
      data_category: "modeled_indicator",
      metric_name: "glofas_peak_river_discharge_m3s",
      metric_value: 418.6,
      metric_unit: "m³/s",
      observed_at: now,
      fetched_at: now,
      quality_status: "ok",
      raw_notes: "GloFAS 7-day peak modeled river discharge",
    },
    {
      id: newId(),
      assessment_id: a2Id,
      provider_name: "Open-Meteo Weather Forecast",
      provider_url: "https://api.open-meteo.com/v1/forecast",
      license: "CC BY 4.0 (Open-Meteo)",
      data_category: "forecast",
      metric_name: "forecast_peak_wind_gust_kmh",
      metric_value: 74.2,
      metric_unit: "km/h",
      observed_at: now,
      fetched_at: now,
      quality_status: "ok",
      raw_notes: "Peak 7-day 10m wind gusts",
    },
    {
      id: newId(),
      assessment_id: a3Id,
      provider_name: "Open-Meteo Weather Forecast",
      provider_url: "https://api.open-meteo.com/v1/forecast",
      license: "CC BY 4.0 (Open-Meteo)",
      data_category: "forecast",
      metric_name: "forecast_peak_temp_max_c",
      metric_value: 38.9,
      metric_unit: "°C",
      observed_at: now,
      fetched_at: now,
      quality_status: "ok",
      raw_notes: "Peak 7-day daily maximum temperature",
    },
  ];
  store.observations.push(...obsRows);

  const act1Id = newId();
  const actions = [
    {
      id: act1Id,
      organization_id: orgId,
      property_id: prop1Id,
      assessment_id: a1Id,
      title: "Install flood barriers and backflow check valves on Bay 1–4 loading docks",
      description: "Protect ground-level cold-chain intake bays against flash runoff and backflow.",
      hazard_category: "flood",
      priority: "critical",
      status: "in_progress",
      estimated_cost_min: 1800,
      estimated_cost_max: 3600,
      currency_code: "USD",
      due_date: isoDaysOffset(5),
      assigned_to_user_id: userId,
      evidence_notes: "Vendor bracket survey completed.",
      source_reference: "FEMA P-1019 Commercial Flood Protection",
      completed_at: null,
      created_at: isoDaysOffset(-5),
      updated_at: now,
    },
    {
      id: newId(),
      organization_id: orgId,
      property_id: prop1Id,
      assessment_id: a1Id,
      title: "Apply high-albedo reflective roof coating over uninsulated metal deck",
      description: "Reduce peak interior thermal gain on cold storage condensers.",
      hazard_category: "heat",
      priority: "high",
      status: "open",
      estimated_cost_min: 2400,
      estimated_cost_max: 4800,
      currency_code: "USD",
      due_date: isoDaysOffset(14),
      assigned_to_user_id: null,
      evidence_notes: "",
      source_reference: "WHO Workplace Heat Stress Guidance",
      completed_at: null,
      created_at: isoDaysOffset(-3),
      updated_at: now,
    },
    {
      id: newId(),
      organization_id: orgId,
      property_id: prop2Id,
      assessment_id: a2Id,
      title: "Inspect and torque-verify roll-up bay door wind locks",
      description: "Prepare cross-dock doors for peak coastal storm gusts > 70 km/h.",
      hazard_category: "storm",
      priority: "high",
      status: "completed",
      estimated_cost_min: 400,
      estimated_cost_max: 900,
      currency_code: "USD",
      due_date: isoDaysOffset(-4),
      assigned_to_user_id: userId,
      evidence_notes: "All 12 dock door wind braces certified.",
      source_reference: "Ready.gov Severe Wind Checklist",
      completed_at: isoDaysOffset(-3),
      created_at: isoDaysOffset(-10),
      updated_at: isoDaysOffset(-3),
    },
    {
      id: newId(),
      organization_id: orgId,
      property_id: prop3Id,
      assessment_id: a3Id,
      title: "Commission portable 180kVA standby generator hookup for HVAC chillers",
      description: "Eliminate single point of outage during summer grid brownouts.",
      hazard_category: "heat",
      priority: "critical",
      status: "open",
      estimated_cost_min: 5500,
      estimated_cost_max: 9200,
      currency_code: "USD",
      due_date: isoDaysOffset(-2),
      assigned_to_user_id: null,
      evidence_notes: "",
      source_reference: "ISO 22301 Business Continuity",
      completed_at: null,
      created_at: isoDaysOffset(-9),
      updated_at: now,
    },
  ];
  store.actions.push(...actions);

  const asset1Id = newId();
  const asset2Id = newId();
  const asset3Id = newId();
  store.assets.push(
    {
      id: asset1Id,
      organization_id: orgId,
      property_id: prop1Id,
      name: "250kVA Standby Diesel Generator",
      category: "power_backup",
      criticality: "critical",
      status: "operational",
      location_zone: "North Exterior Pad (+1.2m)",
      last_serviced_at: isoDaysOffset(-20),
      notes: "Elevated concrete plinth installed.",
      created_at: isoDaysOffset(-20),
      updated_at: now,
    },
    {
      id: asset2Id,
      organization_id: orgId,
      property_id: prop1Id,
      name: "Dock Trench Sump Pump Station",
      category: "drainage_pump",
      criticality: "high",
      status: "attention_needed",
      location_zone: "Loading Bay 2",
      last_serviced_at: isoDaysOffset(-60),
      notes: "Float switch requires cleaning before peak monsoon.",
      created_at: isoDaysOffset(-20),
      updated_at: now,
    },
    {
      id: asset3Id,
      organization_id: orgId,
      property_id: prop3Id,
      name: "Basement Main Switchgear Panel",
      category: "power_backup",
      criticality: "critical",
      status: "operational",
      location_zone: "Sub-grade Vault B1",
      last_serviced_at: isoDaysOffset(-15),
      notes: "Water sensor alarm active.",
      created_at: isoDaysOffset(-15),
      updated_at: now,
    }
  );

  store.findings.push(
    {
      id: newId(),
      organization_id: orgId,
      property_id: prop1Id,
      assessment_id: a1Id,
      title: "Flood exposure threshold exceeded",
      description: "Live telemetry and 0.4m elevation yielded High flood exposure (76.2/100).",
      hazard_category: "flood",
      severity: "high",
      status: "reviewed",
      evidence_source: "Open-Meteo / GloFAS / Facility Vulnerability Model",
      linked_action_id: act1Id,
      created_at: isoDaysOffset(-1),
      updated_at: now,
    },
    {
      id: newId(),
      organization_id: orgId,
      property_id: prop3Id,
      assessment_id: a3Id,
      title: "Extreme heat stress indicator elevated",
      description: "Peak forecast temperature 38.9 °C without backup chiller power.",
      hazard_category: "heat",
      severity: "high",
      status: "open",
      evidence_source: "Open-Meteo Forecast / Facility Vulnerability Model",
      linked_action_id: null,
      created_at: isoDaysOffset(-1),
      updated_at: now,
    }
  );

  store.inspections.push(
    {
      id: newId(),
      organization_id: orgId,
      property_id: prop1Id,
      inspector_user_id: userId,
      status: "scheduled",
      findings: "Verify sump float switches and clear perimeter storm grates before monsoon peak.",
      inspected_at: null,
      next_due_at: isoDaysOffset(4),
      created_at: isoDaysOffset(-3),
    },
    {
      id: newId(),
      organization_id: orgId,
      property_id: prop2Id,
      inspector_user_id: userId,
      status: "completed",
      findings: "All coastal storm shutters and roof tie-downs passed seasonal check.",
      inspected_at: isoDaysOffset(-4),
      next_due_at: isoDaysOffset(85),
      created_at: isoDaysOffset(-12),
    }
  );

  store.maintenanceRecords.push(
    {
      id: newId(),
      organization_id: orgId,
      property_id: prop1Id,
      asset_id: asset2Id,
      title: "Clean loading dock trench drains & test sump pump",
      interval_days: 30,
      status: "overdue",
      assigned_to_name: "Dhaka Site Engineering",
      due_at: isoDaysOffset(-2),
      completed_at: null,
      notes: "Clear silt trap and verify backup battery float relay.",
      created_at: isoDaysOffset(-32),
      updated_at: now,
    },
    {
      id: newId(),
      organization_id: orgId,
      property_id: prop1Id,
      asset_id: asset1Id,
      title: "250kVA generator 30-minute load bank test",
      interval_days: 30,
      status: "scheduled",
      assigned_to_name: "Electrical Reliability Team",
      due_at: isoDaysOffset(9),
      completed_at: null,
      notes: "Verify fuel reserve above 75% and automatic transfer switch timing.",
      created_at: isoDaysOffset(-15),
      updated_at: now,
    }
  );

  saveStore();
  return { user, membership, org };
}
