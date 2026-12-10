import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@db/index.ts";
import { actions, observations } from "@db/schema.ts";
import { generatePropertyPdfBytes } from "@/lib/server/reports";
import {
  getCurrentContext,
  getOrgPropertyOr404,
  handleRouteError,
  recordAudit,
  securityHeaders,
  serializeOrganizationSummary,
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

    const pdfBytes = generatePropertyPdfBytes({
      organization: serializeOrganizationSummary(ctx.organization),
      prop: serializePropertyRow(prop, latest, propActions),
      assessment: latest ? serializeAssessmentRow(latest, obsRows) : null,
      observations: obsRows.map(serializeObservationRow),
      actions: propActions.map((a) => serializeActionRow(a, prop.name)),
    });

    await recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "report.exported_pdf",
      resourceType: "property",
      resourceId: prop.id,
      req,
    });

    const filename = `kivora-resilience-${safeFilename(prop.name)}.pdf`;
    return new NextResponse(new Uint8Array(pdfBytes), {
      status: 200,
      headers: {
        ...securityHeaders(),
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
