import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@db/index.ts";
import { actions, findings, properties } from "@db/schema.ts";
import {
  ApiRouteError,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { newId, toIso } from "@/lib/server/store";

const PatchFindingSchema = z.object({
  status: z.enum(["open", "reviewed", "mitigated", "accepted"]).optional(),
  convert_to_action: z.boolean().optional(),
});

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await requireRoles(req, "owner", "admin", "manager");
    const { id } = await context.params;
    const parsed = PatchFindingSchema.safeParse(await req.json());
    if (!parsed.success) {
      return jsonResponse({ detail: "Invalid finding update." }, 400);
    }

    const found = await db
      .select()
      .from(findings)
      .where(and(eq(findings.id, id), eq(findings.organizationId, ctx.organization.id)))
      .limit(1);
    const record = found[0];
    if (!record) throw new ApiRouteError(404, "Finding not found.");

    const now = new Date();
    let nextStatus = parsed.data.status || record.status;
    let nextLinkedActionId = record.linkedActionId;

    if (parsed.data.convert_to_action && !record.linkedActionId) {
      const actionId = newId();
      await db.insert(actions).values({
        id: actionId,
        organizationId: ctx.organization.id,
        propertyId: record.propertyId,
        assessmentId: record.assessmentId,
        title: `Mitigate: ${record.title}`,
        description: record.description || "Converted from recorded site finding.",
        hazardCategory: record.hazardCategory,
        priority: record.severity,
        status: "open",
        estimatedCostMin: 250,
        estimatedCostMax: 1500,
        currencyCode: ctx.organization.currencyCode,
        dueDate: null,
        assignedToUserId: null,
        evidenceNotes: "",
        sourceReference: record.evidenceSource || "Finding Conversion",
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      });
      nextLinkedActionId = actionId;
      nextStatus = "reviewed";
    }

    const [updated] = await db
      .update(findings)
      .set({
        status: nextStatus,
        linkedActionId: nextLinkedActionId,
        updatedAt: now,
      })
      .where(eq(findings.id, record.id))
      .returning();

    await recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: parsed.data.convert_to_action ? "finding.converted_to_action" : "finding.updated",
      resourceType: "finding",
      resourceId: updated.id,
      req,
    });

    const propRows = await db
      .select({ name: properties.name })
      .from(properties)
      .where(eq(properties.id, updated.propertyId))
      .limit(1);

    return jsonResponse({
      id: updated.id,
      organization_id: updated.organizationId,
      property_id: updated.propertyId,
      property_name: propRows[0]?.name || "Property",
      assessment_id: updated.assessmentId ?? null,
      title: updated.title,
      description: updated.description,
      hazard_category: updated.hazardCategory,
      severity: updated.severity,
      status: updated.status,
      evidence_source: updated.evidenceSource,
      linked_action_id: updated.linkedActionId ?? null,
      created_at: toIso(updated.createdAt),
      updated_at: toIso(updated.updatedAt),
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
