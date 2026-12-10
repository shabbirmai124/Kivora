import { and, desc, eq } from "drizzle-orm";
import { db } from "@db/index.ts";
import { actions, memberships, properties } from "@db/schema.ts";
import {
  ApiRouteError,
  getCurrentContext,
  getOrgPropertyOr404,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { newId, serializeActionRow } from "@/lib/server/store";

const VALID_HAZARDS = new Set(["flood", "heat", "storm", "drought", "general"]);
const VALID_PRIORITIES = new Set(["critical", "high", "medium", "low"]);

export async function GET(req: Request) {
  try {
    const ctx = await getCurrentContext(req);
    const url = new URL(req.url);
    const propertyId = url.searchParams.get("property_id");
    const statusFilter = url.searchParams.get("status");
    const priorityFilter = url.searchParams.get("priority");

    const [orgProps, rows] = await Promise.all([
      db
        .select({ id: properties.id, name: properties.name })
        .from(properties)
        .where(eq(properties.organizationId, ctx.organization.id)),
      db
        .select()
        .from(actions)
        .where(eq(actions.organizationId, ctx.organization.id))
        .orderBy(desc(actions.createdAt)),
    ]);

    const propNames = new Map(orgProps.map((p) => [p.id, p.name]));
    let filtered = rows;
    if (propertyId) filtered = filtered.filter((a) => a.propertyId === propertyId);
    if (statusFilter) filtered = filtered.filter((a) => a.status === statusFilter);
    if (priorityFilter) filtered = filtered.filter((a) => a.priority === priorityFilter);

    return jsonResponse(filtered.map((item) => serializeActionRow(item, propNames.get(item.propertyId) || "")));
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await requireRoles(req, "owner", "admin", "manager");
    const body = (await req.json()) as Record<string, unknown>;

    const propertyId = String(body.property_id || "");
    const prop = await getOrgPropertyOr404(propertyId, ctx.organization.id);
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

    if (assignedTo) {
      const mem = await db
        .select({ id: memberships.id })
        .from(memberships)
        .where(
          and(
            eq(memberships.userId, assignedTo),
            eq(memberships.organizationId, ctx.organization.id)
          )
        )
        .limit(1);
      if (!mem[0]) {
        throw new ApiRouteError(400, "Assignee is not in this organization.");
      }
    }

    const now = new Date();
    const [item] = await db
      .insert(actions)
      .values({
        id: newId(),
        organizationId: ctx.organization.id,
        propertyId: prop.id,
        assessmentId: null,
        title,
        description,
        hazardCategory,
        priority,
        status: "open",
        estimatedCostMin: costMin,
        estimatedCostMax: costMax,
        currencyCode: ctx.organization.currencyCode,
        dueDate,
        assignedToUserId: assignedTo,
        evidenceNotes: "",
        sourceReference: "Organization Custom Action",
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    await recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "action.created",
      resourceType: "action_item",
      resourceId: item.id,
      req,
      metadata: { property_id: prop.id, priority: item.priority },
    });

    return jsonResponse(serializeActionRow(item, prop.name), 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
