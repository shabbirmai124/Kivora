"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { TextField } from "@/components/forms/text-field";
import { SelectField } from "@/components/forms/select-field";
import { TextAreaField } from "@/components/forms/textarea-field";
import { FormError } from "@/components/forms/form-error";
import { FormSubmitButton } from "@/components/forms/form-submit-button";

export function DemoRequestForm() {
  const [fullName, setFullName] = useState("");
  const [workEmail, setWorkEmail] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [organizationType, setOrganizationType] = useState("property_management");
  const [propertyCountRange, setPropertyCountRange] = useState("6-25");
  const [primaryUseCase, setPrimaryUseCase] = useState("multi_hazard_assessments");
  const [countryRegion, setCountryRegion] = useState("");
  const [notes, setNotes] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{ reference_id: string; message: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!consentAccepted) {
      setError("Consent is required before scheduling a platform demonstration.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/v1/demo-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          work_email: workEmail,
          organization_name: organizationName,
          role_title: roleTitle,
          organization_type: organizationType,
          property_count_range: propertyCountRange,
          primary_use_case: primaryUseCase,
          country_region: countryRegion,
          notes,
          consent_accepted: true,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.detail || "Unable to submit demonstration request.");
      }
      setConfirmation({ reference_id: payload.reference_id, message: payload.message });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error submitting demo request.");
    } finally {
      setLoading(false);
    }
  }

  if (confirmation) {
    return (
      <div className="rounded-xl border border-[#BBD8C4] bg-[#EEF6F1] p-6 sm:p-8">
        <div className="flex items-center gap-2 text-base font-semibold text-[#0B302A]">
          <CheckCircle2 className="h-5 w-5 text-[#27764F]" /> Demonstration Request Logged
        </div>
        <p className="mt-2 text-sm leading-6 text-[#16231E]">{confirmation.message}</p>
        <div className="mt-4 rounded-lg border border-[#DFE7E0] bg-white p-4 text-xs text-[#64736B]">
          <div>
            Organization: <strong className="text-[#16231E]">{organizationName}</strong>
          </div>
          <div className="mt-1 font-mono">
            Reference ID: <strong className="text-[#0B302A]">{confirmation.reference_id}</strong>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/register"
            className="rounded-lg bg-[#0B302A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#245D4D]"
          >
            Or Launch Self-Serve Workspace
          </Link>
          <button
            type="button"
            onClick={() => setConfirmation(null)}
            className="rounded-lg border border-[#DFE7E0] bg-white px-4 py-2 text-xs font-semibold text-[#16231E] hover:bg-[#F2F6F1]"
          >
            Submit another request
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormError message={error} />

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="demo-name"
          label="Full Name"
          required
          minLength={2}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Your full name"
        />
        <TextField
          id="demo-email"
          type="email"
          label="Work Email"
          required
          value={workEmail}
          onChange={(e) => setWorkEmail(e.target.value)}
          placeholder="name@company.com"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="demo-org"
          label="Organization Name"
          required
          minLength={2}
          value={organizationName}
          onChange={(e) => setOrganizationName(e.target.value)}
          placeholder="Company or institution name"
        />
        <TextField
          id="demo-role"
          label="Role / Title"
          required
          minLength={2}
          value={roleTitle}
          onChange={(e) => setRoleTitle(e.target.value)}
          placeholder="e.g., Facilities Director"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          id="demo-org-type"
          label="Organization Sector"
          required
          value={organizationType}
          onChange={(e) => setOrganizationType(e.target.value)}
          options={[
            { value: "property_management", label: "Property Management" },
            { value: "warehousing", label: "Warehouses & Cold Storage" },
            { value: "logistics", label: "Logistics & Supply Hubs" },
            { value: "commercial_business", label: "Commercial Business / Retail" },
            { value: "agriculture", label: "Agriculture & Agribusiness" },
            { value: "ngo_public", label: "NGO / School / Public Institution" },
          ]}
        />
        <SelectField
          id="demo-site-count"
          label="Number of Sites / Facilities"
          required
          value={propertyCountRange}
          onChange={(e) => setPropertyCountRange(e.target.value)}
          options={[
            { value: "1-5", label: "1 – 5 sites" },
            { value: "6-25", label: "6 – 25 sites" },
            { value: "26-100", label: "26 – 100 sites" },
            { value: "100+", label: "100+ sites" },
          ]}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          id="demo-use-case"
          label="Primary Focus"
          required
          value={primaryUseCase}
          onChange={(e) => setPrimaryUseCase(e.target.value)}
          options={[
            { value: "multi_hazard_assessments", label: "Multi-Hazard Property Assessments" },
            { value: "riskmap_portfolio", label: "Spatial RiskMap Portfolio Tracking" },
            { value: "action_and_inspections", label: "Action Plans & Site Inspections" },
            { value: "reporting_governance", label: "Audit Reporting & Governance" },
          ]}
        />
        <TextField
          id="demo-region"
          label="Country / Operating Region"
          required
          minLength={2}
          value={countryRegion}
          onChange={(e) => setCountryRegion(e.target.value)}
          placeholder="e.g., Bangladesh, Germany, United States"
        />
      </div>

      <TextAreaField
        id="demo-notes"
        label="Portfolio & Questions (Optional)"
        rows={3}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Tell us which hazards, asset types, or workflows you want us to cover..."
      />

      <div className="rounded-lg border border-[#DFE7E0] bg-[#F2F6F1] p-3.5">
        <label className="flex items-start gap-2.5 text-xs leading-5 text-[#16231E]">
          <input
            type="checkbox"
            checked={consentAccepted}
            onChange={(e) => setConsentAccepted(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-[#DFE7E0] text-[#0B302A]"
          />
          <span>
            I agree that Kivora may use this information to schedule a walkthrough and share requested platform documentation under our{" "}
            <Link href="/privacy" className="font-semibold text-[#245D4D] underline">
              Privacy Policy
            </Link>
            .
          </span>
        </label>
      </div>

      <FormSubmitButton loading={loading} label="Request Platform Demo" loadingLabel="Submitting Request..." className="w-full sm:w-auto" />
    </form>
  );
}
