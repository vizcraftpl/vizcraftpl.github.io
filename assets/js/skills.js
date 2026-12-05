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

export function renderSkills(cv) {
  const entries = Object.values(cv.skills ?? {});
  const technical = entries.filter((s) => (s.type ?? 'technical') !== 'soft');
  const soft = entries.filter((s) => s.type === 'soft').flatMap((s) => s.subskills ?? []);

  $('#skills-technical').replaceChildren(...technical.map(skillCard));
  $('#skills-soft').replaceChildren(...soft.map((s, i) => tag(t(s), i)));

  revealOnView($('#skills')); // the meters fill in the first time the section scrolls into view
}
