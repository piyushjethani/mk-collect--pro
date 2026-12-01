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
        // Aurelia Atelier Luxury Palette mapped across all semantic tokens
        blush: '#F1ECE4',      // Warm parchment secondary bg (--bg2)
        'rose-light': '#DDD5C9', // Hairline warm sand border (--line)
        'rose-gold': '#B08D4F',  // Antique atelier gold (--gold)
        'deep-rose': '#6F6A63',  // Muted stone label (--mute)
        burgundy: '#1A1816',     // Obsidian ink primary action (--ink / --btn)
        champagne: '#B08D4F',    // Antique atelier gold (--gold)
        offwhite: '#FBF9F6',     // Warm alabaster ivory (--bg)
        ink: '#1A1816',          // Obsidian ink (--ink)
        parchment: '#F1ECE4',
        stone: {
          line: '#DDD5C9',
          mute: '#6F6A63',
        },
        gold: '#B08D4F',
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: '#1A1816',
          foreground: '#FBF9F6',
          hover: '#332F2B',
        },
        secondary: {
          DEFAULT: '#F1ECE4',
          foreground: '#1A1816',
        },
        accent: {
          DEFAULT: '#B08D4F',
          foreground: '#1A1816',
        },
        muted: {
          DEFAULT: '#F1ECE4',
          foreground: '#6F6A63',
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
        rose: '0 8px 28px -6px rgba(26, 24, 22, 0.08)',
        gold: '0 8px 28px -6px rgba(176, 141, 79, 0.16)',
      },
    },
  },
  plugins: [],
};
