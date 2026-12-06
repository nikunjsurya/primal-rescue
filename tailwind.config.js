/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'media',
  theme: {
    extend: {
      colors: {
        ink: {
          50: '#f7f7f5',
          100: '#eeeeea',
          200: '#d8d7d0',
          300: '#b9b8af',
          400: '#8d8c83',
          500: '#5f5e57',
          600: '#403f3a',
          700: '#2a2a26',
          800: '#1c1c19',
          900: '#121210',
        },
        sage: {
          100: '#e7eee4',
          300: '#a9c0a0',
          500: '#6f8f64',
          700: '#3f5739',
        },
        amber: {
          100: '#f7ecd0',
          300: '#e6c882',
          500: '#c89b3c',
          700: '#7e5e1e',
        },
        sky: {
          100: '#dde9f0',
          300: '#9bbed1',
          500: '#5d8ea8',
          700: '#345168',
        },
        rose: {
          100: '#f3dfd9',
          300: '#daa599',
          500: '#a96f5f',
          700: '#5d3a31',
        },
      },
      fontFamily: {
        sans: ['ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        display: ['Georgia', '"Times New Roman"', 'serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.06)',
      },
    },
  },
  plugins: [],
};
