import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@db/index.ts";
import { assets, properties } from "@db/schema.ts";
import {
  getCurrentContext,
  getOrgPropertyOr404,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { newId, toIso } from "@/lib/server/store";

const CreateAssetSchema = z.object({
  property_id: z.string().min(1),
  name: z.string().trim().min(2).max(160),
  category: z.string().trim().min(2).max(80).default("infrastructure"),
  criticality: z.enum(["critical", "high", "medium", "low"]).default("medium"),
  status: z.enum(["operational", "attention_needed", "offline", "retired"]).default("operational"),
  location_zone: z.string().trim().max(120).optional().default(""),
  last_serviced_at: z.string().nullable().optional().default(null),
  notes: z.string().trim().max(1000).optional().default(""),
});

function serializeAsset(a: typeof assets.$inferSelect, propertyName: string) {
  return {
    id: a.id,
    organization_id: a.organizationId,
    property_id: a.propertyId,
    property_name: propertyName,
    name: a.name,
    category: a.category,
    criticality: a.criticality,
    status: a.status,
    location_zone: a.locationZone,
    last_serviced_at: a.lastServicedAt ?? null,
    notes: a.notes,
    created_at: toIso(a.createdAt),
    updated_at: toIso(a.updatedAt),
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
      db.select().from(assets).where(eq(assets.organizationId, ctx.organization.id)),
    ]);

    const propNames = new Map(orgProps.map((p) => [p.id, p.name]));
    const filtered = propertyId ? rows.filter((a) => a.propertyId === propertyId) : rows;
    return jsonResponse(filtered.map((a) => serializeAsset(a, propNames.get(a.propertyId) || "Property")));
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await requireRoles(req, "owner", "admin", "manager");
    const parsed = CreateAssetSchema.safeParse(await req.json());
    if (!parsed.success) {
      return jsonResponse({ detail: parsed.error.issues[0]?.message || "Invalid asset payload." }, 400);
    }

    const prop = await getOrgPropertyOr404(parsed.data.property_id, ctx.organization.id);
    const now = new Date();
    const [record] = await db
      .insert(assets)
      .values({
        id: newId(),
        organizationId: ctx.organization.id,
        propertyId: prop.id,
        name: parsed.data.name,
        category: parsed.data.category,
        criticality: parsed.data.criticality,
        status: parsed.data.status,
        locationZone: parsed.data.location_zone,
        lastServicedAt: parsed.data.last_serviced_at,
        notes: parsed.data.notes,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    await recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "asset.created",
      resourceType: "asset",
      resourceId: record.id,
      req,
      metadata: { property_id: prop.id, name: record.name },
    });

    return jsonResponse(serializeAsset(record, prop.name), 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
