import { and, eq } from "drizzle-orm";
import { db } from "@db/index.ts";
import { memberships, organizations, users } from "@db/schema.ts";
import type { MemberOut } from "@/lib/types";
import {
  ApiRouteError,
  authJsonResponse,
  createServerSession,
  enforceRateLimit,
  handleRouteError,
  recordAudit,
  serializeOrganizationSummary,
  verifyPassword,
} from "@/lib/server/security";

export async function POST(req: Request) {
  try {
    enforceRateLimit("auth_login", req, 25);
    const body = (await req.json()) as { email?: string; password?: string };
    const email = String(body.email || "").toLowerCase().trim();
    const password = String(body.password || "");

    if (!email || !password) {
      throw new ApiRouteError(422, "Email and password are required.");
    }

    const userRows = await db
      .select()
      .from(users)
      .where(and(eq(users.email, email), eq(users.isActive, true)))
      .limit(1);
    const user = userRows[0];

    if (!user) {
      await recordAudit({
        organizationId: null,
        actorUserId: null,
        action: "user.login_failed",
        resourceType: "user",
        resourceId: email,
        req,
      });
      throw new ApiRouteError(
        401,
        "No matching account found. Check your email or create a new organization workspace first."
      );
    }

    if (!user.passwordHash) {
      await recordAudit({
        organizationId: null,
        actorUserId: user.id,
        action: "user.login_failed",
        resourceType: "user",
        resourceId: email,
        req,
      });
      throw new ApiRouteError(
        401,
        "This email is linked to Google Sign-In. Click 'Continue with Google' above to sign in."
      );
    }

    if (!verifyPassword(password, user.passwordHash)) {
      await recordAudit({
        organizationId: null,
        actorUserId: user.id,
        action: "user.login_failed",
        resourceType: "user",
        resourceId: email,
        req,
      });
      throw new ApiRouteError(401, "Incorrect password. Please check your password and try again.");
    }

    const memRows = await db
      .select()
      .from(memberships)
      .where(eq(memberships.userId, user.id))
      .limit(1);
    const membership = memRows[0];
    if (!membership) {
      throw new ApiRouteError(403, "No organization attached to account.");
    }

    const orgRows = await db
      .select()
      .from(organizations)
      .where(eq(organizations.id, membership.organizationId))
      .limit(1);
    const org = orgRows[0];
    if (!org) {
      throw new ApiRouteError(404, "Organization not found.");
    }

    await recordAudit({
      organizationId: org.id,
      actorUserId: user.id,
      action: "user.logged_in",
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
