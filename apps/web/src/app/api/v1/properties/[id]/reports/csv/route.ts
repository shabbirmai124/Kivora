import { NextResponse } from "next/server";
import { generatePropertyCsv } from "@/lib/server/reports";
import {
  getCurrentContext,
  getOrgPropertyOr404,
  handleRouteError,
  recordAudit,
  securityHeaders,
} from "@/lib/server/security";
import { getLatestAssessmentForProperty, getStore } from "@/lib/server/store";

function safeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase() || "property";
}

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = getCurrentContext(req);
    const { id } = await context.params;
    const prop = getOrgPropertyOr404(id, ctx.organization.id);
    const store = getStore();

    const latest = getLatestAssessmentForProperty(store, prop.id);
    const observations = latest
      ? store.observations.filter((o) => o.assessment_id === latest.id)
      : [];
    const actions = store.actions
      .filter((a) => a.property_id === prop.id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));

    const csvText = generatePropertyCsv({
      prop,
      assessment: latest,
      observations,
      actions,
    });

    recordAudit({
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
