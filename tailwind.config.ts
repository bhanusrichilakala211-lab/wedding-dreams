import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { ivory: "#FBF7F0", gold: { DEFAULT: "#C2A05A", deep: "#9A7B3A" }, blush: { DEFAULT: "#F2D6D2", deep: "#D99A98" }, ink: "#3A2B33", stone: "#8A7B72" },
    fontFamily: { display: ["var(--font-display)", "serif"], body: ["var(--font-body)", "sans-serif"] },
  } },
} satisfies Config;
