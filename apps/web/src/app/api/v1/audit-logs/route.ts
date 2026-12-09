import { handleRouteError, jsonResponse, requireRoles } from "@/lib/server/security";
import { getStore } from "@/lib/server/store";

export async function GET(req: Request) {
  try {
    const ctx = requireRoles(req, "owner", "admin");
    const url = new URL(req.url);
    const rawLimit = Number(url.searchParams.get("limit") || "50");
    const limit = Math.max(1, Math.min(200, Number.isFinite(rawLimit) ? rawLimit : 50));

    const store = getStore();
    const rows = store.auditLogs
      .filter((log) => log.organization_id === ctx.organization.id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, limit)
      .map(({ organization_id: _oid, ...rest }) => rest);

    return jsonResponse(rows);
  } catch (err) {
    return handleRouteError(err);
  }
}
