/* Core library: palette, easing, text, pictures (plates), chapter cards, embers, stars, subtitles, grain. */
'use strict';
const W = 1920, H = 1080;
const PI = Math.PI, TAU = Math.PI * 2;
const QS = new URLSearchParams(location.search);
const GRAIN_A = parseFloat(QS.get('grain') ?? '0.035');

const C = {
  ink: '#0b0907', night: '#07060a', ivory: '#f4ecdc', paper: '#e9dfca', dim: 'rgba(244,236,220,0.62)',
  gold: '#c9a45c', goldL: '#ecd59c', goldD: '#8a6a32', ember: '#ff8a3d', emberL: '#ffc27a', emberD: '#c4471c',
  blood: '#c2432f', bloodL: '#ff6a4d', sky: '#8fbcff', skyD: '#3d6fb8', jade: '#7fc9a8', violet: '#a98bff',
};
const F = {
  title: 'Cinzel, "Cormorant Garamond", serif',
  serif: '"Cormorant Garamond", "Noto Serif SC", serif',
  sans: 'Inter, "Noto Sans SC", sans-serif',
  zhSerif: '"Noto Serif SC", serif',
  zhKai: 'STKaiti, KaiTi, "Noto Serif SC", serif',
  zhSans: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
  greek: '"Palatino Linotype", Palatino, "Cormorant Garamond", serif',
  mono: 'Consolas, "Cascadia Mono", monospace',
};

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const s5 = t => (t = clamp(t), t * t * t * (t * (t * 6 - 15) + 10));
const eio = t => (t = clamp(t), t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eout = t => (t = clamp(t), 1 - Math.pow(1 - t, 3));
const ein = t => (t = clamp(t), t * t * t);
const pulse = (a, b, x, d = 0.4) => sstep(a, a + d, x) * (1 - sstep(b - d, b, x));
function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function hash1(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash1(i), hash1(i + 1), u) * 2 - 1; }
function hexRGB(hex) { const n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function hexA(hex, a) { const [r, g, b] = hexRGB(hex); return `rgba(${r},${g},${b},${a})`; }
function mixHex(a, b, t) { const A = hexRGB(a), B = hexRGB(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',')})`; }
const fmtInt = n => Math.round(n).toLocaleString('en-US');

// ------------------------------------------------------------------ text
function font(o) { return `${o.italic ? 'italic ' : ''}${o.weight || 400} ${o.size || 32}px ${o.font || F.serif}`; }
function text(ctx, s, x, y, o = {}) {
  const a = o.alpha ?? 1; if (a <= 0.002 || !s) return;
  ctx.save();
  ctx.font = font(o);
  ctx.textAlign = o.align || 'center';
  ctx.textBaseline = o.base || 'middle';
  ctx.globalAlpha *= a;
  if (o.ls) ctx.letterSpacing = o.ls + 'px';
  if (o.shadow) { ctx.shadowColor = o.shadow; ctx.shadowBlur = o.shadowBlur ?? 18; }
  if (o.glow) { ctx.shadowColor = o.glowColor || o.color || '#fff'; ctx.shadowBlur = o.glow; }
  if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = o.strokeW || 4; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); }
  ctx.fillStyle = o.color || C.ivory;
  ctx.fillText(s, x, y);
  ctx.restore();
}
function measure(ctx, s, o = {}) {
  ctx.save(); ctx.font = font(o); if (o.ls) ctx.letterSpacing = o.ls + 'px';
  const w = ctx.measureText(s).width; ctx.restore(); return w;
}
// letters appear one by one, each rising and sharpening (positions from prefix widths, so kerning and spacing stay exact)
function typeIn(ctx, s, x, y, p, o = {}) {
  if (p <= 0) return;
  ctx.save(); ctx.font = font(o); if (o.ls) ctx.letterSpacing = o.ls + 'px';
  const chars = [...s], total = ctx.measureText(s).width - (o.ls || 0);
  const x0 = o.align === 'left' ? x : o.align === 'right' ? x - total : x - total / 2;
  ctx.textAlign = 'left'; ctx.textBaseline = o.base || 'middle'; ctx.fillStyle = o.color || C.ivory;
  if (o.glow) { ctx.shadowColor = o.glowColor || o.color || '#fff'; ctx.shadowBlur = o.glow; }
  if (o.shadow) { ctx.shadowColor = o.shadow; ctx.shadowBlur = o.shadowBlur ?? 18; }
  const base = ctx.globalAlpha * (o.alpha ?? 1);
  let pre = '';
  chars.forEach((ch, i) => {
    const k = clamp(p * (chars.length + 6) - i, 0, 6) / 6;
    const cx = x0 + (pre ? ctx.measureText(pre).width : 0);
    pre += ch;
    if (k <= 0) return;
    ctx.globalAlpha = base * eout(k);
    ctx.fillText(ch, cx, y + (1 - eout(k)) * (o.rise ?? 10));
  });
  ctx.restore();
}
// Catmull-Rom smoothing of a polyline, and a Path2D from points
function smoothPts(P, closed = true, n = 8) {
  const out = [], N = P.length;
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p0 = P[(i - 1 + N) % N], p1 = P[i], p2 = P[(i + 1) % N], p3 = P[(i + 2) % N];
    const q0 = closed || i > 0 ? p0 : p1, q3 = closed || i + 2 < N ? p3 : p2;
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(j => 0.5 * ((2 * p1[j]) + (-q0[j] + p2[j]) * t + (2 * q0[j] - 5 * p1[j] + 4 * p2[j] - q3[j]) * t2 + (-q0[j] + 3 * p1[j] - 3 * p2[j] + q3[j]) * t3)));
    }
  }
  if (!closed) out.push(P[N - 1]);
  return out;
}
function pathOf(pts, close = true) {
  const p = new Path2D(); p.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) p.lineTo(...pts[i]); if (close) p.closePath(); return p;
}
// vertical CJK text, top to bottom, each character fading in like ink
function vtext(ctx, s, x, y, p, o = {}) {
  const chars = [...s], size = o.size || 60, step = size * (o.lead ?? 1.12);
  chars.forEach((ch, i) => {
    const k = clamp(p * (chars.length + 4) - i, 0, 4) / 4;
    if (k <= 0) return;
    const punct = /[，。、；：！？]/.test(ch);
    text(ctx, ch, x + (punct ? size * 0.32 : 0), y + i * step - (punct ? size * 0.3 : 0), { ...o, alpha: (o.alpha ?? 1) * eout(k), size: punct ? size * 0.8 : size });
  });
  return y + chars.length * step;
}
function hairline(ctx, x, y, w, a = 1, color = C.gold, lw = 1.2) {
  if (a <= 0.002 || w <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  g.addColorStop(0, hexA(color, 0)); g.addColorStop(0.2, hexA(color, 1)); g.addColorStop(0.8, hexA(color, 1)); g.addColorStop(1, hexA(color, 0));
  ctx.strokeStyle = g; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.stroke();
  ctx.restore();
}
// two-language caption: English (serif) over Chinese (gold)
function bi(ctx, en, zh, x, y, a = 1, o = {}) {
  if (a <= 0.003) return;
  const sz = o.size || 40, al = o.align || 'center';
  text(ctx, en, x, y, { size: sz, weight: o.weight || 500, italic: o.italic, font: o.font || F.serif, color: o.color || C.ivory, align: al, alpha: a, shadow: 'rgba(0,0,0,0.9)', shadowBlur: 16, ls: o.ls });
  if (zh) text(ctx, zh, x, y + sz * (o.gap ?? 0.95), { size: sz * (o.zhScale ?? 0.6), font: o.zhFont || F.zhSerif, weight: 500, color: o.zhColor || C.goldL, align: al, alpha: a, ls: o.zhLs ?? 2, shadow: 'rgba(0,0,0,0.9)', shadowBlur: 14 });
}
// a small label with a dark backing, for charts and maps
function tag(ctx, en, zh, x, y, a = 1, o = {}) {
  if (a <= 0.003) return;
  const s = o.size || 24, al = o.align || 'left';
  const w = Math.max(measure(ctx, en, { size: s, font: F.sans, weight: 500 }), zh ? measure(ctx, zh, { size: s * 0.72, font: F.zhSans, weight: 400 }) : 0) + 26;
  const h = zh ? s * 2.15 : s * 1.45;
  const x0 = al === 'left' ? x : al === 'right' ? x - w : x - w / 2;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = o.bg || 'rgba(12,9,6,0.72)'; ctx.beginPath(); ctx.roundRect(x0, y - h / 2, w, h, 5); ctx.fill();
  ctx.fillStyle = o.accent || C.goldL; ctx.fillRect(x0, y - h / 2, 2.5, h);
  ctx.restore();
  const tx = x0 + 14;
  text(ctx, en, tx, zh ? y - s * 0.42 : y, { size: s, font: F.sans, weight: 500, color: o.color || C.ivory, align: 'left', alpha: a });
  if (zh) text(ctx, zh, tx, y + s * 0.55, { size: s * 0.72, font: F.zhSans, weight: 400, color: o.zhColor || C.goldL, align: 'left', alpha: a });
}

// ------------------------------------------------------------------ sprites (soft glows, drawn additively)
const SPR = {};
function glowSprite(key, inner, outer, size = 64) {
  if (SPR[key]) return SPR[key];
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d'), g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner); g.addColorStop(0.22, outer); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, size, size);
  return (SPR[key] = c);
}
function glow(ctx, x, y, r, a, inner = 'rgba(255,236,200,1)', outer = 'rgba(255,140,60,0.35)') {
  if (a <= 0.003 || r <= 0) return;
  const s = glowSprite(inner + outer, inner, outer);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= Math.min(1, a);
  ctx.drawImage(s, x - r, y - r, r * 2, r * 2); ctx.restore();
}

// ------------------------------------------------------------------ embers: deterministic sparks rising from a source
// o: {x, y, w, n, rise, life, size, sway, seed, alpha, color: 'ember'|'gold'|'blue', t0}
function embers(ctx, t, o) {
  const n = o.n || 60, r = mulberry(o.seed || 1), A = o.alpha ?? 1;
  if (A <= 0.003) return;
  const inner = o.color === 'blue' ? 'rgba(230,242,255,1)' : o.color === 'gold' ? 'rgba(255,246,214,1)' : 'rgba(255,232,190,1)';
  const outer = o.color === 'blue' ? 'rgba(120,170,255,0.4)' : o.color === 'gold' ? 'rgba(236,200,120,0.4)' : 'rgba(255,120,40,0.45)';
  const spr = glowSprite('e' + inner + outer, inner, outer);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const life = (o.life || 4) * (0.6 + 0.8 * r()), ph = r() * life, dx = (r() - 0.5) * (o.w || 120), sz = (o.size || 3) * (0.5 + r());
    const sway = (o.sway ?? 30) * (0.4 + r()), f1 = 0.4 + r() * 1.2, p1 = r() * TAU, speed = (o.rise || 160) * (0.6 + 0.8 * r());
    const tt = t - (o.t0 || 0) + ph;
    if (tt < 0) continue;
    const age = tt % life, k = age / life, cyc = Math.floor(tt / life);
    const jitter = hash1(i * 7.3 + cyc * 13.1) - 0.5;
    const x = o.x + dx * (1 + 0.6 * k) + jitter * (o.w || 120) * 0.3 + Math.sin(age * f1 + p1 + cyc) * sway * k;
    const y = o.y - speed * age * (1 - 0.25 * k);
    const fl = 0.65 + 0.35 * Math.sin(age * 17 + i);
    const a = A * fl * sstep(0, 0.08, k) * (1 - sstep(0.45, 1, k));
    if (a <= 0.004) continue;
    const s = sz * (1 - 0.5 * k) * 6;
    ctx.globalAlpha = a; ctx.drawImage(spr, x - s / 2, y - s / 2, s, s);
  }
  ctx.restore();
}

// ------------------------------------------------------------------ stars (2D, deterministic)
const STARS = (() => {
  const r = mulberry(1977), list = [];
  for (let i = 0; i < 1400; i++) {
    const m = r(); list.push({ x: r(), y: r(), m: m * m * m, tw: r() * TAU, f: 0.5 + r() * 2, hue: r() });
  }
  return list;
})();
function starfield(ctx, t, o = {}) {
  const a = o.alpha ?? 1; if (a <= 0.003) return;
  const ox = o.ox || 0, oy = o.oy || 0, sc = o.scale || 1, n = o.n || STARS.length;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const s = STARS[i];
    let x = ((s.x * W * 1.2 + ox) % (W * 1.2) + W * 1.2) % (W * 1.2) - W * 0.1, y = ((s.y * H * 1.2 + oy) % (H * 1.2) + H * 1.2) % (H * 1.2) - H * 0.1;
    if (sc !== 1) { x = W / 2 + (x - W / 2) * sc; y = H / 2 + (y - H / 2) * sc; }
    const b = (0.25 + 0.75 * s.m) * (0.75 + 0.25 * Math.sin(t * s.f + s.tw));
    const rad = 0.6 + 1.9 * s.m;
    ctx.globalAlpha = a * b;
    ctx.fillStyle = s.hue < 0.15 ? '#ffd9b0' : s.hue > 0.85 ? '#cfe0ff' : '#fff6ea';
    ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.fill();
    if (s.m > 0.6) glow(ctx, x, y, rad * 7, a * b * 0.35, 'rgba(255,250,240,1)', 'rgba(180,200,255,0.25)');
  }
  ctx.restore();
}

// ------------------------------------------------------------------ pictures
const IMG = {};
function loadImg(src) {
  return new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => (im.decode ? im.decode().catch(() => null) : Promise.resolve()).then(() => res(im));
    im.onerror = () => rej(new Error('cannot load ' + src));
    im.src = src;
  });
}
function thumbOf(im, maxSide) {
  let c = im, w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
  while (Math.max(w, h) * 0.5 > maxSide) {
    const n = document.createElement('canvas'); w = Math.round(w / 2); h = Math.round(h / 2); n.width = w; n.height = h;
    const x = n.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, h); c = n;
  }
  const s = maxSide / Math.max(im.naturalWidth || im.width, im.naturalHeight || im.height);
  const n = document.createElement('canvas'); n.width = Math.round((im.naturalWidth || im.width) * s); n.height = Math.round((im.naturalHeight || im.height) * s);
  const x = n.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, n.width, n.height);
  return n;
}
async function loadAssets() {
  const jobs = [];
  for (const [id, a] of Object.entries(ASSETS.images)) {
    IMG[id] = { ...a, img: null, thumb: null };
    jobs.push(loadImg(a.src).then(im => { IMG[id].img = im; IMG[id].thumb = thumbOf(im, 700); }));
  }
  for (const [id, a] of Object.entries(ASSETS.textures)) jobs.push(loadImg(a.src).then(im => { IMG[id] = { ...a, img: im, w: im.width, h: im.height }; }));
  jobs.push(loadImg(ASSETS.terrain.src).then(im => { IMG.terrain = { img: im, w: im.width, h: im.height }; }));
  await Promise.all(jobs);
}
const aspect = id => IMG[id].w / IMG[id].h;

// A framed picture. o: {cx, cy, h | w, z (zoom inside the frame), u, v (focus 0..1), alpha, caption: 'below'|'right'|'left'|false,
//  credit: true, rot, glow, frame: true}. Returns the frame rectangle and a mapping from picture (u, v) to screen.
function plate(ctx, id, o) {
  const A = IMG[id], a = o.alpha ?? 1;
  let w = o.w, h = o.h;
  if (!w) w = h * aspect(id); if (!h) h = w / aspect(id);
  const x = o.cx - w / 2, y = o.cy - h / 2;
  const z = o.z || 1, u = o.u ?? 0.5, v = o.v ?? 0.5;
  const sw = A.w / z, sh = A.h / z;
  const sx = clamp(u * A.w - sw / 2, 0, A.w - sw), sy = clamp(v * A.h - sh / 2, 0, A.h - sh);
  const map = (pu, pv) => [x + (pu * A.w - sx) / sw * w, y + (pv * A.h - sy) / sh * h];
  const geo = { x, y, w, h, map };
  if (a <= 0.003) return geo;
  ctx.save(); ctx.globalAlpha *= a;
  if (o.rot) { ctx.translate(o.cx, o.cy); ctx.rotate(o.rot); ctx.translate(-o.cx, -o.cy); }
  if (o.glow) {
    const R = Math.max(w, h) * 0.9, g = ctx.createRadialGradient(o.cx, o.cy, R * 0.2, o.cx, o.cy, R);
    g.addColorStop(0, `rgba(255,200,130,${0.18 * o.glow})`); g.addColorStop(1, 'rgba(255,200,130,0)');
    ctx.fillStyle = g; ctx.fillRect(o.cx - R, o.cy - R, R * 2, R * 2);
  }
  if (o.frame !== false) {
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18;
    ctx.fillStyle = '#000'; ctx.fillRect(x, y, w, h); ctx.restore();
  }
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  const small = w * z < 700 && h * z < 700;
  ctx.drawImage(small ? A.thumb : A.img, small ? sx * A.thumb.width / A.w : sx, small ? sy * A.thumb.height / A.h : sy,
    small ? sw * A.thumb.width / A.w : sw, small ? sh * A.thumb.height / A.h : sh, x, y, w, h);
  if (o.frame !== false) { ctx.strokeStyle = 'rgba(236,213,156,0.3)'; ctx.lineWidth = 1; ctx.strokeRect(x - 0.5, y - 0.5, w + 1, h + 1); }
  ctx.restore();
  const ca = a * (o.capAlpha ?? 1);
  if (o.caption !== false && ca > 0.003) caption(ctx, id, geo, ca, o.caption || 'below');
  if (o.credit !== false) credit(ctx, A.credit, a * (o.creditAlpha ?? 1));
  return geo;
}
function caption(ctx, id, g, a, pos) {
  const A = IMG[id];
  let x, y, al;
  if (pos === 'below') { x = g.x + g.w / 2; y = g.y + g.h + 40; al = 'center'; }
  else if (pos === 'right') { x = g.x + g.w + 48; y = g.y + g.h - 112; al = 'left'; }
  else { x = g.x - 48; y = g.y + g.h - 112; al = 'right'; }
  const k = eout(a);
  text(ctx, A.title.en, x, y + (1 - k) * 8, { size: 34, italic: true, weight: 500, align: al, alpha: a, shadow: 'rgba(0,0,0,0.9)' });
  text(ctx, A.title.zh, x, y + 38 + (1 - k) * 8, { size: 22, font: F.zhSerif, weight: 500, color: C.goldL, align: al, alpha: a, ls: 1, shadow: 'rgba(0,0,0,0.9)' });
  text(ctx, `${A.date.en}  ·  ${A.place.en}`, x, y + 72, { size: 16, font: F.sans, weight: 400, color: 'rgba(244,236,220,0.72)', align: al, alpha: a * sstep(0.3, 1, a), ls: 0.3 });
  text(ctx, `${A.date.zh}  ·  ${A.place.zh}`, x, y + 96, { size: 15, font: F.zhSans, weight: 400, color: 'rgba(236,213,156,0.6)', align: al, alpha: a * sstep(0.3, 1, a) });
}
function credit(ctx, s, a) {
  if (a <= 0.003 || !s) return;
  text(ctx, s, W - 28, 28, { size: 13, font: F.sans, weight: 400, color: 'rgba(244,236,220,0.55)', align: 'right', alpha: a, shadow: 'rgba(0,0,0,0.9)', shadowBlur: 6 });
}

// ------------------------------------------------------------------ era ribbon (compressed time axis, 300,000 years ago to the future)
const ERA_ANCHORS = [[-300000, 0], [-70000, 0.1], [-10000, 0.24], [-3000, 0.35], [0, 0.45], [1000, 0.55], [1500, 0.65], [1800, 0.75], [1950, 0.85], [2026, 0.92], [2100, 1]];
function yearX(y) {
  const A = ERA_ANCHORS;
  if (y <= A[0][0]) return 0;
  for (let i = 0; i < A.length - 1; i++) if (y <= A[i + 1][0]) return lerp(A[i][1], A[i + 1][1], (y - A[i][0]) / (A[i + 1][0] - A[i][0]));
  return 1;
}
const ERA_TICKS = [[-300000, '300,000 BP'], [-70000, '70,000 BP'], [-10000, '10,000 BCE'], [-3000, '3000 BCE'], [0, '1 CE'], [1000, '1000'], [1500, '1500'], [1800, '1800'], [1950, '1950'], [2026, 'Now'], [2100, '?']];
function ribbon(ctx, x0, x1, y, o = {}) {
  const a = o.alpha ?? 1; if (a <= 0.002) return;
  ctx.save(); ctx.globalAlpha *= a;
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, hexA(C.ember, 0.15)); g.addColorStop(0.5, hexA(C.gold, 0.8)); g.addColorStop(0.92, hexA(C.goldL, 1)); g.addColorStop(1, hexA(C.goldL, 0.1));
  ctx.strokeStyle = g; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
  for (const [yr, en] of ERA_TICKS) {
    const x = lerp(x0, x1, yearX(yr));
    ctx.strokeStyle = C.gold; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x, y + 6); ctx.stroke();
    text(ctx, en, x, y + 26, { size: 15, font: F.sans, weight: 400, color: 'rgba(244,236,220,0.6)', ls: 0.4 });
  }
  if (o.dot != null) {
    const x = lerp(x0, x1, o.dot);
    glow(ctx, x, y, 30, 1, 'rgba(255,240,200,1)', 'rgba(255,140,60,0.5)');
    ctx.fillStyle = '#fff8e6'; ctx.beginPath(); ctx.arc(x, y, 4.2, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ chapter card
function chapterCard(ctx, S, prevYear, a) {
  if (a <= 0.003) return;
  const t = S.t, ch = S.chapter;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H);
  const fg = ctx.createRadialGradient(W / 2, H + 120, 40, W / 2, H + 120, 900);
  const fl = 0.85 + 0.15 * vnoise(t * 5.3);
  fg.addColorStop(0, `rgba(255,120,40,${0.22 * fl})`); fg.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = fg; ctx.fillRect(0, 0, W, H);
  embers(ctx, t + 10, { x: W / 2, y: H + 20, w: 1500, n: 70, rise: 120, life: 7, size: 2.6, sway: 50, seed: 11, alpha: 0.85 });
  const k = i => eout((t - 0.15 - 0.2 * i) / 1.1);
  const cy = 350;
  text(ctx, ch.num, W / 2, cy - 150 + 14 * (1 - k(0)), { size: 58, font: F.title, weight: 400, color: C.gold, ls: 16, alpha: k(0) });
  typeIn(ctx, ch.en.toUpperCase(), W / 2, cy - 40, clamp((t - 0.3) / 1.2), { size: 84, font: F.title, weight: 500, color: C.ivory, ls: 8, glow: 18, glowColor: 'rgba(255,170,90,0.35)' });
  text(ctx, ch.zh, W / 2, cy + 66 + 10 * (1 - k(2)), { size: 62, font: F.zhKai, color: C.goldL, ls: 12, alpha: k(2) });
  hairline(ctx, W / 2, cy + 130, 560 * eio((t - 0.6) / 1.2), 1);
  text(ctx, '“' + ch.q_en + '”', W / 2, cy + 190 + 8 * (1 - k(4)), { size: 46, italic: true, weight: 400, color: 'rgba(244,236,220,0.92)', alpha: k(4) });
  text(ctx, ch.q_zh, W / 2, cy + 246 + 8 * (1 - k(5)), { size: 30, font: F.zhSerif, weight: 400, color: 'rgba(236,213,156,0.85)', alpha: k(5), ls: 3 });
  const rx0 = 260, rx1 = 1660, ry = 868, ra = k(3);
  const dot = lerp(yearX(prevYear), yearX(ch.year), eio((t - 0.7) / 2.0));
  ribbon(ctx, rx0, rx1, ry, { alpha: ra * 0.95, dot });
  const dx = lerp(rx0, rx1, dot);
  text(ctx, ch.era_en, dx, ry - 44, { size: 22, font: F.sans, weight: 500, color: C.goldL, alpha: ra * sstep(1.6, 2.4, t), ls: 1.2 });
  text(ctx, ch.era_zh, dx, ry - 74, { size: 18, font: F.zhSans, weight: 400, color: 'rgba(236,213,156,0.75)', alpha: ra * sstep(1.8, 2.6, t), ls: 1 });
  ctx.restore();
}

// ------------------------------------------------------------------ simple shapes
function arrowHead(ctx, x, y, ang, s, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(s, 0); ctx.lineTo(-s * 0.7, s * 0.6); ctx.lineTo(-s * 0.35, 0); ctx.lineTo(-s * 0.7, -s * 0.6); ctx.closePath(); ctx.fill(); ctx.restore();
}
function vignette(ctx, a = 0.5, r0 = 0.42) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * r0, W / 2, H / 2, H * 1.1);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
// a fire seen as a small flickering point (maps, relays)
function flame(ctx, x, y, s, t, a = 1, seed = 0) {
  if (a <= 0.003) return;
  const f = 0.8 + 0.2 * vnoise(t * 7 + seed * 3.1) + 0.1 * vnoise(t * 17 + seed);
  glow(ctx, x, y - s * 0.4, s * 5 * f, a * 0.5, 'rgba(255,200,120,1)', 'rgba(255,100,30,0.35)');
  ctx.save(); ctx.globalAlpha *= a; ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 3; k++) {
    const hgt = s * (2.4 - k * 0.6) * f, wid = s * (0.9 - k * 0.22);
    const sway = vnoise(t * 3 + k + seed) * s * 0.25;
    ctx.fillStyle = ['rgba(255,90,20,0.55)', 'rgba(255,170,60,0.7)', 'rgba(255,240,200,0.9)'][k];
    ctx.beginPath(); ctx.moveTo(x - wid, y);
    ctx.quadraticCurveTo(x - wid * 0.9, y - hgt * 0.55, x + sway, y - hgt);
    ctx.quadraticCurveTo(x + wid * 0.9, y - hgt * 0.55, x + wid, y);
    ctx.quadraticCurveTo(x, y + wid * 0.5, x - wid, y); ctx.fill();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ scene timing helper (word cues from the narration)
const norm = w => w.toLowerCase().replace(/[^a-z0-9]/g, '');
class SceneTime {
  constructor(sc) {
    this.id = sc.id; this.start = sc.start; this.end = sc.end; this.dur = sc.end - sc.start; this.chapter = sc.chapter;
    this.L = sc.lines.map(l => ({
      s: l.start - sc.start, e: l.end - sc.start,
      words: l.words.map(w => ({ w: norm(w.w), t: w.t - sc.start })),
      chunks: l.chunks.map(c => ({ s: c.s - sc.start, e: c.e - sc.start })),
    }));
    this.t = 0;
  }
  w(i, word, k = 0) {
    const L = this.L[i]; if (!L) { (window.MISSES = window.MISSES || new Set()).add(this.id + ':' + i); return 0; }
    const n = norm(word); let c = 0;
    for (const x of L.words) if (x.w.startsWith(n)) { if (c === k) return x.t; c++; }
    (window.MISSES = window.MISSES || new Set()).add(this.id + ':' + i + ':' + word);
    return L.s;
  }
  we(i, word, k = 0) {
    const L = this.L[i]; const t = this.w(i, word, k);
    const j = L ? L.words.findIndex(x => x.t === t) : -1;
    return j >= 0 && j + 1 < L.words.length ? L.words[j + 1].t : (L ? L.e : t);
  }
  s(i) { return this.L[i] ? this.L[i].s : this.dur; }
  e(i) { return this.L[i] ? this.L[i].e : this.dur; }
  c(i, k) { return this.L[i] && this.L[i].chunks[k] ? this.L[i].chunks[k].s : this.dur; }
  fade(a, b = 1e9, d = 0.6) { return sstep(a, a + d, this.t) * (1 - sstep(b, b + d, this.t)); }
}

// ------------------------------------------------------------------ background, vignette, grain
const BG = (() => {
  let vig, grains = [];
  return {
    setup() {
      vig = document.createElement('canvas'); vig.width = W; vig.height = H;
      const v = vig.getContext('2d'), g = v.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.1);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.45)'); v.fillStyle = g; v.fillRect(0, 0, W, H);
      const r = mulberry(7);
      for (let k = 0; k < 6; k++) {
        const c = document.createElement('canvas'); c.width = 512; c.height = 512;
        const x = c.getContext('2d'), id = x.createImageData(512, 512);
        for (let i = 0; i < id.data.length; i += 4) { const n = 128 + (r() + r() + r() - 1.5) * 70; id.data[i] = id.data[i + 1] = id.data[i + 2] = n; id.data[i + 3] = 255; }
        x.putImageData(id, 0, 0); grains.push(c);
      }
    },
    wall(ctx) {
      ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H);
      const g = ctx.createRadialGradient(W / 2, H * 0.45, 50, W / 2, H / 2, W * 0.75);
      g.addColorStop(0, '#1a140f'); g.addColorStop(1, '#080605'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    },
    finish(ctx, T) {
      ctx.drawImage(vig, 0, 0);
      const f = Math.floor(T * 24);
      ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = GRAIN_A;
      const gc = grains[f % grains.length], ox = (f * 197) % 512, oy = (f * 331) % 512;
      for (let y = -oy; y < H; y += 512) for (let x = -ox; x < W; x += 512) ctx.drawImage(gc, x, y);
      ctx.restore();
    },
  };
})();

// ------------------------------------------------------------------ subtitles (chunks from the timeline)
const SUBS = (() => {
  const enEl = document.querySelector('#subs .en'), zhEl = document.querySelector('#subs .zh');
  const box = document.getElementById('subs');
  const cues = [];
  TIMELINE.scenes.forEach(sc => sc.lines.forEach(l => l.chunks.forEach(c => cues.push({ s: c.s, e: c.e, en: c.en, zh: c.zh, line: l.n, scene: sc.id }))));
  let lastKey = '';
  return {
    cues,
    update(T) {
      const c = cues.find(c => T >= c.s && T < c.e);
      let a = 0, en = '', zh = '';
      if (c && c.scene !== 'end') {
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
