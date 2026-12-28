import type { Config } from "tailwindcss";

// NOTE: This project uses Tailwind CSS v4 which reads theme tokens from
// globals.css via @theme directives. This file documents the design tokens
// for reference and editor tooling. The active config lives in globals.css.
const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#F7F4EE",
        "bg-secondary": "#EEE9DF",
        ink: "#1A1814",
        graphite: "#5C5750",
        green: "#3D6B4F",
        "green-light": "#C8D9CE",
        vermilion: "#C0472A",
        sage: "#8FA896",
        "warm-grey": "#B8B2A8",
        sand: "#DDD5C8",
        "mono-bg": "#F0EDE7",
      },
      fontFamily: {
        serif: ["Playfair Display", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Menlo", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
