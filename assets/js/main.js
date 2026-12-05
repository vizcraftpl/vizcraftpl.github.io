// Entry point: start the background, load the YAML, render the shell, re-render on language change.
import { createBackground } from './background.js';
import { loadCv } from './data.js';
import { getLang, onLangChange } from './i18n.js';
import { initShell, renderShell } from './shell.js';
import { initTheme } from './theme.js';

window.vzBackground = createBackground(document.getElementById('bg-canvas'));
document.documentElement.lang = getLang();
initTheme();
initShell();

try {
  const cv = await loadCv();
  renderShell(cv);
  onLangChange(() => renderShell(cv));
  document.body.classList.add('is-ready');
} catch (err) {
  console.error('Could not load the CV data:', err);
  document.body.classList.add('is-error');
}
