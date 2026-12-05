// Portfolio section, driven by projects.yaml. Cards show icon + name and open up on hover (always open on touch).
// A project can be opened in the stage below the cards: `embed` (a file in this repo or an https link) shows it
// live in an iframe, `screenshots` (a list of images) shows a gallery.
import { $, el, icon } from './dom.js';
import { t } from './i18n.js';
import { layoutColumns } from './columns.js';

const TAG_COLORS = ['', ' vz-tag--cyan', ' vz-tag--green', ' vz-tag--amber'];

let open = null;          // { name, mode: 'embed' | 'shots' } currently shown in the stage
let labelOf = () => '';

const stageEl = () => $('#portfolio-stage');
const isOpen = (p, mode) => open?.name === p.name && open.mode === mode;

function closeStage() {
  open = null;
  const stage = stageEl();
  stage.hidden = true;
  stage.replaceChildren();
  for (const b of document.querySelectorAll('[data-stage-toggle]')) b.setAttribute('aria-expanded', 'false');
}

// ── Stage ───────────────────────────────────────────────────
function iframeBody(p) {
  const frame = el('iframe', { src: p.embed, title: p.name, loading: 'lazy', allowfullscreen: true, referrerpolicy: 'no-referrer' });
  frame.style.height = `${p.embed_height ?? 480}px`;
  return el('div', { class: 'stage__frame' }, frame);
}

function galleryBody(p) {
  const shots = (p.screenshots ?? []).map((src) => {
    const img = el('img', { src, alt: p.name, loading: 'lazy' });
    const link = el('a', { href: src, target: '_blank', rel: 'noopener', class: 'stage__shot' }, img);
    img.addEventListener('error', () => { link.remove(); if (!gallery.querySelector('img')) gallery.textContent = labelOf('shots_empty'); });
    return link;
  });
  const gallery = el('div', { class: 'stage__gallery' }, ...shots);
  return gallery;
}

function buildStage(p, mode) {
  const modes = [p.embed ? 'embed' : null, p.screenshots?.length ? 'shots' : null].filter(Boolean);
  const stage = stageEl();
  stage.replaceChildren(
    el('header', { class: 'stage__head' },
      el('span', { class: 'project__icon' }, icon(p.icon ?? 'mdi:folder-outline', 26)),
      el('h3', { class: 'project__name', text: p.name }),
      modes.length > 1
        ? el('div', { class: 'vz-segment' }, ...modes.map((m) => el('button', {
          type: 'button', 'aria-pressed': String(m === mode), text: labelOf(m === 'embed' ? 'embed_live' : 'shots_show'),
          onclick: () => openStage(p, m),
        })))
        : null,
      p.embed && mode === 'embed'
        ? el('a', { class: 'stage__tab', href: p.embed, target: '_blank', rel: 'noopener', title: labelOf('embed_tab'), 'aria-label': labelOf('embed_tab') }, icon('mdi:open-in-new', 18))
        : null,
      el('button', { type: 'button', class: 'stage__close', title: labelOf('embed_close'), 'aria-label': labelOf('embed_close'), onclick: closeStage }, icon('mdi:close', 20))),
    mode === 'embed' ? iframeBody(p) : galleryBody(p));
  stage.hidden = false;
}

function openStage(p, mode) {
  open = { name: p.name, mode };
  buildStage(p, mode);
  for (const b of document.querySelectorAll('[data-stage-toggle]')) {
    b.setAttribute('aria-expanded', String(b.dataset.stageToggle === `${p.name}|${mode}`));
  }
  stageEl().scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Files in this repo can report their own height (postMessage); size the frame to it
addEventListener('message', (e) => {
  if (e.origin !== location.origin || e.data?.type !== 'vz-embed-height') return;
  const frame = stageEl()?.querySelector('iframe');
  if (frame && e.source === frame.contentWindow) frame.style.height = `${Math.ceil(e.data.height)}px`;
});

// ── Cards ───────────────────────────────────────────────────
function stageButton(p, mode, iconName, labelKey, primary) {
  const btn = el('button', {
    type: 'button', class: `vz-btn ${primary ? 'vz-btn-primary' : 'vz-btn-secondary'}`,
    'data-stage-toggle': `${p.name}|${mode}`, 'aria-expanded': String(isOpen(p, mode)),
  }, icon(iconName, 20), el('span', { text: labelOf(labelKey) }));
  btn.addEventListener('click', () => (isOpen(p, mode) ? closeStage() : openStage(p, mode)));
  return btn;
}

function projectCard(p, index) {
  const isCode = /github\.com/.test(p.url ?? '');
  const actions = el('div', { class: 'project__actions' });

  if (p.embed) actions.append(stageButton(p, 'embed', 'mdi:play-circle-outline', 'embed_open', true));
  if (p.screenshots?.length) actions.append(stageButton(p, 'shots', 'mdi:image-multiple-outline', 'shots_show', !p.embed));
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
      el('p', { class: 'project__text', text: t(p.description).trim() }),
      el('div', { class: 'project__tags' },
        ...(p.technologies ?? []).map((tech, i) => el('span', { class: `vz-tag${TAG_COLORS[(i + index) % TAG_COLORS.length]}`, text: tech }))),
      actions.childElementCount ? actions : null)));
}

export function renderPortfolio(cv) {
  labelOf = (key) => t(cv.section_labels?.[key]);
  const projects = cv.projects ?? [];
  layoutColumns($('#portfolio-grid'), projects.map(projectCard), 300);

  // Keep an open stage across language changes (rebuilt for the new labels)
  const current = open && projects.find((p) => p.name === open.name);
  if (current) {
    const frameHeight = stageEl().querySelector('iframe')?.style.height;
    buildStage(current, open.mode);
    const frame = stageEl().querySelector('iframe');
    if (frame && frameHeight) frame.style.height = frameHeight;
  } else closeStage();
}
