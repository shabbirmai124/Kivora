import { eq } from "drizzle-orm";
import { db } from "@db/index.ts";
import {
  actions,
  assessments,
  assets,
  findings,
  inspections,
  maintenanceRecords,
  memberships,
  observations,
  organizations,
  properties,
  users,
} from "@db/schema.ts";
import { hashPassword } from "./security";
import { newId, slugifyOrgName } from "./store";

export const DEMO_EMAIL = "demo@kivora.example";

function daysOffsetDate(days: number): Date {
  return new Date(Date.now() + days * 86400_000);
}

function isoDaysOffset(days: number): string {
  return daysOffsetDate(days).toISOString();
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

export async function ensureDemoWorkspace() {
  const existingUserRows = await db
    .select()
    .from(users)
    .where(eq(users.email, DEMO_EMAIL))
    .limit(1);

  if (existingUserRows[0]) {
    const user = existingUserRows[0];
    const memRows = await db
      .select()
      .from(memberships)
      .where(eq(memberships.userId, user.id))
      .limit(1);
    if (memRows[0]) {
      const orgRows = await db
        .select()
        .from(organizations)
        .where(eq(organizations.id, memRows[0].organizationId))
        .limit(1);
      if (orgRows[0]) {
        return { user, membership: memRows[0], org: orgRows[0] };
      }
    }
  }

  const now = new Date();
  const nowStr = now.toISOString();
  const userId = newId();
  const orgId = newId();
  const membershipId = newId();

  const [user] = await db
    .insert(users)
    .values({
      id: userId,
      email: DEMO_EMAIL,
      fullName: "Amina Rahman",
      passwordHash: hashPassword("KivoraDemoPass2026!"),
      isActive: true,
    })
    .returning();

  const [org] = await db
    .insert(organizations)
    .values({
      id: orgId,
      name: "Delta Cold Storage & Logistics (Demo)",
      slug: slugifyOrgName("Delta Cold Storage Demo"),
      industry: "logistics",
      countryCode: "BD",
      currencyCode: "USD",
      planTier: "pilot",
    })
    .returning();

  const [membership] = await db
    .insert(memberships)
    .values({
      id: membershipId,
      userId,
      organizationId: orgId,
      role: "owner",
    })
    .returning();

  const prop1Id = newId();
  const prop2Id = newId();
  const prop3Id = newId();

  await db.insert(properties).values([
    {
      id: prop1Id,
      organizationId: orgId,
      name: "Dhaka Central Cold Hub",
      buildingType: "warehouse",
      addressLine: "14 Tejgaon Industrial Zone",
      city: "Dhaka",
      country: "Bangladesh",
      latitude: 23.7644,
      longitude: 90.4023,
      floorAreaSqm: 4200,
      groundFloorElevationM: 0.4,
      hasBasement: false,
      roofType: "metal_uninsulated",
      drainageCondition: "poor",
      backupPower: true,
      criticalAssets: ["cold_storage", "electrical_panels", "ground_inventory"],
      occupantsCount: 68,
      notes: "Primary regional cold-chain facility near low-lying stormwater trunk.",
      createdAt: daysOffsetDate(-30),
      updatedAt: daysOffsetDate(-1),
    },
    {
      id: prop2Id,
      organizationId: orgId,
      name: "Rotterdam Maasvlakte Depot",
      buildingType: "warehouse",
      addressLine: "Havennummer 8240",
      city: "Rotterdam",
      country: "Netherlands",
      latitude: 51.9583,
      longitude: 4.0342,
      floorAreaSqm: 7800,
      groundFloorElevationM: 2.8,
      hasBasement: false,
      roofType: "metal_insulated",
      drainageCondition: "good",
      backupPower: true,
      criticalAssets: ["server_room", "electrical_panels"],
      occupantsCount: 92,
      notes: "Coastal port cross-dock subject to North Sea autumn wind gusts.",
      createdAt: daysOffsetDate(-25),
      updatedAt: daysOffsetDate(-2),
    },
    {
      id: prop3Id,
      organizationId: orgId,
      name: "Houston Gulf Logistics Annex",
      buildingType: "factory",
      addressLine: "1420 Ship Channel Blvd",
      city: "Houston",
      country: "United States",
      latitude: 29.7405,
      longitude: -95.2177,
      floorAreaSqm: 5600,
      groundFloorElevationM: 1.1,
      hasBasement: true,
      roofType: "flat_membrane",
      drainageCondition: "fair",
      backupPower: false,
      criticalAssets: ["machinery", "water_supply", "electrical_panels"],
      occupantsCount: 54,
      notes: "Backup power upgrade pending; summer cooling demand peaks above 37 C.",
      createdAt: daysOffsetDate(-18),
      updatedAt: daysOffsetDate(-1),
    },
  ]);

  const a1Id = newId();
  const a2Id = newId();
  const a3Id = newId();

  await db.insert(assessments).values([
    {
      id: a1Id,
      organizationId: orgId,
      propertyId: prop1Id,
      assessedAt: daysOffsetDate(-1),
      engineVersion: "kivora-engine-v0.1",
      overallScore: 68.4,
      overallTier: "elevated",
      floodScore: 76.2,
      floodTier: "high",
      heatScore: 71.8,
      heatTier: "elevated",
      stormScore: 48.0,
      stormTier: "moderate",
      droughtScore: 29.5,
      droughtTier: "low",
      confidenceLevel: "high",
      summary:
        "Elevated overall exposure (68.4/100) driven by low ground-floor elevation (0.4m), poor site drainage, and forecast heavy precipitation alongside uninsulated metal roofing.",
      uncertaintyNotes: [
        "Municipal stormwater trunk geometry is not included in regional Open-Meteo/GloFAS cells.",
      ],
      forecastSeries: makeForecastSeries(34.5, 18.2, 38),
      nearbyContext: {
        status: "ok",
        provider: "OpenStreetMap Overpass",
        license: "ODbL",
        emergency_facilities_2km: 4,
        waterways_1500m: 3,
      },
    },
    {
      id: a2Id,
      organizationId: orgId,
      propertyId: prop2Id,
      assessedAt: daysOffsetDate(-2),
      engineVersion: "kivora-engine-v0.1",
      overallScore: 42.1,
      overallTier: "moderate",
      floodScore: 34.0,
      floodTier: "moderate",
      heatScore: 22.4,
      heatTier: "low",
      stormScore: 66.5,
      stormTier: "elevated",
      droughtScore: 18.0,
      droughtTier: "low",
      confidenceLevel: "high",
      summary:
        "Moderate overall exposure (42.1/100). Elevated coastal wind-gust corridor balanced by 2.8m grade elevation, good drainage, and backup power.",
      uncertaintyNotes: [],
      forecastSeries: makeForecastSeries(17.5, 4.6, 62),
      nearbyContext: {
        status: "ok",
        provider: "OpenStreetMap Overpass",
        license: "ODbL",
        emergency_facilities_2km: 3,
        waterways_1500m: 5,
      },
    },
    {
      id: a3Id,
      organizationId: orgId,
      propertyId: prop3Id,
      assessedAt: daysOffsetDate(-1),
      engineVersion: "kivora-engine-v0.1",
      overallScore: 63.8,
      overallTier: "elevated",
      floodScore: 59.0,
      floodTier: "elevated",
      heatScore: 78.4,
      heatTier: "high",
      stormScore: 55.2,
      stormTier: "elevated",
      droughtScore: 41.0,
      droughtTier: "moderate",
      confidenceLevel: "high",
      summary:
        "Elevated overall exposure (63.8/100) driven by high extreme-heat stress, sub-grade basement level, and absence of standby generator capacity.",
      uncertaintyNotes: [],
      forecastSeries: makeForecastSeries(37.2, 6.4, 49),
      nearbyContext: {
        status: "ok",
        provider: "OpenStreetMap Overpass",
        license: "ODbL",
        emergency_facilities_2km: 2,
        waterways_1500m: 2,
      },
    },
  ]);

  await db.insert(observations).values([
    {
      id: newId(),
      assessmentId: a1Id,
      providerName: "Open-Meteo Weather Forecast",
      providerUrl: "https://api.open-meteo.com/v1/forecast",
      license: "CC BY 4.0 (Open-Meteo)",
      dataCategory: "forecast",
      metricName: "forecast_7d_precipitation_mm",
      metricValue: 112.4,
      metricUnit: "mm",
      observedAt: nowStr,
      fetchedAt: nowStr,
      qualityStatus: "ok",
      rawNotes: "7-day cumulative forecast precipitation",
    },
    {
      id: newId(),
      assessmentId: a1Id,
      providerName: "Open-Meteo GloFAS Flood API",
      providerUrl: "https://flood-api.open-meteo.com/v1/flood",
      license: "CC BY 4.0 (Open-Meteo)",
      dataCategory: "modeled_indicator",
      metricName: "glofas_peak_river_discharge_m3s",
      metricValue: 418.6,
      metricUnit: "m³/s",
      observedAt: nowStr,
      fetchedAt: nowStr,
      qualityStatus: "ok",
      rawNotes: "GloFAS 7-day peak modeled river discharge",
    },
    {
      id: newId(),
      assessmentId: a2Id,
      providerName: "Open-Meteo Weather Forecast",
      providerUrl: "https://api.open-meteo.com/v1/forecast",
      license: "CC BY 4.0 (Open-Meteo)",
      dataCategory: "forecast",
      metricName: "forecast_peak_wind_gust_kmh",
      metricValue: 74.2,
      metricUnit: "km/h",
      observedAt: nowStr,
      fetchedAt: nowStr,
      qualityStatus: "ok",
      rawNotes: "Peak 7-day 10m wind gusts",
    },
    {
      id: newId(),
      assessmentId: a3Id,
      providerName: "Open-Meteo Weather Forecast",
      providerUrl: "https://api.open-meteo.com/v1/forecast",
      license: "CC BY 4.0 (Open-Meteo)",
      dataCategory: "forecast",
      metricName: "forecast_peak_temp_max_c",
      metricValue: 38.9,
      metricUnit: "°C",
      observedAt: nowStr,
      fetchedAt: nowStr,
      qualityStatus: "ok",
      rawNotes: "Peak 7-day daily maximum temperature",
    },
  ]);

  const act1Id = newId();
  await db.insert(actions).values([
    {
      id: act1Id,
      organizationId: orgId,
      propertyId: prop1Id,
      assessmentId: a1Id,
      title: "Install flood barriers and backflow check valves on Bay 1–4 loading docks",
      description: "Protect ground-level cold-chain intake bays against flash runoff and backflow.",
      hazardCategory: "flood",
      priority: "critical",
      status: "in_progress",
      estimatedCostMin: 1800,
      estimatedCostMax: 3600,
      currencyCode: "USD",
      dueDate: isoDaysOffset(5),
      assignedToUserId: userId,
      evidenceNotes: "Vendor bracket survey completed.",
      sourceReference: "FEMA P-1019 Commercial Flood Protection",
      completedAt: null,
      createdAt: daysOffsetDate(-5),
      updatedAt: now,
    },
    {
      id: newId(),
      organizationId: orgId,
      propertyId: prop1Id,
      assessmentId: a1Id,
      title: "Apply high-albedo reflective roof coating over uninsulated metal deck",
      description: "Reduce peak interior thermal gain on cold storage condensers.",
      hazardCategory: "heat",
      priority: "high",
      status: "open",
      estimatedCostMin: 2400,
      estimatedCostMax: 4800,
      currencyCode: "USD",
      dueDate: isoDaysOffset(14),
      assignedToUserId: null,
      evidenceNotes: "",
      sourceReference: "WHO Workplace Heat Stress Guidance",
      completedAt: null,
      createdAt: daysOffsetDate(-3),
      updatedAt: now,
    },
    {
      id: newId(),
      organizationId: orgId,
      propertyId: prop2Id,
      assessmentId: a2Id,
      title: "Inspect and torque-verify roll-up bay door wind locks",
      description: "Prepare cross-dock doors for peak coastal storm gusts > 70 km/h.",
      hazardCategory: "storm",
      priority: "high",
      status: "completed",
      estimatedCostMin: 400,
      estimatedCostMax: 900,
      currencyCode: "USD",
      dueDate: isoDaysOffset(-4),
      assignedToUserId: userId,
      evidenceNotes: "All 12 dock door wind braces certified.",
      sourceReference: "Ready.gov Severe Wind Checklist",
      completedAt: daysOffsetDate(-3),
      createdAt: daysOffsetDate(-10),
      updatedAt: daysOffsetDate(-3),
    },
    {
      id: newId(),
      organizationId: orgId,
      propertyId: prop3Id,
      assessmentId: a3Id,
      title: "Commission portable 180kVA standby generator hookup for HVAC chillers",
      description: "Eliminate single point of outage during summer grid brownouts.",
      hazardCategory: "heat",
      priority: "critical",
      status: "open",
      estimatedCostMin: 5500,
      estimatedCostMax: 9200,
      currencyCode: "USD",
      dueDate: isoDaysOffset(-2),
      assignedToUserId: null,
      evidenceNotes: "",
      sourceReference: "ISO 22301 Business Continuity",
      completedAt: null,
      createdAt: daysOffsetDate(-9),
      updatedAt: now,
    },
  ]);

  const asset1Id = newId();
  const asset2Id = newId();
  const asset3Id = newId();
  await db.insert(assets).values([
    {
      id: asset1Id,
      organizationId: orgId,
      propertyId: prop1Id,
      name: "250kVA Standby Diesel Generator",
      category: "power_backup",
      criticality: "critical",
      status: "operational",
      locationZone: "North Exterior Pad (+1.2m)",
      lastServicedAt: isoDaysOffset(-20),
      notes: "Elevated concrete plinth installed.",
      createdAt: daysOffsetDate(-20),
      updatedAt: now,
    },
    {
      id: asset2Id,
      organizationId: orgId,
      propertyId: prop1Id,
      name: "Dock Trench Sump Pump Station",
      category: "drainage_pump",
      criticality: "high",
      status: "attention_needed",
      locationZone: "Loading Bay 2",
      lastServicedAt: isoDaysOffset(-60),
      notes: "Float switch requires cleaning before peak monsoon.",
      createdAt: daysOffsetDate(-20),
      updatedAt: now,
    },
    {
      id: asset3Id,
      organizationId: orgId,
      propertyId: prop3Id,
      name: "Basement Main Switchgear Panel",
      category: "power_backup",
      criticality: "critical",
      status: "operational",
      locationZone: "Sub-grade Vault B1",
      lastServicedAt: isoDaysOffset(-15),
      notes: "Water sensor alarm active.",
      createdAt: daysOffsetDate(-15),
      updatedAt: now,
    },
  ]);

  await db.insert(findings).values([
    {
      id: newId(),
      organizationId: orgId,
      propertyId: prop1Id,
      assessmentId: a1Id,
      title: "Flood exposure threshold exceeded",
      description: "Live telemetry and 0.4m elevation yielded High flood exposure (76.2/100).",
      hazardCategory: "flood",
      severity: "high",
      status: "reviewed",
      evidenceSource: "Open-Meteo / GloFAS / Facility Vulnerability Model",
      linkedActionId: act1Id,
      createdAt: daysOffsetDate(-1),
      updatedAt: now,
    },
    {
      id: newId(),
      organizationId: orgId,
      propertyId: prop3Id,
      assessmentId: a3Id,
      title: "Extreme heat stress indicator elevated",
      description: "Peak forecast temperature 38.9 °C without backup chiller power.",
      hazardCategory: "heat",
      severity: "high",
      status: "open",
      evidenceSource: "Open-Meteo Forecast / Facility Vulnerability Model",
      linkedActionId: null,
      createdAt: daysOffsetDate(-1),
      updatedAt: now,
    },
  ]);

  await db.insert(inspections).values([
    {
      id: newId(),
      organizationId: orgId,
      propertyId: prop1Id,
      inspectorUserId: userId,
      status: "scheduled",
      findings: "Verify sump float switches and clear perimeter storm grates before monsoon peak.",
      inspectedAt: null,
      nextDueAt: isoDaysOffset(4),
      createdAt: daysOffsetDate(-3),
    },
    {
      id: newId(),
      organizationId: orgId,
      propertyId: prop2Id,
      inspectorUserId: userId,
      status: "completed",
      findings: "All coastal storm shutters and roof tie-downs passed seasonal check.",
      inspectedAt: isoDaysOffset(-4),
      nextDueAt: isoDaysOffset(85),
      createdAt: daysOffsetDate(-12),
    },
  ]);

  await db.insert(maintenanceRecords).values([
    {
      id: newId(),
      organizationId: orgId,
      propertyId: prop1Id,
      assetId: asset2Id,
      title: "Clean loading dock trench drains & test sump pump",
      intervalDays: 30,
      status: "overdue",
      assignedToName: "Dhaka Site Engineering",
      dueAt: isoDaysOffset(-2),
      completedAt: null,
      notes: "Clear silt trap and verify backup battery float relay.",
      createdAt: daysOffsetDate(-32),
      updatedAt: now,
    },
    {
      id: newId(),
      organizationId: orgId,
      propertyId: prop1Id,
      assetId: asset1Id,
      title: "250kVA generator 30-minute load bank test",
      intervalDays: 30,
      status: "scheduled",
      assignedToName: "Electrical Reliability Team",
      dueAt: isoDaysOffset(9),
      completedAt: null,
      notes: "Verify fuel reserve above 75% and automatic transfer switch timing.",
      createdAt: daysOffsetDate(-15),
      updatedAt: now,
    },
  ]);

  return { user, membership, org };
}
