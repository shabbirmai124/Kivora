import { asc, eq } from "drizzle-orm";
import { db } from "@db/index.ts";
import { actions, memberships, properties, users } from "@db/schema.ts";
import { getCurrentContext, handleRouteError, jsonResponse } from "@/lib/server/security";
import { toIso } from "@/lib/server/store";

export async function GET(req: Request) {
  try {
    const ctx = await getCurrentContext(req);

    const [orgMemberships, orgProps, orgActions] = await Promise.all([
      db
        .select({
          membership_id: memberships.id,
          user_id: users.id,
          email: users.email,
          full_name: users.fullName,
          role: memberships.role,
          created_at: memberships.createdAt,
        })
        .from(memberships)
        .innerJoin(users, eq(memberships.userId, users.id))
        .where(eq(memberships.organizationId, ctx.organization.id))
        .orderBy(asc(memberships.createdAt)),
      db.select({ id: properties.id }).from(properties).where(eq(properties.organizationId, ctx.organization.id)),
      db.select({ status: actions.status }).from(actions).where(eq(actions.organizationId, ctx.organization.id)),
    ]);

    return jsonResponse({
      id: ctx.organization.id,
      name: ctx.organization.name,
      slug: ctx.organization.slug,
      industry: ctx.organization.industry,
      country_code: ctx.organization.countryCode,
      currency_code: ctx.organization.currencyCode,
      plan_tier: ctx.organization.planTier,
      members: orgMemberships.map((m) => ({
        ...m,
        created_at: toIso(m.created_at),
      })),
      property_count: orgProps.length,
      open_actions_count: orgActions.filter((a) => a.status !== "completed").length,
      completed_actions_count: orgActions.filter((a) => a.status === "completed").length,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
