/* Core engine: palette, helpers, scene timing, KaTeX overlay, sprites, background, HUD, subtitles. */
'use strict';
const W = 1920, H = 1080;
const PI = Math.PI, TAU = Math.PI * 2;

const C = {
  gold: '#ffd27a', gold2: '#ffe7b0', amber: '#ffa94d', coral: '#ff7a59', rose: '#ff4f8b', magenta: '#e64dff',
  violet: '#9a7bff', indigo: '#5c6cff', azure: '#3ab4ff', cyan: '#2ee6f0', teal: '#2ef2b0', lime: '#b8f25c',
  white: '#f4f2fb', ink: '#05040d', red: '#ff4d5e', blue: '#4f8bff', sky: '#9fd8ff', ember: '#ff6a2a',
  dim: 'rgba(215,210,255,0.35)', faint: 'rgba(215,210,255,0.12)',
};
// DNA bases
const BASE = { A: '#2ef2b0', T: '#ff4f8b', C: '#3ab4ff', G: '#ffd27a' };
const F = {
  serif: '"Cormorant Garamond", "Noto Serif SC", serif',
  sans: 'Inter, "Noto Sans SC", sans-serif',
  zhSerif: '"Noto Serif SC", "Cormorant Garamond", serif',
  zhSans: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
  math: 'KaTeX_Math, "Cambria Math", serif',
  mathR: 'KaTeX_Main, "Cambria Math", serif',
  mono: 'Consolas, "Cascadia Mono", monospace',
};

