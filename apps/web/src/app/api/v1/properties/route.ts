import {
  ApiRouteError,
  getCurrentContext,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { getStore, newId, nowIso, saveStore, serializeProperty } from "@/lib/server/store";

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
    const ctx = getCurrentContext(req);
    const store = getStore();
    const rows = store.properties
      .filter((p) => p.organization_id === ctx.organization.id)
      .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
    return jsonResponse(rows.map((p) => serializeProperty(store, p)));
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(req: Request) {
  try {
    const ctx = requireRoles(req, "owner", "admin", "manager");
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

    const now = nowIso();
    const prop = {
      id: newId(),
      organization_id: ctx.organization.id,
      name,
      building_type: buildingType,
      address_line: addressLine,
      city,
      country,
      latitude,
      longitude,
      floor_area_sqm: floorAreaSqm !== null && Number.isFinite(floorAreaSqm) && floorAreaSqm > 0 ? floorAreaSqm : null,
      ground_floor_elevation_m: Number.isFinite(elevationM) ? Math.max(-20, Math.min(100, elevationM)) : 0.3,
      has_basement: hasBasement,
      roof_type: roofType,
      drainage_condition: drainageCondition,
      backup_power: backupPower,
      critical_assets: criticalAssets,
      occupants_count: occupantsCount,
      notes,
      created_at: now,
      updated_at: now,
    };

    const store = getStore();
    store.properties.push(prop);
    saveStore();

    recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "property.created",
      resourceType: "property",
      resourceId: prop.id,
      req,
      metadata: { name: prop.name, lat: prop.latitude, lon: prop.longitude },
    });

    return jsonResponse(serializeProperty(store, prop), 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
