import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-display)", "Plus Jakarta Sans", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "DM Sans", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "ui-monospace", "monospace"],
      },
      colors: {
        kivora: {
          pine: "#0B302A",
          forest: "#245D4D",
          sage: "#BBD8C4",
          mist: "#F2F6F1",
          ink: "#16231E",
          muted: "#64736B",
          border: "#DFE7E0",
          info: "#3679A8",
          amber: "#DDA94F",
          alert: "#C64D4D",
          success: "#27764F",
          50: "#F2F6F1",
          100: "#E2EDE5",
          200: "#BBD8C4",
          500: "#27764F",
          600: "#245D4D",
          700: "#1D4C3F",
          800: "#133B32",
          900: "#0B302A",
          950: "#071E1A",
        },
      },
    },
  },
  plugins: [],
};

export default config;
