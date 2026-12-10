import {
  buildClearSessionCookieHeader,
  extractSessionCookie,
  handleRouteError,
  jsonResponse,
  revokeServerSession,
} from "@/lib/server/security";

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    if (authHeader.toLowerCase().startsWith("bearer ")) {
      const bearer = authHeader.slice(7).trim();
      if (bearer && !bearer.includes(".")) {
        await revokeServerSession(bearer);
      }
    }

    const cookieToken = extractSessionCookie(req);
    if (cookieToken) {
      await revokeServerSession(cookieToken);
    }

    const res = jsonResponse({ signed_out: true });
    res.headers.append("Set-Cookie", buildClearSessionCookieHeader());
    return res;
  } catch (err) {
    return handleRouteError(err);
  }
}
