/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        script: ['"Great Vibes"', 'cursive'],
        heading: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['"Poppins"', 'system-ui', 'sans-serif'],
      },
      colors: {
        roseGold: {
          100: '#fdf2f0',
          200: '#f8dcd6',
          300: '#eeb9ae',
          400: '#e09686',
          500: '#c97565',
          600: '#a9584a',
        },
        velvet: {
          500: '#8b1e3f',
          600: '#6e1430',
          700: '#520e24',
          800: '#390818',
          900: '#21040e',
        },
      },
    },
  },
  plugins: [],
};
