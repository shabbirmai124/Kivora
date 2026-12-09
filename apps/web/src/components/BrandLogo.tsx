import React from "react";
import { KivoraLogo } from "@/components/brand/kivora-logo";

export function BrandLogo({ dark = false }: { dark?: boolean }) {
  return <KivoraLogo dark={dark} />;
}
