import { and, desc, eq, inArray, ne } from "drizzle-orm";
import { db } from "@db/index.ts";
import { actions, assessments, findings, observations, properties } from "@db/schema.ts";
import { fetchEnvironmentalBundle } from "@/lib/server/ingestion";
import { computeDueDate, generateRecommendations } from "@/lib/server/recommendations";
import { computeHazardScores } from "@/lib/server/scoring";
import {
  enforceRateLimit,
  getCurrentContext,
  getOrgPropertyOr404,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { newId, serializeAssessmentRow } from "@/lib/server/store";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await getCurrentContext(req);
    const { id } = await context.params;
    const prop = await getOrgPropertyOr404(id, ctx.organization.id);

    const rows = await db
      .select()
      .from(assessments)
      .where(eq(assessments.propertyId, prop.id))
      .orderBy(desc(assessments.assessedAt))
      .limit(20);

    const assessmentIds = rows.map((r) => r.id);
    const obsRows =
      assessmentIds.length > 0
        ? await db
            .select()
            .from(observations)
            .where(inArray(observations.assessmentId, assessmentIds))
        : [];

    const obsByAssessment = new Map<string, typeof obsRows>();
    for (const o of obsRows) {
      const list = obsByAssessment.get(o.assessmentId) || [];
      list.push(o);
      obsByAssessment.set(o.assessmentId, list);
    }

    return jsonResponse(rows.map((row) => serializeAssessmentRow(row, obsByAssessment.get(row.id) || [])));
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    enforceRateLimit("run_assessment", req, 20);
    const ctx = await requireRoles(req, "owner", "admin", "manager");
    const { id } = await context.params;
    const prop = await getOrgPropertyOr404(id, ctx.organization.id);

    const bundle = await fetchEnvironmentalBundle(prop.latitude, prop.longitude);
    const scores = computeHazardScores(bundle, {
      ground_floor_elevation_m: prop.groundFloorElevationM,
      has_basement: prop.hasBasement,
      drainage_condition: prop.drainageCondition,
      roof_type: prop.roofType,
      backup_power: prop.backupPower,
    });

    const now = new Date();
    const assessmentId = newId();

    const [assessment] = await db
      .insert(assessments)
      .values({
        id: assessmentId,
        organizationId: prop.organizationId,
        propertyId: prop.id,
        assessedAt: now,
        engineVersion: "kivora-engine-v0.1",
        overallScore: scores.overall_score,
        overallTier: scores.overall_tier,
        floodScore: scores.flood_score,
        floodTier: scores.flood_tier,
        heatScore: scores.heat_score,
        heatTier: scores.heat_tier,
        stormScore: scores.storm_score,
        stormTier: scores.storm_tier,
        droughtScore: scores.drought_score,
        droughtTier: scores.drought_tier,
        confidenceLevel: scores.confidence_level,
        summary: scores.summary,
        uncertaintyNotes: scores.uncertainty_notes,
        forecastSeries: bundle.forecast_series,
        nearbyContext: bundle.nearby_context,
      })
      .returning();

    const insertedObs =
      bundle.observations.length > 0
        ? await db
            .insert(observations)
            .values(
              bundle.observations.map((obs) => ({
                id: obs.id,
                assessmentId: assessment.id,
                providerName: obs.provider_name,
                providerUrl: obs.provider_url,
                license: obs.license,
                dataCategory: obs.data_category,
                metricName: obs.metric_name,
                metricValue: obs.metric_value,
                metricUnit: obs.metric_unit,
                observedAt: obs.observed_at,
                fetchedAt: obs.fetched_at,
                qualityStatus: obs.quality_status,
                rawNotes: obs.raw_notes,
              }))
            )
            .returning()
        : [];

    const existingOpenActions = await db
      .select({ title: actions.title })
      .from(actions)
      .where(and(eq(actions.propertyId, prop.id), ne(actions.status, "completed")));
    const existingOpenTitles = new Set(existingOpenActions.map((a) => a.title));

    const recs = generateRecommendations(scores, {
      building_type: prop.buildingType,
      has_basement: prop.hasBasement,
      ground_floor_elevation_m: prop.groundFloorElevationM,
      drainage_condition: prop.drainageCondition,
      backup_power: prop.backupPower,
      critical_assets: prop.criticalAssets || [],
      roof_type: prop.roofType,
    });

    const newActionRows = recs
      .filter((rec) => !existingOpenTitles.has(rec.title))
      .map((rec) => ({
        id: newId(),
        organizationId: prop.organizationId,
        propertyId: prop.id,
        assessmentId: assessment.id,
        title: rec.title,
        description: rec.description,
        hazardCategory: rec.hazard_category,
        priority: rec.priority,
        status: "open",
        estimatedCostMin: rec.estimated_cost_min,
        estimatedCostMax: rec.estimated_cost_max,
        currencyCode: ctx.organization.currencyCode,
        dueDate: computeDueDate(rec.due_in_days),
        assignedToUserId: null,
        evidenceNotes: "",
        sourceReference: rec.source_reference,
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      }));

    if (newActionRows.length > 0) {
      await db.insert(actions).values(newActionRows);
    }

    const existingFindings = await db
      .select({ title: findings.title })
      .from(findings)
      .where(and(eq(findings.propertyId, prop.id), ne(findings.status, "mitigated")));
    const existingFindingTitles = new Set(existingFindings.map((f) => f.title));

    const hazardFindings = [
      {
        key: "flood",
        tier: scores.flood_tier,
        score: scores.flood_score,
        label: "Flood exposure threshold exceeded",
      },
      {
        key: "heat",
        tier: scores.heat_tier,
        score: scores.heat_score,
        label: "Extreme heat stress indicator elevated",
      },
      {
        key: "storm",
        tier: scores.storm_tier,
        score: scores.storm_score,
        label: "Storm and wind gust exposure elevated",
      },
      {
        key: "drought",
        tier: scores.drought_tier,
        score: scores.drought_score,
        label: "Drought / moisture deficit indicator elevated",
      },
    ];

    const newFindingsRows = hazardFindings
      .filter((hf) => (hf.tier === "high" || hf.tier === "elevated") && !existingFindingTitles.has(hf.label))
      .map((hf) => ({
        id: newId(),
        organizationId: prop.organizationId,
        propertyId: prop.id,
        assessmentId: assessment.id,
        title: hf.label,
        description: `Live telemetry and facility profile yielded a ${hf.tier} indicator (${hf.score.toFixed(1)}/100) for ${hf.key}.`,
        hazardCategory: hf.key,
        severity: hf.tier === "high" ? "high" : "medium",
        status: "open",
        evidenceSource: "Open-Meteo / GloFAS / Facility Vulnerability Model",
        linkedActionId: null,
        createdAt: now,
        updatedAt: now,
      }));

    if (newFindingsRows.length > 0) {
      await db.insert(findings).values(newFindingsRows);
    }

    await db
      .update(properties)
      .set({ updatedAt: now })
      .where(eq(properties.id, prop.id));

    await recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "assessment.executed",
      resourceType: "risk_assessment",
      resourceId: assessment.id,
      req,
      metadata: {
        property_id: prop.id,
        overall_score: assessment.overallScore,
        confidence: assessment.confidenceLevel,
      },
    });

    return jsonResponse(serializeAssessmentRow(assessment, insertedObs), 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
