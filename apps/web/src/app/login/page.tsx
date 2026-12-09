"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { apiFetch, saveAuthSession } from "@/lib/api";
import type { AuthResponse } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const auth = await apiFetch<AuthResponse>("/auth/login", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ email, password }),
      });
      saveAuthSession(auth);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setLoading(false);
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
        <h1 className="mt-6 font-display text-2xl font-bold text-[#0B302A]">Sign in to Kivora Workspace</h1>
        <p className="mt-1.5 text-sm text-[#64736B]">
          Access your organization properties, RiskMap, assessments, and action plans.
        </p>

        {error ? (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-[#F3C6C6] bg-[#FDF2F2] p-3 text-xs font-medium text-[#9E2A2B]"
          >
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-[#16231E]">
              Work Email
            </label>
            <input
              id="login-email"
              type="email"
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
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="mt-1.5 w-full rounded-lg border border-[#DFE7E0] px-3.5 py-2.5 text-sm text-[#16231E] outline-none focus:border-[#245D4D] focus:ring-2 focus:ring-[#245D4D]/15"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#0B302A] py-2.5 text-sm font-semibold text-white transition hover:bg-[#245D4D] disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-4 border-t border-[#DFE7E0] pt-4">
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleDemoLogin()}
            className="w-full rounded-lg border border-[#245D4D] bg-[#EEF6F1] py-2.5 text-xs font-semibold text-[#0B302A] transition hover:bg-[#DFE7E0]/60 disabled:opacity-50"
          >
            Launch Instant Demo Workspace (3 Sample Properties)
          </button>
        </div>

        <p className="mt-6 text-center text-xs text-[#64736B]">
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
