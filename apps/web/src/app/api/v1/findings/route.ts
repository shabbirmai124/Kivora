import { z } from "zod";
import {
  getCurrentContext,
  getOrgPropertyOr404,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { getStore, newId, nowIso, saveStore } from "@/lib/server/store";

const CreateFindingSchema = z.object({
  property_id: z.string().min(1),
  assessment_id: z.string().nullable().optional().default(null),
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().max(2000).optional().default(""),
  hazard_category: z.string().trim().min(2).max(50).default("flood"),
  severity: z.enum(["critical", "high", "medium", "low"]).default("medium"),
  evidence_source: z.string().trim().max(240).optional().default("Internal inspection / assessment review"),
});

export async function GET(req: Request) {
  try {
    const ctx = getCurrentContext(req);
    const url = new URL(req.url);
    const propertyId = url.searchParams.get("property_id");
    const store = getStore();
    const propNames = new Map(
      store.properties
        .filter((p) => p.organization_id === ctx.organization.id)
        .map((p) => [p.id, p.name])
    );

    const rows = store.findings
      .filter((f) => f.organization_id === ctx.organization.id && (!propertyId || f.property_id === propertyId))
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((f) => ({
        ...f,
        property_name: propNames.get(f.property_id) || "Property",
      }));

    return jsonResponse(rows);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(req: Request) {
  try {
    const ctx = requireRoles(req, "owner", "admin", "manager");
    const parsed = CreateFindingSchema.safeParse(await req.json());
    if (!parsed.success) {
      return jsonResponse({ detail: parsed.error.issues[0]?.message || "Invalid finding payload." }, 400);
    }

    const prop = getOrgPropertyOr404(parsed.data.property_id, ctx.organization.id);
    const store = getStore();
    const ts = nowIso();
    const record = {
      id: newId(),
      organization_id: ctx.organization.id,
      property_id: prop.id,
      assessment_id: parsed.data.assessment_id,
      title: parsed.data.title,
      description: parsed.data.description,
      hazard_category: parsed.data.hazard_category,
      severity: parsed.data.severity,
      status: "open" as const,
      evidence_source: parsed.data.evidence_source,
      linked_action_id: null,
      created_at: ts,
      updated_at: ts,
    };
    store.findings.push(record);
    saveStore();

    recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "finding.created",
      resourceType: "finding",
      resourceId: record.id,
      req,
      metadata: { property_id: prop.id, severity: record.severity },
    });

    return jsonResponse({ ...record, property_name: prop.name }, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
