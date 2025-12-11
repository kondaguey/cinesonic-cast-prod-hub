/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Mapped to CSS Variables
        midnight: "var(--bg-panel)",
        "deep-space": "transparent",
        gold: "var(--accent-gold)",

        // These control the text/borders globally
        "text-main": "var(--text-primary)",
        "border-main": "var(--border-color)",
      },
      fontFamily: {
        serif: ["Cinzel", "serif"],
        sans: ["Lato", "sans-serif"],
      },
    },
  },
  plugins: [],
};
