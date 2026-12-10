import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@db/index.ts";
import { assets, maintenanceRecords, properties } from "@db/schema.ts";
import {
  getCurrentContext,
  getOrgPropertyOr404,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { newId, toIso } from "@/lib/server/store";

const CreateMaintenanceSchema = z.object({
  property_id: z.string().min(1),
  asset_id: z.string().nullable().optional().default(null),
  title: z.string().trim().min(3).max(200),
  interval_days: z.coerce.number().int().min(7).max(730).default(90),
  assigned_to_name: z.string().trim().max(120).optional().default("Facilities Team"),
  due_at: z.string().min(8),
  notes: z.string().trim().max(1000).optional().default(""),
});

function serializeMaintenance(
  m: typeof maintenanceRecords.$inferSelect,
  propertyName: string,
  assetName: string | null,
  statusOverride?: string
) {
  return {
    id: m.id,
    organization_id: m.organizationId,
    property_id: m.propertyId,
    property_name: propertyName,
    asset_id: m.assetId ?? null,
    asset_name: assetName,
    title: m.title,
    interval_days: m.intervalDays,
    status: statusOverride || m.status,
    assigned_to_name: m.assignedToName,
    due_at: m.dueAt,
    completed_at: m.completedAt ?? null,
    notes: m.notes,
    created_at: toIso(m.createdAt),
    updated_at: toIso(m.updatedAt),
  };
}

export async function GET(req: Request) {
  try {
    const ctx = await getCurrentContext(req);
    const url = new URL(req.url);
    const propertyId = url.searchParams.get("property_id");

    const [orgProps, orgAssets, rows] = await Promise.all([
      db
        .select({ id: properties.id, name: properties.name })
        .from(properties)
        .where(eq(properties.organizationId, ctx.organization.id)),
      db
        .select({ id: assets.id, name: assets.name })
        .from(assets)
        .where(eq(assets.organizationId, ctx.organization.id)),
      db
        .select()
        .from(maintenanceRecords)
        .where(eq(maintenanceRecords.organizationId, ctx.organization.id)),
    ]);

    const propNames = new Map(orgProps.map((p) => [p.id, p.name]));
    const assetNames = new Map(orgAssets.map((a) => [a.id, a.name]));
    const nowMs = Date.now();

    const filtered = (propertyId ? rows.filter((m) => m.propertyId === propertyId) : rows).sort(
      (a, b) => a.dueAt.localeCompare(b.dueAt)
    );

    return jsonResponse(
      filtered.map((m) => {
        const computedStatus =
          m.status !== "completed" && new Date(m.dueAt).getTime() < nowMs ? "overdue" : m.status;
        return serializeMaintenance(
          m,
          propNames.get(m.propertyId) || "Property",
          m.assetId ? assetNames.get(m.assetId) || null : null,
          computedStatus
        );
      })
    );
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await requireRoles(req, "owner", "admin", "manager");
    const parsed = CreateMaintenanceSchema.safeParse(await req.json());
    if (!parsed.success) {
      return jsonResponse(
        { detail: parsed.error.issues[0]?.message || "Invalid maintenance payload." },
        400
      );
    }

    const prop = await getOrgPropertyOr404(parsed.data.property_id, ctx.organization.id);
    const now = new Date();
    const dueMs = new Date(parsed.data.due_at).getTime();
    const initialStatus = Number.isFinite(dueMs) && dueMs < Date.now() ? "overdue" : "scheduled";

    const [record] = await db
      .insert(maintenanceRecords)
      .values({
        id: newId(),
        organizationId: ctx.organization.id,
        propertyId: prop.id,
        assetId: parsed.data.asset_id,
        title: parsed.data.title,
        intervalDays: parsed.data.interval_days,
        status: initialStatus,
        assignedToName: parsed.data.assigned_to_name,
        dueAt: parsed.data.due_at,
        completedAt: null,
        notes: parsed.data.notes,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    await recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "maintenance.created",
      resourceType: "maintenance",
      resourceId: record.id,
      req,
      metadata: { property_id: prop.id, interval_days: record.intervalDays },
    });

    const assetRows = record.assetId
      ? await db.select({ name: assets.name }).from(assets).where(eq(assets.id, record.assetId)).limit(1)
      : [];

    return jsonResponse(
      serializeMaintenance(record, prop.name, assetRows[0]?.name || null),
      201
    );
  } catch (err) {
    return handleRouteError(err);
  }
}
