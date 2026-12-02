import { create } from 'zustand';

export const THEME_ORDER = ['light', 'dark'];

export const THEME_META = {
  light: { label: 'Pure White (Light)' },
  dark: { label: 'Obsidian Noir (Dark)' },
};

const applyThemeToDom = (theme) => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme === 'dark' ? 'dark' : 'light';
};

export const useThemeStore = create((set, get) => ({
  theme: 'light',
  mounted: false,

  initTheme: () => {
    if (typeof window === 'undefined') return;
    let resolved = 'light';
    try {
      const saved = localStorage.getItem('mc_theme');
      if (saved === 'dark' || saved === 'light') {
        resolved = saved;
      } else if (saved) {
        localStorage.setItem('mc_theme', 'light');
      }
    } catch {
      resolved = 'light';
    }
    applyThemeToDom(resolved);
    set({ theme: resolved, mounted: true });
  },

  setTheme: (nextTheme) => {
    const valid = THEME_ORDER.includes(nextTheme) ? nextTheme : 'light';
    try {
      localStorage.setItem('mc_theme', valid);
    } catch {}
    applyThemeToDom(valid);
    set({ theme: valid, mounted: true });
    return valid;
  },

  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark';
    return get().setTheme(next);
  },
}));
