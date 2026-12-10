import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@db/index.ts";
import { organizationSettings, organizations } from "@db/schema.ts";
import {
  getCurrentContext,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { getOrCreateOrgSettings } from "@/lib/server/store";

const PatchSettingsSchema = z.object({
  name: z.string().trim().min(2).max(160).optional(),
  industry: z.string().trim().min(2).max(80).optional(),
  country_code: z.string().trim().min(2).max(8).optional(),
  currency_code: z.string().trim().min(3).max(8).optional(),
  timezone: z.string().trim().min(2).max(80).optional(),
  measurement_system: z.enum(["metric", "imperial"]).optional(),
  retention_days: z.coerce.number().int().min(30).max(3650).optional(),
  email_alerts_enabled: z.boolean().optional(),
  inspection_reminder_days: z.coerce.number().int().min(1).max(90).optional(),
});

export async function GET(req: Request) {
  try {
    const ctx = await getCurrentContext(req);
    return jsonResponse(await getOrCreateOrgSettings(ctx.organization));
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PATCH(req: Request) {
  try {
    const ctx = await requireRoles(req, "owner", "admin");
    const parsed = PatchSettingsSchema.safeParse(await req.json());
    if (!parsed.success) {
      return jsonResponse(
        { detail: parsed.error.issues[0]?.message || "Invalid organization settings." },
        400
      );
    }

    let org = ctx.organization;
    const orgPatch: Partial<typeof organizations.$inferInsert> = {};
    if (parsed.data.name) orgPatch.name = parsed.data.name;
    if (parsed.data.industry) orgPatch.industry = parsed.data.industry;
    if (parsed.data.country_code) orgPatch.countryCode = parsed.data.country_code.toUpperCase();
    if (parsed.data.currency_code) orgPatch.currencyCode = parsed.data.currency_code.toUpperCase();

    if (Object.keys(orgPatch).length > 0) {
      const updated = await db
        .update(organizations)
        .set(orgPatch)
        .where(eq(organizations.id, org.id))
        .returning();
      if (updated[0]) org = updated[0];
    }

    await getOrCreateOrgSettings(org);

    const settingsPatch: Partial<typeof organizationSettings.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (parsed.data.timezone) settingsPatch.timezone = parsed.data.timezone;
    if (parsed.data.measurement_system) {
      settingsPatch.measurementSystem = parsed.data.measurement_system;
    }
    if (typeof parsed.data.retention_days === "number") {
      settingsPatch.retentionDays = parsed.data.retention_days;
    }
    if (typeof parsed.data.email_alerts_enabled === "boolean") {
      settingsPatch.emailAlertsEnabled = parsed.data.email_alerts_enabled;
    }
    if (typeof parsed.data.inspection_reminder_days === "number") {
      settingsPatch.inspectionReminderDays = parsed.data.inspection_reminder_days;
    }

    await db
      .update(organizationSettings)
      .set(settingsPatch)
      .where(eq(organizationSettings.organizationId, org.id));

    await recordAudit({
      organizationId: org.id,
      actorUserId: ctx.user.id,
      action: "organization.settings_updated",
      resourceType: "organization",
      resourceId: org.id,
      req,
      metadata: parsed.data,
    });

    return jsonResponse(await getOrCreateOrgSettings(org));
  } catch (err) {
    return handleRouteError(err);
  }
}
