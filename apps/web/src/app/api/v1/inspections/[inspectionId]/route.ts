import type { InspectionOut } from "@/lib/types";
import {
  ApiRouteError,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { getStore, nowIso, saveStore } from "@/lib/server/store";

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
    const ctx = requireRoles(req, "owner", "admin", "manager");
    const { inspectionId } = await context.params;
    const body = (await req.json()) as {
      status?: InspectionOut["status"];
      findings?: string;
      inspected_at?: string | null;
      next_due_at?: string | null;
    };

    const store = getStore();
    const record = store.inspections.find(
      (i) => i.id === inspectionId && i.organization_id === ctx.organization.id
    );
    if (!record) {
      throw new ApiRouteError(404, "Inspection not found.");
    }

    if (body.status !== undefined) {
      if (!VALID_STATUSES.includes(body.status)) {
        throw new ApiRouteError(422, "Invalid inspection status.");
      }
      record.status = body.status;
    }
    if (body.findings !== undefined) {
      record.findings = String(body.findings).slice(0, 4000);
    }
    if (body.inspected_at !== undefined) {
      record.inspected_at = body.inspected_at;
    }
    if (body.next_due_at !== undefined) {
      record.next_due_at = body.next_due_at;
    }
    if (body.status === "completed" && !record.inspected_at) {
      record.inspected_at = nowIso();
    }

    saveStore();
    const prop = store.properties.find((p) => p.id === record.property_id);

    recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "inspection.updated",
      resourceType: "inspection",
      resourceId: record.id,
      req,
      metadata: { status: record.status },
    });

    return jsonResponse({ ...record, property_name: prop?.name || "" });
  } catch (err) {
    return handleRouteError(err);
  }
}
