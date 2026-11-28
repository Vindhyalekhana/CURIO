/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        walnut: "#292017",
        parchment: "#F1E7D3",
        mahogany: "#79513B",
        brass: {
          DEFAULT: "#A47C4E",
          light: "#C59B6D",
          dark: "#84613A",
        },
        burgundy: {
          DEFAULT: "#783D3D",
          dark: "#572525",
          light: "#9A5050",
        },
        aged: {
          paper: "#D7C5A6",
          linen: "#F8F5EF",
        },
      },
      fontFamily: {
        serif: ["'Cormorant Garamond'", "Georgia", "serif"],
        sans: ["'DM Sans'", "-apple-system", "BlinkMacSystemFont", "'Segoe UI'", "sans-serif"],
      },
    },
  },
  plugins: [],
};
