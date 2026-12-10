import { desc, eq } from "drizzle-orm";
import { db } from "@db/index.ts";
import { auditLogs } from "@db/schema.ts";
import { handleRouteError, jsonResponse, requireRoles } from "@/lib/server/security";
import { toIso } from "@/lib/server/store";

export async function GET(req: Request) {
  try {
    const ctx = await requireRoles(req, "owner", "admin");
    const url = new URL(req.url);
    const rawLimit = Number(url.searchParams.get("limit") || "50");
    const limit = Math.max(1, Math.min(200, Number.isFinite(rawLimit) ? rawLimit : 50));

    const rows = await db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.organizationId, ctx.organization.id))
      .orderBy(desc(auditLogs.createdAt))
      .limit(limit);

    return jsonResponse(
      rows.map((log) => ({
        id: log.id,
        actor_user_id: log.actorUserId,
        action: log.action,
        resource_type: log.resourceType,
        resource_id: log.resourceId,
        ip_address: log.ipAddress,
        metadata_json: log.metadataJson,
        created_at: toIso(log.createdAt),
      }))
    );
  } catch (err) {
    return handleRouteError(err);
  }
}
