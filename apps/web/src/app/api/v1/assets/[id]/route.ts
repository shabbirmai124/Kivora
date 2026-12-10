import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@db/index.ts";
import { assets, properties } from "@db/schema.ts";
import {
  ApiRouteError,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { toIso } from "@/lib/server/store";

const PatchAssetSchema = z.object({
  status: z.enum(["operational", "attention_needed", "offline", "retired"]).optional(),
  criticality: z.enum(["critical", "high", "medium", "low"]).optional(),
  location_zone: z.string().trim().max(120).optional(),
  last_serviced_at: z.string().nullable().optional(),
  notes: z.string().trim().max(1000).optional(),
});

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await requireRoles(req, "owner", "admin", "manager");
    const { id } = await context.params;
    const parsed = PatchAssetSchema.safeParse(await req.json());
    if (!parsed.success) {
      return jsonResponse({ detail: "Invalid asset update." }, 400);
    }

    const found = await db
      .select()
      .from(assets)
      .where(and(eq(assets.id, id), eq(assets.organizationId, ctx.organization.id)))
      .limit(1);
    if (!found[0]) throw new ApiRouteError(404, "Asset not found.");

    const patch: Partial<typeof assets.$inferInsert> = { updatedAt: new Date() };
    if (parsed.data.status !== undefined) patch.status = parsed.data.status;
    if (parsed.data.criticality !== undefined) patch.criticality = parsed.data.criticality;
    if (parsed.data.location_zone !== undefined) patch.locationZone = parsed.data.location_zone;
    if (parsed.data.last_serviced_at !== undefined) patch.lastServicedAt = parsed.data.last_serviced_at;
    if (parsed.data.notes !== undefined) patch.notes = parsed.data.notes;

    const [updated] = await db
      .update(assets)
      .set(patch)
      .where(eq(assets.id, id))
      .returning();

    await recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "asset.updated",
      resourceType: "asset",
      resourceId: updated.id,
      req,
      metadata: parsed.data,
    });

    const propRows = await db
      .select({ name: properties.name })
      .from(properties)
      .where(eq(properties.id, updated.propertyId))
      .limit(1);

    return jsonResponse({
      id: updated.id,
      organization_id: updated.organizationId,
      property_id: updated.propertyId,
      property_name: propRows[0]?.name || "Property",
      name: updated.name,
      category: updated.category,
      criticality: updated.criticality,
      status: updated.status,
      location_zone: updated.locationZone,
      last_serviced_at: updated.lastServicedAt ?? null,
      notes: updated.notes,
      created_at: toIso(updated.createdAt),
      updated_at: toIso(updated.updatedAt),
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await requireRoles(req, "owner", "admin");
    const { id } = await context.params;

    const deleted = await db
      .delete(assets)
      .where(and(eq(assets.id, id), eq(assets.organizationId, ctx.organization.id)))
      .returning({ id: assets.id });

    if (!deleted[0]) throw new ApiRouteError(404, "Asset not found.");

    await recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "asset.deleted",
      resourceType: "asset",
      resourceId: deleted[0].id,
      req,
    });
    return jsonResponse({ deleted: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
