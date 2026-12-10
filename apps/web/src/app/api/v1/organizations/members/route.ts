import { and, eq } from "drizzle-orm";
import { db } from "@db/index.ts";
import { memberships, users } from "@db/schema.ts";
import type { MemberOut } from "@/lib/types";
import {
  ApiRouteError,
  handleRouteError,
  hashPassword,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { newId, toIso } from "@/lib/server/store";

const VALID_ROLES: MemberOut["role"][] = ["owner", "admin", "manager", "viewer"];

export async function POST(req: Request) {
  try {
    const ctx = await requireRoles(req, "owner", "admin");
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

    const existingUsers = await db.select().from(users).where(eq(users.email, email)).limit(1);
    let user = existingUsers[0];

    if (user) {
      const existingMember = await db
        .select()
        .from(memberships)
        .where(and(eq(memberships.userId, user.id), eq(memberships.organizationId, ctx.organization.id)))
        .limit(1);
      if (existingMember[0]) {
        throw new ApiRouteError(409, "User is already a member.");
      }
    } else {
      const insertedUsers = await db
        .insert(users)
        .values({
          id: newId(),
          email,
          fullName,
          passwordHash: hashPassword(tempPassword),
          isActive: true,
        })
        .returning();
      user = insertedUsers[0];
    }

    const [membership] = await db
      .insert(memberships)
      .values({
        id: newId(),
        userId: user.id,
        organizationId: ctx.organization.id,
        role,
      })
      .returning();

    await recordAudit({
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
        full_name: user.fullName,
        role: membership.role,
        created_at: toIso(membership.createdAt),
      },
      201
    );
  } catch (err) {
    return handleRouteError(err);
  }
}
