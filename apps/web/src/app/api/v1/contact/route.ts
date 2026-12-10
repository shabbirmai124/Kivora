import { z } from "zod";
import { db } from "@db/index.ts";
import { contactInquiries } from "@db/schema.ts";
import {
  enforceRateLimit,
  getClientIp,
  handleRouteError,
  jsonResponse,
  recordAudit,
} from "@/lib/server/security";
import { newId, toIso } from "@/lib/server/store";

const ContactSchema = z.object({
  inquiry_type: z.enum(["general", "business", "partnership", "support"]).default("general"),
  full_name: z.string().trim().min(2, "Please provide your full name.").max(120),
  email: z.string().trim().email("Please enter a valid email address.").max(180),
  organization: z.string().trim().max(180).optional().default(""),
  subject: z.string().trim().min(3, "Please provide a brief subject.").max(160),
  message: z
    .string()
    .trim()
    .min(10, "Please describe your inquiry in at least 10 characters.")
    .max(3000),
  consent_accepted: z.boolean().refine((v) => v === true, {
    message: "Privacy consent is required to process your inquiry.",
  }),
});

export async function POST(req: Request) {
  try {
    enforceRateLimit("contact-inquiry", req, 10, 60);
    const body = await req.json();
    const parsed = ContactSchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse(
        { detail: parsed.error.issues[0]?.message || "Invalid inquiry submission." },
        400
      );
    }

    const [record] = await db
      .insert(contactInquiries)
      .values({
        id: newId(),
        inquiryType: parsed.data.inquiry_type,
        fullName: parsed.data.full_name,
        email: parsed.data.email,
        organization: parsed.data.organization,
        subject: parsed.data.subject,
        message: parsed.data.message,
        consentAccepted: parsed.data.consent_accepted,
        ipAddress: getClientIp(req),
      })
      .returning();

    await recordAudit({
      organizationId: null,
      actorUserId: null,
      action: "public.contact_submitted",
      resourceType: "contact_inquiry",
      resourceId: record.id,
      req,
      metadata: { inquiry_type: record.inquiryType },
    });

    return jsonResponse(
      {
        reference_id: record.id,
        status: "received",
        created_at: toIso(record.createdAt),
        message: "Your inquiry has been logged by the Kivora team.",
      },
      201
    );
  } catch (err) {
    return handleRouteError(err);
  }
}
