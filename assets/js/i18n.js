// Language state and the translate helper. Values in YAML are either strings or { en, pl } objects.
const STORAGE_KEY = 'vz-lang';
const listeners = new Set();

let lang = localStorage.getItem(STORAGE_KEY)
  || (navigator.language?.toLowerCase().startsWith('pl') ? 'pl' : 'en');

document.documentElement.lang = lang;   // tag the page with the language it opens in, not only after a switch

export const getLang = () => lang;

export function setLang(code) {
  if (code === lang) return;
  lang = code;
  localStorage.setItem(STORAGE_KEY, code);
  document.documentElement.lang = code;
  listeners.forEach((fn) => fn(code));
}

export const onLangChange = (fn) => listeners.add(fn);

export function t(value) {
  if (value == null) return '';
  if (typeof value !== 'object') return String(value);
  return value[lang] ?? value.en ?? Object.values(value)[0] ?? '';
}
