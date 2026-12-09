import { z } from "zod";
import {
  getCurrentContext,
  getOrgPropertyOr404,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { getStore, newId, nowIso, saveStore } from "@/lib/server/store";

const CreateMaintenanceSchema = z.object({
  property_id: z.string().min(1),
  asset_id: z.string().nullable().optional().default(null),
  title: z.string().trim().min(3).max(200),
  interval_days: z.coerce.number().int().min(7).max(730).default(90),
  assigned_to_name: z.string().trim().max(120).optional().default("Facilities Team"),
  due_at: z.string().min(8),
  notes: z.string().trim().max(1000).optional().default(""),
});

export async function GET(req: Request) {
  try {
    const ctx = getCurrentContext(req);
    const url = new URL(req.url);
    const propertyId = url.searchParams.get("property_id");
    const store = getStore();
    const propNames = new Map(
      store.properties
        .filter((p) => p.organization_id === ctx.organization.id)
        .map((p) => [p.id, p.name])
    );
    const assetNames = new Map(
      store.assets
        .filter((a) => a.organization_id === ctx.organization.id)
        .map((a) => [a.id, a.name])
    );

    const nowMs = Date.now();
    const rows = store.maintenanceRecords
      .filter((m) => m.organization_id === ctx.organization.id && (!propertyId || m.property_id === propertyId))
      .sort((a, b) => a.due_at.localeCompare(b.due_at))
      .map((m) => {
        const computedStatus =
          m.status !== "completed" && new Date(m.due_at).getTime() < nowMs ? "overdue" : m.status;
        return {
          ...m,
          status: computedStatus,
          property_name: propNames.get(m.property_id) || "Property",
          asset_name: m.asset_id ? assetNames.get(m.asset_id) || null : null,
        };
      });

    return jsonResponse(rows);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(req: Request) {
  try {
    const ctx = requireRoles(req, "owner", "admin", "manager");
    const parsed = CreateMaintenanceSchema.safeParse(await req.json());
    if (!parsed.success) {
      return jsonResponse({ detail: parsed.error.issues[0]?.message || "Invalid maintenance payload." }, 400);
    }

    const prop = getOrgPropertyOr404(parsed.data.property_id, ctx.organization.id);
    const store = getStore();
    const ts = nowIso();
    const dueMs = new Date(parsed.data.due_at).getTime();
    const initialStatus = Number.isFinite(dueMs) && dueMs < Date.now() ? "overdue" : "scheduled";

    const record = {
      id: newId(),
      organization_id: ctx.organization.id,
      property_id: prop.id,
      asset_id: parsed.data.asset_id,
      title: parsed.data.title,
      interval_days: parsed.data.interval_days,
      status: initialStatus as "scheduled" | "overdue" | "completed",
      assigned_to_name: parsed.data.assigned_to_name,
      due_at: parsed.data.due_at,
      completed_at: null,
      notes: parsed.data.notes,
      created_at: ts,
      updated_at: ts,
    };
    store.maintenanceRecords.push(record);
    saveStore();

    recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "maintenance.created",
      resourceType: "maintenance",
      resourceId: record.id,
      req,
      metadata: { property_id: prop.id, interval_days: record.interval_days },
    });

    const asset = record.asset_id ? store.assets.find((a) => a.id === record.asset_id) : null;
    return jsonResponse(
      { ...record, property_name: prop.name, asset_name: asset?.name || null },
      201
    );
  } catch (err) {
    return handleRouteError(err);
  }
}
