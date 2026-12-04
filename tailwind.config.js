import { heroui } from "@heroui/theme"

// HeroUI needs literal colour values. Keep these in sync with the semantic
// tokens in src/styles/globals.css (the project's source of truth).
const brand = {
  terracotta: "#a65a3c",
  sage: "#6b8a5e",
  mustard: "#dca24a",
  brick: "#b3402a",
  cream: "#f8f4ee",
  ink: "#322a25",
}

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  darkMode: "class",
  plugins: [
    heroui({
      themes: {
        light: {
          colors: {
            background: brand.cream,
            foreground: brand.ink,
            primary: { DEFAULT: brand.terracotta, foreground: "#ffffff" },
            success: { DEFAULT: brand.sage, foreground: "#ffffff" },
            warning: { DEFAULT: brand.mustard, foreground: brand.ink },
            danger: { DEFAULT: brand.brick, foreground: "#ffffff" },
            focus: brand.terracotta,
          },
        },
      },
    }),
  ],
}
