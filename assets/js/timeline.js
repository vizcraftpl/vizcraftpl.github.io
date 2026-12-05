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

function position(p, open) {
  const items = (p.responsibilities ?? []).map((r) => el('li', { text: t(r) }));
  const summary = el('summary', {},
    el('span', { class: 'tl__title', text: t(p.job_title) }),
    el('span', { class: 'tl__dates', text: range(p.start_date, p.end_date) }));
  const d = el('details', { class: 'tl__pos' }, summary, el('ul', { class: 'tl__list' }, ...items));
  if (open) d.open = true;
  return d;
}

function job(c) {
  const li = el('li', { class: 'tl__item' },
    el('div', { class: 'tl__head' }, mark(c.logo, c.icon),
      el('div', { class: 'tl__who' },
        el('h3', { class: 'tl__org', text: t(c.company) }),
        el('span', { class: 'tl__meta', text: [t(c.location), range(c.start_date, c.end_date)].filter(Boolean).join(' · ') }))),
    el('div', { class: 'tl__positions' }, ...(c.positions ?? []).map((p) => position(p, true))));
  if (isCurrent(c.end_date)) li.setAttribute('aria-current', 'true');
  return li;
}

function school(e) {
  return el('li', { class: 'tl__item' },
    el('div', { class: 'tl__head' }, mark(null, e.icon ?? 'mdi:school-outline'),
      el('div', { class: 'tl__who' },
        el('h3', { class: 'tl__org', text: e.institution }),
        el('span', { class: 'tl__meta', text: [t(e.degree), e.year].filter(Boolean).join(' · ') }))));
}

// Focus: the entry in focus is highlighted. Desktop (mouse): the entry under the
// pointer wins, and scrolling keeps it in sync. Touch: nearest the reading line only.
const canHover = matchMedia('(hover: hover) and (pointer: fine)');
let pointer = null;
let focusBound = false;
const SOLO = '#timeline > .tl__item:not(:has(.tl__pos))';

function underPointer() {
  if (!canHover.matches || !pointer) return null;
  const n = document.elementFromPoint(pointer.x, pointer.y);
  return n?.closest?.('#timeline .tl__pos, ' + SOLO) ?? null;
}

function byReadingLine() {
  // Reading line sits 40% down the visible area, below any fixed header (phone)
  const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const line = top + (innerHeight - top) * 0.4;
  let best = null, bestD = Infinity;
  for (const n of document.querySelectorAll('#timeline .tl__pos, ' + SOLO)) {
    const r = n.getBoundingClientRect();
    const d = line >= r.top && line <= r.bottom ? 0 : Math.min(Math.abs(r.top - line), Math.abs(r.bottom - line));
    if (d < bestD) { bestD = d; best = n; }
  }
  return best;
}

function updateFocus() {
  const best = underPointer() ?? byReadingLine();
  document.querySelectorAll('#timeline .is-focus').forEach((n) => n.classList.remove('is-focus'));
  best?.classList.add('is-focus');
  best?.closest('.tl__item')?.classList.add('is-focus');
}

function bindFocus() {
  if (focusBound) return;
  focusBound = true;
  let raf = 0;
  const tick = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(updateFocus); };
  addEventListener('scroll', tick, { passive: true });
  addEventListener('resize', tick);
  document.addEventListener('toggle', tick, true);
  const list = $('#timeline');
  list.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    pointer = { x: e.clientX, y: e.clientY };
    tick();
  });
  list.addEventListener('pointerleave', () => { pointer = null; tick(); });
}

export function renderTimeline(cv) {
  $('#timeline').replaceChildren(...(cv.experience ?? []).map(job), ...(cv.education ?? []).map(school));
  bindFocus();
  updateFocus();
}
