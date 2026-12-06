/* Core engine: palette, helpers, scene timing, KaTeX overlay, background, HUD, subtitles. */
'use strict';
const W = 1920, H = 1080;
const PI = Math.PI, TAU = Math.PI * 2;
const SQ3 = Math.sqrt(3);

const C = {
  gold: '#ffd27a', gold2: '#ffe7b0', amber: '#ffa94d', coral: '#ff7a59', rose: '#ff4f8b', magenta: '#e64dff',
  violet: '#9a7bff', indigo: '#5c6cff', azure: '#3ab4ff', cyan: '#2ee6f0', teal: '#2ef2b0', lime: '#b8f25c',
  white: '#f4f2fb', ink: '#05040d', red: '#ff4d5e',
  dim: 'rgba(215,210,255,0.35)', faint: 'rgba(215,210,255,0.12)',
};
// eight jewel tones for the eight symmetries of the square (e, r, r², r³, s, sr, sr², sr³)
const D4COL = ['#ffe7b0', '#2ee6f0', '#3a8bff', '#9a7bff', '#ff4f8b', '#ffa94d', '#b8f25c', '#2ef2b0'];
const F = {
  serif: '"Cormorant Garamond", "Noto Serif SC", serif',
  sans: 'Inter, "Noto Sans SC", sans-serif',
  zhSerif: '"Noto Serif SC", "Cormorant Garamond", serif',
  zhSans: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
  math: 'KaTeX_Math, "Cambria Math", serif',
  mathR: 'KaTeX_Main, "Cambria Math", serif',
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
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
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
  return '#' + a.map((v, i) => Math.round(lerp(v, b[i], t)).toString(16).padStart(2, '0')).join('');
}
function hsl(h, s = 85, l = 62, a = 1) { return `hsla(${mod(h, 360).toFixed(1)},${s}%,${l}%,${a})`; }
function hslHex(h, s = 0.85, l = 0.62) {
  h = mod(h, 360) / 360; const f = n => { const k = (n + h * 12) % 12; const a = s * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return '#' + [f(0), f(8), f(4)].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
}

// ------------------------------------------------------------------ drawing helpers
function text(ctx, s, x, y, o = {}) {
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
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= a;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, hexA(color, 0.9)); g.addColorStop(0.22, hexA(color, 0.32)); g.addColorStop(0.55, hexA(color, 0.08)); g.addColorStop(1, hexA(color, 0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
}
// glowing jewel: core + halo
function jewel(ctx, x, y, r, color, a = 1) {
  if (a <= 0.002) return;
  halo(ctx, x, y, r * 5, color, 0.55 * a);
  dot(ctx, x, y, r, color, r * 2.5, a);
  dot(ctx, x, y, r * 0.45, '#ffffff', 0, 0.85 * a);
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
  ctx.fillStyle = 'rgba(14,12,34,0.62)'; ctx.beginPath(); roundRect(ctx, x, y, w, h, r); ctx.fill();
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, hexA(color, 0.75)); g.addColorStop(1, hexA(color, 0.18));
  ctx.strokeStyle = g; ctx.lineWidth = 1.5; ctx.beginPath(); roundRect(ctx, x, y, w, h, r); ctx.stroke();
  ctx.restore();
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
// request a formula this frame. o: {alpha, scale, reveal (0..1 left-to-right wipe), blur, color, anchor}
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
  s(i) { return this.L[i] ? this.L[i].s : this.dur; }
  e(i) { return this.L[i] ? this.L[i].e : this.dur; }
  p(a, b) { return clamp((this.t - a) / (b - a)); }
  io(a, b) { return eio(this.p(a, b)); }
  o(a, b) { return eout(this.p(a, b)); }
  fade(a, b = 1e9, d = 0.6) { return sstep(a, a + d, this.t) * (1 - sstep(b, b + d, this.t)); }
}

// ------------------------------------------------------------------ background (tinted per chapter)
const TINT = {
  intro: ['#3b1d7a', '#0d4f7a', '#6b1d5e'], symmetry: ['#0d5a7a', '#1d3b8a', '#0d6b66'], group: ['#5a1d7a', '#7a1d4f', '#2a2a8a'],
  cyclic: ['#7a4a0d', '#6b1d3b', '#3b2a7a'], iso: ['#0d6b4f', '#1d4a7a', '#3b6b1d'], galois: ['#7a1d2a', '#4a0d5a', '#7a4a1d'],
  fields: ['#1d4a8a', '#0d6b7a', '#4a1d7a'], nature: ['#0d6b5a', '#7a5a0d', '#0d3b7a'], cube: ['#7a2a1d', '#1d5a3b', '#1d2a7a'],
  monster: ['#4a0d7a', '#7a3b0d', '#1d0d5a'], secrets: ['#0d7a4a', '#0d4a7a', '#3b0d7a'], outro: ['#3b1d7a', '#7a1d5e', '#0d4f7a'],
  end: ['#3b1d7a', '#7a1d5e', '#0d4f7a'],
};
const BG = (() => {
  const r = mulberry(11);
  const dust = [];
  for (let i = 0; i < 420; i++) dust.push({ x: r() * W, y: r() * H, z: 0.2 + r() * 0.8, s: 0.5 + r() * 1.4, ph: r() * TAU, sp: 0.4 + r() * 1.8, h: r() });
  const vign = document.createElement('canvas'); vign.width = W; vign.height = H;
  const v = vign.getContext('2d');
  const g = v.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 1.02);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.78)');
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
  bg.addColorStop(0, '#120f2c'); bg.addColorStop(0.55, '#090719'); bg.addColorStop(1, '#030209');
  b.fillStyle = bg; b.fillRect(0, 0, W, H);
  return {
    draw(ctx, T, weights, dustAlpha = 1) {
      ctx.drawImage(base, 0, 0);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const spots = [[0.22, 0.28], [0.8, 0.66], [0.52, 0.9]];
      for (const [id, wgt] of weights) {
        const cols = TINT[id] || TINT.intro;
        spots.forEach(([bx, by], i) => {
          const x = W * bx + Math.sin(T * 0.031 + i * 2.1) * 140, y = H * by + Math.cos(T * 0.027 + i * 1.3) * 90;
          const rr = 760 + 90 * Math.sin(T * 0.05 + i);
          const gg = ctx.createRadialGradient(x, y, 0, x, y, rr);
          gg.addColorStop(0, hexA(cols[i], 0.42 * wgt)); gg.addColorStop(0.5, hexA(cols[i], 0.13 * wgt)); gg.addColorStop(1, hexA(cols[i], 0));
          ctx.fillStyle = gg; ctx.fillRect(x - rr, y - rr, 2 * rr, 2 * rr);
        });
      }
      ctx.restore();
      if (dustAlpha > 0.01) {
        ctx.save();
        for (const s of dust) {
          const x = mod(s.x - T * 5 * s.z, W), y = mod(s.y - T * 2.2 * s.z, H);
          const tw = 0.5 + 0.5 * Math.sin(T * s.sp + s.ph);
          ctx.globalAlpha = dustAlpha * s.z * tw * 0.75;
          ctx.fillStyle = s.h < 0.15 ? '#ffd9a0' : s.h < 0.3 ? '#bfe9ff' : '#e6e2ff';
          ctx.fillRect(x, y, s.s * s.z * 1.5, s.s * s.z * 1.5);
        }
        ctx.restore();
      }
    },
    vignette(ctx) { ctx.drawImage(vign, 0, 0); },
    grain(ctx, T) {
      const gr = grains[Math.floor(T * 30) % 4];
      ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.065;
      const ox = Math.floor((T * 997) % 256), oy = Math.floor((T * 613) % 256);
      ctx.translate(-ox, -oy);
      for (let x = 0; x < W + 256; x += 256) for (let y = 0; y < H + 256; y += 256) ctx.drawImage(gr, x, y);
      ctx.restore();
    },
  };
})();

