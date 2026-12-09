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
import { getLatestAssessmentForProperty, getStore } from "@/lib/server/store";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    enforceRateLimit("advisor_ask", req, 25);
    const ctx = getCurrentContext(req);
    const { id } = await context.params;
    const prop = getOrgPropertyOr404(id, ctx.organization.id);
    const body = (await req.json()) as { question?: string };
    const question = String(body.question || "").trim();

    if (question.length < 3 || question.length > 1500) {
      throw new ApiRouteError(422, "Question must be between 3 and 1500 characters.");
    }

    const store = getStore();
    const latestAssessment = getLatestAssessmentForProperty(store, prop.id);
    const observations = latestAssessment
      ? store.observations.filter((o) => o.assessment_id === latestAssessment.id)
      : [];
    const openActions = store.actions
      .filter((a) => a.property_id === prop.id && a.status !== "completed")
      .sort((a, b) => b.created_at.localeCompare(a.created_at));

    const result = await answerPropertyQuestion({
      question,
      prop,
      assessment: latestAssessment,
      observations,
      openActions,
    });

    recordAudit({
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
