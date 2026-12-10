import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@db/index.ts";
import {
  actions,
  assessments,
  inspections,
  maintenanceRecords,
  notificationReads,
  properties,
} from "@db/schema.ts";
import { getCurrentContext, handleRouteError, jsonResponse } from "@/lib/server/security";
import { toIso } from "@/lib/server/store";
import type { NotificationItemOut } from "@/lib/types";

export async function GET(req: Request) {
  try {
    const ctx = await getCurrentContext(req);
    const orgId = ctx.organization.id;

    const [readRows, orgProps, orgActions, orgInspections, orgMaint, orgAssessments] =
      await Promise.all([
        db
          .select()
          .from(notificationReads)
          .where(
            and(
              eq(notificationReads.organizationId, orgId),
              eq(notificationReads.userId, ctx.user.id)
            )
          )
          .limit(1),
        db
          .select({ id: properties.id, name: properties.name })
          .from(properties)
          .where(eq(properties.organizationId, orgId)),
        db.select().from(actions).where(eq(actions.organizationId, orgId)),
        db.select().from(inspections).where(eq(inspections.organizationId, orgId)),
        db.select().from(maintenanceRecords).where(eq(maintenanceRecords.organizationId, orgId)),
        db
          .select()
          .from(assessments)
          .where(eq(assessments.organizationId, orgId))
          .orderBy(desc(assessments.assessedAt))
          .limit(5),
      ]);

    const readIds = new Set(readRows[0]?.readIds || []);
    const propNames = new Map(orgProps.map((p) => [p.id, p.name]));

    const items: NotificationItemOut[] = [];
    const nowMs = Date.now();

    for (const act of orgActions) {
      if (act.status === "completed") continue;
      const isOverdue = act.dueDate ? new Date(act.dueDate).getTime() < nowMs : false;
      if (isOverdue || act.priority === "critical" || act.priority === "high") {
        const id = `action-${act.id}`;
        items.push({
          id,
          category: "action",
          severity: isOverdue || act.priority === "critical" ? "alert" : "warning",
          title: isOverdue ? `Overdue action: ${act.title}` : `Priority action: ${act.title}`,
          detail: `${propNames.get(act.propertyId) || "Property"} · Priority: ${act.priority}`,
          href: `/dashboard/properties/${act.propertyId}`,
          created_at: toIso(act.updatedAt),
          read: readIds.has(id),
        });
      }
    }

    for (const insp of orgInspections) {
      if (insp.status === "completed" || insp.status === "cancelled") continue;
      const id = `insp-${insp.id}`;
      const isDue = insp.nextDueAt
        ? new Date(insp.nextDueAt).getTime() <= nowMs + 7 * 86400_000
        : false;
      if (isDue || insp.status === "scheduled") {
        items.push({
          id,
          category: "inspection",
          severity: isDue ? "warning" : "info",
          title: `Inspection ${insp.status}: ${propNames.get(insp.propertyId) || "Site"}`,
          detail: insp.nextDueAt
            ? `Due ${new Date(insp.nextDueAt).toLocaleDateString()}`
            : "Scheduled site check",
          href: "/dashboard/inspections",
          created_at: toIso(insp.createdAt),
          read: readIds.has(id),
        });
      }
    }

    for (const maint of orgMaint) {
      if (maint.status === "completed") continue;
      const overdue = new Date(maint.dueAt).getTime() < nowMs;
      const id = `maint-${maint.id}`;
      items.push({
        id,
        category: "maintenance",
        severity: overdue ? "alert" : "info",
        title: overdue
          ? `Overdue maintenance: ${maint.title}`
          : `Scheduled maintenance: ${maint.title}`,
        detail: `${propNames.get(maint.propertyId) || "Site"} · Due ${new Date(
          maint.dueAt
        ).toLocaleDateString()}`,
        href: "/dashboard/maintenance",
        created_at: toIso(maint.updatedAt),
        read: readIds.has(id),
      });
    }

    for (const assess of orgAssessments) {
      const id = `assess-${assess.id}`;
      items.push({
        id,
        category: "assessment",
        severity: assess.overallTier === "high" ? "alert" : "info",
        title: `Assessment completed: ${propNames.get(assess.propertyId) || "Property"}`,
        detail: `Overall tier: ${assess.overallTier.toUpperCase()} (${assess.overallScore.toFixed(0)}/100)`,
        href: `/dashboard/properties/${assess.propertyId}`,
        created_at: toIso(assess.assessedAt),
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
    const ctx = await getCurrentContext(req);
    const parsed = MarkReadSchema.safeParse(await req.json());
    if (!parsed.success) {
      return jsonResponse({ detail: "Provide notification_ids array." }, 400);
    }

    const existing = await db
      .select()
      .from(notificationReads)
      .where(
        and(
          eq(notificationReads.organizationId, ctx.organization.id),
          eq(notificationReads.userId, ctx.user.id)
        )
      )
      .limit(1);

    const merged = Array.from(
      new Set([...(existing[0]?.readIds || []), ...parsed.data.notification_ids])
    );

    await db
      .insert(notificationReads)
      .values({
        organizationId: ctx.organization.id,
        userId: ctx.user.id,
        readIds: merged,
      })
      .onConflictDoUpdate({
        target: [notificationReads.organizationId, notificationReads.userId],
        set: { readIds: merged },
      });

    return jsonResponse({ updated: merged.length });
  } catch (err) {
    return handleRouteError(err);
  }
}
