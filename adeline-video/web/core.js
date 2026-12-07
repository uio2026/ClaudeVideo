/* Core library: palette, easing, artwork camera, picture credits, shots, background (warm wall, vignette, grain). */
'use strict';
const W = 1920, H = 1080;
const PI = Math.PI, TAU = Math.PI * 2;
const GRAIN_A = parseFloat(new URLSearchParams(location.search).get('grain') ?? '0.04');

const C = {
  ink: '#2a211b', wall: '#4a3d33', ivory: '#f7f0e2', paper: '#efe5d0',
  gold: '#c9a45c', goldL: '#ecd59c', goldD: '#8a6a32', dim: 'rgba(247,240,226,0.7)', rose: '#c98a86',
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
function hairline(ctx, x, y, w, a = 1, color = C.gold, lw = 1.2) {
  if (a <= 0.002 || w <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  g.addColorStop(0, hexA(color, 0)); g.addColorStop(0.2, hexA(color, 1)); g.addColorStop(0.8, hexA(color, 1)); g.addColorStop(1, hexA(color, 0));
  ctx.strokeStyle = g; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.stroke();
  ctx.restore();
}
// ------------------------------------------------------------------ artworks
const IMG = {};
const SCALE_WARNED = new Set();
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
      ctx.save(); ctx.shadowColor = 'rgba(20,12,6,0.55)'; ctx.shadowBlur = 46; ctx.shadowOffsetY = 18;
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
  if (density > 1.5 && !A.det.length) {          // drawn bigger than its pixels: soft, blurry frames
    const k = id + '@' + Math.round(density * 10);
    if (!SCALE_WARNED.has(k)) { SCALE_WARNED.add(k); console.warn('ART SCALE', id, density.toFixed(2)); }
  }
  if (density > 0.75) for (const d of A.det) {
    const r = d.rect, dx = g.X(r[0]), dy = g.Y(r[1]), dw = (r[2] - r[0]) * g.w, dh = (r[3] - r[1]) * g.h;
    if (dx > W || dy > H || dx + dw < 0 || dy + dh < 0) continue;
    ctx.drawImage(d.img, dx, dy, dw, dh);
  }
  ctx.filter = 'none';
  if (small && o.frame !== false && !o.keyed) {
    ctx.strokeStyle = 'rgba(236,213,156,0.18)'; ctx.lineWidth = 1; ctx.strokeRect(g.x - 0.5, g.y - 0.5, g.w + 1, g.h + 1);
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

// ------------------------------------------------------------------ picture credit (top right, while a picture is shown)
function credit(ctx, id, a) {
  if (a <= 0.003) return;
  text(ctx, IMG[id].credit, W - 30, 30, { size: 13, font: F.sans, weight: 400, color: 'rgba(247,240,226,0.6)', align: 'right', alpha: a, shadow: 'rgba(0,0,0,0.9)', shadowBlur: 6 });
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
    if (sh.art && sh.credit !== false) credit(ctx, sh.art, a * out);
  }
}

// ------------------------------------------------------------------ scene clock (no narration: only a start, an end and the local time t)
class SceneTime {
  constructor(sc) { this.id = sc.id; this.start = sc.start; this.end = sc.end; this.dur = sc.end - sc.start; this.t = 0; }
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
    // warm, low-contrast surround for pictures that do not fill the frame: dark taupe to brown, never black
    wall(ctx) {
      ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H);
      const g = ctx.createRadialGradient(W / 2, H * 0.42, 50, W / 2, H / 2, W * 0.75);
      g.addColorStop(0, '#5a4a3d'); g.addColorStop(1, '#2e251f'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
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

const SCENES = {};
