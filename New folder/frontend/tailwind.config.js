/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f5f6ff',
          100: '#e0e5ff',
          200: '#c2cdff',
          300: '#9aa8ff',
          400: '#7685ff',
          500: '#4f5dff',
          600: '#3a46db',
          700: '#2b36aa',
          800: '#1f287a',
          900: '#141b4d',
        },
      },
    },
  },
  plugins: [],
};

