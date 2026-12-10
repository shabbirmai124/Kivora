import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@db/index.ts";
import {
  auditLogs,
  memberships,
  organizations,
  userSessions,
  users,
} from "@db/schema.ts";
import { adminAuth } from "@/lib/firebase-admin";
import type { MemberOut } from "@/lib/types";
import {
  getPropertyByIdForOrg,
  newId,
  slugifyOrgName,
  type DbMembership,
  type DbOrganization,
  type DbProperty,
  type DbUser,
} from "./store";

export const SESSION_COOKIE_NAME = "kivora_session";

declare global {
  var __kivoraRateLimits: Map<string, number[]> | undefined;
}

export function getTokenExpireMinutes(): number {
  const raw = Number(process.env.KIVORA_ACCESS_TOKEN_EXPIRE_MINUTES || "480");
  if (!Number.isFinite(raw) || raw < 15 || raw > 10080) return 480;
  return raw;
}

export class ApiRouteError extends Error {
  status: number;
  detail: string;
  constructor(status: number, detail: string) {
    super(detail);
    this.status = status;
    this.detail = detail;
  }
}

export function securityHeaders(): Record<string, string> {
  return {
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Cache-Control": "no-store",
    Pragma: "no-cache",
  };
}

export function jsonResponse(
  data: unknown,
  status = 200,
  extraHeaders?: Record<string, string>
): NextResponse {
  return NextResponse.json(data, {
    status,
    headers: {
      ...securityHeaders(),
      ...(extraHeaders || {}),
    },
  });
}

export function buildSessionCookieHeader(rawToken: string, maxAgeSeconds: number): string {
  return `${SESSION_COOKIE_NAME}=${encodeURIComponent(
    rawToken
  )}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=${Math.max(0, maxAgeSeconds)}`;
}

export function buildClearSessionCookieHeader(): string {
  return `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0`;
}

export function authJsonResponse(data: unknown, rawToken: string, status = 200): NextResponse {
  const maxAge = getTokenExpireMinutes() * 60;
  const res = jsonResponse(data, status);
  res.headers.append("Set-Cookie", buildSessionCookieHeader(rawToken, maxAge));
  return res;
}

export function handleRouteError(err: unknown): NextResponse {
  if (err instanceof ApiRouteError) {
    return NextResponse.json({ detail: err.detail }, { status: err.status, headers: securityHeaders() });
  }
  const message = err instanceof Error ? err.message : "Internal server error";
  console.error("API route error:", err);
  return NextResponse.json({ detail: message }, { status: 500, headers: securityHeaders() });
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string | null | undefined): boolean {
  if (!stored) return false;
  const [salt, expectedHex] = stored.split(":");
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function hashSessionToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export async function createServerSession(params: {
  userId: string;
  orgId: string;
  role: MemberOut["role"];
}): Promise<string> {
  const rawToken = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + getTokenExpireMinutes() * 60_000);

  await db.insert(userSessions).values({
    id: newId(),
    userId: params.userId,
    organizationId: params.orgId,
    role: params.role,
    tokenHash,
    expiresAt,
  });

  return rawToken;
}

export async function revokeServerSession(rawToken: string): Promise<void> {
  if (!rawToken) return;
  const tokenHash = hashSessionToken(rawToken);
  await db.delete(userSessions).where(eq(userSessions.tokenHash, tokenHash));
}

export function extractSessionCookie(req: Request): string | null {
  const cookieHeader = req.headers.get("cookie") || "";
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const name = part.slice(0, idx).trim();
    if (name === SESSION_COOKIE_NAME) {
      const val = part.slice(idx + 1).trim();
      try {
        return decodeURIComponent(val);
      } catch {
        return val;
      }
    }
  }
  return null;
}

