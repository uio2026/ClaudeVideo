/* Scenes: opening, I The First Light, II Forge of Stars. */
'use strict';

// ------------------------------------------------------------------ shared: ejecta particles from an explosion
const EJECTA = (() => {
  const r = mulberry(1054);
  const cols = ['#ff9a6a', '#ffd27a', '#9fd8ff', '#c9a6ff', '#ff6a8a', '#ffffff'];
  return Array.from({ length: 520 }, () => ({ a: r() * TAU, v: 0.25 + Math.pow(r(), 0.7) * 0.9, c: cols[Math.floor(r() * cols.length)], s: 0.5 + r() * 1.2, ph: r() * TAU }));
})();
function drawEjecta(ctx, cx, cy, R, u, a, t, o = {}) {
  if (a <= 0.002 || u <= 0) return;
  const k = eexp(u);
  lighter(ctx, () => {
    for (const p of EJECTA) {
      const d = R * p.v * k;
      const wob = 1 + 0.06 * Math.sin(p.a * 7 + t * 0.4);
      const x = cx + Math.cos(p.a) * d * wob, y = cy + Math.sin(p.a) * d * wob * (o.squash ?? 1);
      const tail = R * p.v * 0.06 * (1 - k);
      spark(ctx, x, y, 3 + 4 * p.s, p.c, a * (0.75 - 0.35 * k) * (0.7 + 0.3 * Math.sin(t * 3 + p.ph)));
      if (tail > 1) spark(ctx, x - Math.cos(p.a) * tail, y - Math.sin(p.a) * tail, 2 + 2 * p.s, p.c, a * 0.3);
    }
  });
}

// ------------------------------------------------------------------ title
function drawTitle(ctx, x, y, a, t, ls = 0, o = {}) {
  if (a <= 0.002) return;
  const size = o.size || 92;
  text(ctx, 'From Stardust to Thought', x, y, { size, font: F.serif, weight: 500, color: '#fbf6ea', alpha: a, ls: 1 + 10 * (1 - eout(ls)), glow: 26, glowColor: hexA(C.gold, 0.55) });
  const w = 420 * eout(ls);
  ctx.save(); ctx.globalAlpha = a;
  const g = ctx.createLinearGradient(x - w, 0, x + w, 0);
  g.addColorStop(0, 'rgba(255,210,122,0)'); g.addColorStop(0.5, 'rgba(255,231,176,0.9)'); g.addColorStop(1, 'rgba(255,210,122,0)');
  ctx.strokeStyle = g; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x - w, y + size * 0.62); ctx.lineTo(x + w, y + size * 0.62); ctx.stroke();
  ctx.restore();
  text(ctx, '从星尘到思想', x, y + size * 1.12, { size: size * 0.5, font: F.zhSerif, weight: 500, color: C.gold2, alpha: a * 0.95, ls: 6 + 8 * (1 - eout(ls)) });
}

// ================================================================== OPENING
SCENES.intro = {
  stars(S) { return 1; },
  draw(ctx, S) {
    const t = S.t, L = (i, w, k) => S.w(i, w, k);
    const tIron = L(0, 'iron'), tDeath = L(0, 'death'), tLong = L(0, 'long'), tSun = L(0, 'sun');
    const tCarbon = L(1, 'carbon'), tOxy = L(1, 'oxygen'), tCook = L(1, 'cooked');
    const tStory = L(2, 'story'), tStar = L(2, 'stardust'), tThink = L(2, 'think');
    const cx = 960, cy = 470;
    // ---- a dying red giant, then the supernova
    const boom = tDeath + 0.25;
    const preA = 1 - sstep(boom - 0.05, boom + 0.15, t);
    if (preA > 0) {
      const R = lerp(46, 92, eio(S.p(0, boom))) * (1 - 0.65 * ein(S.p(boom - 0.45, boom)));
      GL.sun(ctx, { cx, cy, R, time: t, tint: '#ff7a3a', corona: 1.4, bright: 1.1 + 0.8 * S.p(boom - 0.5, boom), alpha: preA * S.o(0.3, 2.0), seed: 3 });
    }
    const shellA = S.o(boom, boom + 0.6) * (1 - S.io(tStory, tThink));
    if (shellA > 0) {
      const u = S.p(boom, boom + 9);
      GL.nebula(ctx, { mode: 2, cx, cy, scale: 300, R: lerp(0.08, 1.25, eout(u)), time: t, c1: '#ff6a5a', c2: '#5a8cff', c3: '#ffe7b0',
        dens: 1, bright: 1.4 - 0.5 * u, clear: 1 - S.p(boom, boom + 3), alpha: shellA, seed: 5, comp: 'lighter' });
      drawEjecta(ctx, cx, cy, 760, S.p(boom, boom + 14), shellA, t);
    }
    const fl = S.p(boom - 0.05, boom + 0.05) * (1 - S.o(boom + 0.05, boom + 1.6));
    if (fl > 0) { halo(ctx, cx, cy, 1700, '#ffffff', fl); halo(ctx, cx, cy, 500, '#fff4e0', fl); }
    // ---- the elements: iron, carbon, oxygen
    const tiles = [
      [tIron, 1500, 340, 'Fe', 26, 'Iron', '铁', '#ff8a5c'],
      [tCarbon, 420, 330, 'C', 6, 'Carbon', '碳', '#9fd8ff'],
      [tOxy, 440, 630, 'O', 8, 'Oxygen', '氧', '#7cf0c8'],
    ];
    for (const [tt, x, y, sym, num, nm, zh, col] of tiles) {
      const a = S.o(tt - 0.2, tt + 0.6) * (1 - S.io(tStory - 0.3, tStar));
      const fy = Math.sin(t * 0.6 + num) * 8;
      elementTile(ctx, x, y + fy, 150 * (0.9 + 0.1 * eback(S.p(tt - 0.2, tt + 0.6))), sym, num, nm, col, a, zh);
    }
    // a line of iron from the tile toward the remnant: "forged in the death of a star"
    const link = S.fade(tLong, tCarbon + 0.5, 0.6);
    if (link > 0) glowStroke(ctx, c => { c.setLineDash([4, 10]); c.moveTo(1420, 360); c.quadraticCurveTo(1200, 300, cx + 120, cy - 60); }, '#ff8a5c', 1.6, 8, link * 0.7);
    // ---- stardust gathers into a thinking head
    const hA = S.o(tStory - 0.6, tStory + 0.6);
    if (hA > 0) {
      const move = S.io(tThink + 0.05, tThink + 1.25);
      const hx = lerp(cx, 540, move), hy = lerp(cy + 10, 470, move), hs = lerp(600, 560, move);
      HEAD.draw(ctx, hx, hy, hs, hA, t, { gather: S.io(tStory - 0.6, tThink - 0.1), glow: S.o(tThink - 0.1, tThink + 0.4) * (0.7 + 0.3 * Math.sin(t * 2)), neurons: S.o(tThink, tThink + 1.2) });
      const burst = S.p(tThink - 0.05, tThink + 1.4);
      if (burst > 0 && burst < 1) {
        const bx = hx + HEAD.brain[0] * hs, by = hy + HEAD.brain[1] * hs;
        glowStroke(ctx, c => c.arc(bx, by, 30 + 420 * eout(burst), 0, TAU), C.gold2, 2.5 * (1 - burst), 18, 1 - burst);
      }
    }
    // ---- the title
    const ta = S.o(tThink + 1.15, tThink + 2.5);
    drawTitle(ctx, 1320, 440, ta, t, S.p(tThink + 1.15, tThink + 3.7), { size: 84 });
  },
};

