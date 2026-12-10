import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@db/index.ts";
import { assets, maintenanceRecords, properties } from "@db/schema.ts";
import {
  ApiRouteError,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { nowIso, toIso } from "@/lib/server/store";

const PatchMaintenanceSchema = z.object({
  status: z.enum(["scheduled", "overdue", "completed"]).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await requireRoles(req, "owner", "admin", "manager");
    const { id } = await context.params;
    const parsed = PatchMaintenanceSchema.safeParse(await req.json());
    if (!parsed.success) {
      return jsonResponse({ detail: "Invalid maintenance update." }, 400);
    }

    const found = await db
      .select()
      .from(maintenanceRecords)
      .where(and(eq(maintenanceRecords.id, id), eq(maintenanceRecords.organizationId, ctx.organization.id)))
      .limit(1);
    const existing = found[0];
    if (!existing) throw new ApiRouteError(404, "Maintenance task not found.");

    const patch: Partial<typeof maintenanceRecords.$inferInsert> = { updatedAt: new Date() };
    if (parsed.data.status) {
      patch.status = parsed.data.status;
      patch.completedAt = parsed.data.status === "completed" ? nowIso() : null;
    }
    if (typeof parsed.data.notes === "string") {
      patch.notes = parsed.data.notes;
    }

    const [updated] = await db
      .update(maintenanceRecords)
      .set(patch)
      .where(eq(maintenanceRecords.id, existing.id))
      .returning();

    await recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "maintenance.updated",
      resourceType: "maintenance",
      resourceId: updated.id,
      req,
      metadata: { status: updated.status },
    });

    const [propRows, assetRows] = await Promise.all([
      db.select({ name: properties.name }).from(properties).where(eq(properties.id, updated.propertyId)).limit(1),
      updated.assetId
        ? db.select({ name: assets.name }).from(assets).where(eq(assets.id, updated.assetId)).limit(1)
        : Promise.resolve([]),
    ]);

    return jsonResponse({
      id: updated.id,
      organization_id: updated.organizationId,
      property_id: updated.propertyId,
      property_name: propRows[0]?.name || "Property",
      asset_id: updated.assetId ?? null,
      asset_name: assetRows[0]?.name || null,
      title: updated.title,
      interval_days: updated.intervalDays,
      status: updated.status,
      assigned_to_name: updated.assignedToName,
      due_at: updated.dueAt,
      completed_at: updated.completedAt ?? null,
      notes: updated.notes,
      created_at: toIso(updated.createdAt),
      updated_at: toIso(updated.updatedAt),
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
