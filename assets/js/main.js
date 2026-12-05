// Entry point: start the background, load the YAML, render the shell, re-render on language change.
import { createBackground } from './background.js';
import { initFocus, refreshFocus } from './focus.js';
import { loadCv } from './data.js';
import { getLang, onLangChange } from './i18n.js';
import { initShell, renderShell } from './shell.js';
import { renderSections } from './sections.js';
import { initTheme } from './theme.js';
import { initAnimations } from './anim.js';
import { initTopClip, initTailSpace } from './clip.js';

window.vzBackground = createBackground(document.getElementById('bg-canvas'));
document.documentElement.lang = getLang();
initTheme();
initShell();
initFocus();
initTopClip();
initTailSpace();

try {
  const cv = await loadCv();
  const render = () => { renderSections(cv); renderShell(cv); refreshFocus(); }; // sections first: the nav is built from them
  render();
  initAnimations();
  onLangChange(render);
  document.body.classList.add('is-ready');
} catch (err) {
  console.error('Could not load the CV data:', err);
  document.body.classList.add('is-error');
}
