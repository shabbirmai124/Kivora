import { z } from "zod";
import { db } from "@db/index.ts";
import { demoRequests } from "@db/schema.ts";
import {
  enforceRateLimit,
  getClientIp,
  handleRouteError,
  jsonResponse,
  recordAudit,
} from "@/lib/server/security";
import { newId, toIso } from "@/lib/server/store";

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

    const [record] = await db
      .insert(demoRequests)
      .values({
        id: newId(),
        fullName: parsed.data.full_name,
        workEmail: parsed.data.work_email,
        organizationName: parsed.data.organization_name,
        roleTitle: parsed.data.role_title,
        organizationType: parsed.data.organization_type,
        propertyCountRange: parsed.data.property_count_range,
        primaryUseCase: parsed.data.primary_use_case,
        countryRegion: parsed.data.country_region,
        notes: parsed.data.notes,
        consentAccepted: parsed.data.consent_accepted,
        ipAddress: getClientIp(req),
      })
      .returning();

    await recordAudit({
      organizationId: null,
      actorUserId: null,
      action: "public.demo_requested",
      resourceType: "demo_request",
      resourceId: record.id,
      req,
      metadata: {
        organization_type: record.organizationType,
        property_count_range: record.propertyCountRange,
      },
    });

    return jsonResponse(
      {
        reference_id: record.id,
        status: "received",
        created_at: toIso(record.createdAt),
        message:
          "Your demonstration request has been recorded. Our team will follow up with scheduling options.",
      },
      201
    );
  } catch (err) {
    return handleRouteError(err);
  }
}
