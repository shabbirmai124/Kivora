import crypto from "node:crypto";
import { NextResponse } from "next/server";
import type { MemberOut } from "@/lib/types";
import {
  getStore,
  newId,
  nowIso,
  saveStore,
  type MembershipRecord,
  type OrganizationRecord,
  type PropertyRecord,
  type UserRecord,
} from "./store";

const DEFAULT_DEV_SECRET = "kivora-dev-only-secret-key-change-in-production-min-32-chars";

function getSecretKey(): string {
  return process.env.KIVORA_SECRET_KEY || DEFAULT_DEV_SECRET;
}

function getTokenExpireMinutes(): number {
  const raw = Number(process.env.KIVORA_ACCESS_TOKEN_EXPIRE_MINUTES || "60");
  if (!Number.isFinite(raw) || raw < 5 || raw > 1440) return 60;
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
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Cache-Control": "no-store",
    Pragma: "no-cache",
  };
}

export function jsonResponse(data: unknown, status = 200): NextResponse {
  return NextResponse.json(data, { status, headers: securityHeaders() });
}

export function handleRouteError(err: unknown): NextResponse {
  if (err instanceof ApiRouteError) {
    return NextResponse.json({ detail: err.detail }, { status: err.status, headers: securityHeaders() });
  }
  const message = err instanceof Error ? err.message : "Internal server error";
  return NextResponse.json({ detail: message }, { status: 500, headers: securityHeaders() });
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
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

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(input: string): string {
  const pad = 4 - (input.length % 4 || 4);
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/") + (pad < 4 ? "=".repeat(pad) : "");
  return Buffer.from(normalized, "base64").toString("utf-8");
}

export interface TokenPayload {
  sub: string;
  org_id: string;
  role: MemberOut["role"];
  exp: number;
  iat: number;
}

export function createAccessToken(params: {
  subject: string;
  orgId: string;
  role: MemberOut["role"];
}): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const expSec = nowSec + getTokenExpireMinutes() * 60;
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64UrlEncode(
    JSON.stringify({
      sub: params.subject,
      org_id: params.orgId,
      role: params.role,
      iat: nowSec,
      exp: expSec,
    } satisfies TokenPayload)
  );
  const signingInput = `${header}.${payload}`;
  const signature = base64UrlEncode(
    crypto.createHmac("sha256", getSecretKey()).update(signingInput).digest()
  );
  return `${signingInput}.${signature}`;
}

export function verifyAccessToken(token: string): TokenPayload {
  const parts = token.split(".");
  if (parts.length !== 3) {
    throw new ApiRouteError(401, "Invalid authentication token.");
  }
  const [header, payload, sig] = parts;
  const expectedSig = base64UrlEncode(
    crypto.createHmac("sha256", getSecretKey()).update(`${header}.${payload}`).digest()
  );
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    throw new ApiRouteError(401, "Invalid or expired authentication token.");
  }
  let parsed: TokenPayload;
  try {
    parsed = JSON.parse(base64UrlDecode(payload)) as TokenPayload;
  } catch {
    throw new ApiRouteError(401, "Malformed authentication token.");
  }
  if (!parsed.sub || !parsed.org_id || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
    throw new ApiRouteError(401, "Authentication token has expired.");
  }
  return parsed;
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "127.0.0.1";
}

declare global {
  var __kivoraRateLimits: Map<string, number[]> | undefined;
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
  user: UserRecord;
  organization: OrganizationRecord;
  membership: MembershipRecord;
}

export function getCurrentContext(req: Request): CurrentContext {
  const auth = req.headers.get("authorization") || "";
  if (!auth.toLowerCase().startsWith("bearer ")) {
    throw new ApiRouteError(401, "Authentication credentials were not provided.");
  }
  const token = auth.slice(7).trim();
  const claims = verifyAccessToken(token);
  const store = getStore();

  const user = store.users.find((u) => u.id === claims.sub && u.is_active);
  if (!user) {
    throw new ApiRouteError(401, "User account is inactive or not found.");
  }
  const organization = store.organizations.find((o) => o.id === claims.org_id);
  if (!organization) {
    throw new ApiRouteError(401, "Organization workspace not found.");
  }
  const membership = store.memberships.find(
    (m) => m.user_id === user.id && m.organization_id === organization.id
  );
  if (!membership) {
    throw new ApiRouteError(403, "User is not a member of this organization.");
  }
  return { user, organization, membership };
}

export function requireRoles(req: Request, ...roles: MemberOut["role"][]): CurrentContext {
  const ctx = getCurrentContext(req);
  if (!roles.includes(ctx.membership.role)) {
    throw new ApiRouteError(403, `This action requires one of: ${roles.join(", ")}.`);
  }
  return ctx;
}

export function getOrgPropertyOr404(propertyId: string, organizationId: string): PropertyRecord {
  const store = getStore();
  const prop = store.properties.find(
    (p) => p.id === propertyId && p.organization_id === organizationId
  );
  if (!prop) {
    throw new ApiRouteError(404, "Property not found.");
  }
  return prop;
}

export function recordAudit(params: {
  organizationId: string | null;
  actorUserId: string | null;
  action: string;
  resourceType: string;
  resourceId: string;
  req: Request;
  metadata?: Record<string, unknown>;
}): void {
  const store = getStore();
  store.auditLogs.push({
    id: newId(),
    organization_id: params.organizationId,
    actor_user_id: params.actorUserId,
    action: params.action,
    resource_type: params.resourceType,
    resource_id: params.resourceId,
    ip_address: getClientIp(params.req),
    metadata_json: params.metadata || {},
    created_at: nowIso(),
  });
  saveStore();
}
