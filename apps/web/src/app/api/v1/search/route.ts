import { eq } from "drizzle-orm";
import { db } from "@db/index.ts";
import {
  actions,
  assets,
  findings,
  maintenanceRecords,
  properties,
} from "@db/schema.ts";
import { getCurrentContext, handleRouteError, jsonResponse } from "@/lib/server/security";
import type { SearchResultItem } from "@/lib/types";

export async function GET(req: Request) {
  try {
    const ctx = await getCurrentContext(req);
    const url = new URL(req.url);
    const q = (url.searchParams.get("q") || "").trim().toLowerCase();
    if (q.length < 2) {
      return jsonResponse([]);
    }

    const orgId = ctx.organization.id;
    const [orgProps, orgAssets, orgFindings, orgActions, orgMaint] = await Promise.all([
      db.select().from(properties).where(eq(properties.organizationId, orgId)),
      db.select().from(assets).where(eq(assets.organizationId, orgId)),
      db.select().from(findings).where(eq(findings.organizationId, orgId)),
      db.select().from(actions).where(eq(actions.organizationId, orgId)),
      db.select().from(maintenanceRecords).where(eq(maintenanceRecords.organizationId, orgId)),
    ]);

    const results: SearchResultItem[] = [];

    for (const p of orgProps) {
      if (`${p.name} ${p.city} ${p.country} ${p.buildingType}`.toLowerCase().includes(q)) {
        results.push({
          id: p.id,
          type: "property",
          title: p.name,
          subtitle: `${[p.city, p.country].filter(Boolean).join(", ")} · ${p.buildingType.replace(/_/g, " ")}`,
          href: `/dashboard/properties/${p.id}`,
        });
      }
    }

    for (const a of orgAssets) {
      if (`${a.name} ${a.category} ${a.locationZone}`.toLowerCase().includes(q)) {
        results.push({
          id: a.id,
          type: "asset",
          title: a.name,
          subtitle: `${a.category} · ${a.criticality} criticality`,
          href: `/dashboard/assets`,
        });
      }
    }

    for (const f of orgFindings) {
      if (`${f.title} ${f.hazardCategory} ${f.description}`.toLowerCase().includes(q)) {
        results.push({
          id: f.id,
          type: "finding",
          title: f.title,
          subtitle: `${f.hazardCategory} · ${f.severity}`,
          href: `/dashboard/findings`,
        });
      }
    }

    for (const act of orgActions) {
      if (`${act.title} ${act.hazardCategory}`.toLowerCase().includes(q)) {
        results.push({
          id: act.id,
          type: "action",
          title: act.title,
          subtitle: `${act.status.replace(/_/g, " ")} · ${act.priority} priority`,
          href: `/dashboard/actions`,
        });
      }
    }

    for (const m of orgMaint) {
      if (`${m.title} ${m.assignedToName}`.toLowerCase().includes(q)) {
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
