/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172033",
        muted: "#667085",
        surface: "#f6f8fb",
        finance: {
          teal: "#0f766e",
          navy: "#1d3557",
          amber: "#b7791f",
          rose: "#be123c",
          green: "#15803d",
        },
      },
      boxShadow: {
        soft: "0 12px 36px rgba(23, 32, 51, 0.08)",
      },
    },
  },
  plugins: [],
};
