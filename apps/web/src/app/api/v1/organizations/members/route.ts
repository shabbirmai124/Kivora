import type { MemberOut } from "@/lib/types";
import {
  ApiRouteError,
  handleRouteError,
  hashPassword,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { getStore, newId, nowIso, saveStore } from "@/lib/server/store";

const VALID_ROLES: MemberOut["role"][] = ["owner", "admin", "manager", "viewer"];

export async function POST(req: Request) {
  try {
    const ctx = requireRoles(req, "owner", "admin");
    const body = (await req.json()) as {
      email?: string;
      full_name?: string;
      role?: MemberOut["role"];
      temporary_password?: string;
    };

    const email = String(body.email || "").toLowerCase().trim();
    const fullName = String(body.full_name || "").trim();
    const role = (body.role || "manager") as MemberOut["role"];
    const tempPassword = String(body.temporary_password || "");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new ApiRouteError(422, "Invalid email address.");
    }
    if (fullName.length < 2 || fullName.length > 120) {
      throw new ApiRouteError(422, "Full name must be between 2 and 120 characters.");
    }
    if (!VALID_ROLES.includes(role)) {
      throw new ApiRouteError(422, "Invalid role.");
    }
    if (tempPassword.length < 10 || tempPassword.length > 128) {
      throw new ApiRouteError(422, "Temporary password must be at least 10 characters.");
    }

    const store = getStore();
    let user = store.users.find((u) => u.email === email);
    const now = nowIso();

    if (user) {
      const existing = store.memberships.find(
        (m) => m.user_id === user!.id && m.organization_id === ctx.organization.id
      );
      if (existing) {
        throw new ApiRouteError(409, "User is already a member.");
      }
    } else {
      user = {
        id: newId(),
        email,
        full_name: fullName,
        password_hash: hashPassword(tempPassword),
        is_active: true,
        created_at: now,
      };
      store.users.push(user);
    }

    const membership = {
      id: newId(),
      user_id: user.id,
      organization_id: ctx.organization.id,
      role,
      created_at: now,
    };
    store.memberships.push(membership);
    saveStore();

    recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "member.added",
      resourceType: "membership",
      resourceId: membership.id,
      req,
      metadata: { email: user.email, role: membership.role },
    });

    return jsonResponse(
      {
        membership_id: membership.id,
        user_id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: membership.role,
        created_at: membership.created_at,
      },
      201
    );
  } catch (err) {
    return handleRouteError(err);
  }
}
