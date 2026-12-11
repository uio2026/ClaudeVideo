// 离骚 — shared drawing tools: canvas, palette, noise, brush strokes, the two grounds (silk and lacquer), pictures.
// Everything is a pure function of time and fixed seeds, so any frame can be drawn on its own.
'use strict';
const W = 1920, H = 1080;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const TL = window.TIMELINE, ART = window.ART;
const KAI = "'LXGW WenKai GB Medium', 'LXGW WenKai GB', KaiTi, STKaiti, serif";
const SERIF = "'Noto Serif SC', 'LXGW WenKai GB Medium', serif";
const BRUSH = "'Zhi Mang Xing', 'LXGW WenKai GB Medium', serif";

// The palette of Chu lacquer and silk painting: black and vermilion lacquer, ochre and gold, malachite and azurite.
const C = {
  lacquer: '#120907', lacquer2: '#1d0d0a', red: '#b8321f', redHi: '#d4482c', redDeep: '#7e1d14',
  gold: '#d9a84e', goldHi: '#f0d28c', ochre: '#a8742f', silk: '#d9c59b', silkDark: '#b59a6b',
  ink: '#1b130d', inkSoft: '#4a3c2e', green: '#3f7a5a', greenDeep: '#2a5442', azure: '#3d6a8c', jade: '#9fd3c0',
  white: '#f4ecdc', cream: '#efe1c2',
};

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const ease = t => 0.5 - 0.5 * Math.cos(Math.PI * clamp(t, 0, 1));
const TAU = Math.PI * 2;
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function hash(n) { n = (n ^ 61) ^ (n >>> 16); n = (n + (n << 3)) | 0; n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d); n ^= n >>> 15; return (n >>> 0) / 4294967296; }
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function mix(c1, c2, t) {                      // '#rrggbb' colours -> 'rgb()'
  const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const a = p(c1), b = p(c2);
  return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], clamp(t, 0, 1)))).join(',')})`;
}
function rgba(c, a) { const p = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return `rgba(${p.join(',')},${a})`; }

// ------------------------------------------------------------------ value noise
function noise1(x, seed = 0) {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return lerp(hash(i * 374761 + seed * 668265), hash((i + 1) * 374761 + seed * 668265), u) * 2 - 1;
}
function noise2(x, y, seed = 0) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const h = (a, b) => hash(a * 73856093 ^ b * 19349663 ^ seed * 83492791);
  return lerp(lerp(h(i, j), h(i + 1, j), ux), lerp(h(i, j + 1), h(i + 1, j + 1), ux), uy) * 2 - 1;
}
function fbm1(x, seed = 0, oct = 5) { let s = 0, a = 0.5, f = 1; for (let o = 0; o < oct; o++) { s += a * noise1(x * f, seed + o * 17); a *= 0.5; f *= 2.03; } return s; }

// ------------------------------------------------------------------ brush strokes
// A filled ribbon along a polyline: width follows `wf(t)` (t from 0 to 1 along the stroke) times w.
function ribbon(g, pts, w, wf = t => Math.sin(Math.PI * clamp(t, 0, 1)) ** 0.7) {
  const n = pts.length; if (n < 2) return;
  const L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const ww = w * wf(i / (n - 1)) / 2;
    L.push([pts[i][0] - dy * ww, pts[i][1] + dx * ww]); R.push([pts[i][0] + dy * ww, pts[i][1] - dx * ww]);
  }
  g.beginPath(); g.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < n; i++) g.lineTo(L[i][0], L[i][1]);
  for (let i = n - 1; i >= 0; i--) g.lineTo(R[i][0], R[i][1]);
  g.closePath(); g.fill();
}
function bez(p0, p1, p2, p3, n = 24) {        // points of a cubic Bezier
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    out.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]);
  }
  return out;
}
function quad(p0, p1, p2, n = 20) {
  const out = [];
  for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; out.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]); }
  return out;
}
function polyline(g, pts) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); }

// The cloud-scroll hook of Chu lacquer (云气纹): a spiral that unwinds into a long tapering tail.
function cloudHookPts(x, y, r, turns, dir, tail, ang) {
  const pts = [];
  const N = 60;
  for (let i = 0; i <= N; i++) {               // spiral from the centre outwards
    const t = i / N, th = t * turns * TAU, rr = r * (0.08 + 0.92 * t);
    pts.push([x + dir * Math.cos(th + ang) * rr, y + Math.sin(th + ang) * rr]);
  }
  const last = pts[pts.length - 1], prev = pts[pts.length - 2];
  let dx = last[0] - prev[0], dy = last[1] - prev[1]; const d = Math.hypot(dx, dy); dx /= d; dy /= d;
  const c1 = [last[0] + dx * tail * 0.45, last[1] + dy * tail * 0.45];
  const c2 = [last[0] + dx * tail * 0.6 + dir * tail * 0.5, last[1] + dy * tail * 0.2 + tail * 0.25];
  const end = [last[0] + dir * tail * 1.25, last[1] + tail * 0.18];
  return pts.concat(bez(last, c1, c2, end, 30).slice(1));
}

// ------------------------------------------------------------------ the two grounds, made once
function makeSilk() {
  const c = canvas(W, H), g = c.getContext('2d'), r = rng(31);
  g.fillStyle = C.silk; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 50; k++) {                // uneven ageing
    const x = r() * W, y = r() * H, rad = 150 + r() * 500;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(${120 + r() * 40},${90 + r() * 30},${50},${0.05 + r() * 0.06})`); gr.addColorStop(1, 'rgba(120,90,50,0)');
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  const img = g.getImageData(0, 0, W, H), d = img.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {   // the weave: fine warp and weft
    const i = (y * W + x) * 4;
    const n = (r() - 0.5) * 7 + ((x % 3 === 0) ? -3 : 0) + ((y % 3 === 0) ? -2.5 : 0);
    d[i] += n; d[i + 1] += n; d[i + 2] += n * 0.85;
  }
  g.putImageData(img, 0, 0);
  const v = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.1);
  v.addColorStop(0, 'rgba(60,40,20,0)'); v.addColorStop(1, 'rgba(60,40,20,0.42)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
  return c;
}
function makeLacquer() {
  const c = canvas(W, H), g = c.getContext('2d'), r = rng(47);
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#170a08'); bg.addColorStop(1, '#0c0605');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 36; k++) {
    const x = r() * W, y = r() * H, rad = 200 + r() * 520;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(${70 + r() * 40},${24 + r() * 12},${16},0.10)`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  const img = g.getImageData(0, 0, W, H), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 5; d[i] += n; d[i + 1] += n * 0.8; d[i + 2] += n * 0.7; }
  g.putImageData(img, 0, 0);
  g.strokeStyle = 'rgba(255,220,180,0.025)'; g.lineWidth = 1;   // fine crazing of old lacquer
  for (let k = 0; k < 260; k++) {
    let x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 6; s++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; g.lineTo(x, y); }
    g.stroke();
  }
  const v = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 1.05);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.6)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
  return c;
}
const SILK = makeSilk(), LACQUER = makeLacquer();

// ------------------------------------------------------------------ pictures
const IMG = {}, SOFT = {};
async function loadArt() {
  await Promise.all(Object.entries(ART).map(async ([id, a]) => {
    const im = new Image(); im.src = a.src; await im.decode(); IMG[id] = im;
    const s = canvas(48, Math.max(8, Math.round(48 * a.h / a.w)));
    s.getContext('2d').drawImage(im, 0, 0, s.width, s.height); SOFT[id] = s;
  }));
}
// A picture filling the frame, or, when it is small, mounted in the middle of a silk ground like an album leaf.
// (cx, cy) is the point of the picture at the centre of the frame, z the zoom.
function drawArt(g, id, cx, cy, z, zmax = z) {
  const a = ART[id], im = IMG[id];
  const cover = Math.max(W / a.w, H / a.h);
  g.save(); g.imageSmoothingQuality = 'high';
  if (cover * zmax <= 1.5) {            // fill the frame only when that does not enlarge the picture much
    const s = cover * z, dw = a.w * s, dh = a.h * s;
    const x0 = clamp(W / 2 - cx * dw, W - dw, 0), y0 = clamp(H / 2 - cy * dh, H - dh, 0);
    g.drawImage(im, x0, y0, dw, dh);
  } else {
    g.drawImage(SILK, 0, 0);
    g.fillStyle = 'rgba(40,26,14,0.25)'; g.fillRect(0, 0, W, H);
    const fit = Math.min(W * 0.6 / a.w, H * 0.74 / a.h) * (1 + (z - 1) * 0.3);
    const s = Math.min(fit, 1.6), dw = a.w * s, dh = a.h * s;
    const x0 = W * 0.42 - dw / 2 + (0.5 - cx) * dw * 0.25, y0 = H / 2 - dh / 2 + 20 + (0.5 - cy) * dh * 0.2;
    g.fillStyle = '#e9dcc0'; g.shadowColor = 'rgba(30,18,8,0.5)'; g.shadowBlur = 36; g.shadowOffsetY = 10;
    g.fillRect(x0 - 26, y0 - 26, dw + 52, dh + 52);          // the mount
    g.shadowBlur = 0; g.shadowOffsetY = 0;
    g.drawImage(im, x0, y0, dw, dh);
    g.strokeStyle = 'rgba(90,60,30,0.5)'; g.lineWidth = 2; g.strokeRect(x0 - 26, y0 - 26, dw + 52, dh + 52);
  }
  g.restore();
}

// ------------------------------------------------------------------ type
function vtext(g, str, x, y, size, step, color, font = KAI, weight = 500) {   // one vertical column, its top at y
  g.font = `${weight} ${size}px ${font}`; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
  [...str].forEach((ch, i) => g.fillText(ch, x, y + i * step + size / 2));
}
function seal(g, x, y, w, h, chars, size, alpha = 1) {      // a vermilion seal with the characters cut in white
  g.save(); g.globalAlpha = alpha;
  g.fillStyle = C.red; g.beginPath(); g.roundRect(x, y, w, h, Math.min(w, h) * 0.08); g.fill();
  g.strokeStyle = 'rgba(244,236,220,0.85)'; g.lineWidth = 2.5; g.strokeRect(x + 6, y + 6, w - 12, h - 12);
  const cols = chars.length > 2 && w > h * 0.9 ? 2 : 1;
  const per = Math.ceil(chars.length / cols);
  g.font = `500 ${size}px ${KAI}`; g.fillStyle = 'rgba(244,236,220,0.95)'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let c = 0; c < cols; c++) {
    const part = [...chars].slice(c * per, c * per + per);
    const cx = cols === 1 ? x + w / 2 : x + w * (c === 0 ? 0.72 : 0.28);
    part.forEach((ch, i) => g.fillText(ch, cx, y + h / 2 + (i - (part.length - 1) / 2) * size * 1.05));
  }
  g.restore();
}
