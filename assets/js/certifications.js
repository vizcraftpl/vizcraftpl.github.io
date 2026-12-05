// Awards & Certifications section: one card per entry in certifications.yaml.
// Entries with a `url` are links (credential pages) that open in a new tab.
import { $, el, icon } from './dom.js';
import { t } from './i18n.js';
import { layoutColumns } from './columns.js';

// Icon tiles cycle the four accents, like tags
const ACCENTS = ['magenta', 'cyan', 'green', 'amber'];

function certCard(item, index) {
  const accent = ACCENTS[index % ACCENTS.length];
  const details = [
    item.issuer ? el('span', { class: 'cert__issuer', text: item.issuer }) : null,
    item.date ? el('span', { class: 'cert__date', text: t(item.date) }) : null,
  ].filter(Boolean);
  const body = [
    el('div', { class: 'cert__head' },
      el('span', { class: `cert__icon cert__icon--${accent}` }, icon(item.icon ?? 'mdi:certificate-outline', 24)),
      el('span', { class: 'cert__name', text: t(item.name) }),
      item.url ? icon('mdi:arrow-top-right', 18) : null),
    // issuer and date open on hover on mouse devices (always shown on touch)
    details.length ? el('div', { class: 'cert__more' }, el('div', { class: 'cert__more-inner' }, ...details)) : null,
  ];
  if (!item.url) return el('div', { class: 'vz-card cert', tabindex: 0, 'data-focus-unit': '' }, ...body);
  return el('a', { class: 'vz-card cert cert--link', 'data-focus-unit': '', href: item.url, target: '_blank', rel: 'noopener' }, ...body);
}

export function renderCertifications(cv) {
  layoutColumns($('#certifications-grid'), (cv.certifications ?? []).map(certCard), 270);
}
