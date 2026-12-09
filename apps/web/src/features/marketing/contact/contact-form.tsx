"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { TextField } from "@/components/forms/text-field";
import { SelectField } from "@/components/forms/select-field";
import { TextAreaField } from "@/components/forms/textarea-field";
import { FormError } from "@/components/forms/form-error";
import { FormSubmitButton } from "@/components/forms/form-submit-button";

export function ContactForm({ defaultType = "general" }: { defaultType?: "general" | "business" | "partnership" | "support" }) {
  const [inquiryType, setInquiryType] = useState(defaultType);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{ reference_id: string; message: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!consentAccepted) {
      setError("Please review and confirm our privacy consent notice before submitting.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/v1/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiry_type: inquiryType,
          full_name: fullName,
          email,
          organization,
          subject,
          message,
          consent_accepted: true,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.detail || "Unable to submit inquiry.");
      }
      setConfirmation({ reference_id: payload.reference_id, message: payload.message });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error submitting form.");
    } finally {
      setLoading(false);
    }
  }

  if (confirmation) {
    return (
      <div className="rounded-xl border border-[#BBD8C4] bg-[#EEF6F1] p-6 sm:p-8">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#0B302A]">
          <CheckCircle2 className="h-5 w-5 text-[#27764F]" /> Inquiry Received
        </div>
        <p className="mt-2 text-sm leading-6 text-[#16231E]">{confirmation.message}</p>
        <p className="mt-3 font-mono text-xs text-[#64736B]">
          Reference ID: <span className="font-semibold text-[#0B302A]">{confirmation.reference_id}</span>
        </p>
        <button
          type="button"
          onClick={() => {
            setConfirmation(null);
            setSubject("");
            setMessage("");
          }}
          className="mt-5 rounded-lg border border-[#245D4D] bg-white px-4 py-2 text-xs font-semibold text-[#0B302A] hover:bg-[#F2F6F1]"
        >
          Send another inquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormError message={error} />

      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          id="contact-type"
          label="Inquiry Type"
          required
          value={inquiryType}
          onChange={(e) => setInquiryType(e.target.value as typeof defaultType)}
          options={[
            { value: "general", label: "General Question" },
            { value: "business", label: "Business & Enterprise" },
            { value: "partnership", label: "Research / Data Partnership" },
            { value: "support", label: "Technical Support" },
          ]}
        />
        <TextField
          id="contact-org"
          label="Organization (Optional)"
          value={organization}
          onChange={(e) => setOrganization(e.target.value)}
          placeholder="Company, municipality, or NGO"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="contact-name"
          label="Full Name"
          required
          minLength={2}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Your full name"
        />
        <TextField
          id="contact-email"
          type="email"
          label="Email Address"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@organization.com"
        />
      </div>

      <TextField
        id="contact-subject"
        label="Subject"
        required
        minLength={3}
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
        placeholder="Brief summary of your question"
      />

      <TextAreaField
        id="contact-message"
        label="Message"
        required
        minLength={10}
        rows={5}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Share site context, timeline, or technical questions..."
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
            I consent to Kivora storing and reviewing this message solely to respond to my inquiry, in accordance with the{" "}
            <Link href="/privacy" className="font-semibold text-[#245D4D] underline">
              Privacy Policy
            </Link>
            .
          </span>
        </label>
      </div>

      <FormSubmitButton loading={loading} label="Submit Inquiry" loadingLabel="Submitting..." />
    </form>
  );
}
