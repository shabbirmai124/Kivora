import { adminAuth } from "@/lib/firebase-admin";
import type { MemberOut } from "@/lib/types";
import {
  ApiRouteError,
  authJsonResponse,
  createServerSession,
  enforceRateLimit,
  handleRouteError,
  recordAudit,
  serializeOrganizationSummary,
  upsertFirebaseUserAndWorkspace,
} from "@/lib/server/security";

export async function POST(req: Request) {
  try {
    enforceRateLimit("auth_google", req, 30);
    const authHeader = req.headers.get("authorization") || "";
    let idToken = "";
    if (authHeader.toLowerCase().startsWith("bearer ")) {
      idToken = authHeader.slice(7).trim();
    } else {
      const body = (await req.json().catch(() => ({}))) as { id_token?: string };
      idToken = String(body.id_token || "").trim();
    }

    if (!idToken) {
      throw new ApiRouteError(401, "Missing Firebase ID token.");
    }

    const decoded = await adminAuth.verifyIdToken(idToken);
    const ctx = await upsertFirebaseUserAndWorkspace({
      uid: decoded.uid,
      email: decoded.email || "",
      fullName: typeof decoded.name === "string" ? decoded.name : undefined,
    });

    await recordAudit({
      organizationId: ctx.organization.id,
      actorUserId: ctx.user.id,
      action: "user.google_logged_in",
      resourceType: "user",
      resourceId: ctx.user.id,
      req,
    });

    const role = ctx.membership.role as MemberOut["role"];
    const access_token = await createServerSession({
      userId: ctx.user.id,
      orgId: ctx.organization.id,
      role,
    });

    return authJsonResponse(
      {
        access_token,
        token_type: "bearer",
        role,
        user: {
          id: ctx.user.id,
          email: ctx.user.email,
          full_name: ctx.user.fullName,
        },
        organization: serializeOrganizationSummary(ctx.organization),
      },
      access_token
    );
  } catch (err) {
    return handleRouteError(err);
  }
}
