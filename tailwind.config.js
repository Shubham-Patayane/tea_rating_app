/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Fraunces", "Georgia", "ui-serif", "serif"],
        sans: [
          "DM Sans",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
      },
      colors: {
        leaf: {
          50: "#f4faf4",
          100: "#e3f2e4",
          200: "#c5e4c8",
          300: "#a8d4ae",
          600: "#3d7a45",
          700: "#2f6136",
          800: "#2a5230",
        },
        steam: {
          900: "#1c2e22",
        },
        pot: {
          700: "#5c4033",
          900: "#3d2a22",
        },
      },
    },
  },
  plugins: [],
};