// ------------------------------------------------------------------ math helpers
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const eio = t => (t = clamp(t), t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eout = t => (t = clamp(t), 1 - Math.pow(1 - t, 3));
const ein = t => (t = clamp(t), t * t * t);
const eback = t => { t = clamp(t); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const eexp = t => (t = clamp(t), t === 1 ? 1 : 1 - Math.pow(2, -10 * t));
const pulse = (a, b, x, d = 0.3) => sstep(a, a + d, x) * (1 - sstep(b - d, b, x));
function mulberry(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function gauss(r) { let u = 0; while (u === 0) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * r()); }
const mod = (a, n) => ((a % n) + n) % n;
// cheap deterministic 1D value noise
function hash1(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash1(i), hash1(i + 1), u) * 2 - 1; }
function rot3(p, ax, ay, az = 0) {
  let [x, y, z] = p;
  let c = Math.cos(ax), s = Math.sin(ax); [y, z] = [y * c - z * s, y * s + z * c];
  c = Math.cos(ay); s = Math.sin(ay); [x, z] = [x * c + z * s, -x * s + z * c];
  c = Math.cos(az); s = Math.sin(az); [x, y] = [x * c - y * s, x * s + y * c];
  return [x, y, z];
}
function proj(p, cx, cy, f = 1400, scale = 1) { const k = f / (f + p[2] * scale); return [cx + p[0] * scale * k, cy + p[1] * scale * k, k]; }
function hexRGB(hex) { const n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function hexA(hex, a) { const [r, g, b] = hexRGB(hex); return `rgba(${r},${g},${b},${a})`; }
function mixHex(h1, h2, t) {
  const a = hexRGB(h1), b = hexRGB(h2);
  return '#' + a.map((v, i) => Math.round(lerp(v, b[i], clamp(t))).toString(16).padStart(2, '0')).join('');
}
function hsl(h, s = 85, l = 62, a = 1) { return `hsla(${mod(h, 360).toFixed(1)},${s}%,${l}%,${a})`; }
const fmtInt = n => Math.round(n).toLocaleString('en-US');

// ------------------------------------------------------------------ drawing helpers
function text(ctx, s, x, y, o = {}) {
  if ((o.alpha ?? 1) <= 0.002) return;
  ctx.save();
  ctx.font = `${o.italic ? 'italic ' : ''}${o.weight || 400} ${o.size || 32}px ${o.font || F.serif}`;
  ctx.textAlign = o.align || 'center';
  ctx.textBaseline = o.base || 'middle';
  ctx.globalAlpha *= (o.alpha ?? 1);
  if (o.ls) ctx.letterSpacing = o.ls + 'px';
  if (o.glow) { ctx.shadowColor = o.glowColor || o.color || '#fff'; ctx.shadowBlur = o.glow; }
  ctx.fillStyle = o.color || C.white;
  if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = o.strokeW || 1; ctx.strokeText(s, x, y); }
  else ctx.fillText(s, x, y);
  ctx.restore();
}
function measure(ctx, s, o = {}) {
  ctx.save();
  ctx.font = `${o.italic ? 'italic ' : ''}${o.weight || 400} ${o.size || 32}px ${o.font || F.serif}`;
  if (o.ls) ctx.letterSpacing = o.ls + 'px';
  const w = ctx.measureText(s).width; ctx.restore(); return w;
}
// English label with a Chinese label underneath
function label2(ctx, en, zh, x, y, o = {}) {
  const a = o.alpha ?? 1; if (a <= 0.002) return;
  text(ctx, en, x, y, { size: o.size || 26, font: o.font || F.serif, weight: o.weight || 500, color: o.color || C.white, align: o.align || 'center', alpha: a, italic: o.italic, ls: o.ls, glow: o.glow });
  text(ctx, zh, x, y + (o.gap || (o.size || 26) * 1.05), { size: (o.size || 26) * 0.72, font: F.zhSans, weight: 400, color: o.zhColor || 'rgba(255,217,143,0.9)', align: o.align || 'center', alpha: a, ls: 1 });
}
function glowStroke(ctx, drawPath, color, width, glow = 14, alpha = 1) {
  if (alpha <= 0.002) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (glow) { ctx.shadowColor = color; ctx.shadowBlur = glow; }
  ctx.beginPath(); drawPath(ctx); ctx.stroke();
  ctx.restore();
}
function glowFill(ctx, drawPath, color, glow = 0, alpha = 1) {
  if (alpha <= 0.002) return;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = color;
  if (glow) { ctx.shadowColor = color; ctx.shadowBlur = glow; }
  ctx.beginPath(); drawPath(ctx); ctx.fill(); ctx.restore();
}
function dot(ctx, x, y, r, color, glow = 0, alpha = 1) {
  if (alpha <= 0.002 || r <= 0) return;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = color;
  if (glow) { ctx.shadowColor = color; ctx.shadowBlur = glow; }
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
// soft additive light
function halo(ctx, x, y, r, color, a = 1) {
  if (a <= 0.002 || r <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= Math.min(a, 1);
  ctx.drawImage(sprite(color), x - r, y - r, 2 * r, 2 * r);
  ctx.restore();
}
// glowing jewel: core + halo
function jewel(ctx, x, y, r, color, a = 1) {
  if (a <= 0.002) return;
  halo(ctx, x, y, r * 5, color, 0.55 * a);
  dot(ctx, x, y, r, color, 0, a);
  dot(ctx, x, y, r * 0.45, '#ffffff', 0, 0.85 * a);
}
// a star with diffraction spikes
function starburst(ctx, x, y, r, color, a = 1, spikes = 1) {
  if (a <= 0.002) return;
  halo(ctx, x, y, r * 7, color, 0.7 * a);
  halo(ctx, x, y, r * 2.2, '#ffffff', 0.9 * a);
  if (spikes > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= a * spikes;
    for (const [dx, dy, L] of [[1, 0, 9], [0, 1, 9], [0.707, 0.707, 4], [0.707, -0.707, 4]]) {
      const g = ctx.createLinearGradient(x - dx * r * L, y - dy * r * L, x + dx * r * L, y + dy * r * L);
      g.addColorStop(0, hexA(color, 0)); g.addColorStop(0.5, hexA('#ffffff', 0.85)); g.addColorStop(1, hexA(color, 0));
      ctx.strokeStyle = g; ctx.lineWidth = Math.max(1, r * 0.22);
      ctx.beginPath(); ctx.moveTo(x - dx * r * L, y - dy * r * L); ctx.lineTo(x + dx * r * L, y + dy * r * L); ctx.stroke();
    }
    ctx.restore();
  }
}
function polyPartial(ctx, pts, p, close = false) {
  const n = pts.length; if (n < 2) return;
  const segs = n - 1 + (close ? 1 : 0);
  const m = clamp(p) * segs;
  ctx.moveTo(pts[0][0], pts[0][1]);
  const full = Math.floor(m);
  for (let i = 1; i <= full; i++) { const q = pts[i % n]; ctx.lineTo(q[0], q[1]); }
  const fr = m - full;
  if (fr > 0 && full < segs) {
    const a = pts[full % n], b = pts[(full + 1) % n];
    ctx.lineTo(lerp(a[0], b[0], fr), lerp(a[1], b[1], fr));
  }
}
function polyPath(ctx, pts, close = true) { ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); if (close) ctx.closePath(); }
function arrowHead(ctx, x, y, ang, size) {
  ctx.moveTo(x - size * Math.cos(ang - 0.42), y - size * Math.sin(ang - 0.42));
  ctx.lineTo(x, y);
  ctx.lineTo(x - size * Math.cos(ang + 0.42), y - size * Math.sin(ang + 0.42));
}
function arcArrow(ctx, cx, cy, r, a0, a1, color, width = 3, alpha = 1, head = 14) {
  if (alpha <= 0.002) return;
  glowStroke(ctx, c => { c.arc(cx, cy, r, a0, a1, a1 < a0); }, color, width, 10, alpha);
  const dir = a1 > a0 ? 1 : -1;
  const x = cx + r * Math.cos(a1), y = cy + r * Math.sin(a1);
  glowStroke(ctx, c => arrowHead(c, x, y, a1 + dir * PI / 2, head), color, width, 10, alpha);
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
// frosted glass card
function card(ctx, x, y, w, h, color, a = 1, r = 18) {
  if (a <= 0.002) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = 'rgba(12,10,30,0.66)'; ctx.beginPath(); roundRect(ctx, x, y, w, h, r); ctx.fill();
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, hexA(color, 0.75)); g.addColorStop(1, hexA(color, 0.18));
  ctx.strokeStyle = g; ctx.lineWidth = 1.5; ctx.beginPath(); roundRect(ctx, x, y, w, h, r); ctx.stroke();
  ctx.restore();
}
// periodic-table style element tile
function elementTile(ctx, x, y, s, sym, num, name, color, a = 1, zh = '') {
  if (a <= 0.002) return;
  ctx.save(); ctx.globalAlpha *= a;
  halo(ctx, x, y, s * 1.6, color, 0.35);
  ctx.fillStyle = 'rgba(10,8,26,0.78)'; ctx.beginPath(); roundRect(ctx, x - s / 2, y - s / 2, s, s, s * 0.1); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = Math.max(1.5, s * 0.022); ctx.shadowColor = color; ctx.shadowBlur = s * 0.15;
  ctx.beginPath(); roundRect(ctx, x - s / 2, y - s / 2, s, s, s * 0.1); ctx.stroke();
  ctx.restore();
  text(ctx, String(num), x - s * 0.36, y - s * 0.33, { size: s * 0.16, font: F.sans, weight: 500, color, align: 'left', alpha: a });
  text(ctx, sym, x, y - s * 0.02, { size: s * 0.46, font: F.serif, weight: 600, color: '#ffffff', alpha: a, glow: s * 0.12, glowColor: color });
  if (name) text(ctx, name, x, y + s * 0.32, { size: s * 0.13, font: F.sans, weight: 400, color: 'rgba(240,238,255,0.85)', alpha: a, ls: 0.5 });
  if (zh) text(ctx, zh, x, y + s * 0.68, { size: s * 0.16, font: F.zhSans, weight: 400, color: 'rgba(255,217,143,0.9)', alpha: a });
}

// ------------------------------------------------------------------ glow sprites (fast additive light)
const SPRITES = {};
function sprite(color, kind = 0) {
  const key = color + kind;
  if (SPRITES[key]) return SPRITES[key];
  const s = 128, c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d'), gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  if (kind === 0) { gr.addColorStop(0, hexA(color, 0.9)); gr.addColorStop(0.22, hexA(color, 0.32)); gr.addColorStop(0.55, hexA(color, 0.08)); gr.addColorStop(1, hexA(color, 0)); }
  else { gr.addColorStop(0, hexA('#ffffff', 1)); gr.addColorStop(0.18, hexA(color, 0.95)); gr.addColorStop(0.45, hexA(color, 0.25)); gr.addColorStop(1, hexA(color, 0)); }
  g.fillStyle = gr; g.fillRect(0, 0, s, s);
  return (SPRITES[key] = c);
}
// a bright particle (core + glow) drawn with a sprite: much faster than shadowBlur
function spark(ctx, x, y, r, color, a = 1) {
  if (a <= 0.002 || r <= 0) return;
  ctx.globalAlpha = a;
  ctx.drawImage(sprite(color, 1), x - r, y - r, 2 * r, 2 * r);
}

// ------------------------------------------------------------------ KaTeX overlay manager
const TEX = {};
let texReq = {};
let SCENE_ALPHA = 1;
function defTex(id, latex, size = 48, color = C.white, glow = 0) {
  const el = document.createElement('div');
  el.className = 'tex';
  el.style.fontSize = size + 'px';
  el.style.color = color;
  if (glow) el.style.textShadow = `0 0 ${glow}px ${hexA(color, 0.9)}, 0 0 ${glow * 2.2}px ${hexA(color, 0.45)}`;
  katex.render(latex, el, { displayMode: true, throwOnError: false, output: 'html', trust: true, strict: false });
  document.getElementById('tex-layer').appendChild(el);
  TEX[id] = { el, vis: false, last: '' };
}
function tex(id, x, y, o = {}) {
  const a = (o.alpha ?? 1) * SCENE_ALPHA;
  if (a <= 0.003 || !TEX[id]) return;
  texReq[id] = { x, y, a, s: o.scale ?? 1, reveal: o.reveal ?? 1, blur: o.blur || 0, color: o.color, anchor: o.anchor || 'center', rot: o.rot || 0 };
}
function flushTex() {
  for (const id in TEX) {
    const t = TEX[id], r = texReq[id];
    if (!r) { if (t.vis) { t.el.style.display = 'none'; t.vis = false; } continue; }
    const ax = r.anchor === 'left' ? '0%' : (r.anchor === 'right' ? '-100%' : '-50%');
    const key = `${r.x.toFixed(2)}|${r.y.toFixed(2)}|${r.a.toFixed(3)}|${r.s.toFixed(4)}|${r.reveal.toFixed(3)}|${r.blur.toFixed(2)}|${r.color}|${r.rot.toFixed(3)}`;
    if (!t.vis) { t.el.style.display = 'block'; t.vis = true; }
    if (key !== t.last) {
      t.el.style.transform = `translate(${r.x}px, ${r.y}px) translate(${ax}, -50%) scale(${r.s}) rotate(${r.rot}rad)`;
      t.el.style.opacity = r.a;
      t.el.style.clipPath = r.reveal < 1 ? `inset(-30% ${(1 - r.reveal) * 100}% -30% -5%)` : 'none';
      t.el.style.filter = r.blur > 0.05 ? `blur(${r.blur}px)` : 'none';
      if (r.color) t.el.style.color = r.color;
      t.last = key;
    }
  }
  texReq = {};
}

// ------------------------------------------------------------------ scene timing helper
const norm = w => w.toLowerCase().replace(/[^a-z0-9]/g, '');
class SceneTime {
  constructor(sc) {
    this.id = sc.id; this.start = sc.start; this.end = sc.end; this.dur = sc.end - sc.start;
    this.L = sc.lines.map(l => ({
      s: l.start - sc.start, e: l.end - sc.start,
      words: l.words.map(w => ({ w: norm(w.w), t: w.t - sc.start })),
      chunks: l.chunks.map(c => ({ s: c.s - sc.start, e: c.e - sc.start })),
    }));
    this.t = 0;
  }
  // local time of word (k-th occurrence) in line i
  w(i, word, k = 0) {
    const L = this.L[i]; if (!L) { (window.MISSES = window.MISSES || new Set()).add(this.id + ':' + i); return 0; }
    const n = norm(word); let c = 0;
    for (const x of L.words) if (x.w.startsWith(n)) { if (c === k) return x.t; c++; }
    (window.MISSES = window.MISSES || new Set()).add(this.id + ':' + i + ':' + word);
    return L.s;
  }
  // end time of a word
  we(i, word, k = 0) {
    const L = this.L[i]; const t = this.w(i, word, k);
    const j = L ? L.words.findIndex(x => x.t === t) : -1;
    return j >= 0 && j + 1 < L.words.length ? L.words[j + 1].t : (L ? L.e : t);
  }
  s(i) { return this.L[i] ? this.L[i].s : this.dur; }
  e(i) { return this.L[i] ? this.L[i].e : this.dur; }
  p(a, b) { return clamp((this.t - a) / (b - a)); }
  io(a, b) { return eio(this.p(a, b)); }
  o(a, b) { return eout(this.p(a, b)); }
  fade(a, b = 1e9, d = 0.6) { return sstep(a, a + d, this.t) * (1 - sstep(b, b + d, this.t)); }
}

// ------------------------------------------------------------------ background: deep space, tinted per chapter
const TINT = {
  intro: ['#2a1660', '#0d3a66', '#5a1650'], bang: ['#6b2a0d', '#5a0d3b', '#2a1a6b'], stars: ['#1d2a7a', '#5a1d6b', '#0d4a6b'],
  life: ['#0d4a6b', '#0d5a4a', '#1d2a6b'], evolution: ['#1d5a2a', '#0d4a5a', '#4a3b0d'], mind: ['#4a1d6b', '#6b1d4a', '#1d2a6b'],
  words: ['#6b3b0d', '#4a1d2a', '#2a1d5a'], science: ['#0d3b6b', '#3b1d6b', '#0d5a5a'], compute: ['#0d5a4a', '#0d2a6b', '#3b0d6b'],
  learn: ['#3b1d7a', '#0d4a6b', '#6b1d5e'], outro: ['#2a1660', '#5a1d4a', '#0d3a66'], end: ['#2a1660', '#0d3a66', '#5a1650'],
};
const BG = (() => {
  const r = mulberry(7);
  const stars = [];
  for (let i = 0; i < 1400; i++) {
    const z = Math.pow(r(), 2.2);
    const h = r();
    stars.push({ x: r() * W, y: r() * H, z, s: 0.5 + z * 1.6, ph: r() * TAU, sp: 0.3 + r() * 2.2,
      col: h < 0.12 ? '#ffd9a0' : h < 0.3 ? '#bfe0ff' : h < 0.36 ? '#ffb0a0' : '#f0eeff' });
  }
  const bright = stars.filter(s => s.z > 0.55);
  const vign = document.createElement('canvas'); vign.width = W; vign.height = H;
  const v = vign.getContext('2d');
  const g = v.createRadialGradient(W / 2, H / 2, H * 0.34, W / 2, H / 2, H * 1.02);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.75)');
  v.fillStyle = g; v.fillRect(0, 0, W, H);
  const grains = [];
  for (let k = 0; k < 4; k++) {
    const gc = document.createElement('canvas'); gc.width = 256; gc.height = 256;
    const gx = gc.getContext('2d'); const id = gx.createImageData(256, 256);
    for (let i = 0; i < id.data.length; i += 4) { const n = 128 + gauss(r) * 40; id.data[i] = id.data[i + 1] = id.data[i + 2] = n; id.data[i + 3] = 255; }
    gx.putImageData(id, 0, 0); grains.push(gc);
  }
  const base = document.createElement('canvas'); base.width = W; base.height = H;
  const b = base.getContext('2d');
  const bg = b.createRadialGradient(W / 2, H * 0.46, 0, W / 2, H * 0.46, W * 0.62);
  bg.addColorStop(0, '#0e0c24'); bg.addColorStop(0.55, '#070614'); bg.addColorStop(1, '#020107');
  b.fillStyle = bg; b.fillRect(0, 0, W, H);
  return {
    draw(ctx, T, weights, starAlpha = 1) {
      ctx.drawImage(base, 0, 0);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const spots = [[0.2, 0.26], [0.82, 0.64], [0.5, 0.92]];
      for (const [id, wgt] of weights) {
        const cols = TINT[id] || TINT.intro;
        spots.forEach(([bx, by], i) => {
          const x = W * bx + Math.sin(T * 0.031 + i * 2.1) * 140, y = H * by + Math.cos(T * 0.027 + i * 1.3) * 90;
          const rr = 760 + 90 * Math.sin(T * 0.05 + i);
          const gg = ctx.createRadialGradient(x, y, 0, x, y, rr);
          gg.addColorStop(0, hexA(cols[i], 0.34 * wgt)); gg.addColorStop(0.5, hexA(cols[i], 0.1 * wgt)); gg.addColorStop(1, hexA(cols[i], 0));
          ctx.fillStyle = gg; ctx.fillRect(x - rr, y - rr, 2 * rr, 2 * rr);
        });
      }
      ctx.restore();
      if (starAlpha > 0.01) this.stars(ctx, T, starAlpha);
    },
    stars(ctx, T, a, drift = 1) {
      ctx.save();
      for (const s of stars) {
        const x = mod(s.x - T * 3.2 * s.z * drift, W), y = mod(s.y - T * 0.9 * s.z * drift, H);
        const tw = 0.55 + 0.45 * Math.sin(T * s.sp + s.ph);
        ctx.globalAlpha = a * (0.25 + 0.75 * s.z) * tw;
        ctx.fillStyle = s.col;
        const sz = s.s * (0.7 + 0.6 * s.z);
        ctx.fillRect(x - sz / 2, y - sz / 2, sz, sz);
      }
      ctx.globalCompositeOperation = 'lighter';
      for (const s of bright) {
        const x = mod(s.x - T * 3.2 * s.z * drift, W), y = mod(s.y - T * 0.9 * s.z * drift, H);
        const tw = 0.55 + 0.45 * Math.sin(T * s.sp + s.ph);
        ctx.globalAlpha = a * 0.5 * tw * s.z;
        const rr = 3 + 7 * s.z;
        ctx.drawImage(sprite(s.col), x - rr, y - rr, 2 * rr, 2 * rr);
      }
      ctx.restore();
    },
    vignette(ctx) { ctx.drawImage(vign, 0, 0); },
    grain(ctx, T) {
      const gr = grains[Math.floor(T * 30) % 4];
      ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.06;
      const ox = Math.floor((T * 997) % 256), oy = Math.floor((T * 613) % 256);
      ctx.translate(-ox, -oy);
      for (let x = 0; x < W + 256; x += 256) for (let y = 0; y < H + 256; y += 256) ctx.drawImage(gr, x, y);
      ctx.restore();
    },
  };
})();

// ------------------------------------------------------------------ HUD: chapter card, era tag, deep-time ruler
// Where each scene sits in time, in years before the present: [at scene start, at scene end].
const ERA = {
  bang: [13.8e9, 13.8e9], stars: [13.6e9, 4.6e9], life: [4.5e9, 3.4e9], evolution: [2.0e9, 6.6e7],
  mind: [3.0e5, 2.0e5], words: [6.0e4, 5.7e2], science: [3.4e2, 6.1e1], compute: [9.0e1, 1.5e1], learn: [1.0e1, 1.0],
};
const HUD = (() => {
  const chapters = TIMELINE.scenes.filter(s => s.chapter);
  const LMAX = Math.log10(13.8e9);
  const xOf = ya => clamp((LMAX - Math.log10(Math.max(1, ya))) / LMAX);
  return {
    draw(ctx, T) {
      const sc = TIMELINE.scenes.find(s => T >= s.start && T < s.end) || TIMELINE.scenes[TIMELINE.scenes.length - 1];
      const lt = T - sc.start;
      const out = 1 - sstep(sc.end - 0.9, sc.end - 0.25, T);
      if (sc.chapter) {
        const a = sstep(0.2, 1.1, lt) * out;
        if (a > 0) {
          const x = 92, y = 88;
          const lw = 54 * eout((lt - 0.15) / 1.1);
          ctx.save(); ctx.globalAlpha = a;
          const gr = ctx.createLinearGradient(x, 0, x + lw, 0); gr.addColorStop(0, C.gold); gr.addColorStop(1, hexA(C.rose, 0.9));
          ctx.strokeStyle = gr; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y + 30); ctx.lineTo(x + lw, y + 30); ctx.stroke();
          ctx.restore();
          text(ctx, `CHAPTER ${sc.chapter.num}`, x, y, { size: 17, font: F.sans, weight: 600, color: C.gold, align: 'left', ls: 4 + 4 * (1 - eout(lt / 1.3)), alpha: a });
          text(ctx, sc.chapter.en, x, y + 68, { size: 46, font: F.serif, weight: 500, color: C.white, align: 'left', alpha: a, ls: 1 });
          const w = measure(ctx, sc.chapter.en, { size: 46, font: F.serif, weight: 500, ls: 1 });
          text(ctx, sc.chapter.zh, x + w + 18, y + 71, { size: 31, font: F.zhSerif, weight: 500, color: C.gold2, align: 'left', alpha: a * 0.92 });
        }
      }
      // era tag
      let tagLine = null;
      for (const l of sc.lines) if (l.tag && T >= l.start - 0.25) tagLine = l;
      if (tagLine) {
        const a0 = sstep(tagLine.start - 0.25, tagLine.start + 0.4, T) * out;
        const next = sc.lines.find(l => l.tag && l.start > tagLine.start);
        const aa = a0 * (next ? 1 - sstep(next.start - 0.6, next.start - 0.25, T) : 1);
        if (aa > 0) {
          const x = 92, y = sc.chapter ? 208 : 92;
          const dx = 16 * (1 - eout((T - tagLine.start + 0.25) / 0.7));
          ctx.save(); ctx.globalAlpha = aa;
          dot(ctx, x + dx + 4, y, 3.5, C.gold, 8);
          ctx.restore();
          text(ctx, tagLine.tag.en, x + dx + 18, y, { size: 22, font: F.sans, weight: 400, color: 'rgba(240,238,255,0.92)', align: 'left', alpha: aa, ls: 0.4 });
          text(ctx, tagLine.tag.zh, x + dx + 18, y + 34, { size: 20, font: F.zhSans, weight: 400, color: 'rgba(255,217,143,0.86)', align: 'left', alpha: aa, ls: 1 });
        }
      }
      // deep-time ruler: a log scale of years before now
      const first = chapters[0], last = chapters[chapters.length - 1];
      const ra = sstep(first.start + 0.4, first.start + 1.6, T) * (1 - sstep(last.end - 1.0, last.end - 0.2, T));
      if (ra > 0) {
        const x0 = 1440, x1 = 1830, y = 96;
        let ya = 13.8e9;
        for (const c of chapters) if (T >= c.start - 0.6) {
          const e = ERA[c.id]; if (!e) continue;
          const u = eio((T - c.start + 0.6) / (c.end - c.start + 0.6));
          ya = Math.pow(10, lerp(Math.log10(e[0]), Math.log10(e[1]), u));
        }
        ctx.save(); ctx.globalAlpha = ra;
        const gl = ctx.createLinearGradient(x0, 0, x1, 0);
        gl.addColorStop(0, 'rgba(255,190,120,0.55)'); gl.addColorStop(0.5, 'rgba(200,190,255,0.45)'); gl.addColorStop(1, 'rgba(120,230,255,0.6)');
        ctx.strokeStyle = gl; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
        const ticks = [[1e10, '10¹⁰'], [1e8, '10⁸'], [1e6, '10⁶'], [1e4, '10⁴'], [1e2, '10²'], [1, 'now']];
        for (const [v, lab] of ticks) {
          const x = lerp(x0, x1, xOf(v));
          ctx.strokeStyle = 'rgba(225,220,255,0.45)'; ctx.beginPath(); ctx.moveTo(x, y - 5); ctx.lineTo(x, y + 5); ctx.stroke();
          text(ctx, lab, x, y + 20, { size: 14, font: F.sans, weight: 400, color: 'rgba(225,220,255,0.62)', alpha: 1 });
        }
        for (let e = 0; e <= 10; e++) {
          const x = lerp(x0, x1, xOf(Math.pow(10, e)));
          ctx.strokeStyle = 'rgba(225,220,255,0.25)'; ctx.beginPath(); ctx.moveTo(x, y - 2.5); ctx.lineTo(x, y + 2.5); ctx.stroke();
        }
        text(ctx, 'YEARS AGO · 距今', x0, y - 22, { size: 13, font: F.sans, weight: 600, color: 'rgba(255,215,150,0.7)', align: 'left', ls: 2.5, alpha: 1 });
        // trail and marker
        const xm = lerp(x0, x1, xOf(ya));
        const tg = ctx.createLinearGradient(x0, 0, xm, 0); tg.addColorStop(0, 'rgba(255,210,122,0)'); tg.addColorStop(1, 'rgba(255,231,176,0.95)');
        ctx.strokeStyle = tg; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(xm, y); ctx.stroke();
        ctx.restore();
        jewel(ctx, xm, y, 4.5, C.gold2, ra);
      }
    },
  };
})();

// ------------------------------------------------------------------ subtitles (chunks from the timeline)
const SUBS = (() => {
  const enEl = document.querySelector('#subs .en'), zhEl = document.querySelector('#subs .zh');
  const box = document.getElementById('subs');
  const cues = [];
  TIMELINE.scenes.forEach(sc => sc.lines.forEach(l => l.chunks.forEach(c => cues.push({ s: c.s, e: c.e, en: c.en, zh: c.zh, line: l.n }))));
  let lastKey = '';
  return {
    cues,
    update(T) {
      const c = cues.find(c => T >= c.s && T < c.e);
      let a = 0, en = '', zh = '';
      if (c) {
        en = c.en; zh = c.zh;
        const lc = cues.filter(x => x.line === c.line);
        const ls = lc[0].s, le = lc[lc.length - 1].e;
        a = sstep(ls, ls + 0.18, T) * (1 - sstep(le - 0.22, le, T));
      }
      const key = en + '|' + zh;
      if (key !== lastKey) { enEl.textContent = en; zhEl.textContent = zh; lastKey = key; }
      box.style.opacity = a.toFixed(3);
      return a;
    },
  };
})();

const SCENES = {};
