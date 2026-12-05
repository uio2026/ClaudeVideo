/* Shared objects: the stardust head, the double helix, neurons, the method cycle, the periodic table. */
'use strict';

// run a block of additive drawing
function lighter(ctx, fn, a = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  fn(a);
  ctx.restore();
}
// closed Catmull-Rom spline through pts, sampled n per segment
function catmull(pts, n = 12, closed = true) {
  const out = [], m = pts.length;
  const P = i => closed ? pts[mod(i, m)] : pts[clamp(i, 0, m - 1)];
  const segs = closed ? m : m - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(j => 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
    }
  }
  if (!closed) out.push(pts[m - 1]);
  return out;
}

// ------------------------------------------------------------------ the stardust head (a human profile facing right)
const HEAD = (() => {
  const key = [
    [0.00, -0.50], [0.14, -0.485], [0.25, -0.43], [0.32, -0.33], [0.352, -0.22], [0.366, -0.135], [0.346, -0.08], [0.362, -0.035],
    [0.398, 0.03], [0.428, 0.083], [0.404, 0.104], [0.37, 0.114], [0.371, 0.143], [0.387, 0.162], [0.362, 0.181], [0.379, 0.205],
    [0.355, 0.232], [0.362, 0.272], [0.338, 0.309], [0.28, 0.329], [0.205, 0.336], [0.172, 0.392], [0.17, 0.5], [0.18, 0.64],
    [0.02, 0.66], [-0.13, 0.64], [-0.13, 0.5], [-0.16, 0.36], [-0.25, 0.235], [-0.345, 0.1], [-0.392, -0.05], [-0.385, -0.22], [-0.318, -0.37], [-0.18, -0.47],
  ];
  const outline = catmull(key, 10);
  const path = new Path2D();
  outline.forEach(([x, y], i) => i ? path.lineTo(x * 1000, y * 1000) : path.moveTo(x * 1000, y * 1000));
  path.closePath();
  // evenly spaced samples along the outline (skipping the cut at the base of the neck)
  const len = [0];
  for (let i = 1; i <= outline.length; i++) { const a = outline[i - 1], b = outline[i % outline.length]; len.push(len[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const total = len[len.length - 1];
  const at = s => { let i = 1; while (len[i] < s) i++; const u = (s - len[i - 1]) / (len[i] - len[i - 1]); const a = outline[i - 1], b = outline[i % outline.length]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; };
  const r = mulberry(303);
  const edge = [];
  for (let k = 0; k < 420; k++) {
    const p = at(k / 420 * total);
    if (p[1] > 0.6) continue;
    edge.push({ x: p[0] + gauss(r) * 0.004, y: p[1] + gauss(r) * 0.004, s: 0.6 + r() * 0.8, ph: r() * TAU, k: r() });
  }
  const ctx0 = document.createElement('canvas').getContext('2d');
  const fill = [];
  while (fill.length < 1100) {
    const x = -0.42 + r() * 0.86, y = -0.52 + r() * 1.18;
    if (!ctx0.isPointInPath(path, x * 1000, y * 1000)) continue;
    fill.push({ x, y, s: 0.3 + r() * 0.7, ph: r() * TAU, k: r() });
  }
  // a constellation of "neurons" inside the skull
  const brainC = [-0.04, -0.2];
  const nodes = [];
  while (nodes.length < 46) {
    const a = r() * TAU, d = Math.sqrt(r());
    const x = brainC[0] + Math.cos(a) * d * 0.3, y = brainC[1] + Math.sin(a) * d * 0.22;
    if (!ctx0.isPointInPath(path, x * 1000, y * 1000)) continue;
    nodes.push([x, y, r()]);
  }
  const links = [];
  nodes.forEach((p, i) => {
    const near = nodes.map((q, j) => [Math.hypot(q[0] - p[0], q[1] - p[1]), j]).filter(([d, j]) => j !== i).sort((a, b) => a[0] - b[0]).slice(0, 3);
    for (const [d, j] of near) if (i < j && d < 0.16) links.push([i, j, r()]);
  });
  // scattered start positions for the gathering animation
  const scatter = p => { const a = hash1(p.ph * 91.7) * TAU, d = 0.6 + 1.6 * hash1(p.ph * 13.1 + 7); return [p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * 0.7]; };
  edge.forEach(p => p.from = scatter(p)); fill.forEach(p => p.from = scatter(p));

  // o: {gather 0..1, glow (brain spark 0..1), neurons 0..1, color, mirror, outlineA, fillA, swirl}
  function draw(ctx, cx, cy, s, a, t, o = {}) {
    if (a <= 0.002) return;
    const col = o.color || '#ffe2b0', col2 = o.color2 || '#9fd8ff';
    const g = o.gather ?? 1, mir = o.mirror ? -1 : 1;
    const X = x => cx + mir * x * s, Y = y => cy + y * s;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const fa = (o.fillA ?? 1) * a, ea = (o.outlineA ?? 1) * a;
    const pos = (p, delay) => {
      const u = eio(clamp((g - delay * 0.35) / 0.65));
      const sw = (1 - u) * (o.swirl ?? 1.2);
      const fx = lerp(p.from[0], p.x, u), fy = lerp(p.from[1], p.y, u);
      const ca = Math.cos(sw), sa = Math.sin(sw);
      return [X(fx * ca - fy * sa * 0.6), Y(fx * sa * 0.6 + fy * ca)];
    };
    for (const p of fill) {
      const [x, y] = pos(p, p.k);
      const tw = 0.55 + 0.45 * Math.sin(t * 1.7 + p.ph * 3);
      const fadeNeck = 1 - sstep(0.42, 0.64, p.y);
      spark(ctx, x, y, s * 0.006 * (1 + p.s), p.k < 0.2 ? col2 : col, fa * 0.32 * tw * fadeNeck);
    }
    for (const p of edge) {
      const [x, y] = pos(p, p.k * 0.6);
      const tw = 0.7 + 0.3 * Math.sin(t * 2.3 + p.ph * 5);
      const fadeNeck = 1 - sstep(0.45, 0.62, p.y);
      spark(ctx, x, y, s * 0.0085 * (1 + p.s), col, ea * 0.85 * tw * fadeNeck);
    }
    ctx.restore();
    const na = (o.neurons ?? 0) * a;
    if (na > 0.002) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const [i, j, ph] of links) {
        const p = nodes[i], q = nodes[j];
        ctx.globalAlpha = na * 0.35;
        ctx.strokeStyle = col2; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(X(p[0]), Y(p[1])); ctx.lineTo(X(q[0]), Y(q[1])); ctx.stroke();
        const u = mod(t * (0.5 + ph) + ph * 7, 1.6);
        if (u < 1) spark(ctx, X(lerp(p[0], q[0], u)), Y(lerp(p[1], q[1], u)), s * 0.012, '#ffffff', na * Math.sin(PI * u));
      }
      for (const n of nodes) spark(ctx, X(n[0]), Y(n[1]), s * (0.012 + 0.01 * n[2]), col2, na * (0.6 + 0.4 * Math.sin(t * 3 + n[2] * 20)));
      ctx.restore();
    }
    const ga = (o.glow ?? 0) * a;
    if (ga > 0.002) {
      halo(ctx, X(brainC[0]), Y(brainC[1]), s * 0.55 * (0.8 + 0.4 * ga), C.gold, ga * 0.9);
      halo(ctx, X(brainC[0]), Y(brainC[1]), s * 0.16, '#ffffff', ga);
    }
  }
  return { draw, brain: brainC, path, mouth: [0.39, 0.18], eye: [0.31, -0.07] };
})();

// ------------------------------------------------------------------ DNA double helix (horizontal)
const SEQ = (() => { const r = mulberry(1953); return Array.from({ length: 400 }, () => 'ACGT'[Math.floor(r() * 4)]); })();
const PAIR = { A: 'T', T: 'A', C: 'G', G: 'C' };
// o: {x0, x1, cy, amp, pitch (px per turn), phase, a, letters, tiltY, reveal (0..1 left to right), width}
function drawHelix(ctx, o) {
  const a = o.a ?? 1; if (a <= 0.002) return;
  const { x0, x1, cy } = o, amp = o.amp ?? 120, pitch = o.pitch ?? 420, ph = o.phase ?? 0, step = o.step ?? 36;
  const reveal = o.reveal ?? 1;
  const xr = lerp(x0, x1, reveal);
  const strand = (k) => { const pts = []; for (let x = x0; x <= xr; x += 6) { const th = (x - x0) / pitch * TAU + ph + k * PI; pts.push([x, cy + amp * Math.sin(th), Math.cos(th)]); } return pts; };
  const s1 = strand(0), s2 = strand(1);
  const drawStrand = (pts, front, col) => {
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 1; i < pts.length; i++) {
      const z = (pts[i][2] + pts[i - 1][2]) / 2;
      if ((z >= 0) !== front) continue;
      const k = 0.55 + 0.45 * z;
      ctx.globalAlpha = a * (front ? 1 : 0.45) * (0.55 + 0.45 * k);
      ctx.strokeStyle = col; ctx.lineWidth = (o.width ?? 9) * (0.6 + 0.4 * k);
      ctx.beginPath(); ctx.moveTo(pts[i - 1][0], pts[i - 1][1]); ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke();
    }
    ctx.restore();
  };
  const rungs = (front) => {
    let idx = 0;
    for (let x = x0 + step / 2; x <= xr; x += step, idx++) {
      const th = (x - x0) / pitch * TAU + ph;
      const ya = cy + amp * Math.sin(th), yb = cy + amp * Math.sin(th + PI);
      const z = Math.cos(th);
      if ((Math.abs(z) < 0.2) === front) {}
      const b = SEQ[(idx + (o.seqOff || 0)) % SEQ.length], pb = PAIR[b];
      const lit = o.lit ? o.lit(idx, x) : 1;
      const al = a * (0.35 + 0.65 * Math.abs(Math.sin(th))) * lit;
      const ym = (ya + yb) / 2;
      ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = (o.width ?? 9) * 0.6; ctx.globalAlpha = al * 0.95;
      ctx.strokeStyle = BASE[b]; ctx.beginPath(); ctx.moveTo(x, ya); ctx.lineTo(x, ym); ctx.stroke();
      ctx.strokeStyle = BASE[pb]; ctx.beginPath(); ctx.moveTo(x, ym); ctx.lineTo(x, yb); ctx.stroke();
      ctx.restore();
      if (o.letters && Math.abs(Math.sin(th)) > 0.55) {
        const la = o.letters * al;
        text(ctx, b, x, ya + (ya < yb ? -26 : 26), { size: 22, font: F.sans, weight: 600, color: BASE[b], alpha: la });
        text(ctx, pb, x, yb + (yb < ya ? -26 : 26), { size: 22, font: F.sans, weight: 600, color: BASE[pb], alpha: la });
      }
    }
  };
  drawStrand(s1, false, o.c1 || '#7fb4ff'); drawStrand(s2, false, o.c2 || '#c9a6ff');
  rungs(true);
  drawStrand(s1, true, o.c1 || '#7fb4ff'); drawStrand(s2, true, o.c2 || '#c9a6ff');
  // sheen
  lighter(ctx, () => {
    for (const pts of [s1, s2]) for (let i = 0; i < pts.length; i += 7) if (pts[i][2] > 0.6) spark(ctx, pts[i][0], pts[i][1], 10, '#cfe6ff', a * 0.25 * pts[i][2]);
  });
}

