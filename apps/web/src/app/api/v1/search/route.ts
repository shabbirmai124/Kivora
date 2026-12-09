import { getCurrentContext, handleRouteError, jsonResponse } from "@/lib/server/security";
import { getStore } from "@/lib/server/store";
import type { SearchResultItem } from "@/lib/types";

export async function GET(req: Request) {
  try {
    const ctx = getCurrentContext(req);
    const url = new URL(req.url);
    const q = (url.searchParams.get("q") || "").trim().toLowerCase();
    if (q.length < 2) {
      return jsonResponse([]);
    }

    const store = getStore();
    const orgId = ctx.organization.id;
    const results: SearchResultItem[] = [];

    for (const p of store.properties) {
      if (p.organization_id !== orgId) continue;
      if (`${p.name} ${p.city} ${p.country} ${p.building_type}`.toLowerCase().includes(q)) {
        results.push({
          id: p.id,
          type: "property",
          title: p.name,
          subtitle: `${[p.city, p.country].filter(Boolean).join(", ")} · ${p.building_type.replace(/_/g, " ")}`,
          href: `/dashboard/properties/${p.id}`,
        });
      }
    }

    for (const a of store.assets) {
      if (a.organization_id !== orgId) continue;
      if (`${a.name} ${a.category} ${a.location_zone}`.toLowerCase().includes(q)) {
        results.push({
          id: a.id,
          type: "asset",
          title: a.name,
          subtitle: `${a.category} · ${a.criticality} criticality`,
          href: `/dashboard/assets`,
        });
      }
    }

    for (const f of store.findings) {
      if (f.organization_id !== orgId) continue;
      if (`${f.title} ${f.hazard_category} ${f.description}`.toLowerCase().includes(q)) {
        results.push({
          id: f.id,
          type: "finding",
          title: f.title,
          subtitle: `${f.hazard_category} · ${f.severity}`,
          href: `/dashboard/findings`,
        });
      }
    }

    for (const act of store.actions) {
      if (act.organization_id !== orgId) continue;
      if (`${act.title} ${act.hazard_category}`.toLowerCase().includes(q)) {
        results.push({
          id: act.id,
          type: "action",
          title: act.title,
          subtitle: `${act.status.replace(/_/g, " ")} · ${act.priority} priority`,
          href: `/dashboard/actions`,
        });
      }
    }

    for (const m of store.maintenanceRecords) {
      if (m.organization_id !== orgId) continue;
      if (`${m.title} ${m.assigned_to_name}`.toLowerCase().includes(q)) {
        results.push({
          id: m.id,
          type: "maintenance",
          title: m.title,
          subtitle: `Maintenance · ${m.status}`,
          href: `/dashboard/maintenance`,
        });
      }
    }

    return jsonResponse(results.slice(0, 20));
  } catch (err) {
    return handleRouteError(err);
  }
}
