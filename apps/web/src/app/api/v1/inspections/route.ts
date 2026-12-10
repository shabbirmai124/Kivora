import { eq } from "drizzle-orm";
import { db } from "@db/index.ts";
import { inspections, properties } from "@db/schema.ts";
import {
  getCurrentContext,
  getOrgPropertyOr404,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { newId, toIso } from "@/lib/server/store";

function serializeInspection(i: typeof inspections.$inferSelect, propertyName: string) {
  return {
    id: i.id,
    organization_id: i.organizationId,
    property_id: i.propertyId,
    property_name: propertyName,
    inspector_user_id: i.inspectorUserId ?? null,
    status: i.status,
    findings: i.findings,
    inspected_at: i.inspectedAt ?? null,
    next_due_at: i.nextDueAt ?? null,
    created_at: toIso(i.createdAt),
  };
}

export async function GET(req: Request) {
  try {
    const ctx = await getCurrentContext(req);
    const url = new URL(req.url);
    const propertyId = url.searchParams.get("property_id");

    const [orgProps, rows] = await Promise.all([
      db
        .select({ id: properties.id, name: properties.name })
        .from(properties)
        .where(eq(properties.organizationId, ctx.organization.id)),
      db.select().from(inspections).where(eq(inspections.organizationId, ctx.organization.id)),
    ]);

    const propNames = new Map(orgProps.map((p) => [p.id, p.name]));
    let filtered = propertyId ? rows.filter((i) => i.propertyId === propertyId) : rows;
    filtered = filtered.sort((a, b) => {
      if (a.nextDueAt && b.nextDueAt) return a.nextDueAt.localeCompare(b.nextDueAt);
      if (a.nextDueAt) return -1;
      if (b.nextDueAt) return 1;
      return toIso(b.createdAt).localeCompare(toIso(a.createdAt));
    });

    return jsonResponse(
      filtered.map((record) => serializeInspection(record, propNames.get(record.propertyId) || ""))
    );
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await requireRoles(req, "owner", "admin", "manager");
    const body = (await req.json()) as {
      property_id?: string;
      findings?: string;
      next_due_at?: string | null;
    };

    const prop = await getOrgPropertyOr404(String(body.property_id || ""), ctx.organization.id);
    const [record] = await db
      .insert(inspections)
      .values({
        id: newId(),
        organizationId: ctx.organization.id,
        propertyId: prop.id,
        inspectorUserId: ctx.user.id,
        status: "scheduled",
        findings: String(body.findings || "").trim().slice(0, 4000),
        inspectedAt: null,
        nextDueAt: body.next_due_at || null,
      })
      .returning();

    await recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "inspection.scheduled",
      resourceType: "inspection",
      resourceId: record.id,
      req,
      metadata: { property_id: prop.id },
    });

    return jsonResponse(serializeInspection(record, prop.name), 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
