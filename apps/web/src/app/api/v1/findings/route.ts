import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@db/index.ts";
import { findings, properties } from "@db/schema.ts";
import {
  getCurrentContext,
  getOrgPropertyOr404,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { newId, toIso } from "@/lib/server/store";

const CreateFindingSchema = z.object({
  property_id: z.string().min(1),
  assessment_id: z.string().nullable().optional().default(null),
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().max(2000).optional().default(""),
  hazard_category: z.string().trim().min(2).max(50).default("flood"),
  severity: z.enum(["critical", "high", "medium", "low"]).default("medium"),
  evidence_source: z.string().trim().max(240).optional().default("Internal inspection / assessment review"),
});

function serializeFinding(f: typeof findings.$inferSelect, propertyName: string) {
  return {
    id: f.id,
    organization_id: f.organizationId,
    property_id: f.propertyId,
    property_name: propertyName,
    assessment_id: f.assessmentId ?? null,
    title: f.title,
    description: f.description,
    hazard_category: f.hazardCategory,
    severity: f.severity,
    status: f.status,
    evidence_source: f.evidenceSource,
    linked_action_id: f.linkedActionId ?? null,
    created_at: toIso(f.createdAt),
    updated_at: toIso(f.updatedAt),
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
      db
        .select()
        .from(findings)
        .where(eq(findings.organizationId, ctx.organization.id))
        .orderBy(desc(findings.createdAt)),
    ]);

    const propNames = new Map(orgProps.map((p) => [p.id, p.name]));
    const filtered = propertyId ? rows.filter((f) => f.propertyId === propertyId) : rows;
    return jsonResponse(filtered.map((f) => serializeFinding(f, propNames.get(f.propertyId) || "Property")));
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await requireRoles(req, "owner", "admin", "manager");
    const parsed = CreateFindingSchema.safeParse(await req.json());
    if (!parsed.success) {
      return jsonResponse({ detail: parsed.error.issues[0]?.message || "Invalid finding payload." }, 400);
    }

    const prop = await getOrgPropertyOr404(parsed.data.property_id, ctx.organization.id);
    const now = new Date();
    const [record] = await db
      .insert(findings)
      .values({
        id: newId(),
        organizationId: ctx.organization.id,
        propertyId: prop.id,
        assessmentId: parsed.data.assessment_id,
        title: parsed.data.title,
        description: parsed.data.description,
        hazardCategory: parsed.data.hazard_category,
        severity: parsed.data.severity,
        status: "open",
        evidenceSource: parsed.data.evidence_source,
        linkedActionId: null,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    await recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "finding.created",
      resourceType: "finding",
      resourceId: record.id,
      req,
      metadata: { property_id: prop.id, severity: record.severity },
    });

    return jsonResponse(serializeFinding(record, prop.name), 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
