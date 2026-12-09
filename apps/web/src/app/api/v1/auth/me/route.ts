import { getCurrentContext, handleRouteError, jsonResponse } from "@/lib/server/security";

export async function GET(req: Request) {
  try {
    const ctx = getCurrentContext(req);
    return jsonResponse({
      user: {
        id: ctx.user.id,
        email: ctx.user.email,
        full_name: ctx.user.full_name,
      },
      organization: {
        id: ctx.organization.id,
        name: ctx.organization.name,
        slug: ctx.organization.slug,
        industry: ctx.organization.industry,
        country_code: ctx.organization.country_code,
        currency_code: ctx.organization.currency_code,
        plan_tier: ctx.organization.plan_tier,
      },
      role: ctx.membership.role,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
