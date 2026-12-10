import crypto from "node:crypto";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@db/index.ts";
import {
  assessments,
  observations,
  organizationSettings,
  properties,
  actions,
} from "@db/schema.ts";
import type {
  ActionOut,
  ForecastDayPoint,
  LatestRiskBrief,
  ObservationOut,
  OrganizationSettingsOut,
  PropertyOut,
  RiskAssessmentOut,
} from "@/lib/types";

export const ASSESSMENT_DISCLAIMER =
  "Analytical environmental indicators only. Not a replacement for official " +
  "government emergency warnings or licensed engineering surveys.";

export function newId(): string {
  return crypto.randomUUID();
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function toIso(value: Date | string | null | undefined): string {
  if (!value) return nowIso();
  return value instanceof Date ? value.toISOString() : value;
}

export function toNullableIso(value: Date | string | null | undefined): string | null {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : value;
}

export function slugifyOrgName(name: string): string {
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "org";
  return `${base.slice(0, 48)}-${crypto.randomBytes(3).toString("hex")}`;
}

export type DbUser = typeof import("@db/schema.ts").users.$inferSelect;
export type DbOrganization = typeof import("@db/schema.ts").organizations.$inferSelect;
export type DbMembership = typeof import("@db/schema.ts").memberships.$inferSelect;
export type DbProperty = typeof properties.$inferSelect;
export type DbAssessment = typeof assessments.$inferSelect;
export type DbObservation = typeof observations.$inferSelect;
export type DbAction = typeof actions.$inferSelect;
export type ObservationRecord = ObservationOut & { assessment_id?: string };

export async function getLatestAssessmentForProperty(
  propertyId: string
): Promise<DbAssessment | null> {
  const rows = await db
    .select()
    .from(assessments)
    .where(eq(assessments.propertyId, propertyId))
    .orderBy(desc(assessments.assessedAt))
    .limit(1);
  return rows[0] ?? null;
}

export function serializePropertyRow(
  prop: DbProperty,
  latest: DbAssessment | null,
  propActions: Pick<DbAction, "status">[]
): PropertyOut {
  const openCount = propActions.filter((a) => a.status !== "completed").length;
  const doneCount = propActions.filter((a) => a.status === "completed").length;

  const brief: LatestRiskBrief | null = latest
    ? {
        id: latest.id,
        assessed_at: toIso(latest.assessedAt),
        overall_score: latest.overallScore,
        overall_tier: latest.overallTier,
        flood_score: latest.floodScore,
        heat_score: latest.heatScore,
        storm_score: latest.stormScore,
        drought_score: latest.droughtScore,
        flood_tier: latest.floodTier,
        heat_tier: latest.heatTier,
        storm_tier: latest.stormTier,
        drought_tier: latest.droughtTier,
        confidence_level: latest.confidenceLevel,
      }
    : null;

  return {
    id: prop.id,
    organization_id: prop.organizationId,
    name: prop.name,
    building_type: prop.buildingType,
    address_line: prop.addressLine,
    city: prop.city,
    country: prop.country,
    latitude: prop.latitude,
    longitude: prop.longitude,
    floor_area_sqm: prop.floorAreaSqm ?? null,
    ground_floor_elevation_m: prop.groundFloorElevationM,
    has_basement: prop.hasBasement,
    roof_type: prop.roofType,
    drainage_condition: prop.drainageCondition,
    backup_power: prop.backupPower,
    critical_assets: prop.criticalAssets || [],
    occupants_count: prop.occupantsCount,
    notes: prop.notes,
    created_at: toIso(prop.createdAt),
    updated_at: toIso(prop.updatedAt),
    latest_assessment: brief,
    open_actions_count: openCount,
    completed_actions_count: doneCount,
  };
}

export function serializeObservationRow(row: DbObservation): ObservationOut {
  return {
    id: row.id,
    provider_name: row.providerName,
    provider_url: row.providerUrl,
    license: row.license,
    data_category: row.dataCategory,
    metric_name: row.metricName,
    metric_value: row.metricValue,
    metric_unit: row.metricUnit,
    observed_at: row.observedAt,
    fetched_at: row.fetchedAt,
    quality_status: row.qualityStatus,
    raw_notes: row.rawNotes,
  };
}

export function serializeAssessmentRow(
  assessment: DbAssessment,
  obsRows: DbObservation[]
): RiskAssessmentOut {
  return {
    id: assessment.id,
    organization_id: assessment.organizationId,
    property_id: assessment.propertyId,
    assessed_at: toIso(assessment.assessedAt),
    engine_version: assessment.engineVersion,
    overall_score: assessment.overallScore,
    overall_tier: assessment.overallTier,
    flood_score: assessment.floodScore,
    flood_tier: assessment.floodTier,
    heat_score: assessment.heatScore,
    heat_tier: assessment.heatTier,
    storm_score: assessment.stormScore,
    storm_tier: assessment.stormTier,
    drought_score: assessment.droughtScore,
    drought_tier: assessment.droughtTier,
    confidence_level: assessment.confidenceLevel,
    summary: assessment.summary,
    uncertainty_notes: assessment.uncertaintyNotes || [],
    forecast_series: (assessment.forecastSeries || []) as ForecastDayPoint[],
    nearby_context: assessment.nearbyContext || { status: "ok" },
    observations: obsRows.map(serializeObservationRow),
    disclaimer: ASSESSMENT_DISCLAIMER,
  };
}

export function serializeActionRow(item: DbAction, propertyName: string): ActionOut {
  return {
    id: item.id,
    organization_id: item.organizationId,
    property_id: item.propertyId,
    property_name: propertyName,
    assessment_id: item.assessmentId ?? null,
    title: item.title,
    description: item.description,
    hazard_category: item.hazardCategory,
    priority: item.priority,
    status: item.status,
    estimated_cost_min: item.estimatedCostMin,
    estimated_cost_max: item.estimatedCostMax,
    currency_code: item.currencyCode,
    due_date: item.dueDate ?? null,
    assigned_to_user_id: item.assignedToUserId ?? null,
    evidence_notes: item.evidenceNotes,
    source_reference: item.sourceReference,
    completed_at: toNullableIso(item.completedAt),
    created_at: toIso(item.createdAt),
    updated_at: toIso(item.updatedAt),
  };
}

export async function getOrCreateOrgSettings(
  org: DbOrganization
): Promise<OrganizationSettingsOut> {
  const existing = await db
    .select()
    .from(organizationSettings)
    .where(eq(organizationSettings.organizationId, org.id))
    .limit(1);

  let settings = existing[0];
  if (!settings) {
    const inserted = await db
      .insert(organizationSettings)
      .values({
        organizationId: org.id,
        timezone: "UTC",
        measurementSystem: "metric",
        retentionDays: 730,
        emailAlertsEnabled: true,
        inspectionReminderDays: 14,
        updatedAt: new Date(),
      })
      .onConflictDoNothing()
      .returning();
    settings =
      inserted[0] ??
      (
        await db
          .select()
          .from(organizationSettings)
          .where(eq(organizationSettings.organizationId, org.id))
          .limit(1)
      )[0];
  }

  return {
    organization_id: org.id,
    name: org.name,
    industry: org.industry,
    country_code: org.countryCode,
    currency_code: org.currencyCode,
    timezone: settings.timezone,
    measurement_system: settings.measurementSystem as "metric" | "imperial",
    retention_days: settings.retentionDays,
    email_alerts_enabled: settings.emailAlertsEnabled,
    inspection_reminder_days: settings.inspectionReminderDays,
    updated_at: toIso(settings.updatedAt),
  };
}

export async function getPropertyByIdForOrg(
  propertyId: string,
  organizationId: string
): Promise<DbProperty | null> {
  const rows = await db
    .select()
    .from(properties)
    .where(and(eq(properties.id, propertyId), eq(properties.organizationId, organizationId)))
    .limit(1);
  return rows[0] ?? null;
}
