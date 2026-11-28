/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"IBM Plex Sans Thai"', 'Kanit', 'system-ui', 'sans-serif'],
        display: ['Kanit', '"IBM Plex Sans Thai"', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#F0F5FA',
          100: '#DCE8F3',
          200: '#BBD2E8',
          600: '#1E4A75',
          700: '#163A5E',
          800: '#12314F',
          900: '#0F2942',
          950: '#091A2B',
        },
      },
    },
  },
  plugins: [],
}