// ------------------------------------------------------------------ HUD: chapter card, era tag, chapter ring (Z10)
const HUD = (() => {
  const chapters = TIMELINE.scenes.filter(s => s.chapter);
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
      // chapter ring: ten chapters as the cyclic group Z10
      const first = chapters[0], last = chapters[chapters.length - 1];
      const ra = sstep(first.start + 0.4, first.start + 1.6, T) * (1 - sstep(last.end - 1.0, last.end - 0.2, T));
      if (ra > 0) {
        const cx = 1812, cy = 108, R = 34;
        let cur = -1, prog = 0;
        chapters.forEach((c, i) => { if (T >= c.start) { cur = i; prog = clamp((T - c.start) / (c.end - c.start)); } });
        ctx.save(); ctx.globalAlpha = ra;
        ctx.strokeStyle = 'rgba(215,210,255,0.18)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
        const ang = i => -PI / 2 + i * TAU / 10;
        if (cur >= 0) {
          const a1 = ang(cur) + prog * TAU / 10;
          const g = ctx.createConicGradient(-PI / 2, cx, cy);
          g.addColorStop(0, C.gold); g.addColorStop(0.5, C.rose); g.addColorStop(1, C.violet);
          ctx.strokeStyle = g; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(cx, cy, R, -PI / 2, a1); ctx.stroke();
        }
        for (let i = 0; i < 10; i++) {
          const x = cx + R * Math.cos(ang(i)), y = cy + R * Math.sin(ang(i));
          if (i === cur) jewel(ctx, x, y, 4.2, C.gold2, 1);
          else dot(ctx, x, y, 2.6, i < cur ? C.gold : 'rgba(215,210,255,0.45)', 0, 1);
        }
        ctx.restore();
        if (cur >= 0) text(ctx, chapters[cur].chapter.num, cx, cy + 1, { size: 20, font: F.serif, weight: 600, color: C.gold2, alpha: ra * 0.95 });
      }
    },
  };
})();

// ------------------------------------------------------------------ subtitles (chunks from the timeline)
const SUBS = (() => {
  const enEl = document.querySelector('#subs .en'), zhEl = document.querySelector('#subs .zh');
  const box = document.getElementById('subs');
  const cues = [];
  TIMELINE.scenes.forEach(sc => sc.lines.forEach(l => l.chunks.forEach((c, k) => cues.push({ s: c.s, e: c.e, en: c.en, zh: c.zh, line: l.n }))));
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
