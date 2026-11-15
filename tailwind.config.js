/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './pages/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './app/**/*.{js,jsx}',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        blush: '#FCE8EF',
        'rose-light': '#F6DDE5',
        'rose-gold': '#B76E79',
        'deep-rose': '#853E56',
        burgundy: '#9B2C4B',
        champagne: '#D4AF37',
        offwhite: '#FAF8F5',
        ink: '#222222',
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: '#9B2C4B', // burgundy
          foreground: '#FFFFFF',
          hover: '#853E56',
        },
        secondary: {
          DEFAULT: '#F6DDE5', // rose-light
          foreground: '#853E56',
        },
        accent: {
          DEFAULT: '#D4AF37', // champagne
          foreground: '#222222',
        },
        muted: {
          DEFAULT: '#FCE8EF',
          foreground: '#853E56',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        arch: '9999px 9999px 0 0',
      },
      boxShadow: {
        rose: '0 4px 20px -2px rgba(183, 110, 121, 0.15)',
        gold: '0 4px 20px -2px rgba(212, 175, 55, 0.2)',
      },
    },
  },
  plugins: [],
};