// ------------------------------------------------------------------ neurons: cell bodies with branching dendrites and travelling spikes
const NEURONS = (() => {
  const r = mulberry(86);
  const cells = [];
  for (let tries = 0; cells.length < 24 && tries < 5000; tries++) {
    const x = 140 + r() * 1640, y = 140 + r() * 660;
    if (cells.some(c => Math.hypot(c.x - x, c.y - y) < 175)) continue;
    cells.push({ x, y, r: 9 + r() * 6, ph: r() * TAU, rate: 0.35 + r() * 0.6, branches: [] });
  }
  // dendrites: random walk branches
  for (const c of cells) {
    const nb = 5 + Math.floor(r() * 3);
    for (let b = 0; b < nb; b++) {
      const grow = (x, y, ang, len, depth, out) => {
        const pts = [[x, y]];
        let a = ang;
        for (let k = 0; k < 8; k++) { a += gauss(r) * 0.25; x += Math.cos(a) * len / 8; y += Math.sin(a) * len / 8; pts.push([x, y]); }
        out.push({ pts, depth });
        if (depth < 2) { grow(x, y, a + 0.5 + r() * 0.3, len * 0.62, depth + 1, out); grow(x, y, a - 0.5 - r() * 0.3, len * 0.62, depth + 1, out); }
      };
      grow(c.x, c.y, b / nb * TAU + r() * 0.5, 70 + r() * 50, 0, c.branches);
    }
  }
  // axons: each cell connects to two neighbours with a curved fibre
  const axons = [];
  cells.forEach((c, i) => {
    const near = cells.map((d, j) => [Math.hypot(d.x - c.x, d.y - c.y), j]).filter(([d, j]) => j !== i).sort((a, b) => a[0] - b[0]).slice(0, 3);
    for (const [, j] of near.slice(0, 2)) {
      const d = cells[j];
      const mx = (c.x + d.x) / 2 + gauss(r) * 60, my = (c.y + d.y) / 2 + gauss(r) * 60;
      const pts = []; for (let k = 0; k <= 24; k++) { const u = k / 24; pts.push([(1 - u) * (1 - u) * c.x + 2 * (1 - u) * u * mx + u * u * d.x, (1 - u) * (1 - u) * c.y + 2 * (1 - u) * u * my + u * u * d.y]); }
      axons.push({ pts, from: i, to: j, ph: r() * 5, sp: 0.5 + r() * 0.5 });
    }
  });
  function draw(ctx, t, a, o = {}) {
    if (a <= 0.002) return;
    const grow = o.grow ?? 1, col = o.color || '#9a7bff', spikeCol = o.spike || '#ffe7b0';
    ctx.save();
    ctx.lineCap = 'round';
    for (const c of cells) for (const b of c.branches) {
      ctx.globalAlpha = a * (0.5 - b.depth * 0.12);
      ctx.strokeStyle = col; ctx.lineWidth = 3.2 - b.depth;
      ctx.beginPath(); polyPartial(ctx, b.pts, clamp(grow * 3 - b.depth)); ctx.stroke();
    }
    for (const x of axons) {
      ctx.globalAlpha = a * 0.28; ctx.strokeStyle = col; ctx.lineWidth = 1.6;
      ctx.beginPath(); polyPartial(ctx, x.pts, clamp(grow * 1.5 - 0.3)); ctx.stroke();
    }
    ctx.restore();
    lighter(ctx, () => {
      for (const x of axons) {
        const u = mod(t * x.sp * 0.6 + x.ph, 2.2);
        if (u > 1 || grow < 0.8) continue;
        const i = Math.min(23, Math.floor(u * 24)), f = u * 24 - i;
        const p = x.pts[i], q = x.pts[i + 1];
        const px = lerp(p[0], q[0], f), py = lerp(p[1], q[1], f);
        spark(ctx, px, py, 16, spikeCol, a * 0.95);
        for (let k = 1; k < 6; k++) { const v = u - k * 0.012; if (v < 0) break; const j = Math.min(23, Math.floor(v * 24)), g = v * 24 - j; spark(ctx, lerp(x.pts[j][0], x.pts[j + 1][0], g), lerp(x.pts[j][1], x.pts[j + 1][1], g), 10 - k, spikeCol, a * 0.4 * (1 - k / 6)); }
      }
      for (const c of cells) {
        const fire = Math.pow(0.5 + 0.5 * Math.sin(t * c.rate * 3 + c.ph), 8);
        spark(ctx, c.x, c.y, c.r * (2.4 + 1.5 * fire), col, a * (0.55 + 0.45 * fire) * clamp(grow * 2));
        spark(ctx, c.x, c.y, c.r * 1.1, '#ffffff', a * (0.4 + 0.6 * fire) * clamp(grow * 2));
      }
    });
  }
  return { draw, cells };
})();