function assertCookieCsrfSafe(req: Request): void {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return;

  if (req.headers.get("x-requested-with")) return;

  const expectedHost = (
    req.headers.get("x-forwarded-host") ||
    req.headers.get("host") ||
    ""
  )
    .split(",")[0]
    .trim()
    .toLowerCase();

  const origin = req.headers.get("origin");
  if (origin && expectedHost) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      if (originHost === expectedHost) return;
    } catch {
      // Fall through to error
    }
  }

  throw new ApiRouteError(403, "Cross-origin cookie mutation blocked.");
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "127.0.0.1";
}

export function enforceRateLimit(
  bucket: string,
  req: Request,
  maxRequests = 40,
  windowSeconds = 60
): void {
  if (!globalThis.__kivoraRateLimits) {
    globalThis.__kivoraRateLimits = new Map();
  }
  const key = `${bucket}:${getClientIp(req)}`;
  const now = Date.now();
  const cutoff = now - windowSeconds * 1000;
  const entries = (globalThis.__kivoraRateLimits.get(key) || []).filter((ts) => ts > cutoff);
  if (entries.length >= maxRequests) {
    throw new ApiRouteError(429, "Rate limit exceeded. Please wait before retrying.");
  }
  entries.push(now);
  globalThis.__kivoraRateLimits.set(key, entries);
}

export interface CurrentContext {
  user: DbUser;
  organization: DbOrganization;
  membership: DbMembership;
}

export async function upsertFirebaseUserAndWorkspace(params: {
  uid: string;
  email: string;
  fullName?: string;
}): Promise<CurrentContext> {
  const normalizedEmail = params.email.toLowerCase().trim();
  if (!normalizedEmail) {
    throw new ApiRouteError(401, "Verified email address is required from identity provider.");
  }
  const cleanName = (params.fullName || "").trim() || normalizedEmail.split("@")[0] || "Kivora Member";

  // 1) Look up by Firebase UID first
  const byUid = await db.select().from(users).where(eq(users.uid, params.uid)).limit(1);
  let user = byUid[0];

  if (!user) {
    // 2) Link if email already registered or atomically upsert on uid
    const byEmail = await db
      .select()
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    if (byEmail[0]) {
      const updated = await db
        .update(users)
        .set({
          uid: params.uid,
          fullName: byEmail[0].fullName || cleanName,
        })
        .where(eq(users.id, byEmail[0].id))
        .returning();
      user = updated[0];
    } else {
      const upserted = await db
        .insert(users)
        .values({
          id: newId(),
          uid: params.uid,
          email: normalizedEmail,
          fullName: cleanName,
          passwordHash: null,
          isActive: true,
        })
        .onConflictDoUpdate({
          target: users.uid,
          set: {
            email: normalizedEmail,
            fullName: cleanName,
          },
        })
        .returning();
      user = upserted[0];
    }
  } else if (user.email !== normalizedEmail) {
    const updated = await db
      .update(users)
      .set({ email: normalizedEmail })
      .where(eq(users.id, user.id))
      .returning();
    user = updated[0];
  }

  if (!user || !user.isActive) {
    throw new ApiRouteError(401, "User account is inactive or not found.");
  }

  // Ensure user has an organization membership
  const existingMembership = await db
    .select()
    .from(memberships)
    .where(eq(memberships.userId, user.id))
    .limit(1);

  if (existingMembership[0]) {
    const orgRows = await db
      .select()
      .from(organizations)
      .where(eq(organizations.id, existingMembership[0].organizationId))
      .limit(1);
    if (orgRows[0]) {
      return {
        user,
        organization: orgRows[0],
        membership: existingMembership[0],
      };
    }
  }

  const orgName = `${cleanName.split(" ")[0]} Resilience Workspace`;
  const [org] = await db
    .insert(organizations)
    .values({
      id: newId(),
      name: orgName,
      slug: slugifyOrgName(orgName),
      industry: "small_business",
      countryCode: "US",
      currencyCode: "USD",
      planTier: "explorer",
    })
    .returning();

  const [membership] = await db
    .insert(memberships)
    .values({
      id: newId(),
      userId: user.id,
      organizationId: org.id,
      role: "owner",
    })
    .returning();

  return { user, organization: org, membership };
}

