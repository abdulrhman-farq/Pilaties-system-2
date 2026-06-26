import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Elan Pilates — quiet luxury, warm feminine palette
        peach: {
          DEFAULT: "#F6D9CB", // soft peach pink
          soft: "#FBEAE0",
        },
        blush: {
          DEFAULT: "#EBB8A6", // warm blush
          deep: "#D99E89",
        },
        honey: {
          DEFAULT: "#E7D6BC", // honey oat beige
          soft: "#F0E6D6",
        },
        cream: {
          DEFAULT: "#FBF7F1", // creamy off white
          deep: "#F4ECE1",
        },
        champagne: {
          DEFAULT: "#C9A86A", // champagne gold accent
          soft: "#DEC79A",
        },
        sage: {
          DEFAULT: "#A7B0A0", // muted sage
          soft: "#C4CBBE",
          deep: "#8C9684",
        },
        charcoal: {
          DEFAULT: "#3D3531", // warm charcoal text
          soft: "#6E635C",
          faint: "#9C9189",
        },
      },
      fontFamily: {
        serif: ['"Fraunces"', "Georgia", "Cambria", "serif"],
        sans: ['"Plus Jakarta Sans"', "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        soft: "0 8px 30px -12px rgba(61, 53, 49, 0.18)",
        card: "0 2px 16px -8px rgba(61, 53, 49, 0.14)",
        lift: "0 18px 50px -20px rgba(201, 168, 106, 0.35)",
      },
      borderRadius: {
        xl2: "1.75rem",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        "scale-in": {
          "0%": { opacity: "0", transform: "scale(0.96)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s cubic-bezier(0.22, 1, 0.36, 1) both",
        "fade-in": "fade-in 0.6s ease both",
        "scale-in": "scale-in 0.4s cubic-bezier(0.22, 1, 0.36, 1) both",
      },
    },
  },
  plugins: [],
};

export default config;
