import {
  getCurrentContext,
  getOrgPropertyOr404,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { getStore, newId, nowIso, saveStore, type InspectionRecord } from "@/lib/server/store";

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

    let rows = store.inspections.filter((i) => i.organization_id === ctx.organization.id);
    if (propertyId) {
      rows = rows.filter((i) => i.property_id === propertyId);
    }
    rows = rows.sort((a, b) => {
      if (a.next_due_at && b.next_due_at) return a.next_due_at.localeCompare(b.next_due_at);
      if (a.next_due_at) return -1;
      if (b.next_due_at) return 1;
      return b.created_at.localeCompare(a.created_at);
    });

    return jsonResponse(
      rows.map((record) => ({
        ...record,
        property_name: propNames.get(record.property_id) || "",
      }))
    );
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(req: Request) {
  try {
    const ctx = requireRoles(req, "owner", "admin", "manager");
    const body = (await req.json()) as {
      property_id?: string;
      findings?: string;
      next_due_at?: string | null;
    };

    const prop = getOrgPropertyOr404(String(body.property_id || ""), ctx.organization.id);
    const record: InspectionRecord = {
      id: newId(),
      organization_id: ctx.organization.id,
      property_id: prop.id,
      inspector_user_id: ctx.user.id,
      status: "scheduled",
      findings: String(body.findings || "").trim().slice(0, 4000),
      inspected_at: null,
      next_due_at: body.next_due_at || null,
      created_at: nowIso(),
    };

    const store = getStore();
    store.inspections.push(record);
    saveStore();

    recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "inspection.scheduled",
      resourceType: "inspection",
      resourceId: record.id,
      req,
      metadata: { property_id: prop.id },
    });

    return jsonResponse({ ...record, property_name: prop.name }, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
