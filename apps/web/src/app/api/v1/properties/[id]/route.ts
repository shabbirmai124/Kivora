import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@db/index.ts";
import { actions, properties } from "@db/schema.ts";
import {
  getCurrentContext,
  getOrgPropertyOr404,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
  securityHeaders,
} from "@/lib/server/security";
import {
  getLatestAssessmentForProperty,
  serializePropertyRow,
} from "@/lib/server/store";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await getCurrentContext(req);
    const { id } = await context.params;
    const prop = await getOrgPropertyOr404(id, ctx.organization.id);
    const [latest, propActions] = await Promise.all([
      getLatestAssessmentForProperty(prop.id),
      db
        .select({ status: actions.status })
        .from(actions)
        .where(eq(actions.propertyId, prop.id)),
    ]);
    return jsonResponse(serializePropertyRow(prop, latest, propActions));
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await requireRoles(req, "owner", "admin", "manager");
    const { id } = await context.params;
    const prop = await getOrgPropertyOr404(id, ctx.organization.id);
    const body = (await req.json()) as Record<string, unknown>;

    const patch: Partial<typeof properties.$inferInsert> = { updatedAt: new Date() };
    const updatedFields: string[] = [];

    const mapField = (apiKey: string, dbKey: keyof typeof patch) => {
      if (apiKey in body && body[apiKey] !== undefined) {
        (patch as Record<string, unknown>)[dbKey] = body[apiKey];
        updatedFields.push(apiKey);
      }
    };

    mapField("name", "name");
    mapField("building_type", "buildingType");
    mapField("address_line", "addressLine");
    mapField("city", "city");
    mapField("country", "country");
    mapField("latitude", "latitude");
    mapField("longitude", "longitude");
    mapField("floor_area_sqm", "floorAreaSqm");
    mapField("ground_floor_elevation_m", "groundFloorElevationM");
    mapField("has_basement", "hasBasement");
    mapField("roof_type", "roofType");
    mapField("drainage_condition", "drainageCondition");
    mapField("backup_power", "backupPower");
    mapField("critical_assets", "criticalAssets");
    mapField("occupants_count", "occupantsCount");
    mapField("notes", "notes");

    const [updated] = await db
      .update(properties)
      .set(patch)
      .where(and(eq(properties.id, prop.id), eq(properties.organizationId, ctx.organization.id)))
      .returning();

    const [latest, propActions] = await Promise.all([
      getLatestAssessmentForProperty(prop.id),
      db
        .select({ status: actions.status })
        .from(actions)
        .where(eq(actions.propertyId, prop.id)),
    ]);

    await recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "property.updated",
      resourceType: "property",
      resourceId: prop.id,
      req,
      metadata: { updated_fields: updatedFields.sort() },
    });

    return jsonResponse(serializePropertyRow(updated || prop, latest, propActions));
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await requireRoles(req, "owner", "admin");
    const { id } = await context.params;
    const prop = await getOrgPropertyOr404(id, ctx.organization.id);
    const propName = prop.name;

    await db
      .delete(properties)
      .where(and(eq(properties.id, prop.id), eq(properties.organizationId, ctx.organization.id)));

    await recordAudit({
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
