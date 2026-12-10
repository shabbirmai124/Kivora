import { and, desc, eq, ne } from "drizzle-orm";
import { db } from "@db/index.ts";
import { actions, observations } from "@db/schema.ts";
import { answerPropertyQuestion } from "@/lib/server/advisor";
import {
  ApiRouteError,
  enforceRateLimit,
  getCurrentContext,
  getOrgPropertyOr404,
  handleRouteError,
  jsonResponse,
  recordAudit,
} from "@/lib/server/security";
import {
  getLatestAssessmentForProperty,
  serializeActionRow,
  serializeAssessmentRow,
  serializeObservationRow,
  serializePropertyRow,
} from "@/lib/server/store";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    enforceRateLimit("advisor_ask", req, 25);
    const ctx = await getCurrentContext(req);
    const { id } = await context.params;
    const prop = await getOrgPropertyOr404(id, ctx.organization.id);
    const body = (await req.json()) as { question?: string };
    const question = String(body.question || "").trim();

    if (question.length < 3 || question.length > 1500) {
      throw new ApiRouteError(422, "Question must be between 3 and 1500 characters.");
    }

    const [latest, openActions] = await Promise.all([
      getLatestAssessmentForProperty(prop.id),
      db
        .select()
        .from(actions)
        .where(and(eq(actions.propertyId, prop.id), ne(actions.status, "completed")))
        .orderBy(desc(actions.createdAt)),
    ]);

    const obsRows = latest
      ? await db.select().from(observations).where(eq(observations.assessmentId, latest.id))
      : [];

    const result = await answerPropertyQuestion({
      question,
      prop: serializePropertyRow(prop, latest, openActions),
      assessment: latest ? serializeAssessmentRow(latest, obsRows) : null,
      observations: obsRows.map(serializeObservationRow),
      openActions: openActions.map((a) => serializeActionRow(a, prop.name)),
    });

    await recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "advisor.queried",
      resourceType: "property",
      resourceId: prop.id,
      req,
      metadata: { synthesis_mode: result.synthesis_mode },
    });

    return jsonResponse(result);
  } catch (err) {
    return handleRouteError(err);
  }
}
