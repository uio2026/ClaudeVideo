/* Core library: palette, easing, artwork camera, wall labels, chapter cards, era ribbon, subtitles. */
'use strict';
const W = 1920, H = 1080;
const PI = Math.PI, TAU = Math.PI * 2;
const GRAIN_A = parseFloat(new URLSearchParams(location.search).get('grain') ?? '0.04');

const C = {
  ink: '#0b0907', wall: '#14110d', ivory: '#f2eadb', paper: '#e9dfca',
  gold: '#c9a45c', goldL: '#ecd59c', goldD: '#8a6a32', dim: 'rgba(242,234,219,0.62)', red: '#b3412f',
};
const F = {
  serif: '"Cormorant Garamond", "Noto Serif SC", serif',
  sans: 'Inter, "Noto Sans SC", sans-serif',
  zhSerif: '"Noto Serif SC", serif',
  zhKai: 'STKaiti, KaiTi, "Noto Serif SC", serif',
  zhSans: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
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

// ------------------------------------------------------------------ text
function font(o) { return `${o.italic ? 'italic ' : ''}${o.weight || 400} ${o.size || 32}px ${o.font || F.serif}`; }
function text(ctx, s, x, y, o = {}) {
  const a = o.alpha ?? 1; if (a <= 0.002) return;
  ctx.save();
  ctx.font = font(o);
  ctx.textAlign = o.align || 'center';
  ctx.textBaseline = o.base || 'middle';
  ctx.globalAlpha *= a;
  if (o.ls) ctx.letterSpacing = o.ls + 'px';
  if (o.shadow) { ctx.shadowColor = o.shadow; ctx.shadowBlur = o.shadowBlur ?? 18; }
  if (o.glow) { ctx.shadowColor = o.glowColor || o.color || '#fff'; ctx.shadowBlur = o.glow; }
  ctx.fillStyle = o.color || C.ivory;
  ctx.fillText(s, x, y);
  ctx.restore();
}
function measure(ctx, s, o = {}) {
  ctx.save(); ctx.font = font(o); if (o.ls) ctx.letterSpacing = o.ls + 'px';
  const w = ctx.measureText(s).width; ctx.restore(); return w;
}
// letters appear one by one, each rising and sharpening
function typeIn(ctx, s, x, y, p, o = {}) {
  if (p <= 0) return;
  ctx.save(); ctx.font = font(o); if (o.ls) ctx.letterSpacing = o.ls + 'px';
  const chars = [...s], total = ctx.measureText(s).width;
  let cx = o.align === 'left' ? x : o.align === 'right' ? x - total : x - total / 2;
  ctx.textAlign = 'left'; ctx.textBaseline = o.base || 'middle'; ctx.fillStyle = o.color || C.ivory;
  if (o.glow) { ctx.shadowColor = o.glowColor || o.color || '#fff'; ctx.shadowBlur = o.glow; }
  const base = ctx.globalAlpha * (o.alpha ?? 1);
  chars.forEach((ch, i) => {
    const k = clamp(p * (chars.length + 6) - i, 0, 6) / 6;
    ctx.globalAlpha = base * eout(k);
    ctx.fillText(ch, cx, y + (1 - eout(k)) * (o.rise ?? 10));
    cx += ctx.measureText(ch).width + (o.ls || 0);
  });
  ctx.restore();
}
function hairline(ctx, x, y, w, a = 1, color = C.gold, lw = 1.2) {
  if (a <= 0.002 || w <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  g.addColorStop(0, hexA(color, 0)); g.addColorStop(0.2, hexA(color, 1)); g.addColorStop(0.8, hexA(color, 1)); g.addColorStop(1, hexA(color, 0));
  ctx.strokeStyle = g; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.stroke();
  ctx.restore();
}
function ring(ctx, x, y, r, a = 1, p = 1, color = C.goldL, lw = 2.2) {
  if (a <= 0.002 || p <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.beginPath(); ctx.arc(x, y, r, -PI / 2, -PI / 2 + TAU * eio(p));
  ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = lw + 4; ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = lw + 0.6; ctx.shadowColor = 'rgba(236,213,156,0.6)'; ctx.shadowBlur = 8; ctx.stroke(); ctx.restore();
}
// short annotation: a gold dot, a leader line and a two-language caption
function callout(ctx, x, y, tx, ty, en, zh, a = 1) {
  if (a <= 0.002) return;
  const al = tx >= x ? 'left' : 'right', dx = tx >= x ? 12 : -12;
  const bw = Math.max(measure(ctx, en, { size: 34, italic: true, weight: 500 }), measure(ctx, zh, { size: 22, font: F.zhSerif, weight: 500 })) + 36;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 4.5; ctx.stroke();
  ctx.strokeStyle = C.goldL; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.arc(x, y, 8, 0, TAU); ctx.fill();
  ctx.fillStyle = C.goldL; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(10,8,6,0.66)';
  ctx.beginPath(); ctx.roundRect(al === 'left' ? tx : tx - bw, ty - 44, bw, 84, 6); ctx.fill();
  ctx.fillStyle = C.goldL; ctx.fillRect(al === 'left' ? tx : tx - 2, ty - 44, 2, 84);
  ctx.restore();
  text(ctx, en, tx + dx, ty - 14, { size: 34, italic: true, weight: 500, align: al, alpha: a, shadow: 'rgba(0,0,0,0.95)', shadowBlur: 14 });
  text(ctx, zh, tx + dx, ty + 22, { size: 22, font: F.zhSerif, weight: 500, color: C.goldL, align: al, alpha: a, shadow: 'rgba(0,0,0,0.95)', shadowBlur: 14 });
}

// ------------------------------------------------------------------ artworks
const IMG = {};
function loadImg(src) {
  return new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => (im.decode ? im.decode().catch(() => null) : Promise.resolve()).then(() => res(im));
    im.onerror = () => rej(new Error('cannot load ' + src));
    im.src = src;
  });
}
function thumbOf(im, maxSide) {   // high-quality step-down for small, frequent draws (no shimmer)
  let c = im, w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
  const target = maxSide / Math.max(w, h);
  while (Math.max(w, h) * 0.5 > maxSide) {
    const n = document.createElement('canvas'); w = Math.round(w / 2); h = Math.round(h / 2); n.width = w; n.height = h;
    const x = n.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, h); c = n;
  }
  const n = document.createElement('canvas'); n.width = Math.round((im.naturalWidth || im.width) * target); n.height = Math.round((im.naturalHeight || im.height) * target);
  const x = n.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, n.width, n.height);
  return n;
}
async function loadArt() {
  const jobs = [];
  for (const [id, a] of Object.entries(ART)) {
    const r = { id, w: a.w, h: a.h, label: a.label, credit: a.credit, img: null, thumb: null, det: [], tiles: [] };
    IMG[id] = r;
    jobs.push(loadImg(a.src).then(im => { r.img = im; r.thumb = thumbOf(im, 640); }));
    (a.details || []).forEach((d, k) => jobs.push(loadImg(d.src).then(im => { r.det[k] = { img: im, rect: d.rect }; })));
    (a.tiles || []).forEach((t, k) => jobs.push(loadImg(t.src).then(im => { r.tiles[k] = { img: im, x: t.x, w: t.w }; })));
  }
  await Promise.all(jobs);
}
const aspect = id => IMG[id].w / IMG[id].h;
// camera {u, v, z, r}: (u, v) = image point placed at the anchor; z = zoom where 1 just covers the box
// (fit: z = coverZ... use fitZ(id) to show the whole picture); r = rotation in radians
function coverH(id, bw = W, bh = H) { return Math.min(1, aspect(id) / (bw / bh)); }
function fitZ(id, m = 0.88, bw = W, bh = H) { return coverH(id, bw, bh) * m / Math.max(1, aspect(id) / (bw / bh)); }
function artGeom(id, cam, o = {}) {
  const A = IMG[id], box = o.box || [0, 0, W, H];
  const h = coverH(id, box[2], box[3]) / cam.z;           // fraction of the picture's height across the box
  const s = box[3] / (h * A.h);
  const w = A.w * s, hh = A.h * s;
  const ax = box[0] + box[2] * (o.ax ?? 0.5), ay = box[1] + box[3] * (o.ay ?? 0.5);
  let x = ax - cam.u * w, y = ay - cam.v * hh;
  if (o.clamp !== false) {
    if (w >= box[2] - 0.5) x = clamp(x, box[0] + box[2] - w, box[0]); else if (o.center !== false) x = ax - w / 2;
    if (hh >= box[3] - 0.5) y = clamp(y, box[1] + box[3] - hh, box[1]); else if (o.center !== false) y = ay - hh / 2;
  }
  return { A, x, y, w, h: hh, s, X: u => x + u * w, Y: v => y + v * hh };
}
function drawArt(ctx, id, cam, o = {}) {
  const g = artGeom(id, cam, o), A = g.A, a = o.alpha ?? 1;
  if (a <= 0.002) return g;
  ctx.save();
  ctx.globalAlpha *= a;
  if (cam.r) { const cx = W / 2, cy = H / 2; ctx.translate(cx, cy); ctx.rotate(cam.r); ctx.translate(-cx, -cy); }
  const small = g.w < W * 0.98 || g.h < H * 0.98;
  if (small && o.frame !== false) {          // a picture hung on the wall: spotlight, shadow and a hairline edge
    const cx = g.x + g.w / 2, cy = g.y + g.h / 2, R = Math.max(g.w, g.h) * 0.95;
    const sp = ctx.createRadialGradient(cx, cy - g.h * 0.1, R * 0.15, cx, cy, R);
    sp.addColorStop(0, 'rgba(255,236,200,0.075)'); sp.addColorStop(1, 'rgba(255,236,200,0)');
    ctx.fillStyle = sp; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    if (!o.keyed) {
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 46; ctx.shadowOffsetY = 18;
      ctx.fillStyle = '#000'; ctx.fillRect(g.x, g.y, g.w, g.h); ctx.restore();
    }
  }
  if (o.keyed && small) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16; }
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  if (o.filter) ctx.filter = o.filter;
  if (A.tiles.length && g.w > 4000) {
    for (const t of A.tiles) {
      const tx = g.x + t.x * g.w, tw = t.w * g.w;
      if (tx + tw < -2 || tx > W + 2) continue;
      ctx.drawImage(t.img, tx, g.y, tw + 0.6, g.h);
    }
  } else ctx.drawImage(g.w < 700 && g.h < 700 ? A.thumb : A.img, g.x, g.y, g.w, g.h);
  if (o.keyed && small) ctx.restore();
  const density = g.w / A.img.naturalWidth;
  if (density > 0.75) for (const d of A.det) {
    const r = d.rect, dx = g.X(r[0]), dy = g.Y(r[1]), dw = (r[2] - r[0]) * g.w, dh = (r[3] - r[1]) * g.h;
    if (dx > W || dy > H || dx + dw < 0 || dy + dh < 0) continue;
    ctx.drawImage(d.img, dx, dy, dw, dh);
  }
  ctx.filter = 'none';
  if (small && o.frame !== false && !o.keyed) {
    ctx.strokeStyle = 'rgba(236,213,156,0.22)'; ctx.lineWidth = 1; ctx.strokeRect(g.x - 0.5, g.y - 0.5, g.w + 1, g.h + 1);
  }
  ctx.restore();
  return g;
}

