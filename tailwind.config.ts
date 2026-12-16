import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        obsidian: "#0B0B0D",
        surface: "#141418",
        gold: "#D4AF37",
        ivory: "#F5F3EE",
        muted: "#9E9A90",
      },
    },
  },
  plugins: [],
};

export default config;
