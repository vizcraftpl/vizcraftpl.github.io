// Light / dark theme. index.html sets data-theme before first paint; this keeps it in sync after.
const STORAGE_KEY = 'vz-theme';
const root = document.documentElement;
const listeners = new Set();

export const getTheme = () => (root.dataset.theme === 'light' ? 'light' : 'dark');
export const onThemeChange = (fn) => listeners.add(fn);

export function setTheme(theme, { save = true } = {}) {
  root.dataset.theme = theme;
  if (save) localStorage.setItem(STORAGE_KEY, theme);
  for (const logo of document.querySelectorAll('[data-logo]')) {
    logo.src = `assets/img/vizcraft-logo-${theme}.svg`;
  }
  listeners.forEach((fn) => fn(theme));
}

export function initTheme() {
  setTheme(getTheme(), { save: false });
  // Follow the system setting until the visitor picks a theme themselves.
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
    if (!localStorage.getItem(STORAGE_KEY)) setTheme(e.matches ? 'light' : 'dark', { save: false });
  });
  for (const btn of document.querySelectorAll('[data-theme-toggle]')) {
    btn.addEventListener('click', () => setTheme(getTheme() === 'light' ? 'dark' : 'light'));
  }
}
