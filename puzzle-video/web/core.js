/* Core engine: palette, helpers, scene timing, background, HUD, subtitles. */
'use strict';
const W = 1920, H = 1080;
const PI = Math.PI, TAU = Math.PI * 2;

const C = {
  gold: '#ffd27a', gold2: '#ffe7b0', amber: '#ffa94d', coral: '#ff7a59', rose: '#ff5d8f',
  violet: '#9a7bff', azure: '#3ab4ff', cyan: '#4fe3f0', teal: '#2ef2b0', lime: '#b8f25c',
  white: '#f4f2fb', ink: '#05040d', dim: 'rgba(220,216,255,0.42)', faint: 'rgba(220,216,255,0.14)',
};
const F = {
  serif: '"Cormorant Garamond", "Noto Serif SC", serif',
  sans: 'Inter, "Noto Sans SC", sans-serif',
  zhSerif: '"Noto Serif SC", "Cormorant Garamond", serif',
  zhSans: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
};

// ------------------------------------------------------------------ math helpers
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const eio = t => (t = clamp(t), t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eout = t => (t = clamp(t), 1 - Math.pow(1 - t, 3));
const eback = t => { t = clamp(t); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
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
function hexRGB(hex) { const n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function hexA(hex, a) { const [r, g, b] = hexRGB(hex); return `rgba(${r},${g},${b},${a})`; }
function mixHex(h1, h2, t) { const a = hexRGB(h1), b = hexRGB(h2); return '#' + a.map((v, i) => Math.round(lerp(v, b[i], t)).toString(16).padStart(2, '0')).join(''); }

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
  ctx.fillText(s, x, y);
  ctx.restore();
}
function measure(ctx, s, o = {}) {
  ctx.save();
  ctx.font = `${o.italic ? 'italic ' : ''}${o.weight || 400} ${o.size || 32}px ${o.font || F.serif}`;
  if (o.ls) ctx.letterSpacing = o.ls + 'px';
  const w = ctx.measureText(s).width; ctx.restore(); return w;
}
function dot(ctx, x, y, r, color, glow = 0, alpha = 1) {
  if (alpha <= 0.002 || r <= 0) return;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = color;
  if (glow) { ctx.shadowColor = color; ctx.shadowBlur = glow; }
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
function halo(ctx, x, y, r, color, a = 1) {
  if (a <= 0.002 || r <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= a;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, hexA(color, 0.9)); g.addColorStop(0.22, hexA(color, 0.32)); g.addColorStop(0.55, hexA(color, 0.08)); g.addColorStop(1, hexA(color, 0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
// frosted glass card
function card(ctx, x, y, w, h, color, a = 1, r = 18) {
  if (a <= 0.002) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = 'rgba(16,14,36,0.66)'; ctx.beginPath(); roundRect(ctx, x, y, w, h, r); ctx.fill();
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, hexA(color, 0.7)); g.addColorStop(1, hexA(color, 0.14));
  ctx.strokeStyle = g; ctx.lineWidth = 1.5; ctx.beginPath(); roundRect(ctx, x, y, w, h, r); ctx.stroke();
  ctx.restore();
}
let SCENE_ALPHA = 1;

// ------------------------------------------------------------------ scene timing helper
const norm = w => w.toLowerCase().replace(/[^a-z0-9]/g, '');
class SceneTime {
  constructor(sc) {
    this.id = sc.id; this.start = sc.start; this.end = sc.end; this.dur = sc.end - sc.start;
    this.L = sc.lines.map(l => ({
      s: l.start - sc.start, e: l.end - sc.start, raw: l.words,
      words: l.words.map(w => ({ w: norm(w.w), t: w.t - sc.start })),
    }));
    this.t = 0;
  }
  // local time of word (k-th occurrence) in line i
  w(i, word, k = 0) {
    const L = this.L[i]; if (!L) { (window.MISSES = window.MISSES || new Set()).add(this.id + ':' + i); return 0; }
    const n = norm(word); let c = 0;
    for (const x of L.words) if (x.w === n || (n.length > 2 && x.w.startsWith(n))) { if (c === k) return x.t; c++; }
    (window.MISSES = window.MISSES || new Set()).add(this.id + ':' + i + ':' + word);
    return L.s;
  }
  // times of the spoken move letters in line i (single-letter words R U F L B D), in order
  cues(i, from = 0) {
    const L = this.L[i]; if (!L) return [];
    return L.words.filter(x => /^[rufbld]$/.test(x.w) && x.t >= from).map(x => x.t);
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
  intro: ['#3a1d78', '#0d4f7a', '#6b1d5e'], basics: ['#1d3b8a', '#0d6b66', '#4a1d7a'],
  cross: ['#2a4a8a', '#0d5a6b', '#3b2a7a'], corners: ['#4a2a8a', '#0d4a7a', '#2a5a5a'], middle: ['#0d5a6b', '#3b2a7a', '#1d4a8a'],
  ycross: ['#7a5a0d', '#4a1d6b', '#0d4a6b'], yedges: ['#7a4a0d', '#3b1d6b', '#1d4a6b'], cplace: ['#6b4a0d', '#1d3b7a', '#4a1d5a'],
  twist: ['#7a3b1d', '#3b1d7a', '#0d5a6b'], pyra: ['#0d6b4f', '#1d3b8a', '#5a1d4a'], mega: ['#6b1d5e', '#1d3b8a', '#0d6b5a'],
  outro: ['#3a1d78', '#7a1d5e', '#0d4f7a'], end: ['#3a1d78', '#7a1d5e', '#0d4f7a'],
};
const BG = (() => {
  const r = mulberry(17);
  const dust = [];
  for (let i = 0; i < 260; i++) dust.push({ x: r() * W, y: r() * H, z: 0.2 + r() * 0.8, s: 0.5 + r() * 1.3, ph: r() * TAU, sp: 0.4 + r() * 1.6, h: r() });
  const vign = document.createElement('canvas'); vign.width = W; vign.height = H;
  const v = vign.getContext('2d');
  const g = v.createRadialGradient(W / 2, H / 2, H * 0.34, W / 2, H / 2, H * 1.05);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.72)');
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
  const bg = b.createRadialGradient(W * 0.42, H * 0.46, 0, W * 0.42, H * 0.46, W * 0.66);
  bg.addColorStop(0, '#16133a'); bg.addColorStop(0.55, '#0a0820'); bg.addColorStop(1, '#03020a');
  b.fillStyle = bg; b.fillRect(0, 0, W, H);
  return {
    draw(ctx, T, weights) {
      ctx.drawImage(base, 0, 0);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const spots = [[0.2, 0.26], [0.82, 0.7], [0.5, 0.94]];
      for (const [id, wgt] of weights) {
        const cols = TINT[id] || TINT.intro;
        spots.forEach(([bx, by], i) => {
          const x = W * bx + Math.sin(T * 0.031 + i * 2.1) * 140, y = H * by + Math.cos(T * 0.027 + i * 1.3) * 90;
          const rr = 760 + 90 * Math.sin(T * 0.05 + i);
          const gg = ctx.createRadialGradient(x, y, 0, x, y, rr);
          gg.addColorStop(0, hexA(cols[i], 0.36 * wgt)); gg.addColorStop(0.5, hexA(cols[i], 0.11 * wgt)); gg.addColorStop(1, hexA(cols[i], 0));
          ctx.fillStyle = gg; ctx.fillRect(x - rr, y - rr, 2 * rr, 2 * rr);
        });
      }
      ctx.restore();
      ctx.save();
      for (const s of dust) {
        const x = mod(s.x - T * 5 * s.z, W), y = mod(s.y - T * 2.2 * s.z, H);
        const tw = 0.5 + 0.5 * Math.sin(T * s.sp + s.ph);
        ctx.globalAlpha = s.z * tw * 0.55;
        ctx.fillStyle = s.h < 0.15 ? '#ffd9a0' : s.h < 0.3 ? '#bfe9ff' : '#e6e2ff';
        ctx.fillRect(x, y, s.s * s.z * 1.5, s.s * s.z * 1.5);
      }
      ctx.restore();
    },
    vignette(ctx) { ctx.drawImage(vign, 0, 0); },
    grain(ctx, T) {
      const gr = grains[Math.floor(T * 30) % 4];
      ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.05;
      const ox = Math.floor((T * 997) % 256), oy = Math.floor((T * 613) % 256);
      ctx.translate(-ox, -oy);
      for (let x = 0; x < W + 256; x += 256) for (let y = 0; y < H + 256; y += 256) ctx.drawImage(gr, x, y);
      ctx.restore();
    },
  };
})();

// ------------------------------------------------------------------ HUD: chapter card and the 3x3 step tracker
const CUBE_STEPS = ['cross', 'corners', 'middle', 'ycross', 'yedges', 'cplace', 'twist'];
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
          const x = 92, y = 86;
          const step = CUBE_STEPS.indexOf(sc.id);
          const kicker = step >= 0 ? `CHAPTER ${sc.chapter.num}  ·  3×3 STEP ${step + 1} OF 7` : `CHAPTER ${sc.chapter.num}`;
          const lw = 54 * eout((lt - 0.15) / 1.1);
          ctx.save(); ctx.globalAlpha = a;
          const gr = ctx.createLinearGradient(x, 0, x + lw, 0); gr.addColorStop(0, C.gold); gr.addColorStop(1, hexA(C.cyan, 0.9));
          ctx.strokeStyle = gr; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y + 30); ctx.lineTo(x + lw, y + 30); ctx.stroke();
          ctx.restore();
          text(ctx, kicker, x, y, { size: 17, font: F.sans, weight: 600, color: C.gold, align: 'left', ls: 3 + 3 * (1 - eout(lt / 1.3)), alpha: a });
          text(ctx, sc.chapter.en, x, y + 68, { size: 46, font: F.serif, weight: 500, color: C.white, align: 'left', alpha: a, ls: 1 });
          const w = measure(ctx, sc.chapter.en, { size: 46, font: F.serif, weight: 500, ls: 1 });
          text(ctx, sc.chapter.zh, x + w + 18, y + 71, { size: 31, font: F.zhSerif, weight: 500, color: C.gold2, align: 'left', alpha: a * 0.92 });
        }
      }
      // step tracker for the seven 3x3 steps (top right)
      const first = TIMELINE.scenes.find(s => s.id === 'cross'), last = TIMELINE.scenes.find(s => s.id === 'twist');
      const ra = sstep(first.start + 0.4, first.start + 1.6, T) * (1 - sstep(last.end - 1.2, last.end - 0.2, T));
      if (ra > 0) {
        const cur = CUBE_STEPS.indexOf(sc.id);
        const x0 = 1520, y = 96, gap = 46;
        ctx.save(); ctx.globalAlpha = ra;
        ctx.strokeStyle = 'rgba(220,216,255,0.2)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + gap * 6, y); ctx.stroke();
        if (cur > 0) { ctx.strokeStyle = C.gold; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + gap * cur, y); ctx.stroke(); }
        ctx.restore();
        for (let i = 0; i < 7; i++) {
          const x = x0 + gap * i;
          if (i === cur) { halo(ctx, x, y, 34, C.gold, 0.5 * ra); dot(ctx, x, y, 9, C.gold2, 12, ra); text(ctx, String(i + 1), x, y + 1, { size: 13, font: F.sans, weight: 700, color: '#1a1206', alpha: ra }); }
          else { dot(ctx, x, y, 6.5, i < cur ? C.gold : 'rgba(220,216,255,0.35)', 0, ra); }
        }
        text(ctx, '3×3 · BEGINNER METHOD', x0 + gap * 3, y + 32, { size: 13, font: F.sans, weight: 600, color: 'rgba(220,216,255,0.55)', ls: 2.5, alpha: ra });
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
