import { z } from "zod";
import { enforceRateLimit, getClientIp, handleRouteError, jsonResponse, recordAudit } from "@/lib/server/security";
import { getStore, newId, nowIso, saveStore } from "@/lib/server/store";

const DemoRequestSchema = z.object({
  full_name: z.string().trim().min(2, "Full name is required.").max(120),
  work_email: z.string().trim().email("Please enter a valid work email.").max(180),
  organization_name: z.string().trim().min(2, "Organization name is required.").max(180),
  role_title: z.string().trim().min(2, "Your role or title is required.").max(120),
  organization_type: z.string().trim().min(2, "Please select an organization type.").max(80),
  property_count_range: z.string().trim().min(1, "Please select an estimated site count.").max(40),
  primary_use_case: z.string().trim().min(2, "Please select a primary use case.").max(120),
  country_region: z.string().trim().min(2, "Country or region is required.").max(100),
  notes: z.string().trim().max(2500).optional().default(""),
  consent_accepted: z.boolean().refine((v) => v === true, {
    message: "Please confirm consent so we can respond to your demo request.",
  }),
});

export async function POST(req: Request) {
  try {
    enforceRateLimit("demo-request", req, 10, 60);
    const body = await req.json();
    const parsed = DemoRequestSchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse(
        { detail: parsed.error.issues[0]?.message || "Invalid demo request fields." },
        400
      );
    }

    const store = getStore();
    const record = {
      id: newId(),
      ...parsed.data,
      ip_address: getClientIp(req),
      created_at: nowIso(),
    };
    store.demoRequests.push(record);
    saveStore();

    recordAudit({
      organizationId: null,
      actorUserId: null,
      action: "public.demo_requested",
      resourceType: "demo_request",
      resourceId: record.id,
      req,
      metadata: {
        organization_type: record.organization_type,
        property_count_range: record.property_count_range,
      },
    });

    return jsonResponse(
      {
        reference_id: record.id,
        status: "received",
        created_at: record.created_at,
        message: "Your demonstration request has been recorded. Our team will follow up with scheduling options.",
      },
      201
    );
  } catch (err) {
    return handleRouteError(err);
  }
}
