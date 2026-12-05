// Languages section: one card per language in languages.yaml (flag, name, proficiency, level meter).
import { $, el, icon } from './dom.js';
import { t } from './i18n.js';
import { revealOnView } from './reveal.js';

function languageCard(lang) {
  const name = t(lang.name);
  const level = Math.max(0, Math.min(100, Number(lang.level) || 0));
  return el('article', { class: 'vz-card lang' },
    el('header', { class: 'lang__head' },
      el('span', { class: 'lang__flag' }, icon(lang.icon ?? 'circle-flags:un', 36)),
      el('div', { class: 'lang__text' },
        el('h3', { class: 'skill__name', text: name }),
        el('p', { class: 'lang__prof', text: t(lang.proficiency) }))),
    el('div', {
      class: 'vz-progress__track', role: 'progressbar', 'aria-label': `${name}: ${t(lang.proficiency)}`,
      'aria-valuenow': level, 'aria-valuemin': 0, 'aria-valuemax': 100,
    }, el('div', { class: 'vz-progress__fill', style: `--level: ${level}%` })));
}

export function renderLanguages(cv) {
  const items = Object.values(cv.languages ?? {}).filter((l) => l && l.level != null);
  $('#languages-grid').replaceChildren(...items.map(languageCard));
  revealOnView($('#languages'));
}
