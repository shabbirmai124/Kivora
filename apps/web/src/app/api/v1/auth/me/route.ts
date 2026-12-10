import {
  buildClearSessionCookieHeader,
  getCurrentContext,
  handleRouteError,
  jsonResponse,
  serializeOrganizationSummary,
} from "@/lib/server/security";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const optional = url.searchParams.get("optional") === "1";

  try {
    const ctx = await getCurrentContext(req);
    return jsonResponse({
      authenticated: true,
      user: {
        id: ctx.user.id,
        email: ctx.user.email,
        full_name: ctx.user.fullName,
      },
      organization: serializeOrganizationSummary(ctx.organization),
      role: ctx.membership.role,
    });
  } catch (err) {
    if (optional) {
      const res = jsonResponse({
        authenticated: false,
        user: null,
        organization: null,
        role: null,
      });
      if (req.headers.get("cookie")?.includes("kivora_session=")) {
        res.headers.append("Set-Cookie", buildClearSessionCookieHeader());
      }
      return res;
    }
    return handleRouteError(err);
  }
}

