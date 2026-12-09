import {
  ApiRouteError,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { getStore, nowIso, saveStore } from "@/lib/server/store";

const VALID_STATUSES = new Set(["open", "in_progress", "completed", "deferred"]);
const VALID_PRIORITIES = new Set(["critical", "high", "medium", "low"]);

export async function PATCH(
  req: Request,
  context: { params: Promise<{ actionId: string }> }
) {
  try {
    const ctx = requireRoles(req, "owner", "admin", "manager");
    const { actionId } = await context.params;
    const body = (await req.json()) as Record<string, unknown>;

    const store = getStore();
    const item = store.actions.find(
      (a) => a.id === actionId && a.organization_id === ctx.organization.id
    );
    if (!item) {
      throw new ApiRouteError(404, "Action item not found.");
    }

    if (body.status !== undefined) {
      const nextStatus = String(body.status);
      if (!VALID_STATUSES.has(nextStatus)) {
        throw new ApiRouteError(422, "Invalid action status.");
      }
      item.status = nextStatus;
      item.completed_at = nextStatus === "completed" ? nowIso() : null;
    }
    if (body.priority !== undefined) {
      const nextPriority = String(body.priority);
      if (!VALID_PRIORITIES.has(nextPriority)) {
        throw new ApiRouteError(422, "Invalid priority.");
      }
      item.priority = nextPriority;
    }
    if (body.due_date !== undefined) {
      item.due_date = body.due_date ? String(body.due_date) : null;
    }
    if (body.assigned_to_user_id !== undefined) {
      const assignee = body.assigned_to_user_id ? String(body.assigned_to_user_id) : null;
      if (assignee) {
        const isMember = store.memberships.some(
          (m) => m.user_id === assignee && m.organization_id === ctx.organization.id
        );
        if (!isMember) {
          throw new ApiRouteError(400, "Assignee is not in this organization.");
        }
      }
      item.assigned_to_user_id = assignee;
    }
    if (body.evidence_notes !== undefined && body.evidence_notes !== null) {
      item.evidence_notes = String(body.evidence_notes).slice(0, 2000);
    }

    item.updated_at = nowIso();
    saveStore();

    const prop = store.properties.find((p) => p.id === item.property_id);
    recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "action.updated",
      resourceType: "action_item",
      resourceId: item.id,
      req,
      metadata: { status: item.status },
    });

    return jsonResponse({ ...item, property_name: prop?.name || "" });
  } catch (err) {
    return handleRouteError(err);
  }
}
