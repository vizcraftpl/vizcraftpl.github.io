// Resume / Portfolio switch: one long page, so the buttons just scroll. The pressed button follows the scroll
// position (Portfolio once the portfolio section reaches the reading line, Resume above it).
import { $, $$, el, icon } from './dom.js';
import { t } from './i18n.js';

const VIEWS = [
  { id: 'resume', icon: 'mdi:file-account-outline', go: () => scrollTo({ top: 0 }) },
  { id: 'portfolio', icon: 'mdi:view-grid-outline', go: () => $('#portfolio')?.scrollIntoView() },
];

function current() {
  const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const p = $('#portfolio');
  return p && p.getBoundingClientRect().top <= top + (innerHeight - top) * 0.5 ? 'portfolio' : 'resume';
}

function syncPressed() {
  const now = current();
  for (const b of $$('[data-view-switch] button')) b.setAttribute('aria-pressed', String(b.dataset.view === now));
}

let bound = false;
export function renderViewSwitch(cv) {
  for (const group of $$('[data-view-switch]')) {
    group.replaceChildren(...VIEWS.map((v) => {
      const label = t(cv.section_labels?.[v.id]);
      return el('button', {
        type: 'button', 'data-view': v.id, 'aria-label': label, title: label, onclick: v.go,
      }, icon(v.icon, 18), el('span', { class: 'view-label', text: label }));
    }));
  }
  syncPressed();
  if (!bound) {
    bound = true;
    addEventListener('scroll', syncPressed, { passive: true });
    addEventListener('resize', syncPressed);
  }
}
