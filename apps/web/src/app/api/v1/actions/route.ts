import {
  ApiRouteError,
  getCurrentContext,
  getOrgPropertyOr404,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { getStore, newId, nowIso, saveStore, type ActionRecord } from "@/lib/server/store";

const VALID_HAZARDS = new Set(["flood", "heat", "storm", "drought", "general"]);
const VALID_PRIORITIES = new Set(["critical", "high", "medium", "low"]);

function serializeAction(item: ActionRecord, propertyName: string) {
  return {
    ...item,
    property_name: propertyName,
  };
}

export async function GET(req: Request) {
  try {
    const ctx = getCurrentContext(req);
    const url = new URL(req.url);
    const propertyId = url.searchParams.get("property_id");
    const statusFilter = url.searchParams.get("status");
    const priorityFilter = url.searchParams.get("priority");

    const store = getStore();
    const propNames = new Map(
      store.properties
        .filter((p) => p.organization_id === ctx.organization.id)
        .map((p) => [p.id, p.name])
    );

    let rows = store.actions.filter((a) => a.organization_id === ctx.organization.id);
    if (propertyId) rows = rows.filter((a) => a.property_id === propertyId);
    if (statusFilter) rows = rows.filter((a) => a.status === statusFilter);
    if (priorityFilter) rows = rows.filter((a) => a.priority === priorityFilter);

    rows = rows.sort((a, b) => b.created_at.localeCompare(a.created_at));
    return jsonResponse(rows.map((item) => serializeAction(item, propNames.get(item.property_id) || "")));
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(req: Request) {
  try {
    const ctx = requireRoles(req, "owner", "admin", "manager");
    const body = (await req.json()) as Record<string, unknown>;

    const propertyId = String(body.property_id || "");
    const prop = getOrgPropertyOr404(propertyId, ctx.organization.id);
    const title = String(body.title || "").trim();
    const description = String(body.description || "").trim().slice(0, 2000);
    const hazardCategory = String(body.hazard_category || "general");
    const priority = String(body.priority || "medium");
    const costMin = Math.max(0, Number(body.estimated_cost_min ?? 0) || 0);
    const costMax = Math.max(costMin, Number(body.estimated_cost_max ?? 0) || 0);
    const dueDate = body.due_date ? String(body.due_date) : null;
    const assignedTo = body.assigned_to_user_id ? String(body.assigned_to_user_id) : null;

    if (title.length < 3 || title.length > 200) {
      throw new ApiRouteError(422, "Action title must be between 3 and 200 characters.");
    }
    if (!VALID_HAZARDS.has(hazardCategory)) {
      throw new ApiRouteError(422, "Invalid hazard category.");
    }
    if (!VALID_PRIORITIES.has(priority)) {
      throw new ApiRouteError(422, "Invalid priority.");
    }

    const store = getStore();
    if (assignedTo) {
      const isMember = store.memberships.some(
        (m) => m.user_id === assignedTo && m.organization_id === ctx.organization.id
      );
      if (!isMember) {
        throw new ApiRouteError(400, "Assignee is not in this organization.");
      }
    }

    const now = nowIso();
    const item: ActionRecord = {
      id: newId(),
      organization_id: ctx.organization.id,
      property_id: prop.id,
      assessment_id: null,
      title,
      description,
      hazard_category: hazardCategory,
      priority,
      status: "open",
      estimated_cost_min: costMin,
      estimated_cost_max: costMax,
      currency_code: ctx.organization.currency_code,
      due_date: dueDate,
      assigned_to_user_id: assignedTo,
      evidence_notes: "",
      source_reference: "Organization Custom Action",
      completed_at: null,
      created_at: now,
      updated_at: now,
    };
    store.actions.push(item);
    saveStore();

    recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "action.created",
      resourceType: "action_item",
      resourceId: item.id,
      req,
      metadata: { property_id: prop.id, priority: item.priority },
    });

    return jsonResponse(serializeAction(item, prop.name), 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
