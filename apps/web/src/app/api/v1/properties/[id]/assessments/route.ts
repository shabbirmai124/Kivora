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
import { getStore, newId, nowIso, saveStore, serializeAssessment } from "@/lib/server/store";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = getCurrentContext(req);
    const { id } = await context.params;
    const prop = getOrgPropertyOr404(id, ctx.organization.id);
    const store = getStore();
    const rows = store.assessments
      .filter((a) => a.property_id === prop.id)
      .sort((a, b) => b.assessed_at.localeCompare(a.assessed_at))
      .slice(0, 20);
    return jsonResponse(rows.map((row) => serializeAssessment(store, row)));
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
    const ctx = requireRoles(req, "owner", "admin", "manager");
    const { id } = await context.params;
    const prop = getOrgPropertyOr404(id, ctx.organization.id);

    const bundle = await fetchEnvironmentalBundle(prop.latitude, prop.longitude);
    const scores = computeHazardScores(bundle, {
      ground_floor_elevation_m: prop.ground_floor_elevation_m,
      has_basement: prop.has_basement,
      drainage_condition: prop.drainage_condition,
      roof_type: prop.roof_type,
      backup_power: prop.backup_power,
    });

    const store = getStore();
    const now = nowIso();
    const assessment = {
      id: newId(),
      organization_id: prop.organization_id,
      property_id: prop.id,
      assessed_at: now,
      engine_version: "kivora-engine-v0.1",
      overall_score: scores.overall_score,
      overall_tier: scores.overall_tier,
      flood_score: scores.flood_score,
      flood_tier: scores.flood_tier,
      heat_score: scores.heat_score,
      heat_tier: scores.heat_tier,
      storm_score: scores.storm_score,
      storm_tier: scores.storm_tier,
      drought_score: scores.drought_score,
      drought_tier: scores.drought_tier,
      confidence_level: scores.confidence_level,
      summary: scores.summary,
      uncertainty_notes: scores.uncertainty_notes,
      forecast_series: bundle.forecast_series,
      nearby_context: bundle.nearby_context,
    };

    store.assessments.push(assessment);
    for (const obs of bundle.observations) {
      store.observations.push({
        ...obs,
        assessment_id: assessment.id,
      });
    }

    const existingOpenTitles = new Set(
      store.actions
        .filter((a) => a.property_id === prop.id && a.status !== "completed")
        .map((a) => a.title)
    );

    const recs = generateRecommendations(scores, {
      building_type: prop.building_type,
      has_basement: prop.has_basement,
      ground_floor_elevation_m: prop.ground_floor_elevation_m,
      drainage_condition: prop.drainage_condition,
      backup_power: prop.backup_power,
      critical_assets: prop.critical_assets || [],
      roof_type: prop.roof_type,
    });

    for (const rec of recs) {
      if (existingOpenTitles.has(rec.title)) continue;
      store.actions.push({
        id: newId(),
        organization_id: prop.organization_id,
        property_id: prop.id,
        assessment_id: assessment.id,
        title: rec.title,
        description: rec.description,
        hazard_category: rec.hazard_category,
        priority: rec.priority,
        status: "open",
        estimated_cost_min: rec.estimated_cost_min,
        estimated_cost_max: rec.estimated_cost_max,
        currency_code: ctx.organization.currency_code,
        due_date: computeDueDate(rec.due_in_days),
        assigned_to_user_id: null,
        evidence_notes: "",
        source_reference: rec.source_reference,
        completed_at: null,
        created_at: now,
        updated_at: now,
      });
    }

    const existingFindingTitles = new Set(
      store.findings
        .filter((f) => f.property_id === prop.id && f.status !== "mitigated")
        .map((f) => f.title)
    );
    const hazardFindings: Array<{ key: string; tier: string; score: number; label: string }> = [
      { key: "flood", tier: scores.flood_tier, score: scores.flood_score, label: "Flood exposure threshold exceeded" },
      { key: "heat", tier: scores.heat_tier, score: scores.heat_score, label: "Extreme heat stress indicator elevated" },
      { key: "storm", tier: scores.storm_tier, score: scores.storm_score, label: "Storm and wind gust exposure elevated" },
      { key: "drought", tier: scores.drought_tier, score: scores.drought_score, label: "Drought / moisture deficit indicator elevated" },
    ];
    for (const hf of hazardFindings) {
      if ((hf.tier === "high" || hf.tier === "elevated") && !existingFindingTitles.has(hf.label)) {
        store.findings.push({
          id: newId(),
          organization_id: prop.organization_id,
          property_id: prop.id,
          assessment_id: assessment.id,
          title: hf.label,
          description: `Live telemetry and facility profile yielded a ${hf.tier} indicator (${hf.score.toFixed(1)}/100) for ${hf.key}.`,
          hazard_category: hf.key,
          severity: hf.tier === "high" ? "high" : "medium",
          status: "open",
          evidence_source: "Open-Meteo / GloFAS / Facility Vulnerability Model",
          linked_action_id: null,
          created_at: now,
          updated_at: now,
        });
      }
    }

    prop.updated_at = now;
    saveStore();

    recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "assessment.executed",
      resourceType: "risk_assessment",
      resourceId: assessment.id,
      req,
      metadata: {
        property_id: prop.id,
        overall_score: assessment.overall_score,
        confidence: assessment.confidence_level,
      },
    });

    return jsonResponse(serializeAssessment(store, assessment), 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
