import type { MemberOut } from "@/lib/types";
import {
  ApiRouteError,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { getStore, saveStore } from "@/lib/server/store";

const VALID_ROLES: MemberOut["role"][] = ["owner", "admin", "manager", "viewer"];

export async function PATCH(
  req: Request,
  context: { params: Promise<{ memberId: string }> }
) {
  try {
    const ctx = requireRoles(req, "owner", "admin");
    const { memberId } = await context.params;
    const body = (await req.json()) as { role?: MemberOut["role"] };
    const nextRole = body.role;

    if (!nextRole || !VALID_ROLES.includes(nextRole)) {
      throw new ApiRouteError(422, "Invalid role.");
    }

    const store = getStore();
    const membership = store.memberships.find(
      (m) => m.id === memberId && m.organization_id === ctx.organization.id
    );
    if (!membership) {
      throw new ApiRouteError(404, "Member not found.");
    }

    if (membership.role === "owner" && nextRole !== "owner") {
      const ownerCount = store.memberships.filter(
        (m) => m.organization_id === ctx.organization.id && m.role === "owner"
      ).length;
      if (ownerCount <= 1) {
        throw new ApiRouteError(400, "Cannot demote the sole organization owner.");
      }
    }

    const oldRole = membership.role;
    membership.role = nextRole;
    saveStore();

    const user = store.users.find((u) => u.id === membership.user_id);
    recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "member.role_updated",
      resourceType: "membership",
      resourceId: membership.id,
      req,
      metadata: { old_role: oldRole, new_role: nextRole },
    });

    return jsonResponse({
      membership_id: membership.id,
      user_id: membership.user_id,
      email: user?.email || "",
      full_name: user?.full_name || "",
      role: membership.role,
      created_at: membership.created_at,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
