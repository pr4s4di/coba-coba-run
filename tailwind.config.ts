import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        carbon: "#0b0c10",
        asphalt: "#1f2833",
        paper: "#f8f9fa",
        volt: "#ccff00",
        crimson: "#ff2a54",
        muted: "#8a93a6",
        line: "#2a3442",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-archivo)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
