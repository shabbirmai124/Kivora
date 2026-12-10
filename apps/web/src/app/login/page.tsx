"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { apiFetch, fetchCurrentSession, saveAuthSession, type SessionMeta } from "@/lib/api";
import {
  isEmbeddedIframe,
  readGoogleRedirectResult,
  signInWithGoogle,
  signInWithGoogleRedirect,
} from "@/lib/firebase";
import type { AuthResponse } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [existingSession, setExistingSession] = useState<SessionMeta | null>(null);

  const [embeddedIframe, setEmbeddedIframe] = useState(false);

  useEffect(() => {
    let active = true;
    setEmbeddedIframe(isEmbeddedIframe());

    void fetchCurrentSession().then((meta) => {
      if (active && meta) setExistingSession(meta);
    });

    void readGoogleRedirectResult()
      .then(async (cred) => {
        if (!active || !cred?.user) return;
        setGoogleLoading(true);
        const idToken = await cred.user.getIdToken();
        const auth = await apiFetch<AuthResponse>("/auth/google", {
          method: "POST",
          skipAuth: true,
          headers: { Authorization: `Bearer ${idToken}` },
          body: JSON.stringify({ id_token: idToken }),
        });
        saveAuthSession(auth);
        if (active) router.push("/dashboard");
      })
      .catch((err) => {
        if (active && err instanceof Error) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (active) setGoogleLoading(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError("Please enter both your work email and password.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const auth = await apiFetch<AuthResponse>("/auth/login", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ email: cleanEmail, password }),
      });
      saveAuthSession(auth);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setGoogleLoading(true);
    setError(null);
    try {
      const cred = await signInWithGoogle();
      const idToken = await cred.user.getIdToken();
      const auth = await apiFetch<AuthResponse>("/auth/google", {
        method: "POST",
        skipAuth: true,
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ id_token: idToken }),
      });
      saveAuthSession(auth);
      router.push("/dashboard");
    } catch (err) {
      const code = (err as { code?: string })?.code || "";
      const message = err instanceof Error ? err.message : "Google Sign-In failed.";
      if (
        (code === "auth/popup-blocked" || message.includes("popup-blocked")) &&
        !isEmbeddedIframe()
      ) {
        await signInWithGoogleRedirect();
        return;
      }
      if (
        code.includes("popup-closed") ||
        code.includes("cancelled-popup") ||
        message.includes("popup-closed-by-user")
      ) {
        setError(
          isEmbeddedIframe()
            ? "Google Sign-In could not complete inside the embedded preview frame. Open Sign-In in a new browser tab to continue with Google."
            : "Google Sign-In popup was closed before completing authentication."
        );
      } else if (
        code.includes("popup-blocked") ||
        code.includes("unauthorized-domain") ||
        code.includes("internal-error") ||
        message.includes("popup-blocked") ||
        message.includes("missing initial state")
      ) {
        setError(
          isEmbeddedIframe()
            ? "Your browser restricted Google Sign-In inside an embedded preview frame. Open Sign-In in a new browser tab or sign in with your work email below."
            : "Popup was blocked by your browser. Please allow popups for this site and retry."
        );
      } else {
        setError(message);
      }
    } finally {
      setGoogleLoading(false);
    }
  }

  async function handleDemoLogin() {
    setLoading(true);
    setError(null);
    try {
      const auth = await apiFetch<AuthResponse>("/auth/demo", {
        method: "POST",
        skipAuth: true,
      });
      saveAuthSession(auth);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to start demo workspace.");
    } finally {
      setLoading(false);
    }
  }

  const busy = loading || googleLoading;

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F2F6F1] px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#245D4D] hover:text-[#0B302A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Kivora website
        </Link>
      </div>

      <main className="mx-auto my-8 w-full max-w-md rounded-xl border border-[#DFE7E0] bg-white p-8 shadow-sm">
        <BrandLockup href="/" />
        <h1 className="mt-6 font-display text-2xl font-bold text-[#0B302A]">
          Sign in to Kivora Workspace
        </h1>
        <p className="mt-1.5 text-sm text-[#64736B]">
          Access your organization properties, RiskMap, assessments, and action plans.
        </p>

        {existingSession ? (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-[#BBD8C4] bg-[#EEF6F1] px-3.5 py-2.5">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#245D4D]">
                Active session detected
              </p>
              <p className="truncate text-xs font-medium text-[#0B302A]">
                {existingSession.user.full_name} · {existingSession.organization.name}
              </p>
            </div>
            <Link
              href="/dashboard"
              className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#0B302A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#245D4D]"
            >
              Continue <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="mt-4 space-y-2 rounded-lg border border-[#F3C6C6] bg-[#FDF2F2] p-3 text-xs font-medium text-[#9E2A2B]"
          >
            <p>{error}</p>
            <div className="flex flex-wrap items-center gap-3 pt-0.5 text-[11px]">
              {embeddedIframe ? (
                <a
                  href="/login"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#0B302A] underline hover:text-[#245D4D]"
                >
                  Open Sign-In in New Tab <ArrowRight className="h-3 w-3" />
                </a>
              ) : null}
              <Link href="/register" className="font-semibold text-[#245D4D] underline">
                Create a new organization account
              </Link>
            </div>
          </div>
        ) : null}

        <div className="mt-6">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleGoogleLogin()}
            className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-[#DFE7E0] bg-white px-4 py-2.5 text-sm font-semibold text-[#16231E] transition hover:border-[#245D4D] hover:bg-[#F2F6F1]/60 disabled:opacity-50"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            {googleLoading ? "Connecting Google account..." : "Continue with Google"}
          </button>
        </div>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#DFE7E0]" />
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#64736B]">
            Or with work email
          </span>
          <div className="h-px flex-1 bg-[#DFE7E0]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-[#16231E]">
              Work Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="manager@company.com"
              className="mt-1.5 w-full rounded-lg border border-[#DFE7E0] px-3.5 py-2.5 text-sm text-[#16231E] outline-none focus:border-[#245D4D] focus:ring-2 focus:ring-[#245D4D]/15"
            />
          </div>
          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-[#16231E]">
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-lg border border-[#DFE7E0] py-2.5 pl-3.5 pr-10 text-sm text-[#16231E] outline-none focus:border-[#245D4D] focus:ring-2 focus:ring-[#245D4D]/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#64736B] hover:bg-[#F2F6F1] hover:text-[#0B302A]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B302A] py-2.5 text-sm font-semibold text-white transition hover:bg-[#245D4D] disabled:opacity-50"
          >
            <Lock className="h-3.5 w-3.5" />
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-4 border-t border-[#DFE7E0] pt-4">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleDemoLogin()}
            className="w-full rounded-lg border border-[#245D4D] bg-[#EEF6F1] py-2.5 text-xs font-semibold text-[#0B302A] transition hover:bg-[#DFE7E0]/60 disabled:opacity-50"
          >
            Launch Instant Demo Workspace (3 Sample Properties)
          </button>
        </div>

        <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-[#64736B]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#245D4D]" />
          Tenant-isolated workspace sessions stored securely in PostgreSQL
        </p>

        <p className="mt-4 text-center text-xs text-[#64736B]">
          New organization?{" "}
          <Link href="/register" className="font-semibold text-[#245D4D] hover:underline">
            Create a workspace
          </Link>
        </p>
      </main>

      <div className="mx-auto w-full max-w-md text-center text-xs text-[#64736B]">
        Kivora — Changing the Future Is Our Mission.
      </div>
    </div>
  );
}
