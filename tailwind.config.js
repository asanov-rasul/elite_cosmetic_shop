/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./actions/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        beauty: {
          background: "#F6F0F8",
          surface: "#FFF9FE",
          primary: "#B695D2",
          primaryDeep: "#7A4E91",
          accent: "#D9C4E8",
          accentSoft: "#EFE5F6",
          plum: "#3B2142",
          graphite: "#2D2930",
          muted: "#8B7891",
          line: "#E6D4EF",
          success: "#6D8B74",
          danger: "#B96A6A",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        display: ["var(--font-cormorant)", "Cormorant Garamond", "serif"],
      },
      boxShadow: {
        beauty: "0 18px 45px rgba(122, 78, 145, 0.12)",
        "beauty-soft": "0 10px 30px rgba(182, 149, 210, 0.18)",
      },
      transitionTimingFunction: {
        beauty: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};

module.exports = config;
