import { z } from "zod";
import {
  ApiRouteError,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { getStore, newId, nowIso, saveStore } from "@/lib/server/store";

const PatchFindingSchema = z.object({
  status: z.enum(["open", "reviewed", "mitigated", "accepted"]).optional(),
  convert_to_action: z.boolean().optional(),
});

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const ctx = requireRoles(req, "owner", "admin", "manager");
    const { id } = await context.params;
    const parsed = PatchFindingSchema.safeParse(await req.json());
    if (!parsed.success) {
      return jsonResponse({ detail: "Invalid finding update." }, 400);
    }

    const store = getStore();
    const record = store.findings.find((f) => f.id === id && f.organization_id === ctx.organization.id);
    if (!record) throw new ApiRouteError(404, "Finding not found.");

    if (parsed.data.status) {
      record.status = parsed.data.status;
    }

    if (parsed.data.convert_to_action && !record.linked_action_id) {
      const ts = nowIso();
      const actionId = newId();
      store.actions.push({
        id: actionId,
        organization_id: ctx.organization.id,
        property_id: record.property_id,
        assessment_id: record.assessment_id,
        title: `Mitigate: ${record.title}`,
        description: record.description || "Converted from recorded site finding.",
        hazard_category: record.hazard_category,
        priority: record.severity,
        status: "open",
        estimated_cost_min: 250,
        estimated_cost_max: 1500,
        currency_code: ctx.organization.currency_code,
        due_date: null,
        assigned_to_user_id: null,
        evidence_notes: "",
        source_reference: record.evidence_source || "Finding Conversion",
        completed_at: null,
        created_at: ts,
        updated_at: ts,
      });
      record.linked_action_id = actionId;
      record.status = "reviewed";
    }

    record.updated_at = nowIso();
    saveStore();

    recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: parsed.data.convert_to_action ? "finding.converted_to_action" : "finding.updated",
      resourceType: "finding",
      resourceId: record.id,
      req,
    });

    const prop = store.properties.find((p) => p.id === record.property_id);
    return jsonResponse({ ...record, property_name: prop?.name || "Property" });
  } catch (err) {
    return handleRouteError(err);
  }
}
