import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import {
  getArticleBySlug,
  RESOURCE_ARTICLES,
  type ResourceCollection,
} from "@/content/resources";
import { buildMarketingMetadata } from "@/lib/seo/metadata";
import { buildArticleJsonLd, buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";

export function generateStaticParams() {
  return RESOURCE_ARTICLES.map((art) => ({
    collection: art.collection,
    slug: art.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ collection: string; slug: string }>;
}): Promise<Metadata> {
  const { collection, slug } = await params;
  const article = getArticleBySlug(collection as ResourceCollection, slug);
  if (!article) {
    return buildMarketingMetadata({
      title: "Resource Article",
      description: "Kivora resource briefing.",
      path: `/resources/${collection}/${slug}`,
    });
  }
  return buildMarketingMetadata({
    title: article.title,
    description: article.summary,
    path: `/resources/${article.collection}/${article.slug}`,
    type: "article",
    publishedTime: article.publishedAt,
  });
}

export default async function ResourceArticlePage({
  params,
}: {
  params: Promise<{ collection: string; slug: string }>;
}) {
  const { collection, slug } = await params;
  const article = getArticleBySlug(collection as ResourceCollection, slug);
  if (!article) notFound();

  const related = RESOURCE_ARTICLES.filter((a) => article.relatedSlugs.includes(a.slug));
  const articlePath = `/resources/${article.collection}/${article.slug}`;
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Resources", path: "/resources" },
    { name: article.title, path: articlePath },
  ]);
  const articleJsonLd = buildArticleJsonLd({
    title: article.title,
    description: article.summary,
    path: articlePath,
    author: article.author,
    publishedAt: article.publishedAt,
    updatedAt: article.updatedAt,
    section: article.category,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumb, articleJsonLd]) }}
      />
      <article className="py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Link
            href={`/resources/${article.collection}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#245D4D] hover:text-[#0B302A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to {article.collection}
          </Link>

          <header className="mt-5 rounded-xl border border-[#DFE7E0] bg-white p-8">
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-wider text-[#245D4D]">
              <span>{article.category}</span>
              <span className="text-[#DFE7E0]">/</span>
              <span className="font-mono text-[#64736B]">{article.readTime}</span>
            </div>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight text-[#0B302A] sm:text-4xl">
              {article.title}
            </h1>
            <p className="mt-3 text-base leading-7 text-[#64736B]">{article.summary}</p>
            <div className="mt-5 flex flex-wrap gap-4 border-t border-[#DFE7E0] pt-4 text-xs text-[#64736B]">
              <span>
                Attribution: <strong className="text-[#16231E]">{article.author}</strong>
              </span>
              <span className="font-mono">Published: {article.publishedAt}</span>
              <span className="font-mono">Updated: {article.updatedAt}</span>
            </div>
          </header>

          <div className="mt-8 rounded-xl border border-[#DFE7E0] bg-white p-8 space-y-8">
            {article.sections.map((sec) => (
              <section key={sec.heading} className="space-y-3">
                <h2 className="font-display text-xl font-bold text-[#0B302A]">{sec.heading}</h2>
                {sec.paragraphs.map((p) => (
                  <p key={p} className="text-sm leading-7 text-[#16231E]">
                    {p}
                  </p>
                ))}
                {sec.checklist ? (
                  <ul className="mt-3 space-y-2 rounded-lg border border-[#DFE7E0] bg-[#F2F6F1] p-4 text-xs leading-5 text-[#16231E]">
                    {sec.checklist.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#245D4D]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}

            {article.references.length > 0 ? (
              <footer className="border-t border-[#DFE7E0] pt-6">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64736B]">
                  Reference Sources
                </h3>
                <ul className="mt-2.5 space-y-1.5 text-xs">
                  {article.references.map((ref) => (
                    <li key={ref.label}>
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#245D4D] hover:underline"
                      >
                        {ref.label} <ExternalLink className="h-3 w-3" />
                      </a>
                    </li>
                  ))}
                </ul>
              </footer>
            ) : null}
          </div>

          {related.length > 0 ? (
            <div className="mt-10">
              <h2 className="font-display text-lg font-bold text-[#0B302A]">Related Articles</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {related.map((r) => (
                  <Link
                    key={r.slug}
                    href={`/resources/${r.collection}/${r.slug}`}
                    className="rounded-xl border border-[#DFE7E0] bg-white p-5 hover:border-[#245D4D]"
                  >
                    <div className="text-[11px] font-semibold uppercase text-[#245D4D]">{r.category}</div>
                    <div className="mt-1 font-display text-sm font-bold text-[#0B302A]">{r.title}</div>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </article>
    </>
  );
}
