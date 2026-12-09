import {
  ApiRouteError,
  createAccessToken,
  enforceRateLimit,
  handleRouteError,
  jsonResponse,
  recordAudit,
  verifyPassword,
} from "@/lib/server/security";
import { getStore } from "@/lib/server/store";

export async function POST(req: Request) {
  try {
    enforceRateLimit("auth_login", req, 25);
    const body = (await req.json()) as { email?: string; password?: string };
    const email = String(body.email || "").toLowerCase().trim();
    const password = String(body.password || "");

    const store = getStore();
    const user = store.users.find((u) => u.email === email && u.is_active);
    if (!user || !verifyPassword(password, user.password_hash)) {
      recordAudit({
        organizationId: null,
        actorUserId: user?.id ?? null,
        action: "user.login_failed",
        resourceType: "user",
        resourceId: email,
        req,
      });
      throw new ApiRouteError(401, "Invalid email or password.");
    }

    const membership = store.memberships.find((m) => m.user_id === user.id);
    if (!membership) {
      throw new ApiRouteError(403, "No organization attached to account.");
    }
    const org = store.organizations.find((o) => o.id === membership.organization_id);
    if (!org) {
      throw new ApiRouteError(404, "Organization not found.");
    }

    recordAudit({
      organizationId: org.id,
      actorUserId: user.id,
      action: "user.logged_in",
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
