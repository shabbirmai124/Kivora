import { eq } from "drizzle-orm";
import { db } from "@db/index.ts";
import { memberships, organizations, users } from "@db/schema.ts";
import {
  ApiRouteError,
  authJsonResponse,
  createServerSession,
  enforceRateLimit,
  handleRouteError,
  hashPassword,
  recordAudit,
  serializeOrganizationSummary,
} from "@/lib/server/security";
import { newId, slugifyOrgName } from "@/lib/server/store";

export async function POST(req: Request) {
  try {
    enforceRateLimit("auth_register", req, 20);
    const body = (await req.json()) as {
      full_name?: string;
      email?: string;
      password?: string;
      organization_name?: string;
      industry?: string;
      country_code?: string;
      currency_code?: string;
    };

    const fullName = String(body.full_name || "").trim();
    const email = String(body.email || "").toLowerCase().trim();
    const password = String(body.password || "");
    const orgName = String(body.organization_name || "").trim();
    const industry = String(body.industry || "small_business").trim() || "small_business";
    const countryCode = String(body.country_code || "US").trim().toUpperCase();
    const currencyCode = String(body.currency_code || "USD").trim().toUpperCase();

    if (fullName.length < 2 || fullName.length > 120) {
      throw new ApiRouteError(422, "Full name must be between 2 and 120 characters.");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new ApiRouteError(422, "Please provide a valid email address.");
    }
    if (password.length < 10 || password.length > 128) {
      throw new ApiRouteError(422, "Password must be at least 10 characters.");
    }
    if (orgName.length < 2 || orgName.length > 160) {
      throw new ApiRouteError(422, "Organization name must be between 2 and 160 characters.");
    }

    const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing[0]) {
      throw new ApiRouteError(409, "An account with this email address already exists.");
    }

    const userId = newId();
    const orgId = newId();
    const membershipId = newId();

    const [user] = await db
      .insert(users)
      .values({
        id: userId,
        email,
        fullName,
        passwordHash: hashPassword(password),
        isActive: true,
      })
      .returning();

    const [org] = await db
      .insert(organizations)
      .values({
        id: orgId,
        name: orgName,
        slug: slugifyOrgName(orgName),
        industry: industry.slice(0, 80),
        countryCode: countryCode.slice(0, 8) || "US",
        currencyCode: currencyCode.slice(0, 8) || "USD",
        planTier: "explorer",
      })
      .returning();

    await db.insert(memberships).values({
      id: membershipId,
      userId: user.id,
      organizationId: org.id,
      role: "owner",
    });

    await recordAudit({
      organizationId: org.id,
      actorUserId: user.id,
      action: "user.registered",
      resourceType: "organization",
      resourceId: org.id,
      req,
      metadata: { email: user.email, org_slug: org.slug },
    });

    const access_token = await createServerSession({
      userId: user.id,
      orgId: org.id,
      role: "owner",
    });

    return authJsonResponse(
      {
        access_token,
        token_type: "bearer",
        role: "owner",
        user: { id: user.id, email: user.email, full_name: user.fullName },
        organization: serializeOrganizationSummary(org),
      },
      access_token,
      201
    );
  } catch (err) {
    return handleRouteError(err);
  }
}