// camera path: keys [[t, {u, v, z, r}], ...]; eased between keys, zoom interpolated in log space
function camAt(t, keys) {
  if (t <= keys[0][0]) return { ...keys[0][1] };
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, a] = keys[i], [t1, b] = keys[i + 1];
    if (t <= t1) {
      const e = b.lin ? clamp((t - t0) / (t1 - t0)) : s5((t - t0) / (t1 - t0));
      return { u: lerp(a.u, b.u, e), v: lerp(a.v, b.v, e), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), e)), r: lerp(a.r || 0, b.r || 0, e) };
    }
  }
  return { ...keys[keys.length - 1][1] };
}

// ------------------------------------------------------------------ wall label (museum style) and photo credit
function wallLabel(ctx, id, a, pos = 'tl') {
  if (a <= 0.003) return;
  const L = IMG[id].label;
  const lines = [
    { s: L.title.en, o: { size: 36, italic: true, weight: 500, color: C.ivory } },
    { s: L.title.zh, o: { size: 24, font: F.zhSerif, weight: 500, color: C.goldL }, gap: 6 },
    { s: `${L.artist.en}  ·  ${L.date.en}`, o: { size: 17, font: F.sans, weight: 500, color: 'rgba(242,234,219,0.9)', ls: 0.3 }, gap: 16 },
    { s: `${L.artist.zh}  ·  ${L.date.zh}`, o: { size: 16, font: F.zhSans, weight: 400, color: 'rgba(242,234,219,0.78)' }, gap: 5 },
    { s: `${L.medium.en}  ·  ${L.place.en}`, o: { size: 15, font: F.sans, weight: 300, color: 'rgba(242,234,219,0.66)' }, gap: 12 },
    { s: `${L.medium.zh}  ·  ${L.place.zh}`, o: { size: 14, font: F.zhSans, weight: 300, color: 'rgba(242,234,219,0.6)' }, gap: 4 },
  ];
  const wmax = Math.max(...lines.map(l => measure(ctx, l.s, l.o)));
  const bw = wmax + 56, bh = 196;
  const x = pos.includes('r') ? W - 64 - bw : 64, y = pos.includes('b') ? 640 : 58;
  const k = eout(a);
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate((1 - k) * (pos.includes('r') ? 18 : -18), 0);
  const g = ctx.createLinearGradient(x, 0, x + bw, 0);
  g.addColorStop(0, 'rgba(10,8,6,0.74)'); g.addColorStop(1, 'rgba(10,8,6,0.5)');
  ctx.fillStyle = g; ctx.fillRect(x, y, bw, bh);
  ctx.fillStyle = C.gold; ctx.fillRect(x, y, 2, bh * k);
  let cy = y + 38;
  lines.forEach((l, i) => {
    if (i) cy += (l.gap || 0) + (lines[i - 1].o.size * 0.6 + l.o.size * 0.6);
    text(ctx, l.s, x + 28, cy, { ...l.o, align: 'left', alpha: sstep(0.15 * i, 0.15 * i + 0.5, a * 1.6) });
  });
  ctx.restore();
}
function credit(ctx, id, a) {
  if (a <= 0.003) return;
  text(ctx, IMG[id].credit, W - 30, 30, { size: 13, font: F.sans, weight: 400, color: 'rgba(242,234,219,0.5)', align: 'right', alpha: a, shadow: 'rgba(0,0,0,0.9)', shadowBlur: 6 });
}

