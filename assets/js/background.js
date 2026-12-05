// The generated background: slowly drifting 3-7 sided polygons in the four Vizcraft accents.
// createBackground() runs it on a canvas; exportPng() renders the current shapes at any size.
// Colours come from the theme's CSS tokens (--vz-magenta, --vz-cyan, --vz-green, --vz-amber, --vz-bg),
// so editing the theme repo recolours the background too. The values below are only a fallback.
import { onThemeChange } from './theme.js';

const ACCENT_TOKENS = ['--vz-magenta', '--vz-cyan', '--vz-green', '--vz-amber'];
const FALLBACK = { accents: [[173, 20, 87], [0, 188, 212], [63, 185, 80], [210, 153, 34]], bg: '#0D1117' };

function readTokens() {
  const css = getComputedStyle(document.documentElement);
  const rgb = (name, fallback) => {
    const hex = /^#([0-9a-f]{6})$/i.exec(css.getPropertyValue(name).trim());
    return hex ? [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16)) : fallback;
  };
  return {
    accents: ACCENT_TOKENS.map((name, i) => rgb(name, FALLBACK.accents[i])),
    bg: css.getPropertyValue('--vz-bg').trim() || FALLBACK.bg,
  };
}

// Shapes remember which accent they use; the colour strings are rebuilt whenever the tokens may have changed.
function paint(shapes, { accents }) {
  for (const s of shapes) {
    const [r, g, b] = accents[s.accent];
    s.fill = s.filled ? `rgba(${r},${g},${b},${s.alpha})` : null;
    s.stroke = `rgba(${r},${g},${b},${Math.min(s.alpha * 3, 0.36)})`;
  }
}

const rand = (min, max) => min + Math.random() * (max - min);
const sign = () => (Math.random() < 0.5 ? -1 : 1);

function makeShape(w, h) {
  return {
    // Positions are stored relative (0-1) so shapes survive resizes and scale to any export size.
    x: Math.random(), y: Math.random(),
    size: rand(0.04, 0.14),
    sides: 3 + Math.floor(Math.random() * 5),
    rotation: rand(0, Math.PI * 2),
    spin: rand(0.0003, 0.001) * sign(),
    vx: rand(0.1, 0.3) * sign() / w,
    vy: rand(0.1, 0.3) * sign() / h,
    accent: Math.floor(Math.random() * ACCENT_TOKENS.length),
    alpha: rand(0.04, 0.12),
    filled: Math.random() > 0.45,
    fill: null, stroke: null, // set by paint()
  };
}

function draw(ctx, shapes, w, h) {
  const unit = Math.min(w, h);
  for (const s of shapes) {
    const cx = s.x * w, cy = s.y * h, radius = s.size * unit;
    ctx.beginPath();
    for (let i = 0; i < s.sides; i++) {
      const a = s.rotation + (i / s.sides) * Math.PI * 2;
      const px = cx + radius * Math.cos(a), py = cy + radius * Math.sin(a);
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath();
    if (s.fill) { ctx.fillStyle = s.fill; ctx.fill(); }
    ctx.strokeStyle = s.stroke;
    ctx.lineWidth = Math.max(1, unit / 1080);
    ctx.stroke();
  }
}

export function createBackground(canvas, { count = 48 } = {}) {
  const ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let shapes = [];
  let w = 0, h = 0, frame = 0;

  const repaint = () => { paint(shapes, readTokens()); render(); };
  const spawn = () => { shapes = Array.from({ length: count }, () => makeShape(w, h)); paint(shapes, readTokens()); };

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function step() {
    for (const s of shapes) {
      s.x += s.vx; s.y += s.vy; s.rotation += s.spin;
      const r = s.size * Math.min(w, h), mx = r / w, my = r / h;
      if (s.x < -mx) s.x = 1 + mx; else if (s.x > 1 + mx) s.x = -mx;
      if (s.y < -my) s.y = 1 + my; else if (s.y > 1 + my) s.y = -my;
    }
  }

  function render() {
    ctx.clearRect(0, 0, w, h);
    draw(ctx, shapes, w, h);
  }

  function loop() {
    step(); render();
    frame = requestAnimationFrame(loop);
  }

  function start() {
    cancelAnimationFrame(frame);
    render();
    if (!still.matches && !document.hidden) frame = requestAnimationFrame(loop);
  }

  resize();
  spawn();
  start();
  addEventListener('load', repaint);  // the theme stylesheet from the theme repo has arrived
  onThemeChange(repaint);

  addEventListener('resize', () => { resize(); render(); });
  still.addEventListener('change', start);
  document.addEventListener('visibilitychange', () => (document.hidden ? cancelAnimationFrame(frame) : start()));

  return {
    regenerate() { spawn(); render(); },
    // Renders the current frame at width x height and returns a PNG blob.
    // A frozen copy of the current shapes, for a preview that holds still and matches the download
    snapshot() { return shapes.map((s) => ({ ...s })); },
    // Pass { shapes } (from snapshot()) to render that frozen frame instead of the drifting live one.
    exportPng(width = w, height = h, { shapes: frozen } = {}) {
      const use = frozen ?? shapes;
      if (frozen) paint(use, readTokens()); // colours follow the current theme
      const off = document.createElement('canvas');
      off.width = width; off.height = height;
      const octx = off.getContext('2d');
      octx.fillStyle = readTokens().bg;
      octx.fillRect(0, 0, width, height);
      draw(octx, use, width, height);
      return new Promise((resolve) => off.toBlob(resolve, 'image/png'));
    },
  };
}
