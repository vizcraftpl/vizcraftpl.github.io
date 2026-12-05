// Experience + Education as one timeline. Companies come from experience.yaml
// (each with positions), schools from education.yaml. Current = end "Present".
import { $, el, icon } from './dom.js';
import { t } from './i18n.js';

const range = (a, b) => [t(a), t(b)].filter(Boolean).join(' – ');
const isCurrent = (end) => (end?.en ?? '').toLowerCase() === 'present';

function mark(logo, iconName) {
  const fallback = () => icon(iconName || 'mdi:briefcase-outline', 24);
  const box = el('span', { class: 'tl__mark' });
  if (logo) {
    const img = el('img', { src: logo, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer' });
    img.addEventListener('error', () => box.replaceChildren(fallback()));
    box.append(img);
  } else box.append(fallback());
  return box;
}

function position(p) {
  const items = (p.responsibilities ?? []).map((r) => el('li', { text: t(r) }));
  // Position + dates always show; the responsibilities open on hover on mouse devices (always on touch)
  return el('div', { class: 'tl__pos', tabindex: 0, 'data-focus-unit': '' },
    el('div', { class: 'tl__pos-head' },
      el('span', { class: 'tl__title', text: t(p.job_title) }),
      el('span', { class: 'tl__dates', text: range(p.start_date, p.end_date) })),
    el('div', { class: 'tl__more' }, el('div', { class: 'tl__more-inner' }, el('ul', { class: 'tl__list' }, ...items))));
}

function job(c) {
  const li = el('li', { class: 'tl__item', 'data-focus-group': '' },
    el('div', { class: 'tl__head' }, mark(c.logo, c.icon),
      el('div', { class: 'tl__who' },
        el('h3', { class: 'tl__org', text: t(c.company) }),
        el('span', { class: 'tl__meta', text: [t(c.location), range(c.start_date, c.end_date)].filter(Boolean).join(' · ') }))),
    el('div', { class: 'tl__positions' }, ...(c.positions ?? []).map(position)));
  if (isCurrent(c.end_date)) li.setAttribute('aria-current', 'true');
  return li;
}

function school(e) {
  return el('li', { class: 'tl__item', 'data-focus-unit': '' },
    el('div', { class: 'tl__head' }, mark(null, e.icon ?? 'mdi:school-outline'),
      el('div', { class: 'tl__who' },
        el('h3', { class: 'tl__org', text: e.institution }),
        el('span', { class: 'tl__meta', text: [t(e.degree), e.year].filter(Boolean).join(' · ') }))));
}

export function renderTimeline(cv) {
  $('#timeline').replaceChildren(...(cv.experience ?? []).map(job), ...(cv.education ?? []).map(school));
}
