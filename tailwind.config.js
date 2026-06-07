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
          background: "#F7EFE3",
          surface: "#FFF9F0",
          primary: "#D8BD94",
          primaryDeep: "#8A623B",
          accent: "#E7D3B5",
          accentSoft: "#F1E1CA",
          plum: "#3A2818",
          graphite: "#2F271F",
          muted: "#8A7660",
          line: "#E4CFB0",
          success: "#657A55",
          danger: "#A85E4A",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        display: ["var(--font-cormorant)", "Cormorant Garamond", "serif"],
      },
      boxShadow: {
        beauty: "0 18px 45px rgba(112, 76, 42, 0.13)",
        "beauty-soft": "0 10px 30px rgba(138, 98, 59, 0.16)",
      },
      transitionTimingFunction: {
        beauty: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};

module.exports = config;