// ------------------------------------------------------------------ the method cycle
// labels: [[en, zh], ...]; hi: array of highlight amounts per node; spin: arrow travel
function drawCycle(ctx, cx, cy, R, t, a, labels, hi = [], o = {}) {
  if (a <= 0.002) return;
  const n = labels.length, col = o.color || C.gold;
  const ang = i => -PI / 2 + i * TAU / n;
  ctx.save(); ctx.globalAlpha = a * 0.22; ctx.strokeStyle = col; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke(); ctx.restore();
  for (let i = 0; i < n; i++) {
    const a0 = ang(i) + 0.32, a1 = ang(i + 1) - 0.32;
    arcArrow(ctx, cx, cy, R, a0, a1, col, 2.2, a * 0.75, 12);
  }
  const u = mod(t * 0.25, 1);
  const sa = -PI / 2 + u * TAU;
  lighter(ctx, () => spark(ctx, cx + R * Math.cos(sa), cy + R * Math.sin(sa), 18, '#ffffff', a * 0.9));
  for (let i = 0; i < n; i++) {
    const x = cx + R * Math.cos(ang(i)), y = cy + R * Math.sin(ang(i));
    const h = hi[i] ?? 0;
    jewel(ctx, x, y, 9 + 5 * h, h > 0.5 ? C.gold2 : col, a);
    if (h > 0.01) halo(ctx, x, y, 120, C.gold, a * h * 0.6);
    const dx = Math.cos(ang(i)), dy = Math.sin(ang(i));
    const lx = x + dx * (o.lpad ?? 70), ly = y + dy * (o.lpad ?? 58);
    const al = Math.abs(dx) < 0.3 ? 'center' : (dx > 0 ? 'left' : 'right');
    label2(ctx, labels[i][0], labels[i][1], lx, ly - 8, { size: o.size || 30, align: al, alpha: a * (0.65 + 0.35 * h), color: h > 0.5 ? C.gold2 : C.white });
  }
}

