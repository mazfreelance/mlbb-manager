import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/renderer/**/*.{vue,ts}"],
  theme: {
    extend: {
      colors: {
        brand: {
          bg0: "#070B14",
          bg1: "#0B1220",
          bg2: "#111827",
          panel0: "#0F172A",
          panel1: "#1E293B",
          electric: "#38BDF8",
          gold: "#FBBF24",
          good: "#34D399",
          bad: "#F87171",
          special: "#A78BFA"
        }
      }
    }
  },
  plugins: []
} satisfies Config;
