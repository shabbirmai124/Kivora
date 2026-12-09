import { getCurrentContext, handleRouteError, jsonResponse } from "@/lib/server/security";
import { getStore } from "@/lib/server/store";

export async function GET(req: Request) {
  try {
    const ctx = getCurrentContext(req);
    const store = getStore();

    const memberships = store.memberships
      .filter((m) => m.organization_id === ctx.organization.id)
      .sort((a, b) => a.created_at.localeCompare(b.created_at));

    const members = memberships
      .map((m) => {
        const u = store.users.find((user) => user.id === m.user_id);
        if (!u) return null;
        return {
          membership_id: m.id,
          user_id: u.id,
          email: u.email,
          full_name: u.full_name,
          role: m.role,
          created_at: m.created_at,
        };
      })
      .filter(Boolean);

    const orgProps = store.properties.filter((p) => p.organization_id === ctx.organization.id);
    const orgActions = store.actions.filter((a) => a.organization_id === ctx.organization.id);

    return jsonResponse({
      id: ctx.organization.id,
      name: ctx.organization.name,
      slug: ctx.organization.slug,
      industry: ctx.organization.industry,
      country_code: ctx.organization.country_code,
      currency_code: ctx.organization.currency_code,
      plan_tier: ctx.organization.plan_tier,
      members,
      property_count: orgProps.length,
      open_actions_count: orgActions.filter((a) => a.status !== "completed").length,
      completed_actions_count: orgActions.filter((a) => a.status === "completed").length,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
