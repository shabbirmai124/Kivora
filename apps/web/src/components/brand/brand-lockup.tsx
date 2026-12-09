import React from "react";
import Link from "next/link";
import { KivoraLogo } from "./kivora-logo";

interface BrandLockupProps {
  href?: string;
  dark?: boolean;
  compact?: boolean;
  showTagline?: boolean;
  ariaLabel?: string;
}

export function BrandLockup({
  href = "/",
  dark = false,
  compact = false,
  showTagline = false,
  ariaLabel = "Kivora home",
}: BrandLockupProps) {
  return (
    <Link href={href} aria-label={ariaLabel} className="inline-flex items-center focus-visible:rounded-md">
      <KivoraLogo dark={dark} compact={compact} showTagline={showTagline} />
    </Link>
  );
}
