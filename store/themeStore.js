import { create } from 'zustand';

const applyThemeToDom = (theme) => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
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
      } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        resolved = 'dark';
      }
    } catch {
      resolved = 'light';
    }
    applyThemeToDom(resolved);
    set({ theme: resolved, mounted: true });
  },

  setTheme: (nextTheme) => {
    const valid = nextTheme === 'dark' ? 'dark' : 'light';
    try {
      localStorage.setItem('mc_theme', valid);
    } catch {}
    applyThemeToDom(valid);
    set({ theme: valid, mounted: true });
  },

  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark';
    get().setTheme(next);
  },
}));
