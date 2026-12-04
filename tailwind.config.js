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
        bapenda: {
          navy: {
            50: "#f0f5fc",
            100: "#e0ebfa",
            200: "#c7dbf5",
            300: "#9fc3ee",
            400: "#70a4e4",
            500: "#4984d9",
            600: "#3268c7",
            700: "#2752b0",
            800: "#1E3A8A",
            900: "#0F2744",
            950: "#09172A",
          },
          gold: {
            50: "#fffbeb",
            100: "#fef3c7",
            200: "#fde68a",
            300: "#fcd34d",
            400: "#fbbf24",
            500: "#f59e0b",
            600: "#d97706",
            700: "#b45309",
            800: "#92400e",
            900: "#78350f",
          },
        },
      },
    },
  },
  plugins: [],
};
