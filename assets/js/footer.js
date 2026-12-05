// Footer from data.yaml (`footer.text`, `footer.links`).
import { $, el } from './dom.js';
import { t } from './i18n.js';

export function renderFooter(cv) {
  const f = cv.footer ?? {};
  $('#footer').replaceChildren(
    el('span', { class: 'footer__text', text: t(f.text).replace('{year}', new Date().getFullYear()) }),
    el('nav', { class: 'footer__links', 'aria-label': 'Footer' },
      ...(f.links ?? []).map((l) => el('a', { href: l.url, target: '_blank', rel: 'noopener', text: t(l.label) }))));
}
