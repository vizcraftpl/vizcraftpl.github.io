// Two views of the site: Resume (the CV sections) and Portfolio (projects). Sections carry data-view="resume|portfolio";
// CSS hides the other view. The choice is remembered, and #portfolio in the URL opens the portfolio.
import { $$, el, icon } from './dom.js';
import { t } from './i18n.js';

const KEY = 'vz-view';
const VIEWS = [
  { id: 'resume', icon: 'mdi:file-account-outline' },
  { id: 'portfolio', icon: 'mdi:view-grid-outline' },
];

let view = location.hash === '#portfolio' ? 'portfolio' : (localStorage.getItem(KEY) === 'portfolio' ? 'portfolio' : 'resume');
document.body.dataset.view = view;

export const getView = () => view;

export function setView(next) {
  if (next === view) return;
  view = next;
  localStorage.setItem(KEY, next);
  document.body.dataset.view = next;
  history.replaceState(null, '', location.pathname + location.search);
  scrollTo({ top: 0, behavior: 'instant' });
  dispatchEvent(new CustomEvent('vz-view'));
}

export function renderViewSwitch(cv) {
  for (const group of $$('[data-view-switch]')) {
    group.replaceChildren(...VIEWS.map((v) => {
      const label = t(cv.section_labels?.[v.id]);
      return el('button', {
        type: 'button', 'aria-pressed': String(v.id === view), 'aria-label': label, title: label,
        onclick: () => setView(v.id),
      }, icon(v.icon, 18), el('span', { class: 'view-label', text: label }));
    }));
  }
}
