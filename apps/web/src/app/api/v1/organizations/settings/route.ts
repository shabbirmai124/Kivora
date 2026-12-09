import { z } from "zod";
import {
  getCurrentContext,
  handleRouteError,
  jsonResponse,
  recordAudit,
  requireRoles,
} from "@/lib/server/security";
import { getOrCreateOrgSettings, getStore, nowIso, saveStore } from "@/lib/server/store";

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
    const ctx = getCurrentContext(req);
    const store = getStore();
    return jsonResponse(getOrCreateOrgSettings(store, ctx.organization));
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PATCH(req: Request) {
  try {
    const ctx = requireRoles(req, "owner", "admin");
    const parsed = PatchSettingsSchema.safeParse(await req.json());
    if (!parsed.success) {
      return jsonResponse({ detail: parsed.error.issues[0]?.message || "Invalid organization settings." }, 400);
    }

    const store = getStore();
    const org = store.organizations.find((o) => o.id === ctx.organization.id)!;
    if (parsed.data.name) org.name = parsed.data.name;
    if (parsed.data.industry) org.industry = parsed.data.industry;
    if (parsed.data.country_code) org.country_code = parsed.data.country_code.toUpperCase();
    if (parsed.data.currency_code) org.currency_code = parsed.data.currency_code.toUpperCase();

    getOrCreateOrgSettings(store, org);
    const settings = store.organizationSettings.find((s) => s.organization_id === org.id)!;
    if (parsed.data.timezone) settings.timezone = parsed.data.timezone;
    if (parsed.data.measurement_system) settings.measurement_system = parsed.data.measurement_system;
    if (typeof parsed.data.retention_days === "number") settings.retention_days = parsed.data.retention_days;
    if (typeof parsed.data.email_alerts_enabled === "boolean") {
      settings.email_alerts_enabled = parsed.data.email_alerts_enabled;
    }
    if (typeof parsed.data.inspection_reminder_days === "number") {
      settings.inspection_reminder_days = parsed.data.inspection_reminder_days;
    }
    settings.updated_at = nowIso();
    saveStore();

    recordAudit({
      organizationId: org.id,
      actorUserId: ctx.user.id,
      action: "organization.settings_updated",
      resourceType: "organization",
      resourceId: org.id,
      req,
      metadata: parsed.data,
    });

    return jsonResponse(getOrCreateOrgSettings(store, org));
  } catch (err) {
    return handleRouteError(err);
  }
}
