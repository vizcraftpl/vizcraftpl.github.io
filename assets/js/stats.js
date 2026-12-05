// Highlight cards above About, from stats.yaml. `count` entries are worked out from the other YAML data.
import { $, el } from './dom.js';
import { t } from './i18n.js';

const size = (v) => (Array.isArray(v) ? v.length : Object.keys(v ?? {}).length);

function statCard(stat, cv) {
  const value = stat.count ? String(size(cv[stat.count])) : t(stat.value);
  return el('div', { class: 'vz-card stat' },
    el('span', { class: `stat__value${stat.accent ? ` stat__value--${stat.accent}` : ''}`, text: value }),
    el('span', { class: 'stat__label', text: t(stat.label) }));
}

export function renderStats(cv) {
  $('#stats').replaceChildren(...(cv.stats ?? []).map((s) => statCard(s, cv)));
}
