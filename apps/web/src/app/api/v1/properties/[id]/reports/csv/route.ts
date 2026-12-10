import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@db/index.ts";
import { actions, observations } from "@db/schema.ts";
import { generatePropertyCsv } from "@/lib/server/reports";
import {
  getCurrentContext,
  getOrgPropertyOr404,
  handleRouteError,
  recordAudit,
  securityHeaders,
} from "@/lib/server/security";
import {
  getLatestAssessmentForProperty,
  serializeActionRow,
  serializeAssessmentRow,
  serializeObservationRow,
  serializePropertyRow,
} from "@/lib/server/store";

function safeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase() || "property";
}

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await getCurrentContext(req);
    const { id } = await context.params;
    const prop = await getOrgPropertyOr404(id, ctx.organization.id);

    const [latest, propActions] = await Promise.all([
      getLatestAssessmentForProperty(prop.id),
      db
        .select()
        .from(actions)
        .where(eq(actions.propertyId, prop.id))
        .orderBy(desc(actions.createdAt)),
    ]);

    const obsRows = latest
      ? await db.select().from(observations).where(eq(observations.assessmentId, latest.id))
      : [];

    const serializedObs = obsRows.map(serializeObservationRow);
    const csvText = generatePropertyCsv({
      prop: serializePropertyRow(prop, latest, propActions),
      assessment: latest ? serializeAssessmentRow(latest, obsRows) : null,
      observations: serializedObs,
      actions: propActions.map((a) => serializeActionRow(a, prop.name)),
    });

    await recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "report.exported_csv",
      resourceType: "property",
      resourceId: prop.id,
      req,
    });

    const filename = `kivora-resilience-${safeFilename(prop.name)}.csv`;
    return new NextResponse(csvText, {
      status: 200,
      headers: {
        ...securityHeaders(),
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
