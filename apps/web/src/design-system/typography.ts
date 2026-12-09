export const KIVORA_TYPOGRAPHY = {
  display: "var(--font-display), 'Plus Jakarta Sans', system-ui, sans-serif",
  sans: "var(--font-sans), 'DM Sans', system-ui, sans-serif",
  mono: "var(--font-mono), 'JetBrains Mono', ui-monospace, monospace",
  scale: {
    hero: "text-[2.25rem] leading-[1.08] tracking-[-0.03em] sm:text-[3.25rem] lg:text-[3.75rem]",
    h2: "text-[1.75rem] leading-[1.15] tracking-[-0.025em] sm:text-[2.25rem]",
    h3: "text-[1.25rem] leading-[1.25] tracking-[-0.015em]",
    lead: "text-base leading-7 sm:text-lg",
    body: "text-[15px] leading-7",
    caption: "text-xs leading-5",
  },
} as const;
