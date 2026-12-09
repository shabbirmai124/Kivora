import { z } from "zod";
import {
  ApiRouteError,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { getStore, nowIso, saveStore } from "@/lib/server/store";

const PatchAssetSchema = z.object({
  status: z.enum(["operational", "attention_needed", "offline", "retired"]).optional(),
  criticality: z.enum(["critical", "high", "medium", "low"]).optional(),
  location_zone: z.string().trim().max(120).optional(),
  last_serviced_at: z.string().nullable().optional(),
  notes: z.string().trim().max(1000).optional(),
});

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const ctx = requireRoles(req, "owner", "admin", "manager");
    const { id } = await context.params;
    const parsed = PatchAssetSchema.safeParse(await req.json());
    if (!parsed.success) {
      return jsonResponse({ detail: "Invalid asset update." }, 400);
    }

    const store = getStore();
    const record = store.assets.find((a) => a.id === id && a.organization_id === ctx.organization.id);
    if (!record) throw new ApiRouteError(404, "Asset not found.");

    Object.assign(record, parsed.data, { updated_at: nowIso() });
    saveStore();

    recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "asset.updated",
      resourceType: "asset",
      resourceId: record.id,
      req,
      metadata: parsed.data,
    });

    const prop = store.properties.find((p) => p.id === record.property_id);
    return jsonResponse({ ...record, property_name: prop?.name || "Property" });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const ctx = requireRoles(req, "owner", "admin");
    const { id } = await context.params;
    const store = getStore();
    const idx = store.assets.findIndex((a) => a.id === id && a.organization_id === ctx.organization.id);
    if (idx === -1) throw new ApiRouteError(404, "Asset not found.");

    const [removed] = store.assets.splice(idx, 1);
    saveStore();
    recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "asset.deleted",
      resourceType: "asset",
      resourceId: removed.id,
      req,
    });
    return jsonResponse({ deleted: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