// ------------------------------------------------------------------ shots: crossfading camera moves on artworks
// shot: { art, t0, keys:[[t,cam]], xf, label:'tl'|'tr'|false, labelFor, frame, keyed, box, ax, ay, under(ctx,g,a), over(ctx,g,a), alpha(t) }
function runShots(ctx, S, shots) {
  const t = S.t;
  for (let i = 0; i < shots.length; i++) {
    const sh = shots[i], next = shots[i + 1];
    const xf = sh.xf ?? 1.0, t1 = next ? next.t0 : 1e9, nxf = next ? (next.xf ?? 1.0) : 0;
    if (t < sh.t0 || t > t1 + nxf + 0.05) continue;
    const ain = i === 0 && !sh.fadeFirst ? 1 : sstep(sh.t0, sh.t0 + xf, t);
    const a = ain * (sh.alpha ? sh.alpha(t) : 1);
    if (a <= 0.002) continue;
    if (sh.draw) {
      if (sh.bg !== false && a < 0.999) { ctx.save(); ctx.globalAlpha = a; BG.wall(ctx); ctx.restore(); }
      sh.draw(ctx, t, a); continue;
    }
    const cam = camAt(t, sh.keys);
    ctx.save(); ctx.globalAlpha = a;
    if (sh.under) sh.under(ctx, t, a);
    const g = drawArt(ctx, sh.art, cam, { frame: sh.frame, keyed: sh.keyed, box: sh.box, ax: sh.ax, ay: sh.ay, filter: sh.filter && sh.filter(t) });
    if (sh.over) sh.over(ctx, g, t, a);
    ctx.restore();
    const out = 1 - sstep(t1, t1 + nxf * 0.6, t);
    const lt0 = sh.t0 + 0.7, lt1 = Math.min(t1 - 0.2, sh.t0 + (sh.labelFor ?? 8.5));
    if (sh.label !== false && sh.art) wallLabel(ctx, sh.art, a * sstep(lt0, lt0 + 0.9, t) * (1 - sstep(lt1 - 0.8, lt1, t)), sh.label || 'tl');
    if (sh.art && sh.credit !== false) credit(ctx, sh.art, a * out);
  }
}

