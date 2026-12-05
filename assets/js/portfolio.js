// Portfolio section: one card per entry in projects.yaml. A Power BI link can also be shown live in an
// iframe (loaded only when asked, so the page stays light); every card has an "open" link as well.
import { $, el, icon } from './dom.js';
import { t } from './i18n.js';

const TAG_COLORS = ['', ' vz-tag--cyan', ' vz-tag--green', ' vz-tag--amber'];

function projectCard(p, index, label) {
  const url = p.url;
  const isPowerBi = /powerbi\.com/.test(url ?? '');
  const isCode = /github\.com/.test(url ?? '');
  const card = el('article', { class: 'vz-card project', 'data-focus-unit': '' },
    el('header', { class: 'project__head' },
      el('span', { class: 'project__icon' }, icon(p.icon ?? 'mdi:folder-outline', 30)),
      el('h3', { class: 'project__name', text: p.name })),
    el('p', { class: 'project__text', text: t(p.description).trim() }),
    el('div', { class: 'project__tags' },
      ...(p.technologies ?? []).map((tech, i) => el('span', { class: `vz-tag${TAG_COLORS[(i + index) % TAG_COLORS.length]}`, text: tech }))));

  const actions = el('div', { class: 'project__actions' });
  if (isPowerBi) {
    const frameBox = el('div', { class: 'project__frame', hidden: true });
    const toggle = el('button', { type: 'button', class: 'vz-btn vz-btn-primary', 'aria-expanded': 'false' },
      icon('mdi:play-circle-outline', 20), el('span', { text: label('sample_show') }));
    toggle.addEventListener('click', () => {
      const open = frameBox.hidden;
      if (open && !frameBox.firstChild) {
        frameBox.append(el('iframe', { src: url, title: p.name, loading: 'lazy', allowfullscreen: true, referrerpolicy: 'no-referrer' }));
      }
      frameBox.hidden = !open;
      card.classList.toggle('project--open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.lastChild.textContent = label(open ? 'sample_hide' : 'sample_show');
    });
    actions.append(toggle);
    card.append(actions, frameBox);
  } else card.append(actions);

  if (url) {
    actions.append(el('a', { class: 'vz-btn vz-btn-secondary', href: url, target: '_blank', rel: 'noopener' },
      icon(isCode ? 'mdi:github' : 'mdi:open-in-new', 20), el('span', { text: label(isCode ? 'view_code' : 'open_link') })));
  }
  return card;
}

export function renderPortfolio(cv) {
  const label = (key) => t(cv.section_labels?.[key]);
  $('#portfolio-grid').replaceChildren(...(cv.projects ?? []).map((p, i) => projectCard(p, i, label)));
}
