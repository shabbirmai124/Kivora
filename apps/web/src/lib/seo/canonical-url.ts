const FALLBACK_SITE_ORIGIN = "https://kivora.platform";

export function getSiteOrigin(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim() || process.env.APP_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL.replace(/\/+$/, "")}`;
  }
  return FALLBACK_SITE_ORIGIN;
}

export function buildCanonicalUrl(pathname: string): string {
  const normalizedPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return `${getSiteOrigin()}${normalizedPath === "/" ? "" : normalizedPath}`;
}

export function shouldIndexPublicPages(): boolean {
  if (process.env.NEXT_PUBLIC_ALLOW_INDEXING === "false") {
    return false;
  }
  return process.env.KIVORA_ENVIRONMENT !== "staging";
}
