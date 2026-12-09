import { ensureDemoWorkspace } from "@/lib/server/demo-seed";
import {
  createAccessToken,
  enforceRateLimit,
  handleRouteError,
  jsonResponse,
  recordAudit,
} from "@/lib/server/security";

export async function POST(req: Request) {
  try {
    enforceRateLimit("auth_demo", req, 30);
    const { user, membership, org } = ensureDemoWorkspace();

    recordAudit({
      organizationId: org.id,
      actorUserId: user.id,
      action: "user.demo_session_started",
      resourceType: "user",
      resourceId: user.id,
      req,
    });

    const access_token = createAccessToken({
      subject: user.id,
      orgId: org.id,
      role: membership.role,
    });

    return jsonResponse({
      access_token,
      token_type: "bearer",
      role: membership.role,
      user: { id: user.id, email: user.email, full_name: user.full_name },
      organization: {
        id: org.id,
        name: org.name,
        slug: org.slug,
        industry: org.industry,
        country_code: org.country_code,
        currency_code: org.currency_code,
        plan_tier: org.plan_tier,
      },
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
