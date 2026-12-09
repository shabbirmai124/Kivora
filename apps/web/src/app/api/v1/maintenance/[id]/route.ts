import { z } from "zod";
import {
  ApiRouteError,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { getStore, nowIso, saveStore } from "@/lib/server/store";

const PatchMaintenanceSchema = z.object({
  status: z.enum(["scheduled", "overdue", "completed"]).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const ctx = requireRoles(req, "owner", "admin", "manager");
    const { id } = await context.params;
    const parsed = PatchMaintenanceSchema.safeParse(await req.json());
    if (!parsed.success) {
      return jsonResponse({ detail: "Invalid maintenance update." }, 400);
    }

    const store = getStore();
    const record = store.maintenanceRecords.find(
      (m) => m.id === id && m.organization_id === ctx.organization.id
    );
    if (!record) throw new ApiRouteError(404, "Maintenance task not found.");

    if (parsed.data.status) {
      record.status = parsed.data.status;
      record.completed_at = parsed.data.status === "completed" ? nowIso() : null;
    }
    if (typeof parsed.data.notes === "string") {
      record.notes = parsed.data.notes;
    }
    record.updated_at = nowIso();
    saveStore();

    recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "maintenance.updated",
      resourceType: "maintenance",
      resourceId: record.id,
      req,
      metadata: { status: record.status },
    });

    const prop = store.properties.find((p) => p.id === record.property_id);
    const asset = record.asset_id ? store.assets.find((a) => a.id === record.asset_id) : null;
    return jsonResponse({
      ...record,
      property_name: prop?.name || "Property",
      asset_name: asset?.name || null,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
