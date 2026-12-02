/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './app/**/*.{js,jsx}',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Muskan Collection Luxury Palette mapped across semantic tokens
        blush: '#F8F7F5',         // Soft off-white (--bg2)
        'rose-light': '#E8E5DF',  // Subtle neutral hairline (--line)
        'rose-gold': '#B89B65',   // Muted champagne gold (--gold)
        'deep-rose': '#6B665F',   // Muted charcoal label (--mute)
        burgundy: '#111111',      // Deep black primary action (--btn)
        champagne: '#B89B65',     // Muted champagne gold (--gold)
        offwhite: '#FFFFFF',      // Pure white (--bg)
        ink: '#222222',           // Elegant charcoal (--ink)
        parchment: '#F8F7F5',
        stone: {
          line: '#E8E5DF',
          mute: '#6B665F',
        },
        gold: '#B89B65',
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: '#111111',
          foreground: '#FFFFFF',
          hover: '#222222',
        },
        secondary: {
          DEFAULT: '#F8F7F5',
          foreground: '#222222',
        },
        accent: {
          DEFAULT: '#B89B65',
          foreground: '#111111',
        },
        muted: {
          DEFAULT: '#F8F7F5',
          foreground: '#6B665F',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Jost"', '"Helvetica Neue"', 'Arial', 'sans-serif'],
      },
      borderRadius: {
        arch: '9999px 9999px 0 0',
      },
      boxShadow: {
        rose: '0 8px 28px -8px rgba(17, 17, 17, 0.08)',
        gold: '0 8px 28px -8px rgba(184, 155, 101, 0.18)',
      },
    },
  },
  plugins: [],
};
