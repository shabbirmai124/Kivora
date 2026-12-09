import { NextResponse } from "next/server";
import {
  getCurrentContext,
  getOrgPropertyOr404,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
  securityHeaders,
} from "@/lib/server/security";
import { getStore, nowIso, saveStore, serializeProperty } from "@/lib/server/store";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = getCurrentContext(req);
    const { id } = await context.params;
    const prop = getOrgPropertyOr404(id, ctx.organization.id);
    return jsonResponse(serializeProperty(getStore(), prop));
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = requireRoles(req, "owner", "admin", "manager");
    const { id } = await context.params;
    const prop = getOrgPropertyOr404(id, ctx.organization.id);
    const body = (await req.json()) as Record<string, unknown>;

    const editable = [
      "name",
      "building_type",
      "address_line",
      "city",
      "country",
      "latitude",
      "longitude",
      "floor_area_sqm",
      "ground_floor_elevation_m",
      "has_basement",
      "roof_type",
      "drainage_condition",
      "backup_power",
      "critical_assets",
      "occupants_count",
      "notes",
    ] as const;

    const updatedFields: string[] = [];
    for (const key of editable) {
      if (key in body && body[key] !== undefined) {
        (prop as unknown as Record<string, unknown>)[key] = body[key];
        updatedFields.push(key);
      }
    }
    prop.updated_at = nowIso();
    saveStore();

    recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "property.updated",
      resourceType: "property",
      resourceId: prop.id,
      req,
      metadata: { updated_fields: updatedFields.sort() },
    });

    return jsonResponse(serializeProperty(getStore(), prop));
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = requireRoles(req, "owner", "admin");
    const { id } = await context.params;
    const prop = getOrgPropertyOr404(id, ctx.organization.id);
    const propName = prop.name;
    const store = getStore();
    store.properties = store.properties.filter((p) => p.id !== prop.id);
    store.assessments = store.assessments.filter((a) => a.property_id !== prop.id);
    store.actions = store.actions.filter((a) => a.property_id !== prop.id);
    store.inspections = store.inspections.filter((i) => i.property_id !== prop.id);
    store.assets = store.assets.filter((a) => a.property_id !== prop.id);
    store.findings = store.findings.filter((f) => f.property_id !== prop.id);
    store.maintenanceRecords = store.maintenanceRecords.filter((m) => m.property_id !== prop.id);
    saveStore();

    recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "property.deleted",
      resourceType: "property",
      resourceId: id,
      req,
      metadata: { name: propName },
    });

    return new NextResponse(null, { status: 204, headers: securityHeaders() });
  } catch (err) {
    return handleRouteError(err);
  }
}
