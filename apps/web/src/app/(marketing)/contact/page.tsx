import React from "react";
import type { Metadata } from "next";
import { Mail, MapPin } from "lucide-react";
import { buildMarketingMetadata } from "@/lib/seo/metadata";
import { ContactForm } from "@/features/marketing/contact/contact-form";

export const metadata: Metadata = buildMarketingMetadata({
  title: "Contact Kivora",
  description:
    "Contact the Kivora team for technical questions, business inquiries, pilot onboarding, or research collaboration.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#245D4D]">
              Contact Us
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold text-[#0B302A] sm:text-4xl">
              Speak with the Kivora team
            </h1>
            <p className="mt-3 text-sm leading-7 text-[#64736B]">
              Whether you are evaluating multi-site facility preparedness, verifying data coverage in your region, or reporting a technical issue, send us a message below.
            </p>
          </div>

          <div className="rounded-xl border border-[#DFE7E0] bg-white p-6 space-y-4 text-xs">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 text-[#245D4D]" />
              <div>
                <div className="font-semibold text-[#0B302A]">Direct Contact</div>
                <a href="mailto:shabbirmia520@gmail.com" className="text-[#245D4D] hover:underline">
                  shabbirmia520@gmail.com
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-[#245D4D]" />
              <div>
                <div className="font-semibold text-[#0B302A]">Global Platform Focus</div>
                <p className="text-[#64736B]">
                  Supporting commercial properties, warehouses, logistics hubs, and organizations worldwide.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#DFE7E0] bg-white p-6 sm:p-8">
          <h2 className="font-display text-lg font-bold text-[#0B302A]">Send an Inquiry</h2>
          <p className="mt-1 mb-5 text-xs text-[#64736B]">
            Your message is validated and persisted with a confirmation reference ID.
          </p>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