async function resolveSessionTokenContext(rawToken: string): Promise<CurrentContext | null> {
  const tokenHash = hashSessionToken(rawToken);
  const now = new Date();
  const rows = await db
    .select()
    .from(userSessions)
    .where(and(eq(userSessions.tokenHash, tokenHash), gt(userSessions.expiresAt, now)))
    .limit(1);

  const session = rows[0];
  if (!session) return null;

  const [userRows, orgRows, memRows] = await Promise.all([
    db.select().from(users).where(and(eq(users.id, session.userId), eq(users.isActive, true))).limit(1),
    db.select().from(organizations).where(eq(organizations.id, session.organizationId)).limit(1),
    db
      .select()
      .from(memberships)
      .where(
        and(
          eq(memberships.userId, session.userId),
          eq(memberships.organizationId, session.organizationId)
        )
      )
      .limit(1),
  ]);

  if (!userRows[0] || !orgRows[0] || !memRows[0]) {
    return null;
  }

  return {
    user: userRows[0],
    organization: orgRows[0],
    membership: memRows[0],
  };
}

export async function getCurrentContext(req: Request): Promise<CurrentContext> {
  const authHeader = req.headers.get("authorization") || "";
  if (authHeader.toLowerCase().startsWith("bearer ")) {
    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new ApiRouteError(401, "Authentication token is empty.");
    }

    // 1. Check PostgreSQL-backed session tokens
    const sessionCtx = await resolveSessionTokenContext(token);
    if (sessionCtx) return sessionCtx;

    // 2. Check Firebase Auth ID token
    if (token.split(".").length === 3) {
      try {
        const decoded = await adminAuth.verifyIdToken(token);
        return await upsertFirebaseUserAndWorkspace({
          uid: decoded.uid,
          email: decoded.email || "",
          fullName: typeof decoded.name === "string" ? decoded.name : undefined,
        });
      } catch (err) {
        if (err instanceof ApiRouteError) throw err;
        throw new ApiRouteError(401, "Invalid or expired authentication token.");
      }
    }

    throw new ApiRouteError(401, "Invalid or expired session. Please sign in again.");
  }

  const cookieToken = extractSessionCookie(req);
  if (cookieToken) {
    assertCookieCsrfSafe(req);
    const cookieCtx = await resolveSessionTokenContext(cookieToken);
    if (cookieCtx) return cookieCtx;
    throw new ApiRouteError(401, "Session expired. Please sign in again.");
  }

  throw new ApiRouteError(401, "Authentication credentials were not provided.");
}

export async function requireRoles(
  req: Request,
  ...roles: MemberOut["role"][]
): Promise<CurrentContext> {
  const ctx = await getCurrentContext(req);
  if (!roles.includes(ctx.membership.role as MemberOut["role"])) {
    throw new ApiRouteError(403, `This action requires one of: ${roles.join(", ")}.`);
  }
  return ctx;
}

export async function getOrgPropertyOr404(
  propertyId: string,
  organizationId: string
): Promise<DbProperty> {
  const prop = await getPropertyByIdForOrg(propertyId, organizationId);
  if (!prop) {
    throw new ApiRouteError(404, "Property not found.");
  }
  return prop;
}

export async function recordAudit(params: {
  organizationId: string | null;
  actorUserId: string | null;
  action: string;
  resourceType: string;
  resourceId: string;
  req: Request;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  try {
    await db.insert(auditLogs).values({
      id: newId(),
      organizationId: params.organizationId,
      actorUserId: params.actorUserId,
      action: params.action,
      resourceType: params.resourceType,
      resourceId: params.resourceId,
      ipAddress: getClientIp(params.req),
      metadataJson: params.metadata || {},
    });
  } catch (err) {
    console.error("Audit log insert failed:", err);
  }
}

export function serializeOrganizationSummary(org: DbOrganization) {
  return {
    id: org.id,
    name: org.name,
    slug: org.slug,
    industry: org.industry,
    country_code: org.countryCode,
    currency_code: org.currencyCode,
    plan_tier: org.planTier,
  };
}
