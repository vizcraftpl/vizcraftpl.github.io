// Nothing shows under the top bar: page content is clipped away above the line where the sidebar starts
// (desktop) or below the top bar / photo strip (phones). The background canvas is unaffected.
import { $ } from './dom.js';

const MOBILE = matchMedia('(max-width: 959px)');

function boundary() {
  if (!MOBILE.matches) return $('#sidebar').getBoundingClientRect().top;
  const strip = $('.mstrip');
  const stripShown = strip && getComputedStyle(strip).opacity > 0.5;
  return Math.max($('#topbar').getBoundingClientRect().bottom + 8, stripShown ? strip.getBoundingClientRect().bottom + 8 : 0);
}

export function initTopClip() {
  const content = $('#content');
  const update = () => {
    const cut = Math.max(0, boundary() - content.getBoundingClientRect().top);
    // negative side/bottom insets keep glows and shadows outside the box from being clipped
    content.style.clipPath = cut > 0 ? `inset(${cut}px -80px -80px -80px)` : 'none';
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
}

// Room below the last section, so scrolling or navigating to it can put it at the top like any other section.
export function initTailSpace() {
  const content = $('#content');
  const last = [...document.querySelectorAll('[data-nav-section]')].pop();
  if (!last) return;
  const update = () => {
    const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const gap = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--vz-space-6')) || 32;
    content.style.paddingBottom = `${Math.max(0, innerHeight - top - last.offsetHeight - ($('#footer')?.offsetHeight ?? 0) - gap)}px`;
  };
  new ResizeObserver(update).observe(last);
  new ResizeObserver(update).observe($('#footer'));
  addEventListener('resize', update);
  update();
}
