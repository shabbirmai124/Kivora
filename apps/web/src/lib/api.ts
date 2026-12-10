import { auth as firebaseAuth, firebaseSignOut } from "./firebase";
import type { AuthResponse } from "./types";

function resolveApiBase(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!configured || configured.includes("localhost:8000") || configured.includes("127.0.0.1:8000")) {
    return "/api/v1";
  }
  return configured;
}

const API_BASE = resolveApiBase();

export type SessionMeta = Omit<AuthResponse, "access_token" | "token_type">;

// Hold non-Firebase bearer tokens strictly in JS memory (never localStorage/sessionStorage).
let inMemoryToken: string | null = null;
let inMemorySession: SessionMeta | null = null;

function purgeLegacyLocalStorageTokens(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem("kivora_access_token");
    window.localStorage.removeItem("kivora_session_meta");
  } catch {
    // Ignore storage access errors in restricted frames.
  }
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function getStoredToken(): string | null {
  return inMemoryToken;
}

export function getStoredSession(): SessionMeta | null {
  return inMemorySession;
}

export function saveAuthSession(auth: AuthResponse): void {
  purgeLegacyLocalStorageTokens();
  inMemoryToken = auth.access_token || null;
  inMemorySession = {
    role: auth.role,
    user: auth.user,
    organization: auth.organization,
  };
}

export function saveSessionMeta(meta: SessionMeta): void {
  purgeLegacyLocalStorageTokens();
  inMemorySession = meta;
}

export function clearAuthSession(): void {
  purgeLegacyLocalStorageTokens();
  inMemoryToken = null;
  inMemorySession = null;
}

async function resolveBearerToken(): Promise<string | null> {
  if (inMemoryToken) return inMemoryToken;
  if (typeof window === "undefined") return null;
  try {
    await Promise.race([
      firebaseAuth.authStateReady(),
      new Promise<void>((resolve) => window.setTimeout(resolve, 1200)),
    ]);
    if (firebaseAuth.currentUser) {
      return await firebaseAuth.currentUser.getIdToken();
    }
  } catch {
    // Fall back to HttpOnly session cookie when Firebase Auth has no active user.
  }
  return null;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { skipAuth?: boolean } = {}
): Promise<T> {
  const { skipAuth = false, headers: customHeaders, ...rest } = options;
  const headers = new Headers(customHeaders);
  headers.set("X-Requested-With", "XMLHttpRequest");

  if (!headers.has("Content-Type") && rest.body) {
    headers.set("Content-Type", "application/json");
  }
  if (!skipAuth) {
    const token = await resolveBearerToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...rest,
    credentials: "include",
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const isJson = response.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const detail =
      typeof data === "object" && data !== null && "detail" in data
        ? String((data as { detail: unknown }).detail)
        : `Request failed with status ${response.status}`;
    if (response.status === 401 && typeof window !== "undefined" && !skipAuth) {
      clearAuthSession();
    }
    throw new ApiError(response.status, detail);
  }

  return data as T;
}

export async function fetchCurrentSession(): Promise<SessionMeta | null> {
  try {
    const res = await apiFetch<SessionMeta & { authenticated?: boolean }>("/auth/me?optional=1");
    if (res && res.authenticated !== false && res.user && res.organization) {
      const meta: SessionMeta = {
        role: res.role,
        user: res.user,
        organization: res.organization,
      };
      saveSessionMeta(meta);
      return meta;
    }
    return null;
  } catch {
    return null;
  }
}

export async function logoutSession(): Promise<void> {
  try {
    await apiFetch("/auth/logout", { method: "POST" });
  } catch {
    // Best-effort server revocation
  }
  try {
    if (firebaseAuth.currentUser) {
      await firebaseSignOut();
    }
  } catch {
    // Ignore Firebase sign-out error
  }
  clearAuthSession();
}

export async function downloadAuthorizedFile(path: string, fallbackName: string): Promise<void> {
  const token = await resolveBearerToken();
  const headers: Record<string, string> = {
    "X-Requested-With": "XMLHttpRequest",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers,
  });
  if (!response.ok) {
    const raw = await response.text();
    let detail = raw || `Request failed with status ${response.status}`;
    try {
      const data = JSON.parse(raw) as { detail?: unknown };
      if (data.detail) detail = String(data.detail);
    } catch {
      // Plain text error body
    }
    throw new ApiError(response.status, detail);
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fallbackName;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
