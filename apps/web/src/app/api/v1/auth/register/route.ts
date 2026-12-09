import crypto from "node:crypto";
import {
  ApiRouteError,
  createAccessToken,
  enforceRateLimit,
  handleRouteError,
  hashPassword,
  jsonResponse,
  recordAudit,
} from "@/lib/server/security";
import { getStore, newId, nowIso, saveStore } from "@/lib/server/store";

function slugify(name: string): string {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "org";
  return `${base.slice(0, 48)}-${crypto.randomBytes(3).toString("hex")}`;
}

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

    const store = getStore();
    if (store.users.some((u) => u.email === email)) {
      throw new ApiRouteError(409, "An account with this email address already exists.");
    }

    const now = nowIso();
    const user = {
      id: newId(),
      email,
      full_name: fullName,
      password_hash: hashPassword(password),
      is_active: true,
      created_at: now,
    };
    const org = {
      id: newId(),
      name: orgName,
      slug: slugify(orgName),
      industry: industry.slice(0, 80),
      country_code: countryCode.slice(0, 8) || "US",
      currency_code: currencyCode.slice(0, 8) || "USD",
      plan_tier: "explorer",
      created_at: now,
    };
    const membership = {
      id: newId(),
      user_id: user.id,
      organization_id: org.id,
      role: "owner" as const,
      created_at: now,
    };

    store.users.push(user);
    store.organizations.push(org);
    store.memberships.push(membership);
    saveStore();

    recordAudit({
      organizationId: org.id,
      actorUserId: user.id,
      action: "user.registered",
      resourceType: "organization",
      resourceId: org.id,
      req,
      metadata: { email: user.email, org_slug: org.slug },
    });

    const access_token = createAccessToken({
      subject: user.id,
      orgId: org.id,
      role: "owner",
    });

    return jsonResponse(
      {
        access_token,
        token_type: "bearer",
        role: "owner",
        user: { id: user.id, email: user.email, full_name: user.full_name },
        organization: {
          id: org.id,
          name: org.name,
          slug: org.slug,
          industry: org.industry,
          country_code: org.country_code,
          currency_code: org.currency_code,
          plan_tier: org.plan_tier,
        },
      },
      201
    );
  } catch (err) {
    return handleRouteError(err);
  }
}
