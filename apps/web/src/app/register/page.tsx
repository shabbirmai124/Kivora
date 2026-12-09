"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { apiFetch, saveAuthSession } from "@/lib/api";
import type { AuthResponse } from "@/lib/types";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [industry, setIndustry] = useState("small_business");
  const [countryCode, setCountryCode] = useState("BD");
  const [currencyCode, setCurrencyCode] = useState("USD");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const auth = await apiFetch<AuthResponse>("/auth/register", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({
          full_name: fullName,
          email,
          password,
          organization_name: organizationName,
          industry,
          country_code: countryCode,
          currency_code: currencyCode,
        }),
      });
      saveAuthSession(auth);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoStart() {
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
      <div className="mx-auto w-full max-w-lg">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#245D4D] hover:text-[#0B302A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Kivora website
        </Link>
      </div>

      <main className="mx-auto my-8 w-full max-w-lg rounded-xl border border-[#DFE7E0] bg-white p-8 shadow-sm">
        <BrandLockup href="/" />
        <h1 className="mt-6 font-display text-2xl font-bold text-[#0B302A]">
          Create your Kivora organization
        </h1>
        <p className="mt-1.5 text-sm text-[#64736B]">
          Set up your resilience workspace to monitor properties and coordinate preparedness actions.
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
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-name" className="block text-xs font-semibold text-[#16231E]">
                Your Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Amina Rahman"
                className="mt-1.5 w-full rounded-lg border border-[#DFE7E0] px-3.5 py-2 text-sm text-[#16231E] outline-none focus:border-[#245D4D] focus:ring-2 focus:ring-[#245D4D]/15"
              />
            </div>
            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold text-[#16231E]">
                Work Email
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="amina@organization.com"
                className="mt-1.5 w-full rounded-lg border border-[#DFE7E0] px-3.5 py-2 text-sm text-[#16231E] outline-none focus:border-[#245D4D] focus:ring-2 focus:ring-[#245D4D]/15"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-org" className="block text-xs font-semibold text-[#16231E]">
              Organization / Business Name
            </label>
            <input
              id="reg-org"
              type="text"
              required
              minLength={2}
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              placeholder="Delta Cold Storage & Logistics"
              className="mt-1.5 w-full rounded-lg border border-[#DFE7E0] px-3.5 py-2 text-sm text-[#16231E] outline-none focus:border-[#245D4D] focus:ring-2 focus:ring-[#245D4D]/15"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="reg-sector" className="block text-xs font-semibold text-[#16231E]">
                Sector
              </label>
              <select
                id="reg-sector"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#DFE7E0] bg-white px-3 py-2 text-sm text-[#16231E] outline-none focus:border-[#245D4D]"
              >
                <option value="small_business">Small Business</option>
                <option value="property_management">Property Management</option>
                <option value="logistics">Warehousing &amp; Logistics</option>
                <option value="agriculture">Agriculture</option>
                <option value="ngo_municipality">NGO / School / Public</option>
              </select>
            </div>
            <div>
              <label htmlFor="reg-country" className="block text-xs font-semibold text-[#16231E]">
                Country Code
              </label>
              <input
                id="reg-country"
                type="text"
                required
                minLength={2}
                maxLength={8}
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value.toUpperCase())}
                className="mt-1.5 w-full rounded-lg border border-[#DFE7E0] px-3 py-2 text-sm uppercase text-[#16231E] outline-none focus:border-[#245D4D]"
              />
            </div>
            <div>
              <label htmlFor="reg-currency" className="block text-xs font-semibold text-[#16231E]">
                Currency
              </label>
              <input
                id="reg-currency"
                type="text"
                required
                minLength={3}
                maxLength={8}
                value={currencyCode}
                onChange={(e) => setCurrencyCode(e.target.value.toUpperCase())}
                className="mt-1.5 w-full rounded-lg border border-[#DFE7E0] px-3 py-2 text-sm uppercase text-[#16231E] outline-none focus:border-[#245D4D]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-semibold text-[#16231E]">
              Password <span className="font-normal text-[#64736B]">(minimum 10 characters)</span>
            </label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={10}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              className="mt-1.5 w-full rounded-lg border border-[#DFE7E0] px-3.5 py-2 text-sm text-[#16231E] outline-none focus:border-[#245D4D] focus:ring-2 focus:ring-[#245D4D]/15"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#0B302A] py-2.5 text-sm font-semibold text-white transition hover:bg-[#245D4D] disabled:opacity-50"
          >
            {loading ? "Creating workspace..." : "Create Organization Workspace"}
          </button>
        </form>

        <div className="mt-4 border-t border-[#DFE7E0] pt-4">
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleDemoStart()}
            className="w-full rounded-lg border border-[#245D4D] bg-[#EEF6F1] py-2.5 text-xs font-semibold text-[#0B302A] transition hover:bg-[#DFE7E0]/60 disabled:opacity-50"
          >
            Or Launch Pre-Loaded Demo Workspace Instantly
          </button>
        </div>

        <p className="mt-6 text-center text-xs text-[#64736B]">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[#245D4D] hover:underline">
            Sign in
          </Link>
        </p>
      </main>

      <div className="mx-auto w-full max-w-lg text-center text-xs text-[#64736B]">
        Kivora — Changing the Future Is Our Mission.
      </div>
    </div>
  );
}
