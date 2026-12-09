import { z } from "zod";
import { getCurrentContext, handleRouteError, jsonResponse } from "@/lib/server/security";
import { getStore, saveStore } from "@/lib/server/store";
import type { NotificationItemOut } from "@/lib/types";

export async function GET(req: Request) {
  try {
    const ctx = getCurrentContext(req);
    const store = getStore();
    const orgId = ctx.organization.id;
    const readEntry = store.notificationReads.find(
      (r) => r.organization_id === orgId && r.user_id === ctx.user.id
    );
    const readIds = new Set(readEntry?.read_ids || []);
    const propNames = new Map(
      store.properties.filter((p) => p.organization_id === orgId).map((p) => [p.id, p.name])
    );

    const items: NotificationItemOut[] = [];
    const nowMs = Date.now();

    for (const act of store.actions) {
      if (act.organization_id !== orgId || act.status === "completed") continue;
      const isOverdue = act.due_date ? new Date(act.due_date).getTime() < nowMs : false;
      if (isOverdue || act.priority === "critical" || act.priority === "high") {
        const id = `action-${act.id}`;
        items.push({
          id,
          category: "action",
          severity: isOverdue || act.priority === "critical" ? "alert" : "warning",
          title: isOverdue ? `Overdue action: ${act.title}` : `Priority action: ${act.title}`,
          detail: `${propNames.get(act.property_id) || "Property"} · Priority: ${act.priority}`,
          href: `/dashboard/properties/${act.property_id}`,
          created_at: act.updated_at,
          read: readIds.has(id),
        });
      }
    }

    for (const insp of store.inspections) {
      if (insp.organization_id !== orgId || insp.status === "completed" || insp.status === "cancelled") {
        continue;
      }
      const id = `insp-${insp.id}`;
      const isDue = insp.next_due_at ? new Date(insp.next_due_at).getTime() <= nowMs + 7 * 86400_000 : false;
      if (isDue || insp.status === "scheduled") {
        items.push({
          id,
          category: "inspection",
          severity: isDue ? "warning" : "info",
          title: `Inspection ${insp.status}: ${propNames.get(insp.property_id) || "Site"}`,
          detail: insp.next_due_at
            ? `Due ${new Date(insp.next_due_at).toLocaleDateString()}`
            : "Scheduled site check",
          href: "/dashboard/inspections",
          created_at: insp.created_at,
          read: readIds.has(id),
        });
      }
    }

    for (const maint of store.maintenanceRecords) {
      if (maint.organization_id !== orgId || maint.status === "completed") continue;
      const overdue = new Date(maint.due_at).getTime() < nowMs;
      const id = `maint-${maint.id}`;
      items.push({
        id,
        category: "maintenance",
        severity: overdue ? "alert" : "info",
        title: overdue ? `Overdue maintenance: ${maint.title}` : `Scheduled maintenance: ${maint.title}`,
        detail: `${propNames.get(maint.property_id) || "Site"} · Due ${new Date(maint.due_at).toLocaleDateString()}`,
        href: "/dashboard/maintenance",
        created_at: maint.updated_at,
        read: readIds.has(id),
      });
    }

    for (const assess of store.assessments
      .filter((a) => a.organization_id === orgId)
      .sort((a, b) => b.assessed_at.localeCompare(a.assessed_at))
      .slice(0, 5)) {
      const id = `assess-${assess.id}`;
      items.push({
        id,
        category: "assessment",
        severity: assess.overall_tier === "high" ? "alert" : "info",
        title: `Assessment completed: ${propNames.get(assess.property_id) || "Property"}`,
        detail: `Overall tier: ${assess.overall_tier.toUpperCase()} (${assess.overall_score.toFixed(0)}/100)`,
        href: `/dashboard/properties/${assess.property_id}`,
        created_at: assess.assessed_at,
        read: readIds.has(id),
      });
    }

    items.sort((a, b) => b.created_at.localeCompare(a.created_at));
    return jsonResponse(items.slice(0, 40));
  } catch (err) {
    return handleRouteError(err);
  }
}

const MarkReadSchema = z.object({
  notification_ids: z.array(z.string()).min(1),
});

export async function POST(req: Request) {
  try {
    const ctx = getCurrentContext(req);
    const parsed = MarkReadSchema.safeParse(await req.json());
    if (!parsed.success) {
      return jsonResponse({ detail: "Provide notification_ids array." }, 400);
    }

    const store = getStore();
    let entry = store.notificationReads.find(
      (r) => r.organization_id === ctx.organization.id && r.user_id === ctx.user.id
    );
    if (!entry) {
      entry = {
        organization_id: ctx.organization.id,
        user_id: ctx.user.id,
        read_ids: [],
      };
      store.notificationReads.push(entry);
    }
    const merged = new Set([...entry.read_ids, ...parsed.data.notification_ids]);
    entry.read_ids = Array.from(merged);
    saveStore();
    return jsonResponse({ updated: entry.read_ids.length });
  } catch (err) {
    return handleRouteError(err);
  }
}
