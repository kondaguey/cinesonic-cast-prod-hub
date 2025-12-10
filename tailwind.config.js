/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        midnight: "#0f0265ff",
        gold: "#e5c047ff",
        "gold-light": "#E5C558",
        "deep-space": "#070233ff",
        glass: "rgba(17, 6, 89, 0.7)",
      },
      fontFamily: {
        serif: ["Cinzel", "serif"],
        sans: ["Lato", "sans-serif"],
      },
    },
  },
  plugins: [],
};
