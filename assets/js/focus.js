// "What am I looking at" highlight: one element at a time gets the theme's .vz-active gradient halo.
// A section that contains [data-focus-unit] elements (skill groups, timeline entries) highlights the
// unit in focus; any other section highlights itself.
// Mouse: whatever is under the pointer wins, and scrolling keeps it in sync. Touch: scroll only,
// using a reading line 40% down the visible area (below any fixed phone header).
import { $$ } from './dom.js';

const UNIT = '[data-focus-unit]';
const SECTION = '[data-nav-section]';
const canHover = matchMedia('(hover: hover) and (pointer: fine)');
let pointer = null;
let current = null;
let bound = false;

// Innermost units only: a card wins over the group it sits in; a group with no cards counts itself.
const leaves = (root) => $$(UNIT, root).filter((u) => !u.querySelector(UNIT));
const candidatesIn = (section) => {
  const units = leaves(section);
  return units.length ? units : [section];
};

function nearest(list, y) {
  let best = null, bestD = Infinity;
  for (const n of list) {
    const r = n.getBoundingClientRect();
    const d = y >= r.top && y <= r.bottom ? 0 : Math.min(Math.abs(r.top - y), Math.abs(r.bottom - y));
    if (d < bestD) { bestD = d; best = n; }
  }
  return best;
}

function pick() {
  if (canHover.matches && pointer) {
    const under = document.elementFromPoint(pointer.x, pointer.y);
    const unit = under?.closest(UNIT);
    if (unit && !unit.querySelector(UNIT)) return unit;
    const scope = unit ?? under?.closest(SECTION);
    if (scope) return nearest(scope.matches(UNIT) ? leaves(scope) : candidatesIn(scope), pointer.y);
  }
  const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const y = top + (innerHeight - top) * 0.4;
  return nearest($$(SECTION).filter((n) => n.offsetParent).flatMap(candidatesIn), y);
}

function set(next) {
  if (next === current) return;
  for (const n of [current, current?.closest('[data-focus-group]')]) n?.classList.remove('vz-active', 'is-focus');
  current = next;
  next?.classList.add('vz-active', 'is-focus');
  next?.closest('[data-focus-group]')?.classList.add('is-focus');
}

export function refreshFocus() {
  // Elements may have been replaced or hidden (re-render, view switch): clear the old halo first
  for (const n of $$('.is-focus, [data-focus-unit].vz-active, .section.vz-active')) n.classList.toggle('vz-active', false);
  for (const n of $$('.is-focus')) n.classList.toggle('is-focus', false);
  current = null;
  set(pick());
}

export function initFocus() {
  if (bound) return;
  bound = true;
  let raf = 0;
  const tick = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => set(pick())); };
  addEventListener('scroll', tick, { passive: true });
  addEventListener('resize', tick);
  document.addEventListener('toggle', tick, true);
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    pointer = { x: e.clientX, y: e.clientY };
    tick();
  });
  document.documentElement.addEventListener('pointerleave', () => { pointer = null; tick(); });
}
