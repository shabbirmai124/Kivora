import { ensureDemoWorkspace } from "@/lib/server/demo-seed";
import type { MemberOut } from "@/lib/types";
import {
  authJsonResponse,
  createServerSession,
  enforceRateLimit,
  handleRouteError,
  recordAudit,
  serializeOrganizationSummary,
} from "@/lib/server/security";

export async function POST(req: Request) {
  try {
    enforceRateLimit("auth_demo", req, 30);
    const { user, membership, org } = await ensureDemoWorkspace();

    await recordAudit({
      organizationId: org.id,
      actorUserId: user.id,
      action: "user.demo_session_started",
      resourceType: "user",
      resourceId: user.id,
      req,
    });

    const role = membership.role as MemberOut["role"];
    const access_token = await createServerSession({
      userId: user.id,
      orgId: org.id,
      role,
    });

    return authJsonResponse(
      {
        access_token,
        token_type: "bearer",
        role,
        user: { id: user.id, email: user.email, full_name: user.fullName },
        organization: serializeOrganizationSummary(org),
      },
      access_token
    );
  } catch (err) {
    return handleRouteError(err);
  }
}
