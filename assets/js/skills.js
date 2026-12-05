// Skills section: technical skills as cards (icon, level meter, sub-skills), soft skills as tags.
// Everything comes from assets/data/skills.yaml; entries with `type: soft` go to the tag list.
import { $, el, icon } from './dom.js';
import { t } from './i18n.js';
import { revealOnView } from './reveal.js';

// Tags cycle magenta, cyan, green, amber (theme: .vz-tag and its modifiers)
const TAG_COLORS = ['', ' vz-tag--cyan', ' vz-tag--green', ' vz-tag--amber'];
const tag = (text, colorIndex) => el('span', { class: `vz-tag${TAG_COLORS[colorIndex % TAG_COLORS.length]}`, text });

function skillCard(skill, index) {
  const name = t(skill.name);
  const level = Math.max(0, Math.min(100, Number(skill.level) || 0));
  return el('article', { class: 'vz-card skill', tabindex: 0, 'data-focus-unit': '' },
    el('header', { class: 'skill__head' },
      el('span', { class: 'skill__icon' }, icon(skill.icon ?? 'mdi:code-tags', 26)),
      el('h3', { class: 'skill__name', text: name }),
      el('span', { class: 'skill__value', text: `${level}%` })),
    el('div', {
      class: 'vz-progress__track', role: 'progressbar', 'aria-label': name,
      'aria-valuenow': level, 'aria-valuemin': 0, 'aria-valuemax': 100,
    }, el('div', { class: 'vz-progress__fill', style: `--level: ${level}%` })),
    (skill.subskills ?? []).length
      ? el('div', { class: 'skill__more' }, el('div', { class: 'skill__more-inner' }, el('div', { class: 'skill__tags' }, ...skill.subskills.map((s) => tag(t(s), index)))))
      : null);
}

// Mouse devices: cards sit in independent columns, so a card that expands in place only pushes down
// the cards below it in its own column. Touch devices keep plain CSS columns (all cards expanded).
const MIN_COL = 230;
const canHover = matchMedia('(hover: hover) and (pointer: fine)');
let cards = [];
let colCount = 0;
let observed = false;

function layoutSkills() {
  const grid = $('#skills-technical');
  if (!canHover.matches) {
    if (colCount) { colCount = 0; grid.classList.remove('is-cols'); grid.replaceChildren(...cards); }
    return;
  }
  const gap = parseFloat(getComputedStyle(grid).columnGap) || 12;
  const n = Math.max(1, Math.floor((grid.clientWidth + gap) / (MIN_COL + gap)));
  if (n === colCount && grid.classList.contains('is-cols')) return;
  colCount = n;
  const cols = Array.from({ length: n }, () => el('div', { class: 'skills__col' }));
  cards.forEach((card, i) => cols[i % n].append(card));
  grid.classList.add('is-cols');
  grid.replaceChildren(...cols);
}

export function renderSkills(cv) {
  const entries = Object.values(cv.skills ?? {});
  const technical = entries.filter((s) => (s.type ?? 'technical') !== 'soft');
  const soft = entries.filter((s) => s.type === 'soft').flatMap((s) => s.subskills ?? []);

  cards = technical.map(skillCard);
  colCount = 0;
  $('#skills-technical').replaceChildren(...cards);
  layoutSkills();
  if (!observed) {
    observed = true;
    new ResizeObserver(layoutSkills).observe($('#skills-technical'));
    canHover.addEventListener('change', layoutSkills);
  }
  $('#skills-soft').replaceChildren(...soft.map((s, i) => tag(t(s), i)));

  revealOnView($('#skills')); // the meters fill in the first time the section scrolls into view
}
