// The page shell: sidebar (profile, language, section nav, CV actions, contacts) and the page header.
import { $, $$, el, icon } from './dom.js';
import { t, getLang, setLang } from './i18n.js';
import { getTheme, onThemeChange } from './theme.js';

const MOBILE = matchMedia('(max-width: 959px)');

// ── Labels ──────────────────────────────────────────────────
function renderLabels(cv) {
  for (const node of $$('[data-label]')) node.textContent = t(cv.section_labels?.[node.dataset.label]);
  for (const node of $$('[data-soon]')) node.title = t(cv.section_labels?.coming_soon);
  renderThemeToggle(cv);
}

// The toggle shows a moon on dark pages and a sun on light ones, and says what a click does.
function renderThemeToggle(cv) {
  const light = getTheme() === 'light';
  const label = t(cv.section_labels?.[light ? 'dark_mode' : 'light_mode']);
  for (const btn of $$('[data-theme-toggle]')) {
    btn.setAttribute('aria-pressed', String(light));
    btn.setAttribute('aria-label', label);
    btn.title = label;
  }
}

// ── Profile + header ────────────────────────────────────────
function currentRole(cv) {
  const job = cv.experience?.[0];
  return { title: t(job?.positions?.[0]?.job_title), location: t(cv.contact?.location?.value) };
}

function renderProfile(cv) {
  const name = t(cv.name);
  const { title, location } = currentRole(cv);
  document.title = `${name} · Vizcraft.pl`;
  $('#profile-name').textContent = name;
  $('#profile-role').textContent = title;
  $('#profile-location').textContent = location;
  $('#profile-photo').alt = name;
  if (cv.photo) $('#profile-photo').src = cv.photo;

  $('#hero-headline').textContent = t(cv.headline);
  $('#hero-tagline').textContent = t(cv.tagline);

  const business = $('#business');
  business.replaceChildren(t(cv.business?.name), el('br'), t(cv.business?.ids));
}

function renderContacts(cv) {
  const items = Object.entries(cv.contact ?? {})
    .filter(([key]) => key !== 'location') // location already sits under the photo
    .map(([key, c]) => {
      const external = c.href?.startsWith('http');
      // Round icon buttons; the value shows as a tooltip and is read out by screen readers.
      const label = `${key}: ${t(c.value)}`;
      const inner = c.href
        ? el('a', { href: c.href, target: external ? '_blank' : null, rel: external ? 'noopener' : null, 'aria-label': label, title: t(c.value) }, icon(c.icon ?? 'mdi:link', 20))
        : el('span', { 'aria-label': label, title: t(c.value) }, icon(c.icon ?? 'mdi:information-outline', 20));
      return el('li', {}, inner);
    });
  $('#contact-list').replaceChildren(...items);
}

// ── Language switch ─────────────────────────────────────────
function renderLangSwitch(cv) {
  const langs = cv.languages_available ?? [];
  for (const group of $$('[data-lang-switch]')) {
    group.replaceChildren(...langs.map((l) =>
      el('button', {
        type: 'button',
        lang: l.code,
        'aria-pressed': String(l.code === getLang()),
        'aria-label': l.name,
        text: l.code.toUpperCase(),
        onclick: () => setLang(l.code),
      })));
  }
}

// ── Section nav with scroll spy ─────────────────────────────
let spy;

function renderNav(cv) {
  const sections = $$('[data-nav-section]');
  const links = sections.map((section) =>
    el('li', {}, el('a', { href: `#${section.id}`, 'data-target': section.id },
      icon(section.dataset.navIcon ?? 'mdi:circle-small', 18),
      el('span', { text: t(cv.section_labels?.[section.dataset.navLabel]) || section.id }))));
  $('#side-nav').replaceChildren(...links);

  const setCurrent = (id) => {
    for (const a of $$('#side-nav a')) {
      const current = a.dataset.target === id;
      a.classList.toggle('vz-active', current); // the design system's animated highlight
      if (current) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  };
  setCurrent(sections[0]?.id);

  spy?.disconnect();
  spy = new IntersectionObserver((entries) => {
    const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
    if (visible[0]) setCurrent(visible[0].target.id);
  }, { rootMargin: '-30% 0px -60% 0px' });
  sections.forEach((s) => spy.observe(s));
}

// ── Mobile drawer ───────────────────────────────────────────
function initDrawer() {
  const btn = $('#menu-btn'), sidebar = $('#sidebar'), scrim = $('#scrim');

  const setOpen = (open) => {
    document.body.classList.toggle('drawer-open', open);
    btn.setAttribute('aria-expanded', String(open));
    scrim.hidden = !open;
    sidebar.inert = MOBILE.matches && !open;
    if (open) sidebar.querySelector('a, button:not([disabled])')?.focus();
  };

  btn.addEventListener('click', () => setOpen(btn.getAttribute('aria-expanded') !== 'true'));
  scrim.addEventListener('click', () => setOpen(false));
  sidebar.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('drawer-open')) { setOpen(false); btn.focus(); } });
  MOBILE.addEventListener('change', () => setOpen(false));
  setOpen(false);
}

let themeBound = false;

export function renderShell(cv) {
  if (!themeBound) { onThemeChange(() => renderThemeToggle(cv)); themeBound = true; }
  renderLabels(cv);
  renderProfile(cv);
  renderContacts(cv);
  renderLangSwitch(cv);
  renderNav(cv);
}

export function initShell() {
  initDrawer();
}
