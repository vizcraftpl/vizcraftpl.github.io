// The page shell: sidebar (profile, language, section nav, CV actions, contacts) and the page header.
import { $, $$, el, icon } from './dom.js';
import { t, getLang, setLang } from './i18n.js';
import { getTheme, onThemeChange } from './theme.js';
import { downloadCv, printCv } from './cv-export.js';
import { renderViewSwitch } from './view.js';

const MOBILE = matchMedia('(max-width: 959px)');

// ── Labels ──────────────────────────────────────────────────
function renderLabels(cv) {
  for (const node of $$('[data-label]')) node.textContent = t(cv.section_labels?.[node.dataset.label]);
  // CV buttons: download an ATS-friendly .docx, or print / save as PDF (see cv-export.js)
  const actions = { download_cv: downloadCv, print_cv: printCv };
  for (const btn of $$('[data-action]')) {
    const label = t(cv.section_labels?.[btn.dataset.action]);
    btn.title = label;
    btn.removeAttribute('aria-disabled');
    if (btn.classList.contains('icon-btn')) btn.setAttribute('aria-label', label);
    btn.onclick = async () => {
      btn.setAttribute('aria-busy', 'true');
      try { await actions[btn.dataset.action](cv); } catch (err) { console.error(err); } finally { btn.removeAttribute('aria-busy'); }
    };
  }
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
function renderProfile(cv) {
  const name = t(cv.name);
  document.title = `${name} · Vizcraft.pl`;
  const values = { name, headline: t(cv.headline), location: t(cv.contact?.location?.value) };
  for (const node of $$('[data-bind]')) node.textContent = values[node.dataset.bind] ?? '';
  for (const img of $$('[data-photo]')) if (cv.photo) img.src = cv.photo;
  $('#profile-photo').alt = name;

  $('#tagline').textContent = t(cv.tagline);
  $('#about-text').textContent = t(cv.professional_summary).trim();

  const business = $('#business');
  business.replaceChildren(t(cv.business?.name), el('br'), t(cv.business?.ids));
}

// Each button gets its own accent (magenta, cyan, green, amber). On mouse devices it expands on hover
// to show the value, and its neighbours slide aside.
const CONTACT_ACCENTS = ['magenta', 'cyan', 'green', 'amber'];

function renderContacts(cv) {
  const entries = Object.entries(cv.contact ?? {}).filter(([key]) => key !== 'location'); // location already sits under the photo
  const items = entries.map(([key, c], i) => {
    const external = c.href?.startsWith('http');
    const label = `${key}: ${t(c.value)}`;
    const content = [icon(c.icon ?? (c.href ? 'mdi:link' : 'mdi:information-outline'), 20), el('span', { class: 'contact__label', text: t(c.value) })];
    const inner = c.href
      ? el('a', { href: c.href, target: external ? '_blank' : null, rel: external ? 'noopener' : null, 'aria-label': label, title: t(c.value) }, ...content)
      : el('span', { class: 'contact__static', tabindex: 0, 'aria-label': label, title: t(c.value) }, ...content);
    return el('li', { class: `contact contact--${CONTACT_ACCENTS[i % CONTACT_ACCENTS.length]}` }, inner);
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

// ── Fit the desktop sidebar to the window height ────────────
// Zooming in or a short window leaves less room, so the sidebar's content scales down (never
// below 30%) instead of growing a scrollbar. The margin pulls the panel in to the scaled height.
function initFit() {
  const sidebar = $('#sidebar'), inner = $('#sidebar-inner');
  const MIN = 0.3;

  // The inner box is laid out at width/scale, so a smaller scale also means fewer wrapped lines.
  // Height at scale f is therefore not simply natural * f; bisect for the largest f that fits.
  const heightAt = (f) => { inner.style.setProperty('--fit', f); return inner.offsetHeight * f; };

  const fit = () => {
    inner.style.marginBottom = '0px';
    let f = 1;
    if (!MOBILE.matches) {
      const cs = getComputedStyle(sidebar);
      const room = parseFloat(cs.maxHeight)
        - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)
        - parseFloat(cs.borderTopWidth) - parseFloat(cs.borderBottomWidth);
      if (heightAt(1) > room) {
        let lo = MIN, hi = 1;
        for (let n = 0; n < 9; n++) {
          const mid = (lo + hi) / 2;
          if (heightAt(mid) <= room) lo = mid; else hi = mid;
        }
        f = lo;
      }
    }
    inner.style.setProperty('--fit', f.toFixed(4));
    // Pull the panel in to the scaled height (the unscaled layout box is taller)
    inner.style.marginBottom = f < 1 ? `${-(inner.offsetHeight * (1 - f))}px` : '0px';
  };

  new ResizeObserver(fit).observe(inner);
  addEventListener('resize', fit);
  MOBILE.addEventListener('change', fit);
  document.fonts?.ready.then(fit);
  fit();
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
  renderViewSwitch(cv);
  renderNav(cv);
}

// ── Phone profile that collapses on scroll ──────────────────
// --c goes 0 → 1 as the profile scrolls away; CSS shrinks and fades it, and the top bar
// swaps the logo for a small photo + name once it is nearly gone.
function initCollapse() {
  const block = $('#mprofile');
  let ticking = false;

  const update = () => {
    ticking = false;
    if (!MOBILE.matches) { document.body.classList.remove('is-compact'); return; }
    const c = Math.min(1, Math.max(0, scrollY / (block.offsetHeight * 0.75 || 1)));
    block.style.setProperty('--c', c.toFixed(3));
    document.body.classList.toggle('is-compact', c > 0.85);
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };

  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  MOBILE.addEventListener('change', update);
  update();
}

export function initShell() {
  initFit();
  initDrawer();
  initCollapse();
}
