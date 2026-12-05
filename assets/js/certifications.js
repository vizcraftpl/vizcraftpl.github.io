// Awards & Certifications section: one card per entry in certifications.yaml.
// Entries with a `url` are links (credential pages) that open in a new tab.
import { $, el, icon } from './dom.js';
import { t } from './i18n.js';

// Icon tiles cycle the four accents, like tags
const ACCENTS = ['magenta', 'cyan', 'green', 'amber'];

function certCard(item, index) {
  const accent = ACCENTS[index % ACCENTS.length];
  const body = [
    el('span', { class: `cert__icon cert__icon--${accent}` }, icon(item.icon ?? 'mdi:certificate-outline', 24)),
    el('div', { class: 'cert__text' },
      el('span', { class: 'cert__name', text: t(item.name) }),
      item.issuer ? el('span', { class: 'cert__issuer', text: item.issuer }) : null,
      item.date ? el('span', { class: 'cert__date', text: t(item.date) }) : null),
  ];
  if (!item.url) return el('div', { class: 'vz-card cert', 'data-focus-unit': '' }, ...body);
  return el('a', { class: 'vz-card cert cert--link', 'data-focus-unit': '', href: item.url, target: '_blank', rel: 'noopener' },
    ...body, icon('mdi:arrow-top-right', 18));
}

export function renderCertifications(cv) {
  $('#certifications-grid').replaceChildren(...(cv.certifications ?? []).map(certCard));
}
