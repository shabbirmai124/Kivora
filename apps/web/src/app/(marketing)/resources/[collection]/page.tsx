import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildMarketingMetadata } from "@/lib/seo/metadata";
import { ResourceDirectory } from "@/features/marketing/resources/resource-directory";
import type { ResourceCollection } from "@/content/resources";
import { ClosingCta } from "@/components/marketing/closing-cta";

const TITLES: Record<ResourceCollection, { title: string; desc: string }> = {
  guides: {
    title: "Practical Resilience Guides",
    desc: "Operational checklists and seasonal preparedness playbooks for warehouses, clinics, and commercial properties.",
  },
  insights: {
    title: "Operational Insights",
    desc: "Perspectives on converting hazard exposure into verified actions, inspections, and governance clarity.",
  },
  research: {
    title: "Science & Data Research Notes",
    desc: "Technical notes documenting meteorological grids, hydrological assumptions, and uncertainty modeling.",
  },
};

export function generateStaticParams() {
  return [{ collection: "guides" }, { collection: "insights" }, { collection: "research" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ collection: string }>;
}): Promise<Metadata> {
  const { collection } = await params;
  const info = TITLES[collection as ResourceCollection];
  if (!info) {
    return buildMarketingMetadata({
      title: "Resources",
      description: "Kivora resource library.",
      path: `/resources/${collection}`,
    });
  }
  return buildMarketingMetadata({
    title: info.title,
    description: info.desc,
    path: `/resources/${collection}`,
  });
}

export default async function ResourceCollectionPage({
  params,
}: {
  params: Promise<{ collection: string }>;
}) {
  const { collection } = await params;
  if (!["guides", "insights", "research"].includes(collection)) {
    notFound();
  }
  const typedCollection = collection as ResourceCollection;
  const info = TITLES[typedCollection];

  return (
    <>
      <section className="border-b border-[#DFE7E0] bg-[#0B302A] py-14 text-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#BBD8C4]">
            Resource Library / {collection}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">{info.title}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80">{info.desc}</p>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <ResourceDirectory initialCollection={typedCollection} />
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
