import { and, eq } from "drizzle-orm";
import { db } from "@db/index.ts";
import { memberships, users } from "@db/schema.ts";
import type { MemberOut } from "@/lib/types";
import {
  ApiRouteError,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { toIso } from "@/lib/server/store";

const VALID_ROLES: MemberOut["role"][] = ["owner", "admin", "manager", "viewer"];

export async function PATCH(
  req: Request,
  context: { params: Promise<{ memberId: string }> }
) {
  try {
    const ctx = await requireRoles(req, "owner", "admin");
    const { memberId } = await context.params;
    const body = (await req.json()) as { role?: MemberOut["role"] };
    const nextRole = body.role;

    if (!nextRole || !VALID_ROLES.includes(nextRole)) {
      throw new ApiRouteError(422, "Invalid role.");
    }

    const found = await db
      .select()
      .from(memberships)
      .where(and(eq(memberships.id, memberId), eq(memberships.organizationId, ctx.organization.id)))
      .limit(1);
    const membership = found[0];
    if (!membership) {
      throw new ApiRouteError(404, "Member not found.");
    }

    if (membership.role === "owner" && nextRole !== "owner") {
      const owners = await db
        .select({ id: memberships.id })
        .from(memberships)
        .where(and(eq(memberships.organizationId, ctx.organization.id), eq(memberships.role, "owner")));
      if (owners.length <= 1) {
        throw new ApiRouteError(400, "Cannot demote the sole organization owner.");
      }
    }

    const oldRole = membership.role;
    const [updated] = await db
      .update(memberships)
      .set({ role: nextRole })
      .where(eq(memberships.id, membership.id))
      .returning();

    const userRows = await db.select().from(users).where(eq(users.id, membership.userId)).limit(1);
    const memberUser = userRows[0];

    await recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "member.role_updated",
      resourceType: "membership",
      resourceId: membership.id,
      req,
      metadata: { old_role: oldRole, new_role: nextRole },
    });

    return jsonResponse({
      membership_id: updated.id,
      user_id: updated.userId,
      email: memberUser?.email || "",
      full_name: memberUser?.fullName || "",
      role: updated.role,
      created_at: toIso(updated.createdAt),
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
