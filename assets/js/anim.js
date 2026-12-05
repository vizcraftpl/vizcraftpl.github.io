// Small entrance animations, nothing flashy: sections fade up as they scroll into view, their cards follow one
// after another, and the numbers in the stat cards count up. Skipped for visitors who prefer reduced motion.
import { $$ } from './dom.js';

const STEP = 60;      // ms between cards
const RISE = 16;      // px
const EASE = 'cubic-bezier(.2,.7,.2,1)';

function countUp(node) {
  const m = /^(\d+)(\D*)$/.exec(node.textContent.trim());
  if (!m) return;
  const end = Number(m[1]);
  const start = performance.now();
  const tick = (now) => {
    const k = Math.min(1, (now - start) / 900);
    node.textContent = `${Math.round(end * (1 - (1 - k) ** 3))}${m[2]}`;
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const rise = [{ opacity: 0, transform: `translateY(${RISE}px)` }, { opacity: 1, transform: 'none' }];

function reveal(node) {
  node.classList.add('seen');
  node.animate(rise, { duration: 520, easing: EASE, fill: 'backwards' });
  const kids = [...node.querySelectorAll('.stat, .vz-card, .tl__item, .skills__group')];
  kids.forEach((kid, i) => kid.animate(rise, { duration: 480, delay: 120 + Math.min(i, 10) * STEP, easing: EASE, fill: 'backwards' }));
  node.querySelectorAll('.stat__value').forEach(countUp);
}

export function initAnimations() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const targets = $$('.tagline, .stats, .section');
  document.documentElement.classList.add('anim');
  targets.forEach((n) => n.setAttribute('data-anim', ''));
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      reveal(e.target);
    }
  }, { threshold: 0.06, rootMargin: '0px 0px -6% 0px' });
  targets.forEach((n) => io.observe(n));
}