// ------------------------------------------------------------------ the periodic table, coloured by cosmic origin
const ORIGIN = {
  BB: { col: '#5fd3ff', en: 'Big Bang', zh: '大爆炸' },
  CR: { col: '#b8f25c', en: 'Cosmic rays', zh: '宇宙射线' },
  LM: { col: '#ffb347', en: 'Dying low-mass stars', zh: '小质量恒星的消亡' },
  MS: { col: '#ff5f7a', en: 'Exploding massive stars', zh: '大质量恒星爆炸' },
  WD: { col: '#c38bff', en: 'Exploding white dwarfs', zh: '白矮星爆炸' },
  NS: { col: '#ffe066', en: 'Merging neutron stars', zh: '中子星并合' },
  UN: { col: '#6b6880', en: 'No long-lived isotopes', zh: '无长寿命同位素' },
};
const PTABLE = (() => {
  const syms = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
  // approximate dominant origins of the solar system's elements (after J. A. Johnson's chart)
  const src = {
    1: 'BB', 2: 'BB', 3: 'BB CR', 4: 'CR', 5: 'CR', 6: 'LM MS', 7: 'LM', 8: 'MS', 9: 'MS LM', 10: 'MS', 11: 'MS', 12: 'MS', 13: 'MS', 14: 'MS WD',
    15: 'MS', 16: 'MS WD', 17: 'MS', 18: 'MS WD', 19: 'MS', 20: 'MS WD', 21: 'MS', 22: 'MS WD', 23: 'WD MS', 24: 'WD MS', 25: 'WD', 26: 'WD MS', 27: 'MS WD', 28: 'WD MS',
    29: 'MS', 30: 'MS', 31: 'MS LM', 32: 'MS LM', 33: 'MS', 34: 'MS', 35: 'MS', 36: 'MS LM', 37: 'MS NS', 38: 'LM', 39: 'LM', 40: 'LM', 41: 'LM', 42: 'LM NS',
    43: 'UN', 44: 'NS', 45: 'NS', 46: 'NS LM', 47: 'NS', 48: 'LM', 49: 'LM', 50: 'LM', 51: 'NS', 52: 'NS', 53: 'NS', 54: 'NS', 55: 'NS', 56: 'LM',
    57: 'LM', 58: 'LM', 59: 'NS LM', 60: 'LM NS', 61: 'UN', 72: 'LM', 73: 'LM', 74: 'LM', 75: 'NS', 76: 'NS', 77: 'NS', 78: 'NS', 79: 'NS',
    80: 'LM', 81: 'LM', 82: 'LM', 83: 'LM', 90: 'NS', 92: 'NS',
  };
  for (let z = 62; z <= 71; z++) src[z] = 'NS';
  const els = [];
  for (let z = 1; z <= 118; z++) {
    let row, col;
    if (z === 1) [row, col] = [0, 0]; else if (z === 2) [row, col] = [0, 17];
    else if (z <= 4) [row, col] = [1, z - 3]; else if (z <= 10) [row, col] = [1, z + 7];
    else if (z <= 12) [row, col] = [2, z - 11]; else if (z <= 18) [row, col] = [2, z - 1];
    else if (z <= 36) [row, col] = [3, z - 19]; else if (z <= 54) [row, col] = [4, z - 37];
    else if (z <= 56) [row, col] = [5, z - 55]; else if (z <= 71) [row, col] = [7.4, z - 55]; else if (z <= 86) [row, col] = [5, z - 69];
    else if (z <= 88) [row, col] = [6, z - 87]; else if (z <= 103) [row, col] = [8.4, z - 87]; else [row, col] = [6, z - 101];
    els.push({ z, sym: syms[z - 1], row, col, src: (src[z] || 'UN').split(' ') });
  }
  return els;
})();
function drawPTable(ctx, x0, y0, cell, a, lit, o = {}) {
  if (a <= 0.002) return;
  const gap = cell * 0.08;
  for (const e of PTABLE) {
    const x = x0 + e.col * cell, y = y0 + e.row * cell;
    const L = lit(e);
    const s = cell - gap;
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(255,255,255,0.035)'; ctx.fillRect(x, y, s, s);
    if (L > 0.003) {
      const c1 = ORIGIN[e.src[0]].col, c2 = ORIGIN[e.src[1] || e.src[0]].col;
      ctx.globalAlpha = a * L * (e.src[0] === 'UN' ? 0.6 : 0.88);
      ctx.fillStyle = c1;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + s, y); ctx.lineTo(x, y + s); ctx.closePath(); ctx.fill();
      ctx.fillStyle = c2;
      ctx.beginPath(); ctx.moveTo(x + s, y); ctx.lineTo(x + s, y + s); ctx.lineTo(x, y + s); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    const hl = o.highlight ? o.highlight(e) : 0;
    if (hl > 0.003) {
      ctx.save(); ctx.globalAlpha = a * hl; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.shadowColor = '#fff'; ctx.shadowBlur = 14;
      ctx.strokeRect(x - 1, y - 1, s + 2, s + 2); ctx.restore();
    }
    text(ctx, e.sym, x + s / 2, y + s / 2 + 1, { size: cell * 0.4, font: F.sans, weight: 600, color: L > 0.5 ? '#120c1e' : 'rgba(230,225,255,0.55)', alpha: a * (0.45 + 0.55 * Math.max(L, 0.2)) });
  }
}
