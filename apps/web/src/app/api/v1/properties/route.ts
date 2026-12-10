import { desc, eq } from "drizzle-orm";
import { db } from "@db/index.ts";
import { actions, assessments, properties } from "@db/schema.ts";
import {
  ApiRouteError,
  getCurrentContext,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { newId, serializePropertyRow } from "@/lib/server/store";

const VALID_BUILDING_TYPES = new Set([
  "warehouse",
  "retail_shop",
  "office",
  "apartment_building",
  "factory",
  "school",
  "farm_facility",
  "other",
]);
const VALID_DRAINAGE = new Set(["good", "fair", "poor", "unknown"]);
const VALID_ROOF = new Set([
  "concrete",
  "metal_uninsulated",
  "metal_insulated",
  "shingle",
  "tile",
  "flat_membrane",
  "other",
]);

export async function GET(req: Request) {
  try {
    const ctx = getCurrentContext ? await getCurrentContext(req) : null;
    if (!ctx) throw new ApiRouteError(401, "Unauthorized.");

    const [orgProps, orgAssessments, orgActions] = await Promise.all([
      db
        .select()
        .from(properties)
        .where(eq(properties.organizationId, ctx.organization.id))
        .orderBy(desc(properties.updatedAt)),
      db
        .select()
        .from(assessments)
        .where(eq(assessments.organizationId, ctx.organization.id))
        .orderBy(desc(assessments.assessedAt)),
      db
        .select({ propertyId: actions.propertyId, status: actions.status })
        .from(actions)
        .where(eq(actions.organizationId, ctx.organization.id)),
    ]);

    const latestByProp = new Map<string, typeof orgAssessments[number]>();
    for (const a of orgAssessments) {
      if (!latestByProp.has(a.propertyId)) latestByProp.set(a.propertyId, a);
    }

    const actionsByProp = new Map<string, { status: string }[]>();
    for (const act of orgActions) {
      const list = actionsByProp.get(act.propertyId) || [];
      list.push({ status: act.status });
      actionsByProp.set(act.propertyId, list);
    }

    return jsonResponse(
      orgProps.map((p) =>
        serializePropertyRow(p, latestByProp.get(p.id) ?? null, actionsByProp.get(p.id) || [])
      )
    );
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await requireRoles(req, "owner", "admin", "manager");
    const body = (await req.json()) as Record<string, unknown>;

    const name = String(body.name || "").trim();
    const buildingType = String(body.building_type || "warehouse");
    const addressLine = String(body.address_line || "").slice(0, 255);
    const city = String(body.city || "").slice(0, 120);
    const country = String(body.country || "").slice(0, 120);
    const latitude = Number(body.latitude);
    const longitude = Number(body.longitude);
    const floorAreaSqm =
      body.floor_area_sqm !== null && body.floor_area_sqm !== undefined
        ? Number(body.floor_area_sqm)
        : null;
    const elevationM =
      body.ground_floor_elevation_m !== undefined ? Number(body.ground_floor_elevation_m) : 0.3;
    const hasBasement = Boolean(body.has_basement);
    const roofType = String(body.roof_type || "concrete");
    const drainageCondition = String(body.drainage_condition || "fair");
    const backupPower = Boolean(body.backup_power);
    const criticalAssets = Array.isArray(body.critical_assets)
      ? body.critical_assets.map(String).slice(0, 20)
      : [];
    const occupantsCount = Math.max(0, Math.min(100_000, Number(body.occupants_count ?? 5) || 0));
    const notes = String(body.notes || "").slice(0, 2000);

    if (name.length < 2 || name.length > 160) {
      throw new ApiRouteError(422, "Property name must be between 2 and 160 characters.");
    }
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      throw new ApiRouteError(422, "Latitude must be between -90 and 90.");
    }
    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      throw new ApiRouteError(422, "Longitude must be between -180 and 180.");
    }
    if (!VALID_BUILDING_TYPES.has(buildingType)) {
      throw new ApiRouteError(422, "Invalid building type.");
    }
    if (!VALID_DRAINAGE.has(drainageCondition)) {
      throw new ApiRouteError(422, "Invalid drainage condition.");
    }
    if (!VALID_ROOF.has(roofType)) {
      throw new ApiRouteError(422, "Invalid roof type.");
    }

    const now = new Date();
    const [prop] = await db
      .insert(properties)
      .values({
        id: newId(),
        organizationId: ctx.organization.id,
        name,
        buildingType,
        addressLine,
        city,
        country,
        latitude,
        longitude,
        floorAreaSqm:
          floorAreaSqm !== null && Number.isFinite(floorAreaSqm) && floorAreaSqm > 0
            ? floorAreaSqm
            : null,
        groundFloorElevationM: Number.isFinite(elevationM)
          ? Math.max(-20, Math.min(100, elevationM))
          : 0.3,
        hasBasement,
        roofType,
        drainageCondition,
        backupPower,
        criticalAssets,
        occupantsCount,
        notes,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    await recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "property.created",
      resourceType: "property",
      resourceId: prop.id,
      req,
      metadata: { name: prop.name, lat: prop.latitude, lon: prop.longitude },
    });

    return jsonResponse(serializePropertyRow(prop, null, []), 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