// ================================================================== I · THE FIRST LIGHT
// nucleons for big-bang nucleosynthesis: 5 groups of 16 -> 12 free protons + one helium-4 each (75% / 25% by mass)
const BBN = (() => {
  const r = mulberry(1948);
  const parts = [];
  const cells = [[-430, -120], [-140, 60], [170, -110], [440, 70], [10, -230]];
  cells.forEach(([gx, gy], gi) => {
    for (let k = 0; k < 16; k++) {
      const isHe = k < 4, isP = isHe ? k < 2 : true;
      const start = [gx + gauss(r) * 160, gy + gauss(r) * 110];
      let end;
      if (isHe) { const ang = k * PI / 2 + 0.4; end = [gx + Math.cos(ang) * 13, gy + Math.sin(ang) * 13]; }
      else { const a = r() * TAU, d = 60 + r() * 150; end = [gx + Math.cos(a) * d * 1.4, gy + Math.sin(a) * d]; }
      parts.push({ p: isP, he: isHe, g: gi, start, end, ph: r() * TAU, f: 0.6 + r() * 0.8 });
    }
  });
  // a few unbound neutrons? no: in this picture every neutron ends up in helium
  return parts;
})();
function nucleus(ctx, x, y, np, nn, s, a, t) {
  if (a <= 0.002) return;
  const n = np + nn, pts = [];
  const r = mulberry(np * 31 + nn);
  for (let i = 0; i < n; i++) { const ang = i * 2.39996, d = Math.sqrt(i + 0.5) * s * 0.62; pts.push([Math.cos(ang) * d, Math.sin(ang) * d, i]); }
  const order = pts.map((p, i) => [p, r()]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  halo(ctx, x, y, s * 4.5, n > 1 ? C.gold : C.coral, a * 0.4);
  order.forEach(([px, py], i) => {
    const isP = i < np;
    const wob = Math.sin(t * 3 + i) * 0.6;
    ball(ctx, x + px + wob, y + py, s * 0.7, isP ? '#ff5f5f' : '#8fa6c8', a, isP ? '+' : '');
  });
}
function ball(ctx, x, y, r, col, a, sign = '') {
  if (a <= 0.002) return;
  ctx.save(); ctx.globalAlpha *= a;
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
  g.addColorStop(0, mixHex(col, '#ffffff', 0.55)); g.addColorStop(0.6, col); g.addColorStop(1, mixHex(col, '#000000', 0.45));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.restore();
  if (sign) text(ctx, sign, x, y + 1, { size: r * 1.2, font: F.sans, weight: 600, color: 'rgba(255,255,255,0.9)', alpha: a });
}
// photons random-walking in the plasma fog
const PHOTONS = (() => {
  const r = mulberry(380);
  return Array.from({ length: 46 }, () => {
    const pts = [[200 + r() * 1520, 150 + r() * 700]];
    for (let k = 0; k < 40; k++) { const a = r() * TAU, d = 20 + r() * 50; const p = pts[pts.length - 1]; pts.push([p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d]); }
    return { pts, sp: 6 + r() * 6, ph: r() * 40, dir: r() * TAU, v: 600 + r() * 500 };
  });
})();
const ELECTRONS = (() => { const r = mulberry(13); return Array.from({ length: 160 }, () => ({ x: r() * W, y: r() * H, ph: r() * TAU, n: r() })); })();

SCENES.bang = {
  stars(S) { return 0.15 * S.p(S.w(0, 'thirteen'), S.w(0, 'thirteen') + 1) * (1 - S.p(S.w(0, 'fireball') - 0.2, S.w(0, 'fireball'))); },
  setup() {},
  draw(ctx, S) {
    const t = S.t, L = (i, w, k) => S.w(i, w, k);
    const tThir = L(0, 'thirteen'), tFire = L(0, 'fireball'), tHot = L(0, 'hotter');
    const tSpace = L(1, 'space'), tStretch = L(1, 'stretch'), tWithin = L(1, 'within'), tNuc = L(1, 'nuclei'), tHyd = L(1, 'hydrogen'), tHel = L(1, 'helium'), tLith = L(1, 'lithium');
    const tFor = L(2, 'for'), tTrap = L(2, 'trapped'), tThen = L(2, 'then'), tClear = L(2, 'cleared'), tFree = L(2, 'free');
    const tSee = L(3, 'see'), tStretched = L(3, 'stretched'), tMicro = L(3, 'microwave'), tSky = L(3, 'sky');
    const cx = 960, cy = 480;
    // ---- a point of light, then the fireball
    const pin = S.o(0.6, tThir + 0.4) * (1 - S.p(tFire, tFire + 0.3));
    if (pin > 0) { halo(ctx, cx, cy, 60 + 40 * Math.sin(t * 6), '#ffffff', pin); halo(ctx, cx, cy, 260, C.gold, pin * 0.4); }
    const fireA = S.o(tFire - 0.05, tFire + 0.3) * (1 - S.io(tWithin - 0.4, tWithin + 1.2));
    if (fireA > 0) {
      const u = S.p(tFire, tFire + 3.5);
      const stretch = S.io(tSpace, tWithin + 1.2);
      GL.nebula(ctx, { mode: 1, cx, cy, scale: 1, R: lerp(30, 760, eout(u)) * (1 + 1.2 * stretch), time: t, bright: lerp(1.6, 1.05, u) - 0.35 * stretch, alpha: fireA, seed: 1 });
    }
    const flash = S.p(tFire - 0.05, tFire + 0.05) * (1 - S.o(tFire + 0.05, tFire + 1.4));
    if (flash > 0) halo(ctx, cx, cy, 2200, '#ffffff', flash * 1.2);
    // ---- space stretches: a comoving grid
    const gridA = S.fade(tSpace - 0.3, tHyd + 0.2, 0.8) * 0.8;
    if (gridA > 0) {
      const sc = 26 * Math.exp(2.0 * S.io(tSpace - 0.3, tWithin + 1.5));
      ctx.save(); ctx.globalAlpha = gridA; ctx.strokeStyle = 'rgba(120,200,255,0.35)'; ctx.lineWidth = 1;
      const n = Math.ceil(1100 / sc);
      ctx.beginPath();
      for (let i = -n; i <= n; i++) { ctx.moveTo(cx + i * sc, 0); ctx.lineTo(cx + i * sc, H); ctx.moveTo(0, cy + i * sc); ctx.lineTo(W, cy + i * sc); }
      ctx.stroke(); ctx.restore();
      // matter riding the grid
      lighter(ctx, () => {
        const r = mulberry(42);
        for (let k = 0; k < 160; k++) {
          const gx = (r() - 0.5) * 36, gy = (r() - 0.5) * 24;
          spark(ctx, cx + gx * sc, cy + gy * sc, 5 + 3 * r(), r() < 0.5 ? '#ffd9a0' : '#bfe0ff', gridA * 0.8);
        }
      });
    }
    // ---- the clock: 0 s -> 20 minutes
    const clkA = S.fade(tWithin - 0.2, tHyd - 0.2, 0.5);
    if (clkA > 0) {
      const sec = 1200 * eio(S.p(tWithin, tNuc + 0.3));
      const str = sec < 60 ? `${sec.toFixed(0)} s` : `${Math.floor(sec / 60)} min ${String(Math.floor(sec % 60)).padStart(2, '0')} s`;
      text(ctx, str, cx, 196, { size: 64, font: F.serif, weight: 500, color: C.gold2, alpha: clkA, glow: 18, glowColor: C.gold });
      text(ctx, 'after the beginning · 宇宙诞生之后', cx, 250, { size: 22, font: F.sans, weight: 400, color: 'rgba(240,238,255,0.75)', alpha: clkA, ls: 1 });
    }
    // ---- nucleosynthesis
    const nucA = S.fade(tWithin + 0.3, tFor - 0.4, 0.8);
    if (nucA > 0) {
      const fuse = S.io(tNuc - 1.2, tNuc + 0.8);
      const move = S.io(tHyd - 0.3, tHyd + 1.0);
      for (const q of BBN) {
        const jx = Math.sin(t * q.f * 2 + q.ph) * 14 * (1 - fuse), jy = Math.cos(t * q.f * 1.7 + q.ph) * 14 * (1 - fuse);
        let x = lerp(q.start[0], q.end[0], fuse) + jx, y = lerp(q.start[1], q.end[1], fuse) + jy;
        x = cx + x * 0.92 * (1 - 0.3 * move); y = 560 + y * 0.85 * (1 - 0.3 * move) - 150 * move;
        ball(ctx, x, y, 11, q.p ? '#ff5f5f' : '#8fa6c8', nucA * (1 - 0.5 * move));
        if (q.he && fuse > 0.95) halo(ctx, x, y, 40, C.gold, nucA * 0.25 * (1 - move));
      }
      const info = [[tHyd, 1, 0, 'Hydrogen', '氢', '≈ 75%'], [tHel, 2, 2, 'Helium', '氦', '≈ 25%'], [tLith, 3, 4, 'Lithium', '锂', 'trace · 微量']];
      info.forEach(([tt, np, nn, en, zh, pct], i) => {
        const a = S.o(tt - 0.2, tt + 0.5) * nucA;
        const x = cx + (i - 1) * 380, y = 640;
        nucleus(ctx, x, y, np, nn, 20, a, t);
        text(ctx, en, x, y + 82, { size: 34, font: F.serif, weight: 500, color: C.white, alpha: a });
        text(ctx, zh + '  ' + pct, x, y + 120, { size: 22, font: F.zhSans, color: 'rgba(255,217,143,0.92)', alpha: a });
      });
      text(ctx, 'by mass · 按质量计', cx, 820, { size: 18, font: F.sans, color: 'rgba(230,225,255,0.55)', alpha: S.o(tHel, tHel + 0.6) * nucA, ls: 1 });
    }
    // ---- the glowing fog, photons trapped, then set free
    const fogIn = 0.35 * S.o(tWithin - 0.6, tWithin + 1.0) + 0.65 * S.o(tFor - 0.6, tFor + 0.8), fogOut = S.io(tClear - 0.2, tClear + 1.6);
    const fogA = fogIn * (1 - fogOut);
    if (fogIn > 0 && fogOut < 1) {
      GL.nebula(ctx, { mode: 3, cx, cy, scale: 520, time: t, c1: '#ff7a2a', c2: '#ffb347', c3: '#fff0c8', dens: 0.85 * (1 - fogOut), bright: 0.85, alpha: fogIn * (1 - fogOut * 0.9), seed: 7 });
    }
    const pa = S.o(tFor - 0.6, tFor + 0.8) * (1 - S.p(tClear - 0.2, tClear + 0.6));
    if (pa > 0) {
      lighter(ctx, () => {
        for (const ph of PHOTONS) {
          const u = mod(t * ph.sp + ph.ph, 40);
          const i = Math.floor(u), f = u - i;
          ctx.globalAlpha = pa * 0.5; ctx.strokeStyle = '#fff6d8'; ctx.lineWidth = 1.6;
          ctx.beginPath();
          const i0 = Math.max(0, i - 3);
          ctx.moveTo(ph.pts[i0][0], ph.pts[i0][1]);
          for (let k = i0 + 1; k <= i; k++) ctx.lineTo(ph.pts[k][0], ph.pts[k][1]);
          const p = ph.pts[i], q = ph.pts[i + 1];
          const hx = lerp(p[0], q[0], f), hy = lerp(p[1], q[1], f);
          ctx.lineTo(hx, hy); ctx.stroke();
          spark(ctx, hx, hy, 9, '#fff6d8', pa);
        }
        for (const e of ELECTRONS) spark(ctx, e.x + Math.sin(t * 2 + e.ph) * 6, e.y + Math.cos(t * 1.7 + e.ph) * 6, 4, '#6fb8ff', pa * 0.8);
      });
    }
    // atoms form (electrons captured) and light streams free in straight lines
    const freeA = S.fade(tClear - 0.1, tSee + 1.2, 0.6);
    if (freeA > 0) {
      const u0 = Math.max(0, t - tClear + 0.3);
      lighter(ctx, () => {
        const r = mulberry(1965);
        for (let k = 0; k < 150; k++) {
          const px = r() * W, py = r() * H, dir = r() * TAU, v = 0.35 + r() * 0.4, ph = r();
          const u = mod(u0 * v + ph, 1);
          const d = (u - 0.5) * 1800;
          const x = px + Math.cos(dir) * d, y = py + Math.sin(dir) * d;
          const tl = 220;
          const x0 = x - Math.cos(dir) * tl, y0 = y - Math.sin(dir) * tl;
          const g = ctx.createLinearGradient(x0, y0, x, y);
          g.addColorStop(0, 'rgba(255,240,205,0)'); g.addColorStop(1, 'rgba(255,240,205,0.85)');
          const fa = freeA * Math.sin(PI * u);
          ctx.globalAlpha = fa; ctx.strokeStyle = g; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
          spark(ctx, x, y, 8, '#fff0d0', fa);
        }
        const cap = S.o(tClear - 0.2, tClear + 1.0);
        for (const e of ELECTRONS) {
          if (e.n > 0.55) continue;
          const x = e.x, y = e.y;
          ctx.globalAlpha = freeA * cap * 0.5; ctx.strokeStyle = '#6fb8ff'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(x, y, 9, 0, TAU); ctx.stroke();
          spark(ctx, x + 9 * Math.cos(t * 4 + e.ph), y + 9 * Math.sin(t * 4 + e.ph), 4, '#9fd8ff', freeA * cap);
          spark(ctx, x, y, 4, '#ff7a7a', freeA * cap);
        }
      });
    }
    const yrsA = S.fade(tFor - 0.2, tClear + 0.4, 0.6);
    if (yrsA > 0) {
      const yrs = 380000 * eio(S.p(tFor, tTrap + 1.5));
      text(ctx, fmtInt(yrs) + ' years', cx, 200, { size: 60, font: F.serif, weight: 500, color: '#fff3dc', alpha: yrsA, glow: 20, glowColor: C.amber });
      text(ctx, Math.round(yrs / 10000) + ' 万年', cx, 254, { size: 26, font: F.zhSans, color: 'rgba(255,217,143,0.9)', alpha: yrsA });
    }
    // ---- the cosmic microwave background
    const cmbA = S.o(tSee - 0.6, tSee + 0.8);
    if (cmbA > 0) {
      const z = 1 + 0.05 * S.io(tSky - 1, S.dur);
      const w = 1120 * z, h = 560 * z;
      GL.cmb(ctx, { x: cx - w / 2, y: 500 - h / 2, w, h, alpha: cmbA, reveal: S.io(tSee - 0.6, tSee + 2.0), time: t, mono: 1 - S.io(tStretched, tMicro + 0.8), bright: 0.95 });
      const la = S.o(tMicro, tMicro + 0.8);
      label2(ctx, 'Cosmic microwave background', '宇宙微波背景辐射', cx, 140, { size: 34, alpha: la, color: C.white });
      text(ctx, '2.725 K  —  less than three degrees above absolute zero  ·  仅比绝对零度高约 2.7 度', cx, 822, { size: 20, font: F.sans, weight: 400, color: 'rgba(235,232,255,0.72)', alpha: S.o(tSky - 0.4, tSky + 0.6), ls: 0.5 });
    }
  },
};

// ================================================================== II · FORGE OF STARS
const GAS = (() => { const r = mulberry(77); return Array.from({ length: 700 }, () => ({ x: r() * W, y: r() * H, k: Math.floor(r() * 5), ph: r() * TAU, s: r() })); })();
const KNOTS = [[520, 380], [930, 300], [1320, 450], [760, 650], [1180, 690]];
const SHELLS = [
  ['H', 'Hydrogen', '氢', '#ff9b6a', 330], ['He', 'Helium', '氦', '#ffc46a', 280], ['C', 'Carbon', '碳', '#c9d0dc', 232],
  ['O', 'Oxygen', '氧', '#6fd8ff', 186], ['Ne', 'Neon', '氖', '#ff6fb0', 144], ['Si', 'Silicon', '硅', '#ffe066', 104], ['Fe', 'Iron', '铁', '#ff7a3a', 62],
];
SCENES.stars = {
  stars(S) { return 1 - 0.6 * S.fade(S.w(4, 'generation') - 0.5, S.s(5) - 0.4, 0.8); },
  setup() {
    defTex('pp', String.raw`4\;{}^{1}\mathrm{H}\;\longrightarrow\;{}^{4}\mathrm{He}\;+\;\text{energy}`, 44, '#fff3dc', 10);
  },
  draw(ctx, S) {
    const t = S.t, L = (i, w, k) => S.w(i, w, k);
    const tGrav = L(0, 'gravity'), tClouds = L(0, 'clouds'), tColl = L(0, 'collapsed'), tFirst = L(0, 'first');
    const tCores = L(1, 'cores'), tHyd = L(1, 'hydrogen'), tFused = L(1, 'fused'), tHel = L(1, 'helium'), tLight = L(1, 'light'), tPours = L(1, 'pours');
    const tBig = L(2, 'biggest'), tCarb = L(2, 'carbon'), tOxy = L(2, 'oxygen'), tSil = L(2, 'silicon'), tIron = L(2, 'iron'), tLayer = L(2, 'layer');
    const tDied = L(3, 'died'), tExpl = L(3, 'exploded'), tScat = L(3, 'scattering'), tColl2 = L(3, 'colliding'), tGold = L(3, 'gold');
    const tGen = L(4, 'generation'), tEnr = L(4, 'enriched'), tPer = L(4, 'periodic'), tMade = L(4, 'made');
    const tFour = L(5, 'four'), tColl3 = L(5, 'collapsed'), tSunI = L(5, 'sun'), tIgn = L(5, 'ignited'), tDisk = L(5, 'disk'), tDust = L(5, 'dust'), tPlan = L(5, 'planets');
    const cx = 960, cy = 480;
    // ---- gas gathers into clouds, clouds collapse into the first stars
    const cloudA = S.o(0, 1.2) * (1 - S.io(tCores - 0.6, tCores + 0.6));
    if (cloudA > 0) {
      GL.nebula(ctx, { mode: 0, cx, cy, scale: 620, R: 1.7, time: t + 40, c1: '#3a5cff', c2: '#c04dff', c3: '#ffb0d0', dens: 1.25, bright: 0.95, alpha: cloudA, seed: 2, comp: 'lighter' });
      const g = S.io(tGrav - 0.5, tColl + 0.6);
      lighter(ctx, () => {
        for (const p of GAS) {
          const k = KNOTS[p.k];
          const d = 1 - 0.85 * g * (0.6 + 0.4 * p.s);
          const x = k[0] + (p.x - k[0]) * d + Math.sin(t * 0.5 + p.ph) * 10, y = k[1] + (p.y - k[1]) * d + Math.cos(t * 0.4 + p.ph) * 10;
          spark(ctx, x, y, 4 + 3 * p.s, p.s < 0.3 ? '#ffc8e8' : '#a8c4ff', cloudA * 0.45);
        }
      });
      KNOTS.forEach(([x, y], i) => {
        const ti = tFirst + i * 0.22 - 0.3;
        const ig = S.o(ti, ti + 0.5);
        halo(ctx, x, y, 140 * S.o(tClouds, tColl + 1), '#b9c6ff', cloudA * 0.5 * (1 - ig));
        if (ig > 0) starburst(ctx, x, y, 7 + 3 * ig + Math.sin(t * 3 + i) * 0.6, '#cfe0ff', cloudA * ig, 1);
      });
    }
    // ---- a star and its core: fusion
    const starA = S.o(tCores - 0.6, tCores + 0.6) * (1 - S.io(tBig - 0.5, tBig + 0.6));
    if (starA > 0) {
      GL.sun(ctx, { cx: 560, cy: 560, R: 265, time: t, tint: '#ffb347', corona: 1, bright: 1.05, alpha: starA, seed: 1 });
      // light pouring out
      const rays = S.o(tLight - 0.3, tPours + 0.5);
      if (rays > 0) lighter(ctx, () => {
        for (let k = 0; k < 28; k++) {
          const a = k / 28 * TAU + 0.1, u = mod(t * 0.45 + k * 0.37, 1);
          const r0 = 285 + u * 700;
          spark(ctx, 560 + Math.cos(a) * r0, 560 + Math.sin(a) * r0, 14 * (1 - u) + 4, '#ffe7b0', starA * rays * (1 - u));
        }
      });
      // fusion card
      const ca = S.o(tHyd - 0.4, tHyd + 0.4) * starA;
      if (ca > 0) {
        card(ctx, 1080, 300, 700, 360, C.gold, ca);
        const fu = S.io(tFused - 0.3, tHel + 0.2);
        const fx = 1430, fy = 468;
        const flash = S.p(tHel - 0.1, tHel + 0.1) * (1 - S.p(tHel + 0.1, tHel + 0.9));
        for (let k = 0; k < 4; k++) {
          const a0 = k * PI / 2 + PI / 4 + t * 0.3 * (1 - fu);
          const far = [fx + Math.cos(a0) * 140, fy + Math.sin(a0) * 95], near = [fx + Math.cos(a0) * 14, fy + Math.sin(a0) * 14];
          const x = lerp(far[0], near[0], fu), y = lerp(far[1], near[1], fu);
          const isN = fu > 0.95 && k >= 2;
          ball(ctx, x, y, 17, isN ? '#8fa6c8' : '#ff5f5f', ca, isN ? '' : '+');
        }
        if (flash > 0) halo(ctx, fx, fy, 160, '#ffffff', flash * ca);
        // photons out of the reaction
        const em = S.o(tHel, tHel + 0.6) * ca;
        if (em > 0) for (let k = 0; k < 5; k++) {
          const a0 = k / 5 * TAU + 0.3, u = mod(t * 0.7 + k * 0.2, 1);
          const r0 = 38 + u * 70;
          glowStroke(ctx, c => { for (let s = 0; s <= 14; s++) { const rr = r0 + s * 3, wv = Math.sin(s * 1.2 - t * 12) * 5; const x = fx + Math.cos(a0) * rr - Math.sin(a0) * wv, y = fy + Math.sin(a0) * rr + Math.cos(a0) * wv; s ? c.lineTo(x, y) : c.moveTo(x, y); } }, '#ffe066', 2, 8, em * (1 - u));
        }
        tex('pp', 1430, 600, { alpha: S.o(tFused, tFused + 0.6) * ca });
        label2(ctx, 'Nuclear fusion in the core', '核心中的核聚变', 1430, 336, { size: 24, alpha: ca, color: C.gold2 });
      }
    }
    // ---- a massive star in layers
    const onA = S.o(tBig - 0.4, tBig + 0.6) * (1 - S.p(tExpl - 0.05, tExpl + 0.1));
    if (onA > 0) {
      const ox = 820, oy = 480;
      const coll = ein(S.p(tDied, tExpl));
      const glowR = 360 * (1 - 0.5 * coll);
      halo(ctx, ox, oy, glowR * 1.6, '#ff9b6a', onA * 0.5);
      SHELLS.forEach(([sym, en, zh, col, R], i) => {
        const te = i < 2 ? tBig + i * 0.25 : [tCarb, tOxy, tOxy + 0.45, tSil, tIron][i - 2];
        const a = S.o(te - 0.3, te + 0.4) * onA;
        if (a <= 0) return;
        const rr = R * (1 - coll * (i === 6 ? 0.95 : 0.55));
        const inner = i < 6 ? SHELLS[i + 1][4] * (1 - coll * (i + 1 === 6 ? 0.95 : 0.55)) : 0;
        ctx.save(); ctx.globalAlpha = a;
        const g = ctx.createRadialGradient(ox - rr * 0.15, oy - rr * 0.2, inner * 0.8, ox, oy, rr);
        g.addColorStop(0, mixHex(col, '#ffffff', 0.35)); g.addColorStop(0.55, col); g.addColorStop(1, mixHex(col, '#2a0a10', 0.45));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox, oy, rr, 0, TAU); ctx.fill();
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * 0.5;
        ctx.strokeStyle = mixHex(col, '#ffffff', 0.5); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ox, oy, rr - 1, 0, TAU); ctx.stroke();
        ctx.restore();
        // convective shimmer
        lighter(ctx, () => { for (let k = 0; k < 24; k++) { const an = k / 24 * TAU + t * (0.1 + i * 0.03) * (i % 2 ? 1 : -1); const rm = (rr + inner) / 2; spark(ctx, ox + Math.cos(an) * rm, oy + Math.sin(an) * rm, (rr - inner) * 0.35, col, a * 0.12); } });
        // labels in a column on the right with leader lines
        const ly = 230 + i * 78, lx = 1380;
        const ang = -0.35 + i * 0.07;
        const px = ox + rr * Math.cos(ang), py = oy + rr * Math.sin(ang) - (R - rr) * 0;
        const la = a * (1 - coll);
        glowStroke(ctx, c => { c.moveTo(px - 6, py); c.lineTo(lx - 28, ly); }, hexA(col, 0.7), 1.2, 0, la);
        dot(ctx, lx - 28, ly, 3, col, 6, la);
        text(ctx, sym, lx, ly, { size: 34, font: F.serif, weight: 600, color: col, align: 'left', alpha: la });
        text(ctx, en + '  ' + zh, lx + 70, ly + 2, { size: 22, font: F.sans, weight: 400, color: 'rgba(240,238,255,0.86)', align: 'left', alpha: la });
      });
      const hot = S.o(tIron, tIron + 0.6) * onA;
      if (hot > 0) halo(ctx, ox, oy, 90, '#ffffff', hot * (0.5 + 0.3 * Math.sin(t * 8)));
    }
    // ---- supernova
    const snT = tExpl + 0.05;
    const snA = S.o(snT - 0.05, snT + 0.4) * (1 - S.io(tColl2 - 0.6, tColl2 + 0.6));
    if (snA > 0) {
      const u = S.p(snT, snT + 8);
      GL.nebula(ctx, { mode: 2, cx: 820, cy: 480, scale: 300, R: lerp(0.1, 1.4, eout(u)), time: t, c1: '#ff5a4a', c2: '#3a7cff', c3: '#fff0c0', dens: 1, bright: 1.5 - 0.6 * u, clear: 1 - S.p(snT, snT + 2), alpha: snA, seed: 9, comp: 'lighter' });
      drawEjecta(ctx, 820, 480, 900, S.p(snT, snT + 10), snA, t);
      const syms = [['C', '#c9d0dc'], ['O', '#6fd8ff'], ['Si', '#ffe066'], ['Fe', '#ff7a3a'], ['Ne', '#ff6fb0'], ['Mg', '#b8f25c'], ['S', '#ffd27a'], ['Ca', '#9fd8ff']];
      const fly = S.p(tScat - 0.5, tScat + 6);
      syms.forEach(([s, col], i) => {
        const a0 = i / syms.length * TAU + 0.3, d = 120 + 520 * eout(fly) * (0.8 + 0.2 * Math.sin(i * 3));
        text(ctx, s, 820 + Math.cos(a0) * d, 480 + Math.sin(a0) * d * 0.85, { size: 40, font: F.serif, weight: 600, color: col, alpha: snA * S.o(tScat - 0.5, tScat + 0.3), glow: 14 });
      });
    }
    const snF = S.p(snT - 0.05, snT + 0.05) * (1 - S.o(snT + 0.05, snT + 1.8));
    if (snF > 0) halo(ctx, 820, 480, 2000, '#ffffff', snF * 1.1);
    // ---- colliding neutron stars forge gold
    const nsA = S.o(tColl2 - 0.5, tColl2 + 0.3) * (1 - S.io(tGen - 0.5, tGen + 0.4));
    if (nsA > 0) {
      const mx = 960, my = 470;
      const merge = tGold - 0.15;
      const u = clamp((t - (tColl2 - 0.5)) / (merge - (tColl2 - 0.5)));
      const sep = 150 * Math.pow(1 - u, 0.6);
      const ang = -12 * Math.pow(1 - u, -0.3) + 12 + t * 2;
      // gravitational-wave ripples: a two-armed spiral pattern
      ctx.save(); ctx.globalAlpha = nsA * 0.5 * (t < merge ? 1 : 1 - S.p(merge, merge + 2));
      for (let k = 0; k < 9; k++) {
        const rr = mod(t * 160, 90) + k * 90;
        ctx.strokeStyle = hexA('#9fd8ff', 0.4 * (1 - k / 9)); ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(mx, my, rr * 1.25, rr, ang * 0.5, 0, TAU); ctx.stroke();
      }
      ctx.restore();
      if (t < merge) {
        for (const s of [1, -1]) {
          const x = mx + s * sep * Math.cos(ang), y = my + s * sep * Math.sin(ang) * 0.7;
          starburst(ctx, x, y, 7, '#cfe8ff', nsA, 0.6);
        }
      }
      const kn = S.p(merge, merge + 0.1) * (1 - S.o(merge + 0.1, merge + 3));
      if (kn > 0) { halo(ctx, mx, my, 900, '#ffd27a', kn); halo(ctx, mx, my, 220, '#ffffff', kn); }
      const gold = S.o(merge, merge + 1.5) * nsA;
      if (gold > 0) {
        lighter(ctx, () => {
          const r = mulberry(79);
          for (let k = 0; k < 220; k++) {
            const a0 = r() * TAU, v = 80 + r() * 520;
            const d = v * eout(S.p(merge, merge + 5));
            spark(ctx, mx + Math.cos(a0) * d, my + Math.sin(a0) * d * 0.8, 3 + r() * 6, r() < 0.7 ? '#ffd27a' : '#fff3c4', gold * (0.4 + 0.6 * Math.sin(t * 4 + k)));
          }
        });
        elementTile(ctx, mx, my, 170, 'Au', 79, 'Gold', '#ffd27a', S.o(merge + 0.4, merge + 1.2) * nsA, '金');
        label2(ctx, 'Neutron-star merger', '中子星并合', mx, 220, { size: 30, alpha: S.o(tColl2, tColl2 + 0.6) * nsA });
      }
    }
    // ---- the periodic table, coloured by origin
    const ptA = S.o(tGen - 0.5, tGen + 0.6) * (1 - S.io(tFour - 0.6, tFour + 0.4));
    if (ptA > 0) {
      const cell = 50, x0 = 200, y0 = 292;
      const order = { BB: 0, MS: 1, LM: 2, WD: 3, NS: 4, CR: 5, UN: 6 };
      const t0 = tGen - 0.2, t1 = tMade + 0.2;
      drawPTable(ctx, x0, y0, cell, ptA, e => {
        const k = order[e.src[0]];
        const te = t0 + (t1 - t0) * (k / 7 + (e.z % 13) / 13 * 0.12);
        return S.o(te, te + 0.6);
      }, { highlight: e => (e.z === 26 || e.z === 79 || e.z === 6 || e.z === 8) ? S.fade(tPer - 0.3, tFour - 0.8, 0.5) : 0 });
      text(ctx, 'Where the elements came from  ·  元素从何而来', 1180, 236, { size: 30, font: F.serif, weight: 500, color: C.white, align: 'left', alpha: ptA });
      Object.keys(ORIGIN).forEach((k, i) => {
        const o = ORIGIN[k];
        const la = ptA * S.o(t0 + (t1 - t0) * (order[k] / 7), t0 + (t1 - t0) * (order[k] / 7) + 0.6);
        const ly = y0 + 16 + i * 64, lx = 1180;
        ctx.save(); ctx.globalAlpha = la; ctx.fillStyle = o.col; ctx.fillRect(lx, ly - 13, 26, 26); ctx.restore();
        text(ctx, o.en, lx + 42, ly - 4, { size: 24, font: F.sans, weight: 400, color: 'rgba(240,238,255,0.9)', align: 'left', alpha: la });
        text(ctx, o.zh, lx + 42, ly + 22, { size: 18, font: F.zhSans, color: 'rgba(255,217,143,0.85)', align: 'left', alpha: la });
      });
      text(ctx, 'approximate, after J. A. Johnson (2019)', 1180, y0 + 7 * 64 + 10, { size: 16, font: F.sans, color: 'rgba(220,215,255,0.5)', align: 'left', alpha: ptA, italic: true });
    }
    // ---- the solar nebula collapses; the Sun ignites; planets form
    const neA = S.o(tFour - 0.6, tFour + 0.8);
    if (neA > 0) {
      const col = S.io(tColl3 - 0.6, tSunI + 0.5);
      const ignite = S.o(tIgn - 0.2, tIgn + 0.5);
      // the cloud shrinks and flattens into a disk
      GL.nebula(ctx, { mode: 0, cx, cy: 500, scale: lerp(600, 220, col), R: lerp(1.6, 1.0, col), time: t * (1 + col * 4), c1: '#ff9a6a', c2: '#8a6bff', c3: '#ffe0b0',
        dens: 1.15, bright: 0.9, alpha: neA * (1 - S.io(tSunI - 0.4, tDisk)), seed: 6, comp: 'lighter' });
      const inA = S.fade(tFour + 0.5, tSunI + 0.4, 0.8) * neA;
      if (inA > 0) lighter(ctx, () => {
        const r = mulberry(46);
        for (let k = 0; k < 420; k++) {
          const a0 = r() * TAU, d0 = 300 + r() * 700, sp = 0.6 + r() * 0.8;
          const u = clamp((t - tFour - 0.5) * 0.22 * sp + col * 0.6);
          const d = d0 * (1 - 0.92 * eio(u)), an = a0 + 2.2 * eio(u) * (1 + 300 / d0);
          spark(ctx, cx + Math.cos(an) * d, 500 + Math.sin(an) * d * lerp(1, 0.32, col), 3 + 3 * r(), r() < 0.5 ? '#ffd0a0' : '#c8b0ff', inA * 0.55);
        }
      });
      const dk = S.o(tSunI - 0.6, tDisk + 0.2) * neA;
      if (dk > 0) {
        const spin = t * 0.5;
        GL.nebula(ctx, { mode: 4, cx, cy: 500, scale: 760, time: t, tilt: 0.3, spin, c1: '#ffb070', c2: '#8a5a8a', c3: '#fff0d0', dens: 1.1, bright: 0.72, alpha: dk, seed: 4, comp: 'lighter' });
        // planets clumping in the gaps
        const pl = [[0.24, '#d9a066', 6], [0.38, '#5fb0ff', 9], [0.62, '#ffd9a0', 18], [0.8, '#a8d8ff', 13]];
        pl.forEach(([rd, c, s], i) => {
          const ap = S.o(tPlan - 0.8 + i * 0.15, tPlan + 0.2 + i * 0.15) * dk;
          if (ap <= 0) return;
          const a0 = spin * (0.8 / Math.pow(rd, 1.5)) * 0.2 + i * 2.1;
          const x = cx + Math.cos(a0) * rd * 760, y = 500 + Math.sin(a0) * rd * 760 * 0.3;
          ball(ctx, x, y, s * eout(ap), c, ap);
          halo(ctx, x, y, s * 4, c, ap * 0.4);
          if (i === 1) { const ea = S.o(tPlan + 0.6, tPlan + 1.4) * dk; glowStroke(ctx, c2 => c2.arc(x, y, 26, 0, TAU), C.cyan, 1.5, 10, ea); }
        });
      }
      if (ignite > 0) GL.sun(ctx, { cx, cy: 500, R: 46, time: t, tint: '#ffc46a', corona: 1.6, bright: 1.2, alpha: ignite * neA, seed: 8, comp: 'lighter' });
      const fl = S.p(tIgn - 0.15, tIgn) * (1 - S.o(tIgn, tIgn + 1.6));
      if (fl > 0) halo(ctx, cx, 500, 900, '#fff0c0', fl * neA);
    }
  },
};
