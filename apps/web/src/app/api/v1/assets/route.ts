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

    const rows = store.assets
      .filter((a) => a.organization_id === ctx.organization.id && (!propertyId || a.property_id === propertyId))
      .map((a) => ({
        ...a,
        property_name: propNames.get(a.property_id) || "Property",
      }));

    return jsonResponse(rows);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(req: Request) {
  try {
    const ctx = requireRoles(req, "owner", "admin", "manager");
    const parsed = CreateAssetSchema.safeParse(await req.json());
    if (!parsed.success) {
      return jsonResponse({ detail: parsed.error.issues[0]?.message || "Invalid asset payload." }, 400);
    }

    const prop = getOrgPropertyOr404(parsed.data.property_id, ctx.organization.id);
    const store = getStore();
    const ts = nowIso();
    const record = {
      id: newId(),
      organization_id: ctx.organization.id,
      property_id: prop.id,
      name: parsed.data.name,
      category: parsed.data.category,
      criticality: parsed.data.criticality,
      status: parsed.data.status,
      location_zone: parsed.data.location_zone,
      last_serviced_at: parsed.data.last_serviced_at,
      notes: parsed.data.notes,
      created_at: ts,
      updated_at: ts,
    };
    store.assets.push(record);
    saveStore();

    recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "asset.created",
      resourceType: "asset",
      resourceId: record.id,
      req,
      metadata: { property_id: prop.id, name: record.name },
    });

    return jsonResponse({ ...record, property_name: prop.name }, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
