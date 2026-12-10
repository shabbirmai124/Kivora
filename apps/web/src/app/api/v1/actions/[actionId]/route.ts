import { and, eq } from "drizzle-orm";
import { db } from "@db/index.ts";
import { actions, memberships, properties } from "@db/schema.ts";
import {
  ApiRouteError,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { serializeActionRow } from "@/lib/server/store";

const VALID_STATUSES = new Set(["open", "in_progress", "completed", "deferred"]);
const VALID_PRIORITIES = new Set(["critical", "high", "medium", "low"]);

export async function PATCH(
  req: Request,
  context: { params: Promise<{ actionId: string }> }
) {
  try {
    const ctx = await requireRoles(req, "owner", "admin", "manager");
    const { actionId } = await context.params;
    const body = (await req.json()) as Record<string, unknown>;

    const found = await db
      .select()
      .from(actions)
      .where(and(eq(actions.id, actionId), eq(actions.organizationId, ctx.organization.id)))
      .limit(1);
    const existing = found[0];
    if (!existing) {
      throw new ApiRouteError(404, "Action item not found.");
    }

    const patch: Partial<typeof actions.$inferInsert> = { updatedAt: new Date() };

    if (body.status !== undefined) {
      const nextStatus = String(body.status);
      if (!VALID_STATUSES.has(nextStatus)) {
        throw new ApiRouteError(422, "Invalid action status.");
      }
      patch.status = nextStatus;
      patch.completedAt = nextStatus === "completed" ? new Date() : null;
    }
    if (body.priority !== undefined) {
      const nextPriority = String(body.priority);
      if (!VALID_PRIORITIES.has(nextPriority)) {
        throw new ApiRouteError(422, "Invalid priority.");
      }
      patch.priority = nextPriority;
    }
    if (body.due_date !== undefined) {
      patch.dueDate = body.due_date ? String(body.due_date) : null;
    }
    if (body.assigned_to_user_id !== undefined) {
      const assignee = body.assigned_to_user_id ? String(body.assigned_to_user_id) : null;
      if (assignee) {
        const mem = await db
          .select({ id: memberships.id })
          .from(memberships)
          .where(
            and(
              eq(memberships.userId, assignee),
              eq(memberships.organizationId, ctx.organization.id)
            )
          )
          .limit(1);
        if (!mem[0]) {
          throw new ApiRouteError(400, "Assignee is not in this organization.");
        }
      }
      patch.assignedToUserId = assignee;
    }
    if (body.evidence_notes !== undefined && body.evidence_notes !== null) {
      patch.evidenceNotes = String(body.evidence_notes).slice(0, 2000);
    }

    const [updated] = await db
      .update(actions)
      .set(patch)
      .where(eq(actions.id, existing.id))
      .returning();

    const propRows = await db
      .select({ name: properties.name })
      .from(properties)
      .where(eq(properties.id, updated.propertyId))
      .limit(1);

    await recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "action.updated",
      resourceType: "action_item",
      resourceId: updated.id,
      req,
      metadata: { status: updated.status },
    });

    return jsonResponse(serializeActionRow(updated, propRows[0]?.name || ""));
  } catch (err) {
    return handleRouteError(err);
  }
}
