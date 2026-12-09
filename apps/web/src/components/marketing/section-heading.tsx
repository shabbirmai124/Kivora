import React from "react";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  dark?: boolean;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  dark = false,
}: SectionHeadingProps) {
  return (
    <div className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <p
        className={`text-xs font-semibold uppercase tracking-[0.16em] ${
          dark ? "text-[#BBD8C4]" : "text-[#245D4D]"
        }`}
      >
        {eyebrow}
      </p>
      <h2
        className={`mt-2.5 font-display text-[1.75rem] font-bold leading-[1.15] tracking-[-0.025em] sm:text-[2.25rem] text-balance ${
          dark ? "text-white" : "text-[#0B302A]"
        }`}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={`mt-3.5 text-[15px] leading-7 sm:text-base ${
            dark ? "text-white/80" : "text-[#64736B]"
          }`}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
