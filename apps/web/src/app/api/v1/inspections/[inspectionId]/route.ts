import { and, eq } from "drizzle-orm";
import { db } from "@db/index.ts";
import { inspections, properties } from "@db/schema.ts";
import type { InspectionOut } from "@/lib/types";
import {
  ApiRouteError,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { nowIso, toIso } from "@/lib/server/store";

const VALID_STATUSES: InspectionOut["status"][] = [
  "scheduled",
  "in_progress",
  "completed",
  "cancelled",
];

export async function PATCH(
  req: Request,
  context: { params: Promise<{ inspectionId: string }> }
) {
  try {
    const ctx = await requireRoles(req, "owner", "admin", "manager");
    const { inspectionId } = await context.params;
    const body = (await req.json()) as {
      status?: InspectionOut["status"];
      findings?: string;
      inspected_at?: string | null;
      next_due_at?: string | null;
    };

    const found = await db
      .select()
      .from(inspections)
      .where(and(eq(inspections.id, inspectionId), eq(inspections.organizationId, ctx.organization.id)))
      .limit(1);
    const existing = found[0];
    if (!existing) {
      throw new ApiRouteError(404, "Inspection not found.");
    }

    const patch: Partial<typeof inspections.$inferInsert> = {};
    if (body.status !== undefined) {
      if (!VALID_STATUSES.includes(body.status)) {
        throw new ApiRouteError(422, "Invalid inspection status.");
      }
      patch.status = body.status;
    }
    if (body.findings !== undefined) {
      patch.findings = String(body.findings).slice(0, 4000);
    }
    if (body.inspected_at !== undefined) {
      patch.inspectedAt = body.inspected_at;
    }
    if (body.next_due_at !== undefined) {
      patch.nextDueAt = body.next_due_at;
    }
    if (body.status === "completed" && !existing.inspectedAt && patch.inspectedAt === undefined) {
      patch.inspectedAt = nowIso();
    }

    const [updated] = await db
      .update(inspections)
      .set(patch)
      .where(eq(inspections.id, existing.id))
      .returning();

    const propRows = await db
      .select({ name: properties.name })
      .from(properties)
      .where(eq(properties.id, updated.propertyId))
      .limit(1);

    await recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "inspection.updated",
      resourceType: "inspection",
      resourceId: updated.id,
      req,
      metadata: { status: updated.status },
    });

    return jsonResponse({
      id: updated.id,
      organization_id: updated.organizationId,
      property_id: updated.propertyId,
      property_name: propRows[0]?.name || "",
      inspector_user_id: updated.inspectorUserId ?? null,
      status: updated.status,
      findings: updated.findings,
      inspected_at: updated.inspectedAt ?? null,
      next_due_at: updated.nextDueAt ?? null,
      created_at: toIso(updated.createdAt),
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