// ------------------------------------------------------------------ era ribbon (compressed time axis)
const ERA_ANCHORS = [[-40000, 0], [-10000, 0.13], [-3000, 0.25], [0, 0.35], [500, 0.43], [1000, 0.51], [1400, 0.6], [1600, 0.68], [1800, 0.78], [1900, 0.87], [2026, 1]];
function yearX(y) {
  const A = ERA_ANCHORS;
  if (y <= A[0][0]) return 0;
  for (let i = 0; i < A.length - 1; i++) if (y <= A[i + 1][0]) return lerp(A[i][1], A[i + 1][1], (y - A[i][0]) / (A[i + 1][0] - A[i][0]));
  return 1;
}
const ERA_TICKS = [[-40000, '40,000 BCE', '公元前四万年'], [-10000, '10,000 BCE', '前一万年'], [-3000, '3000 BCE', '前 3000 年'], [0, '0', '公元元年'],
  [1000, '1000', ''], [1400, '1400', ''], [1600, '1600', ''], [1800, '1800', ''], [1900, '1900', ''], [2026, 'Now', '今天']];
function ribbon(ctx, x0, x1, y, o = {}) {
  const a = o.alpha ?? 1, draw = o.draw ?? 1; if (a <= 0.002) return;
  ctx.save(); ctx.globalAlpha *= a;
  const xe = lerp(x0, x1, eio(draw));
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, hexA(C.gold, 0.15)); g.addColorStop(0.5, hexA(C.gold, 0.8)); g.addColorStop(1, hexA(C.goldL, 1));
  ctx.strokeStyle = g; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(xe, y); ctx.stroke();
  for (const [yr, en, zh] of ERA_TICKS) {
    const x = lerp(x0, x1, yearX(yr)); if (x > xe + 1) continue;
    const k = sstep(x - 40, x, xe);
    ctx.globalAlpha = a * k;
    ctx.strokeStyle = C.gold; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y - 7); ctx.lineTo(x, y + 7); ctx.stroke();
    if (o.labels !== false) {
      text(ctx, en, x, y + 26, { size: 16, font: F.sans, weight: 400, color: 'rgba(242,234,219,0.72)', alpha: 1, ls: 0.4 });
      if (zh && o.zh !== false) text(ctx, zh, x, y + 48, { size: 13, font: F.zhSans, color: 'rgba(236,213,156,0.6)', alpha: 1 });
    }
  }
  ctx.globalAlpha = a;
  if (o.dot != null) {
    const x = lerp(x0, x1, o.dot);
    const r = ctx.createRadialGradient(x, y, 0, x, y, 26);
    r.addColorStop(0, 'rgba(255,240,200,0.95)'); r.addColorStop(0.25, 'rgba(236,213,156,0.6)'); r.addColorStop(1, 'rgba(236,213,156,0)');
    ctx.fillStyle = r; ctx.beginPath(); ctx.arc(x, y, 26, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff8e6'; ctx.beginPath(); ctx.arc(x, y, 4.2, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ chapter card
const CHAPTER_YEAR = { caves: -17000, ancient: -800, faith: 900, east: 1080, window: 1480, light: 1650, eye: 1850, art: 1960, think: 2026 };
const CH_BG = {};
function chapterCard(ctx, S, ch, prevYear, a, artId) {
  if (a <= 0.003) return;
  const t = S.t;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H);
  if (artId) {                                   // the chapter's first picture, blurred far into the background
    if (!CH_BG[artId]) {
      const c = document.createElement('canvas'); c.width = 384; c.height = 216;
      const x = c.getContext('2d'); x.filter = 'blur(6px)'; const g = artGeom(artId, { u: 0.5, v: 0.5, z: 1.05 }, { box: [0, 0, 384, 216] });
      x.drawImage(IMG[artId].thumb, g.x, g.y, g.w, g.h); CH_BG[artId] = c;
    }
    ctx.save(); ctx.globalAlpha *= 0.2 + 0.05 * Math.sin(t * 0.7); const z = 1.04 + 0.02 * t;
    ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.drawImage(CH_BG[artId], -W / 2, -H / 2, W, H); ctx.restore();
    const v = ctx.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 1100);
    v.addColorStop(0, 'rgba(11,9,7,0.35)'); v.addColorStop(1, 'rgba(11,9,7,0.92)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  }
  const k = i => eout((t - 0.15 - 0.22 * i) / 1.1);
  const cy = 360;
  text(ctx, ch.num, W / 2, cy - 150 + 14 * (1 - k(0)), { size: 64, weight: 300, color: C.gold, ls: 14, alpha: k(0) });
  typeIn(ctx, ch.en, W / 2, cy - 40, clamp((t - 0.35) / 1.2), { size: 104, weight: 400, color: C.ivory, ls: 1.5 });
  text(ctx, ch.zh, W / 2, cy + 72 + 10 * (1 - k(2)), { size: 64, font: F.zhKai, color: C.goldL, ls: 10, alpha: k(2) });
  hairline(ctx, W / 2, cy + 138, 560 * eio((t - 0.6) / 1.2), 1);
  text(ctx, '“' + ch.q_en + '”', W / 2, cy + 196 + 8 * (1 - k(4)), { size: 46, italic: true, weight: 400, color: 'rgba(242,234,219,0.92)', alpha: k(4) });
  text(ctx, ch.q_zh, W / 2, cy + 252 + 8 * (1 - k(5)), { size: 30, font: F.zhSerif, weight: 400, color: 'rgba(236,213,156,0.85)', alpha: k(5), ls: 3 });
  // the era ribbon: the glowing marker travels from the previous chapter to this one
  const yr = CHAPTER_YEAR[S.id], rx0 = 300, rx1 = 1620, ry = 862;
  const ra = k(3);
  const dot = lerp(yearX(prevYear), yearX(yr), eio((t - 0.7) / 2.0));
  ribbon(ctx, rx0, rx1, ry, { alpha: ra * 0.95, dot, labels: true, zh: false });
  const dx = lerp(rx0, rx1, dot);
  text(ctx, ch.era_en, dx, ry - 44, { size: 22, font: F.sans, weight: 500, color: C.goldL, alpha: ra * sstep(1.6, 2.4, t), ls: 1.2 });
  text(ctx, ch.era_zh, dx, ry - 74, { size: 18, font: F.zhSans, weight: 400, color: 'rgba(236,213,156,0.75)', alpha: ra * sstep(1.8, 2.6, t), ls: 1 });
  ctx.restore();
}

// ------------------------------------------------------------------ fire light (caves) and other light effects
function firelight(ctx, lx, ly, t, o = {}) {
  const f = 0.86 + 0.08 * vnoise(t * 6.3) + 0.05 * vnoise(t * 13.7 + 5) + 0.03 * vnoise(t * 29 + 9);
  const R = (o.r || 900) * (0.96 + 0.05 * vnoise(t * 3.1 + 2));
  const g = ctx.createRadialGradient(lx, ly, R * 0.05, lx, ly, R);
  const d = o.dark ?? 0.9;
  g.addColorStop(0, `rgba(10,5,2,${(1 - f) * 0.5})`);
  g.addColorStop(0.45, `rgba(10,5,2,${d * 0.35 * (1.6 - f)})`);
  g.addColorStop(1, `rgba(6,3,1,${d})`);
  ctx.save(); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'soft-light';
  const w = ctx.createRadialGradient(lx, ly, 0, lx, ly, R * 0.8);
  w.addColorStop(0, `rgba(255,150,60,${0.55 * f})`); w.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = w; ctx.fillRect(0, 0, W, H);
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
      const v = vig.getContext('2d'), g = v.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 1.08);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.5)'); v.fillStyle = g; v.fillRect(0, 0, W, H);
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
      const g = ctx.createRadialGradient(W / 2, H * 0.42, 50, W / 2, H / 2, W * 0.75);
      g.addColorStop(0, '#1c1712'); g.addColorStop(1, '#090706'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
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
