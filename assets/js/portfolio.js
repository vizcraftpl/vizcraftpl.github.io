// Portfolio section, driven by projects.yaml. Cards show icon + name and open up on hover (always open on touch).
// A project with `embed` (a file in this repo or an https link) can be opened live in the stage below the cards.
import { $, el, icon } from './dom.js';
import { t } from './i18n.js';
import { layoutColumns } from './columns.js';

const TAG_COLORS = ['', ' vz-tag--cyan', ' vz-tag--green', ' vz-tag--amber'];
const isExternal = (u) => /^https?:\/\//i.test(u);

let openProject = null;   // the project currently shown in the stage
let labelOf = () => '';

// ── Stage: one iframe below the cards ───────────────────────
function stageEl() { return $('#portfolio-stage'); }

function closeStage() {
  openProject = null;
  const stage = stageEl();
  stage.hidden = true;
  stage.replaceChildren();
  for (const b of document.querySelectorAll('[data-embed-toggle]')) setToggle(b, false);
}

function setToggle(btn, open) {
  btn.setAttribute('aria-expanded', String(open));
  btn.lastChild.textContent = labelOf(open ? 'embed_close' : 'embed_open');
}

function buildStage(p) {
  const frame = el('iframe', { src: p.embed, title: p.name, loading: 'lazy', allowfullscreen: true, referrerpolicy: 'no-referrer' });
  frame.style.height = `${p.embed_height ?? 480}px`;
  const stage = stageEl();
  stage.replaceChildren(
    el('header', { class: 'stage__head' },
      el('span', { class: 'project__icon' }, icon(p.icon ?? 'mdi:folder-outline', 26)),
      el('h3', { class: 'project__name', text: p.name }),
      el('a', { class: 'stage__tab', href: p.embed, target: '_blank', rel: 'noopener', title: labelOf('embed_tab'), 'aria-label': labelOf('embed_tab') }, icon('mdi:open-in-new', 18)),
      el('button', { type: 'button', class: 'stage__close', title: labelOf('embed_close'), 'aria-label': labelOf('embed_close'), onclick: closeStage }, icon('mdi:close', 20))),
    el('div', { class: 'stage__frame' }, frame));
  stage.hidden = false;
  return frame;
}

// Files in this repo can report their own height (postMessage); size the frame to it
addEventListener('message', (e) => {
  if (e.origin !== location.origin || e.data?.type !== 'vz-embed-height') return;
  const frame = stageEl()?.querySelector('iframe');
  if (frame && e.source === frame.contentWindow) frame.style.height = `${Math.ceil(e.data.height)}px`;
});

// A screenshot (path or https link); quietly absent if the file is missing
function projectImage(p) {
  const img = el('img', { class: 'project__image', src: p.image, alt: p.image_alt ? t(p.image_alt) : p.name, loading: 'lazy' });
  img.addEventListener('error', () => img.remove());
  return img;
}

// ── Cards ───────────────────────────────────────────────────
function projectCard(p, index) {
  const isCode = /github\.com/.test(p.url ?? '');
  const actions = el('div', { class: 'project__actions' });

  if (p.embed) {
    const toggle = el('button', { type: 'button', class: 'vz-btn vz-btn-primary', 'data-embed-toggle': '' },
      icon('mdi:play-circle-outline', 20), el('span'));
    setToggle(toggle, openProject === p.name);
    toggle.addEventListener('click', () => {
      if (openProject === p.name) return closeStage();
      closeStage();
      openProject = p.name;
      buildStage(p);
      setToggle(toggle, true);
      stageEl().scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    actions.append(toggle);
  }
  // Extra links: a list of { label {en,pl}, url, icon? }
  for (const link of p.links ?? []) {
    const gh = /github\.com/.test(link.url ?? '');
    actions.append(el('a', { class: 'vz-btn vz-btn-secondary', href: link.url, target: '_blank', rel: 'noopener' },
      icon(link.icon ?? (gh ? 'mdi:github' : 'mdi:open-in-new'), 20), el('span', { text: t(link.label) })));
  }
  if (p.url) {
    actions.append(el('a', { class: 'vz-btn vz-btn-secondary', href: p.url, target: '_blank', rel: 'noopener' },
      icon(isCode ? 'mdi:github' : 'mdi:open-in-new', 20), el('span', { text: labelOf(isCode ? 'view_code' : 'open_link') })));
  }

  return el('article', { class: 'vz-card project', tabindex: 0, 'data-focus-unit': '' },
    el('header', { class: 'project__head' },
      el('span', { class: 'project__icon' }, icon(p.icon ?? 'mdi:folder-outline', 30)),
      el('h3', { class: 'project__name', text: p.name })),
    el('div', { class: 'project__more' }, el('div', { class: 'project__more-inner' },
      p.image ? projectImage(p) : null,
      el('p', { class: 'project__text', text: t(p.description).trim() }),
      el('div', { class: 'project__tags' },
        ...(p.technologies ?? []).map((tech, i) => el('span', { class: `vz-tag${TAG_COLORS[(i + index) % TAG_COLORS.length]}`, text: tech }))),
      actions.childElementCount ? actions : null)));
}

export function renderPortfolio(cv) {
  labelOf = (key) => t(cv.section_labels?.[key]);
  const projects = cv.projects ?? [];
  layoutColumns($('#portfolio-grid'), projects.map(projectCard), 300);

  // Keep an open stage across language changes; refresh its labels
  const open = projects.find((p) => p.name === openProject);
  const stage = stageEl();
  if (open && !stage.hidden) {
    const frame = stage.querySelector('iframe');
    const fresh = buildStage(open);
    fresh.style.height = frame?.style.height || fresh.style.height;
  } else if (!open) closeStage();
}
