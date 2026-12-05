// Independent columns for card grids. On mouse devices a card that grows in place only pushes down the cards
// below it in its own column. On touch devices the cards stay a plain grid (CSS decides how it looks).
// Used like: layoutColumns(grid, cards, 280). Call again after re-rendering the cards.
import { el } from './dom.js';

const canHover = matchMedia('(hover: hover) and (pointer: fine)');
const state = new WeakMap();

function apply(grid) {
  const st = state.get(grid);
  if (!canHover.matches) {
    if (st.count) { st.count = 0; grid.classList.remove('is-cols'); grid.replaceChildren(...st.items); }
    return;
  }
  const gap = parseFloat(getComputedStyle(grid).columnGap) || 12;
  const n = Math.max(1, Math.floor((grid.clientWidth + gap) / (st.minCol + gap)));
  if (n === st.count && grid.classList.contains('is-cols')) return;
  st.count = n;
  const cols = Array.from({ length: n }, () => el('div', { class: 'cards__col' }));
  st.items.forEach((item, i) => cols[i % n].append(item));
  grid.classList.add('is-cols');
  grid.replaceChildren(...cols);
}

export function layoutColumns(grid, items, minCol = 280) {
  const first = !state.has(grid);
  state.set(grid, { items, minCol, count: 0 });
  grid.replaceChildren(...items);
  grid.classList.remove('is-cols');
  apply(grid);
  if (first) {
    new ResizeObserver(() => apply(grid)).observe(grid);
    canHover.addEventListener('change', () => apply(grid));
  }
}
