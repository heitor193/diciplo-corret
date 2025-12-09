/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/react-app/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        peach: {
          light: "#FFD9C8",
          DEFAULT: "#FFBFA0",
        },
        cream: {
          light: "#FFF4EA",
          DEFAULT: "#FFE8D1",
        },
        pink: {
          soft: "#F9DDEB",
          medium: "#F5C8DC",
        },
        lilac: {
          pastel: "#E8DAF7",
          medium: "#D9C5EE",
        },
        beige: {
          light: "#F7EEDB",
          DEFAULT: "#EFE0C3",
        },
        sage: {
          light: "#DDE8DD",
          DEFAULT: "#C8D5C8",
          dark: "#B5C4B5",
        },
        'light-red': {
          soft: "#FFB5B5",
          DEFAULT: "#FF9B9B",
          hover: "#FF7B7B",
        },
        warm: {
          white: "#FFFCF9",
          gray: "#F5F1ED",
        },
        text: {
          primary: "#6B5E5E",
          secondary: "#9D8E8E",
          light: "#B8ADAD",
        },
        success: {
          soft: "#B8E6D5",
          medium: "#8FD9BE",
        },
        warning: {
          soft: "#FFE4B8",
          medium: "#FFD08A",
        },
        error: {
          soft: "#FFCDC8",
          medium: "#FFB0A8",
        },
      },
      fontFamily: {
        sans: ['DM Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 2px 8px rgba(107, 94, 94, 0.08)',
        'soft-md': '0 4px 16px rgba(107, 94, 94, 0.12)',
        'soft-lg': '0 8px 24px rgba(107, 94, 94, 0.15)',
      },
      borderRadius: {
        'xl': '16px',
        '2xl': '20px',
        '3xl': '24px',
      },
    },
  },
  plugins: [],
};
