/* Scenes: III A Living World, IV Evolution, V The Mind. */
'use strict';

// ================================================================== III · A LIVING WORLD
const VENTS = [[300, 1.0], [520, 0.7], [1500, 0.85], [1700, 1.15]];
function drawVent(ctx, x, base, h, a, t, seed) {
  if (a <= 0.002) return;
  const r = mulberry(seed);
  ctx.save(); ctx.globalAlpha = a;
  const g = ctx.createLinearGradient(x, base - h, x, base);
  g.addColorStop(0, '#2a1a18'); g.addColorStop(1, '#0a0708');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(x - 70, base);
  for (let k = 0; k <= 10; k++) { const u = k / 10; ctx.lineTo(x - 70 + 40 * u + (r() - 0.5) * 14, base - h * u); }
  ctx.lineTo(x + 18, base - h - 6);
  for (let k = 10; k >= 0; k--) { const u = k / 10; ctx.lineTo(x + 70 - 40 * u + (r() - 0.5) * 14, base - h * u); }
  ctx.closePath(); ctx.fill();
  ctx.restore();
  halo(ctx, x, base - h, 120, '#ff7a3a', a * 0.55);
  // shimmering mineral plume
  lighter(ctx, () => {
    const q = mulberry(seed + 9);
    for (let k = 0; k < 70; k++) {
      const sp = 40 + q() * 60, ph = q();
      const u = mod(t * sp / 500 + ph, 1);
      const y = base - h - u * 500, x2 = x + Math.sin(u * 6 + q() * 6 + t) * (20 + u * 90);
      spark(ctx, x2, y, 6 + u * 18, u < 0.15 ? '#ffb070' : '#8fa6c8', a * 0.32 * (1 - u));
    }
  });
}
function seaFloor(ctx, a) {
  if (a <= 0.002) return;
  ctx.save(); ctx.globalAlpha = a;
  const g = ctx.createLinearGradient(0, 820, 0, H);
  g.addColorStop(0, '#0b1114'); g.addColorStop(1, '#020405');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 850 + 18 * Math.sin(x * 0.006) + 10 * Math.sin(x * 0.021));
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill(); ctx.restore();
}
// self-copying strand: beads and their complements
const STRAND = ['A', 'C', 'G', 'T', 'T', 'A', 'G', 'C'];
function beadStrand(ctx, x, y, seq, a, gap = 34, r = 12, link = true) {
  if (a <= 0.002) return;
  const x0 = x - (seq.length - 1) * gap / 2;
  if (link) glowStroke(ctx, c => { c.moveTo(x0, y); c.lineTo(x0 + (seq.length - 1) * gap, y); }, 'rgba(220,230,255,0.6)', 2.5, 0, a);
  seq.forEach((b, i) => { dot(ctx, x0 + i * gap, y, r, BASE[b], 10, a); text(ctx, b, x0 + i * gap, y + 1, { size: r * 1.1, font: F.sans, weight: 600, color: '#0a0a14', alpha: a }); });
}
const REP_P = [[[960, 450]], [[960, 340], [960, 580]], [[780, 340], [1140, 340], [780, 580], [1140, 580]]];
function replicators(ctx, cx, cy, t, t0, step, a) {
  if (a <= 0.002) return;
  // generation g starts at t0 + g * step: each strand templates its complement, then the pair parts
  const lv = clamp((t - t0) / step, 0, 2.6);
  const g = Math.floor(lv), f = lv - g;
  const comp = s => s.map(b => PAIR[b]);
  const n = Math.pow(2, g);
  for (let i = 0; i < n; i++) {
    let seq = STRAND;
    for (let k = 0; k < g; k++) if ((i >> (g - 1 - k)) & 1) seq = comp(seq);
    const P = REP_P[g][i];
    const split = g < 2 ? eio((f - 0.62) / 0.38) : 0;
    const PT = g < 2 ? REP_P[g + 1][2 * i] : P, PC = g < 2 ? REP_P[g + 1][2 * i + 1] : P;
    const tx = lerp(P[0], PT[0], split), ty = lerp(P[1] - 24, PT[1] - 24, split);
    beadStrand(ctx, tx, ty, seq, a, 34, 13);
    const cs = comp(seq), x0 = P[0] - (cs.length - 1) * 17;
    const asm = clamp(f / 0.55);
    cs.forEach((b, k) => {
      const tk = clamp(asm * 1.35 - k * 0.045);
      const r = mulberry(i * 31 + k + g * 101);
      const fx = P[0] + (r() - 0.5) * 900, fy = P[1] + (r() - 0.5) * 520;
      let x = lerp(fx, x0 + k * 34, eio(tk)), y = lerp(fy, P[1] + 24, eio(tk));
      x = lerp(x, PC[0] - (cs.length - 1) * 17 + k * 34, split); y = lerp(y, PC[1] - 24, split);
      dot(ctx, x, y, 13, BASE[b], 10, a * (0.45 + 0.55 * tk));
      text(ctx, b, x, y + 1, { size: 14, font: F.sans, weight: 600, color: '#0a0a14', alpha: a * tk });
      if (tk > 0.98 && split < 0.05) glowStroke(ctx, c => { c.moveTo(x, y - 13); c.lineTo(x, ty + 13); }, 'rgba(255,255,255,0.55)', 1.5, 0, a);
    });
    if (asm >= 1) { const yy = lerp(P[1] + 24, PC[1] - 24, split), xx = lerp(x0, PC[0] - (cs.length - 1) * 17, split); glowStroke(ctx, c => { c.moveTo(xx, yy); c.lineTo(xx + 7 * 34, yy); }, 'rgba(220,230,255,0.6)', 2.5, 0, a * 0.8); }
  }
}
SCENES.life = {
  stars(S) { return 1 - S.fade(S.w(1, 'young') - 0.8, S.dur, 0.8) * 0.95; },
  draw(ctx, S) {
    const t = S.t, L = (i, w, k) => S.w(i, w, k);
    const tThird = L(0, 'third'), tRight = L(0, 'right'), tDist = L(0, 'distance'), tWater = L(0, 'water'), tLiq = L(0, 'liquid');
    const tYoung = L(1, 'young'), tVents = L(1, 'vents'), tFloor = L(1, 'floor'), tChem = L(1, 'chemistry'), tTrick = L(1, 'trick'), tMol = L(1, 'molecules'), tCopy = L(1, 'copy');
    const tLife = L(2, 'life'), tBegun = L(2, 'begun'), tInstr = L(2, 'instructions'), tDNA = L(2, 'dna'), tCode = L(2, 'code'), tFour = L(2, 'four');
    const tA = L(2, 'a', 1), tC = L(2, 'c'), tG = L(2, 'g'), tT = L(2, 't', 0);
    const tGen = L(3, 'genome'), tBil = L(3, 'billion'), tLet = L(3, 'letters'), tCopied = L(3, 'copied'), tCorr = L(3, 'corrected'), tRew = L(3, 'rewritten'), tYears = L(3, 'years');
    // ---- the habitable zone
    const hzA = S.o(0, 1.0) * (1 - S.io(tDist, tWater));
    if (hzA > 0) {
      const sx = 150, sy = 480;
      GL.sun(ctx, { cx: sx, cy: sy, R: 120, time: t, tint: '#ffa23a', corona: 1.4, bright: 1.1, alpha: hzA, seed: 2 });
      ctx.save(); ctx.globalAlpha = hzA;
      const zg = ctx.createRadialGradient(sx, sy, 470, sx, sy, 650);
      zg.addColorStop(0, 'rgba(46,242,176,0)'); zg.addColorStop(0.2, 'rgba(46,242,176,0.16)'); zg.addColorStop(0.8, 'rgba(46,242,176,0.16)'); zg.addColorStop(1, 'rgba(46,242,176,0)');
      ctx.fillStyle = zg; ctx.beginPath(); ctx.arc(sx, sy, 650, -1.1, 1.1); ctx.arc(sx, sy, 470, 1.1, -1.1, true); ctx.closePath(); ctx.fill();
      ctx.restore();
      const pl = [[290, '#c8a890', 7, 'Mercury'], [400, '#e8c890', 11, 'Venus'], [560, '#5fb0ff', 12, 'Earth'], [760, '#e07050', 9, 'Mars']];
      pl.forEach(([R, c, s, nm], i) => {
        ctx.save(); ctx.globalAlpha = hzA * 0.3; ctx.strokeStyle = '#d8d0ff'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(sx, sy, R, -1.15, 1.15); ctx.stroke(); ctx.restore();
        const an = -0.25 + i * 0.17 + t * 0.02 / Math.pow(R / 400, 1.5);
        const x = sx + R * Math.cos(an), y = sy + R * Math.sin(an);
        const hi = i === 2 ? S.o(tThird - 0.2, tThird + 0.5) : 0;
        ball(ctx, x, y, s * (1 + 0.6 * hi), c, hzA);
        if (hi > 0) glowStroke(ctx, g => g.arc(x, y, 30 + 4 * Math.sin(t * 4), 0, TAU), C.cyan, 2, 12, hzA * hi);
        text(ctx, nm, x, y + 34, { size: 20, font: F.sans, color: 'rgba(235,232,255,0.75)', alpha: hzA });
      });
      const za = S.o(tRight - 0.3, tRight + 0.5) * hzA;
      label2(ctx, 'Just right: liquid water', '恰到好处：液态水', sx + 560, 200, { size: 28, alpha: za, color: C.teal });
      label2(ctx, 'Too hot', '太热', sx + 330, 820, { size: 24, alpha: za * 0.85, color: C.coral });
      label2(ctx, 'Too cold', '太冷', sx + 860, 820, { size: 24, alpha: za * 0.85, color: C.sky });
    }
    // ---- Earth
    const eA = S.o(tDist - 0.2, tWater) * (1 - S.io(tYoung - 0.3, tYoung + 0.9));
    if (eA > 0) {
      const z = S.io(tDist - 0.2, tLiq + 0.5);
      GL.earth(ctx, { cx: lerp(710, 960, z), cy: lerp(470, 480, z), R: lerp(30, 330, z) * (1 + 0.15 * S.io(tLiq, tYoung + 1)), rot: t * 0.12 + 1.5, tilt: 0.35, sun: [-0.75, 0.3, 0.6], time: t, clouds: 0.9, alpha: eA });
    }
    // ---- into the young ocean: vents and copying molecules
    const seaA = S.o(tYoung - 0.6, tYoung + 0.8) * (1 - S.io(tInstr - 0.4, tInstr + 0.8));
    if (seaA > 0) {
      GL.sea(ctx, { time: t, alpha: seaA, depth: S.io(tYoung, tFloor) * 0.6 });
      seaFloor(ctx, seaA);
      lighter(ctx, () => {
        const r = mulberry(88);
        for (let k = 0; k < 160; k++) {
          const x = mod(r() * W + Math.sin(t * 0.3 + k) * 20 + t * 6, W), y = mod(r() * H + t * (8 + r() * 14), H);
          spark(ctx, x, y, 2 + r() * 3, '#cfe8f0', seaA * (0.25 + 0.3 * r()));
        }
      });
      VENTS.forEach(([x, k], i) => drawVent(ctx, x, 870, 260 * k, seaA * S.o(tVents - 0.6 + i * 0.15, tVents + 0.4 + i * 0.15), t, 50 + i));
      // drifting molecules
      const mA = S.o(tChem - 0.4, tChem + 0.6) * seaA;
      if (mA > 0) {
        const r = mulberry(5);
        for (let k = 0; k < 40; k++) {
          const b = 'ACGT'[k % 4];
          const x = mod(r() * W + t * (10 + r() * 20), W), y = 300 + r() * 450 + Math.sin(t + k) * 15;
          dot(ctx, x, y, 7, BASE[b], 8, mA * 0.55);
        }
      }
      replicators(ctx, 960, 470, t, tMol - 0.4, (tLife - tMol + 0.6) / 2.3, S.o(tTrick, tMol) * seaA);
      // a membrane closes around them: life
      const cell = S.o(tLife - 0.4, tBegun + 0.3) * seaA;
      if (cell > 0) {
        const R = 370 + 8 * Math.sin(t * 2);
        ctx.save(); ctx.globalAlpha = cell;
        const g = ctx.createRadialGradient(960, 470, R * 0.7, 960, 470, R);
        g.addColorStop(0, 'rgba(46,242,176,0)'); g.addColorStop(0.85, 'rgba(46,242,176,0.12)'); g.addColorStop(1, 'rgba(46,242,176,0.32)');
        ctx.fillStyle = g; ctx.beginPath();
        for (let k = 0; k <= 64; k++) { const an = k / 64 * TAU, rr = R * (1 + 0.03 * Math.sin(an * 5 + t * 2)) ; k ? ctx.lineTo(960 + Math.cos(an) * rr, 470 + Math.sin(an) * rr * 0.8) : ctx.moveTo(960 + Math.cos(an) * rr, 470 + Math.sin(an) * rr * 0.8); }
        ctx.fill(); ctx.restore();
        glowStroke(ctx, c => { for (let k = 0; k <= 64; k++) { const an = k / 64 * TAU, rr = R * (1 + 0.03 * Math.sin(an * 5 + t * 2)); k ? c.lineTo(960 + Math.cos(an) * rr, 470 + Math.sin(an) * rr * 0.8) : c.moveTo(960 + Math.cos(an) * rr, 470 + Math.sin(an) * rr * 0.8); } }, C.teal, 3, 18, cell);
      }
    }
    // ---- DNA
    const dA = S.o(tInstr - 0.3, tDNA + 0.3);
    if (dA > 0) {
      const up = S.io(tGen - 0.6, tGen + 0.8);
      drawHelix(ctx, { x0: lerp(120, 640, up), x1: 1800, cy: lerp(500, 300, up), amp: lerp(130, 58, up), pitch: lerp(520, 360, up), phase: t * 0.9, a: dA * (1 - 0.3 * up), letters: (1 - up) * S.o(tCode, tFour), width: lerp(10, 7, up), step: lerp(40, 28, up), reveal: S.io(tInstr - 0.3, tDNA + 0.8) });
      [[tA, 'A', 'adenine', '腺嘌呤'], [tC, 'C', 'cytosine', '胞嘧啶'], [tG, 'G', 'guanine', '鸟嘌呤'], [tT, 'T', 'thymine', '胸腺嘧啶']].forEach(([tt, b, en, zh], i) => {
        const a = S.o(tt - 0.15, tt + 0.4) * (1 - up);
        if (a <= 0) return;
        const x = 960 + (i - 1.5) * 190, y = 790;
        halo(ctx, x, y, 110, BASE[b], a * 0.5);
        text(ctx, b, x, y - 10, { size: 74 * (0.8 + 0.2 * eback(S.p(tt - 0.15, tt + 0.4))), font: F.serif, weight: 600, color: BASE[b], alpha: a, glow: 20 });
        text(ctx, en + ' · ' + zh, x, y + 50, { size: 18, font: F.sans, color: 'rgba(235,232,255,0.75)', alpha: a });
      });
    }
    // ---- the genome: a river of letters
    const gA = S.o(tGen - 0.3, tGen + 0.8);
    if (gA > 0) {
      const rows = 12, cols = 64, cw = 26, rh = 34, x0 = 960 - cols * cw / 2, y0 = 400;
      const shift = t * 40;
      ctx.save();
      ctx.font = `500 21px ${F.mono}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const copyU = S.io(tCopied - 0.2, tCopied + 1.2);
      for (let rI = 0; rI < rows; rI++) for (let c = -1; c < cols + 1; c++) {
        const gc = c + Math.floor(shift / cw) + rI * 97;
        const b = SEQ[mod(gc * 7 + rI * 13, SEQ.length)];
        const x = x0 + c * cw - mod(shift, cw), y = y0 + rI * rh;
        const edge = clamp(Math.min(x - x0, x0 + cols * cw - x) / 120);
        const rowA = S.o(tGen - 0.3 + rI * 0.05, tGen + 0.6 + rI * 0.05);
        let col = BASE[b], al = gA * edge * rowA * 0.85;
        // mutation / correction moments
        const hit = (rI === 5 && c === 30);
        if (hit) {
          const wrong = S.fade(tCorr - 0.8, tCorr + 0.1, 0.2);
          if (wrong > 0.5) col = '#ff3355';
        }
        const rew = (rI * 31 + c * 17) % 53 === 0 ? S.fade(tRew - 0.2, tYears + 1, 0.3) : 0;
        if (rew > 0) { ctx.globalAlpha = al * rew; ctx.fillStyle = '#ffffff'; ctx.fillText(b, x, y); }
        ctx.globalAlpha = al; ctx.fillStyle = col; ctx.fillText(b, x, y);
        if (copyU > 0 && copyU < 1 && rI < rows) { ctx.globalAlpha = al * 0.35 * Math.sin(PI * copyU); ctx.fillText(b, x, y + copyU * 18); }
      }
      ctx.restore();
      const hx = x0 + 30 * cw - mod(shift, cw), hy = y0 + 5 * rh;
      const ring = S.fade(tCorr - 0.8, tRew, 0.3);
      if (ring > 0) glowStroke(ctx, c => c.arc(hx, hy, 22, 0, TAU), S.t < tCorr + 0.1 ? '#ff3355' : C.teal, 2.5, 14, gA * ring);
      const n = 3.1e9 * eio(S.p(tGen, tLet + 0.4));
      text(ctx, '≈ ' + fmtInt(n) + ' letters', 960, 836, { size: 40, font: F.serif, weight: 500, color: C.gold2, alpha: gA * S.o(tBil - 0.4, tBil + 0.4), glow: 14, glowColor: C.gold });
      text(ctx, '人类基因组约 30 亿个碱基对', 960, 880, { size: 22, font: F.zhSans, color: 'rgba(255,217,143,0.85)', alpha: gA * S.o(tLet - 0.2, tLet + 0.6) * (1 - S.p(S.dur - 1.5, S.dur - 0.6)) });
    }
  },
};

// ================================================================== IV · EVOLUTION
const POP = (() => {
  const r = mulberry(1859);
  const G = 7, N = 9, target = 185;
  const fit = h => -Math.abs(h - target);
  const gens = [];
  let cur = Array.from({ length: N }, () => ({ h: 25 + gauss(r) * 18, sz: 0.85 + r() * 0.3, sh: r() }));
  for (let g = 0; g < G; g++) {
    const ranked = cur.map((x, i) => [fit(x.h) + gauss(r) * 6, i]).sort((a, b) => b[0] - a[0]);
    const surv = new Set(ranked.slice(0, Math.ceil(N * 0.45)).map(x => x[1]));
    cur.forEach((x, i) => x.surv = surv.has(i));
    gens.push(cur);
    if (g === G - 1) break;
    const parents = [...surv];
    cur = Array.from({ length: N }, (_, k) => {
      const p = parents[k % parents.length];
      const par = gens[g][p];
      return { h: par.h + 18 + gauss(r) * 16, sz: clamp(par.sz + gauss(r) * 0.08, 0.7, 1.2), sh: clamp(par.sh + gauss(r) * 0.15, 0, 1), parent: p };
    }).sort((a, b) => a.parent - b.parent);
  }
  return gens;
})();
function critter(ctx, x, y, s, hue, sh, a, t, ph) {
  if (a <= 0.002) return;
  const col = hsl(hue, 80, 62);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(Math.sin(t * 2 + ph) * 0.15);
  ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 14;
  ctx.beginPath();
  for (let k = 0; k <= 24; k++) { const an = k / 24 * TAU, rr = s * (1 + 0.18 * sh * Math.sin(an * 3 + ph) + 0.08 * Math.sin(an * 5 + t * 3 + ph)); k ? ctx.lineTo(Math.cos(an) * rr * 1.2, Math.sin(an) * rr) : ctx.moveTo(Math.cos(an) * rr * 1.2, Math.sin(an) * rr); }
  ctx.closePath(); ctx.fill();
  ctx.shadowBlur = 0; ctx.fillStyle = '#0a0a18';
  ctx.beginPath(); ctx.arc(s * 0.45, -s * 0.2, s * 0.14, 0, TAU); ctx.fill();
  ctx.restore();
}
// tree of life: recursive branches
const TREE = (() => {
  const r = mulberry(4);
  const segs = [];
  const grow = (x, y, ang, len, depth, d0) => {
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    segs.push({ x, y, x2, y2, depth, d0, hue: 140 + d0 * 0 + (x2 - 960) * 0.12 });
    if (depth >= 9) return;
    const n = depth < 2 ? 3 : 2;
    for (let k = 0; k < n; k++) {
      const spread = (n === 3 ? (k - 1) * 0.55 : (k ? 0.38 : -0.38)) + gauss(r) * 0.12;
      grow(x2, y2, ang + spread, len * (0.74 + r() * 0.1), depth + 1, d0 + len);
    }
  };
  grow(960, 860, -PI / 2, 130, 0, 0);
  const maxD = Math.max(...segs.map(s => s.d0 + Math.hypot(s.x2 - s.x, s.y2 - s.y)));
  return { segs, maxD };
})();
function drawTree(ctx, grow, a, t, o = {}) {
  if (a <= 0.002) return;
  const D = grow * TREE.maxD;
  ctx.save(); ctx.lineCap = 'round';
  for (const s of TREE.segs) {
    if (s.d0 > D) continue;
    const len = Math.hypot(s.x2 - s.x, s.y2 - s.y);
    const u = clamp((D - s.d0) / len);
    const hl = o.hue ? o.hue(s) : null;
    ctx.globalAlpha = a * (0.85 - s.depth * 0.04) * (hl ? hl[1] : 1);
    ctx.strokeStyle = hl ? hl[0] : hsl(s.hue + s.depth * 6, 70, 62);
    ctx.lineWidth = Math.max(1, 7 - s.depth * 0.7);
    ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(lerp(s.x, s.x2, u), lerp(s.y, s.y2, u)); ctx.stroke();
  }
  ctx.restore();
  lighter(ctx, () => {
    for (const s of TREE.segs) {
      if (s.depth < 9) continue;
      const len = Math.hypot(s.x2 - s.x, s.y2 - s.y);
      if (s.d0 + len > D) continue;
      const hl = o.hue ? o.hue(s) : null;
      spark(ctx, s.x2, s.y2, 9, hl ? hl[0] : hsl(s.hue + 60, 80, 70), a * 0.8 * (0.6 + 0.4 * Math.sin(t * 3 + s.x2)) * (hl ? hl[1] : 1));
    }
  });
}
// silhouettes
function fishShape(c, x, y, s, flip, t, ph) {
  const d = flip ? -1 : 1, w = Math.sin(t * 6 + ph) * 0.15;
  c.moveTo(x + d * s, y);
  c.quadraticCurveTo(x + d * s * 0.2, y - s * 0.45, x - d * s * 0.6, y);
  c.quadraticCurveTo(x + d * s * 0.2, y + s * 0.45, x + d * s, y);
  c.moveTo(x - d * s * 0.55, y);
  c.lineTo(x - d * s * 1.05, y - s * (0.38 + w)); c.lineTo(x - d * s * 0.95, y); c.lineTo(x - d * s * 1.05, y + s * (0.38 - w)); c.closePath();
}
function birdPath(c, x, y, s, t, ph) {
  const f = Math.sin(t * 7 + ph);
  c.moveTo(x - s, y - s * 0.3 * f); c.quadraticCurveTo(x - s * 0.45, y - s * 0.45 * f - s * 0.1, x, y);
  c.quadraticCurveTo(x + s * 0.45, y - s * 0.45 * f - s * 0.1, x + s, y - s * 0.3 * f);
}
function sauropod(c, x, y, s) {
  c.moveTo(x - s * 2.6, y + s * 0.15);
  c.quadraticCurveTo(x - s * 1.6, y - s * 0.25, x - s * 0.9, y - s * 0.45);
  c.quadraticCurveTo(x - s * 0.1, y - s * 0.75, x + s * 0.65, y - s * 0.45);
  c.quadraticCurveTo(x + s * 1.1, y - s * 1.2, x + s * 1.55, y - s * 1.75);
  c.quadraticCurveTo(x + s * 1.75, y - s * 1.95, x + s * 2.05, y - s * 1.85);
  c.quadraticCurveTo(x + s * 2.1, y - s * 1.7, x + s * 1.75, y - s * 1.62);
  c.quadraticCurveTo(x + s * 1.3, y - s * 1.0, x + s * 0.95, y - s * 0.2);
  c.lineTo(x + s * 0.85, y + s * 0.85); c.lineTo(x + s * 0.6, y + s * 0.85); c.lineTo(x + s * 0.55, y + s * 0.15);
  c.lineTo(x - s * 0.55, y + s * 0.15); c.lineTo(x - s * 0.6, y + s * 0.85); c.lineTo(x - s * 0.85, y + s * 0.85); c.lineTo(x - s * 0.95, y + s * 0.05);
  c.quadraticCurveTo(x - s * 1.6, y + s * 0.05, x - s * 2.6, y + s * 0.15);
  c.closePath();
}
function mammal(c, x, y, s) {
  c.moveTo(x - s * 0.9, y);
  c.quadraticCurveTo(x - s * 0.8, y - s * 0.55, x - s * 0.1, y - s * 0.55);
  c.quadraticCurveTo(x + s * 0.45, y - s * 0.6, x + s * 0.7, y - s * 0.35);
  c.lineTo(x + s * 0.75, y - s * 0.62); c.lineTo(x + s * 0.86, y - s * 0.36);
  c.quadraticCurveTo(x + s * 1.2, y - s * 0.25, x + s * 1.45, y - s * 0.05);
  c.quadraticCurveTo(x + s * 1.1, y + s * 0.05, x + s * 0.8, y + s * 0.05);
  c.lineTo(x + s * 0.7, y + s * 0.3); c.lineTo(x + s * 0.55, y + s * 0.3); c.lineTo(x + s * 0.5, y + s * 0.12);
  c.lineTo(x - s * 0.5, y + s * 0.12); c.lineTo(x - s * 0.55, y + s * 0.3); c.lineTo(x - s * 0.7, y + s * 0.3); c.lineTo(x - s * 0.8, y + s * 0.1);
  c.quadraticCurveTo(x - s * 1.6, y + s * 0.1, x - s * 2.2, y - s * 0.2);
  c.quadraticCurveTo(x - s * 1.6, y + s * 0.0, x - s * 0.9, y);
  c.closePath();
}
function plant(ctx, x, y, len, ang, depth, grow, a, t, seed) {
  if (a <= 0.002 || grow <= 0) return;
  const r = mulberry(seed);
  const rec = (x, y, len, ang, d) => {
    const u = clamp(grow * 5 - d);
    if (u <= 0) return;
    const sway = Math.sin(t * 1.2 + x * 0.01) * 0.04 * d;
    const x2 = x + Math.cos(ang + sway) * len * u, y2 = y + Math.sin(ang + sway) * len * u;
    ctx.globalAlpha = a; ctx.lineWidth = Math.max(1, 4 - d * 0.8); ctx.strokeStyle = d < 2 ? '#2b6b3a' : '#4fd08a';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
    if (d < depth && u >= 1) { rec(x2, y2, len * 0.72, ang - 0.45 - r() * 0.2, d + 1); rec(x2, y2, len * 0.72, ang + 0.4 + r() * 0.2, d + 1); }
    else if (d >= depth - 1 && u >= 1) { ctx.save(); ctx.globalAlpha = a * 0.85; ctx.fillStyle = d % 2 ? '#3fbf72' : '#6fe0a0'; ctx.shadowColor = '#3fbf72'; ctx.shadowBlur = 8; ctx.beginPath(); ctx.ellipse(x2, y2, len * 0.42, len * 0.2, ang, 0, TAU); ctx.fill(); ctx.restore(); }
  };
  ctx.save(); ctx.lineCap = 'round'; rec(x, y, len, ang, 0); ctx.restore();
}
SCENES.evolution = {
  stars(S) { return 0.5; },
  draw(ctx, S) {
    const t = S.t, L = (i, w, k) => S.w(i, w, k);
    const tCop = L(0, 'copies'), tPerf = L(0, 'perfect'), tVar = L(0, 'variations'), tSurv = L(0, 'survived'), tPass = L(0, 'passed'), tRest = L(0, 'rest'), tFaded = L(0, 'faded');
    const tNat = L(1, 'natural'), tSel = L(1, 'selection'), tGiven = L(1, 'given'), tAst = L(1, 'astonishing');
    const tCells = L(2, 'cells'), tBodies = L(2, 'bodies'), tSeas = L(2, 'seas'), tLand = L(2, 'land'), tAir = L(2, 'air');
    const tSixty = L(3, 'sixtysix'), tAstro = L(3, 'asteroid'), tEnded = L(3, 'ended'), tDino = L(3, 'dinosaurs'), tSmall = L(3, 'small'), tMam = L(3, 'mammals'), tInh = L(3, 'inherited');
    // ---- generations: variation and selection
    const popA = S.o(0.6, 1.6) * (1 - S.io(tNat - 0.5, tNat + 0.4));
    if (popA > 0) {
      const G = POP.length, rowT = g => lerp(tCop - 0.4, tFaded - 0.4, g / (G - 1));
      const X = i => 960 + (i - 4) * 128, Y = g => 260 + g * 88;
      for (let g = 0; g < G; g++) {
        const ra = S.o(rowT(g), rowT(g) + 0.5) * popA;
        if (ra <= 0) continue;
        const judged = S.o(rowT(g) + 0.55, rowT(g) + 1.0);
        POP[g].forEach((c, i) => {
          if (g > 0) {
            const pi = c.parent;
            glowStroke(ctx, q => { q.moveTo(X(pi), Y(g - 1) + 22); q.bezierCurveTo(X(pi), Y(g) - 40, X(i), Y(g - 1) + 50, X(i), Y(g) - 22); }, hsl(c.h, 60, 60, 0.5), 1.3, 0, ra * 0.7);
          }
          const dead = !c.surv;
          const al = ra * (dead ? lerp(1, 0.18, judged * S.o(tRest - 0.5, tFaded + 0.3) + judged * 0.5) : 1);
          critter(ctx, X(i), Y(g), 18 * c.sz, c.h, c.sh, al, t, i + g * 9);
          if (!dead && judged > 0 && g < G - 1) dot(ctx, X(i), Y(g) - 32, 3, '#ffffff', 6, ra * judged * 0.8);
        });
      }
      // the "never perfect" copy: one mutant highlighted
      const mu = S.fade(tPerf - 0.3, tVar + 0.8, 0.4) * popA;
      if (mu > 0) { glowStroke(ctx, q => q.arc(X(6), Y(1), 34, 0, TAU), C.gold, 2, 12, mu); text(ctx, 'a copying error · 复制差错', X(6) + 48, Y(1), { size: 20, font: F.sans, color: C.gold2, align: 'left', alpha: mu }); }
      text(ctx, 'generations ↓ · 世代', 170, 260, { size: 20, font: F.sans, color: 'rgba(235,232,255,0.6)', alpha: popA * S.o(tCop, tCop + 1), align: 'left' });
      const envA = S.o(tSurv - 0.5, tSurv + 0.5) * popA;
      if (envA > 0) {
        ctx.save(); ctx.globalAlpha = envA;
        const gx = ctx.createLinearGradient(1560, 0, 1760, 0);
        for (let k = 0; k <= 10; k++) gx.addColorStop(k / 10, hsl(20 + k * 22, 80, 60));
        ctx.fillStyle = gx; ctx.fillRect(1560, 250, 200, 10); ctx.restore();
        text(ctx, 'fits the environment best →', 1660, 286, { size: 17, font: F.sans, color: 'rgba(235,232,255,0.7)', alpha: envA });
        text(ctx, '最适应环境', 1660, 312, { size: 17, font: F.zhSans, color: 'rgba(255,217,143,0.8)', alpha: envA });
      }
    }
    // ---- natural selection builds a tree of life
    const nsA = S.fade(tNat - 0.3, tGiven + 0.2, 0.5);
    if (nsA > 0) label2(ctx, 'Natural selection', '自然选择', 960, 470, { size: 76, alpha: nsA, color: C.white, gap: 74 });
    const trA = S.o(tGiven - 0.2, tGiven + 0.6) * (1 - S.io(tCells - 0.5, tCells + 0.5));
    if (trA > 0) drawTree(ctx, S.io(tGiven - 0.2, tAst + 1.4), trA, t);
    // ---- cells join into bodies
    const mcA = S.fade(tCells - 0.4, tSeas - 0.3, 0.5);
    if (mcA > 0) {
      const j = S.io(tCells, tBodies + 0.3);
      for (let k = 0; k < 42; k++) {
        const an = k * 2.39996, d = 18 * Math.sqrt(k + 0.5);
        const r = mulberry(k + 3);
        const fx = 960 + (r() - 0.5) * 1300, fy = 480 + (r() - 0.5) * 600;
        const x = lerp(fx, 960 + Math.cos(an) * d * 1.6, j), y = lerp(fy, 480 + Math.sin(an) * d * 1.6, j);
        dot(ctx, x, y, 13, hsl(150 + k * 3, 70, 55), 12, mcA * 0.85);
        dot(ctx, x - 3, y - 3, 4, '#ffffff', 0, mcA * 0.5);
      }
      if (j > 0.6) glowStroke(ctx, q => q.arc(960, 480, 210, 0, TAU), C.teal, 2, 16, mcA * (j - 0.6) / 0.4 * 0.7);
    }
    // ---- seas, land and air
    const scA = S.o(tSeas - 0.5, tSeas + 0.4);
    if (scA > 0) {
      const dark = S.io(tAstro + 0.3, tEnded + 0.6) * (1 - S.io(tSmall - 0.3, tInh + 0.8) * 0.8);
      const sea = 900, hz = 560;
      // sky
      ctx.save(); ctx.globalAlpha = scA;
      const sk = ctx.createLinearGradient(0, 0, 0, hz);
      sk.addColorStop(0, mixHex('#0b1b3a', '#140806', dark)); sk.addColorStop(1, mixHex('#3a5f8a', '#3a1a0a', dark));
      ctx.fillStyle = sk; ctx.fillRect(0, 0, W, hz);
      // sea (left) and land (right)
      const sg = ctx.createLinearGradient(0, hz, 0, H);
      sg.addColorStop(0, mixHex('#1a5a7a', '#2a1a14', dark)); sg.addColorStop(1, '#031018');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(0, hz);
      for (let x = 0; x <= sea + 200; x += 20) ctx.lineTo(x, hz + 4 * Math.sin(x * 0.03 + t * 2));
      ctx.lineTo(sea + 400, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      // distant hills in haze
      ctx.fillStyle = mixHex('#24365a', '#2a1610', dark); ctx.globalAlpha = scA * 0.85;
      ctx.beginPath(); ctx.moveTo(620, hz);
      for (let x = 620; x <= W; x += 20) ctx.lineTo(x, hz - 40 - 60 * Math.pow(Math.sin((x - 620) * 0.0042), 2) - 25 * Math.sin(x * 0.013));
      ctx.lineTo(W, hz); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = scA;
      const shore = y => sea + 40 + (y - hz) * 0.35 + 30 * Math.sin((y - hz) * 0.012);
      const lg = ctx.createLinearGradient(0, hz - 40, 0, H);
      lg.addColorStop(0, mixHex('#3c5a2e', '#241810', dark)); lg.addColorStop(0.4, mixHex('#24381c', '#160e08', dark)); lg.addColorStop(1, '#070806');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(sea - 60, hz + 2);
      for (let x = sea - 60; x <= W; x += 30) ctx.lineTo(x, hz - 22 * clamp((x - sea) / 260) - 26 * Math.sin((x - sea) * 0.004) * clamp((x - sea) / 300));
      ctx.lineTo(W, H);
      for (let y = H; y >= hz; y -= 20) ctx.lineTo(shore(y), y);
      ctx.closePath(); ctx.fill();
      // a sandy beach along the shore
      ctx.strokeStyle = mixHex('#c8a870', '#3a2a1a', dark); ctx.lineWidth = 10; ctx.globalAlpha = scA * 0.55;
      ctx.beginPath(); for (let y = hz + 4; y <= H; y += 20) { const x = shore(y) - 4; y === hz + 4 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
      ctx.globalAlpha = scA;
      ctx.restore();
      // fish
      const fA = S.o(tSeas - 0.2, tSeas + 0.8) * scA * (1 - 0.7 * dark);
      if (fA > 0) {
        const r = mulberry(12);
        for (let k = 0; k < 14; k++) {
          const sp = 30 + r() * 50, y = hz + 80 + r() * 380, s = 14 + r() * 22, flip = r() < 0.5;
          const x = mod((flip ? -1 : 1) * t * sp + r() * 1200, 1000) - 60;
          glowFill(ctx, q => fishShape(q, x, y + Math.sin(t + k) * 8, s, flip, t, k), hsl(180 + k * 9, 60, 60), 8, fA * 0.8);
        }
      }
      // plants climb onto land
      const pA = S.o(tLand - 0.3, tLand + 0.5) * scA;
      if (pA > 0) {
        const kill = S.io(tAstro + 0.4, tEnded + 0.8), regrow = S.io(tMam - 0.4, tInh + 1.5);
        const g = S.io(tLand - 0.3, tAir + 1.2) * (1 - 0.7 * kill) + 0.7 * kill * regrow;
        [[1080, 70, 3], [1240, 110, 4], [1420, 90, 4], [1600, 130, 5], [1760, 80, 4], [1880, 100, 4]].forEach(([x, len, d], i) => plant(ctx, x, hz - 10 - 20 * clamp((x - 900) / 300), len, -PI / 2 + (i % 2 ? 0.08 : -0.06), d, g, pA * (1 - 0.6 * dark), t, i + 7));
      }
      // birds take to the air
      const bA = S.o(tAir - 0.3, tAir + 0.6) * scA * (1 - S.io(tAstro, tAstro + 1));
      if (bA > 0) {
        const r = mulberry(21);
        for (let k = 0; k < 9; k++) {
          const x = mod(t * (60 + r() * 50) + r() * W, W + 200) - 100, y = 160 + r() * 260 + Math.sin(t * 0.8 + k) * 20;
          glowStroke(ctx, q => birdPath(q, x, y, 16 + r() * 12, t, k), '#e8f0ff', 2.6, 6, bA * 0.9);
        }
      }
      // the age of the dinosaurs ends
      const dA = S.o(tSixty - 0.3, tSixty + 0.6) * scA * (1 - S.io(tEnded, tDino + 0.6));
      if (dA > 0) {
        glowFill(ctx, q => sauropod(q, 1450, hz - 62, 58), '#0c0c14', 0, dA);
        glowFill(ctx, q => sauropod(q, 1730, hz - 46, 36), '#0c0c14', 0, dA * 0.9);
      }
      const imp = tAstro + 0.6;
      const stA = S.p(tAstro - 0.6, imp);
      if (stA > 0 && stA < 1) {
        const x = lerp(300, 1290, stA), y = lerp(-60, hz - 10, stA);
        glowStroke(ctx, q => { q.moveTo(x - 260, y - 150); q.lineTo(x, y); }, '#ffd0a0', 5, 24, 0.9 * scA);
        starburst(ctx, x, y, 9, '#fff0d0', scA, 0.5);
      }
      const fl = S.p(imp - 0.05, imp + 0.05) * (1 - S.o(imp + 0.05, imp + 2.2));
      if (fl > 0) { halo(ctx, 1290, hz, 1500, '#fff0d0', fl * scA); halo(ctx, 1290, hz, 400, '#ffffff', fl * scA); }
      const ash = S.fade(imp, tDino + 0.6, 1.4) * scA;
      if (ash > 0) {
        const u = S.p(imp, imp + 4);
        GL.nebula(ctx, { mode: 0, cx: 1290, cy: hz - 100, scale: 380 + 300 * u, R: 0.4 + 1.6 * eout(u), time: t * 3, c1: '#ff7a3a', c2: '#5a3020', c3: '#ffb070', dens: 1.4, bright: 0.9, alpha: ash, seed: 13, comp: 'lighter' });
      }
      const mA = S.o(tMam - 0.3, tMam + 0.6) * scA;
      if (mA > 0) {
        const dawn = S.io(tMam - 0.3, tInh + 1.5);
        halo(ctx, 1500, hz, 700, '#ffb070', mA * 0.35 * dawn);
        glowFill(ctx, q => mammal(q, 1330, hz - 14, 36), '#0d0b10', 0, mA);
        glowStroke(ctx, q => mammal(q, 1330, hz - 14, 36), 'rgba(255,190,120,0.7)', 1.5, 8, mA * dawn);
        text(ctx, 'early mammals · 早期哺乳动物', 1330, hz + 60, { size: 20, font: F.sans, color: 'rgba(255,230,200,0.85)', alpha: S.o(tInh, tInh + 0.6) * scA });
      }
    }
  },
};

// ================================================================== V · THE MIND
function bulb(ctx, x, y, s, glow, a) {
  if (a <= 0.002) return;
  halo(ctx, x, y, s * 3.2, '#ffc46a', a * glow * 0.6);
  glowStroke(ctx, c => { c.arc(x, y, s, PI * 0.75, PI * 0.25 + TAU); c.lineTo(x + s * 0.42, y + s * 1.25); c.lineTo(x - s * 0.42, y + s * 1.25); c.closePath(); }, 'rgba(235,232,255,0.8)', 2.5, 10, a);
  for (let k = 0; k < 3; k++) glowStroke(ctx, c => { c.moveTo(x - s * 0.45, y + s * (1.38 + k * 0.17)); c.lineTo(x + s * 0.45, y + s * (1.38 + k * 0.17)); }, 'rgba(200,195,230,0.75)', 3, 0, a);
  glowStroke(ctx, c => { c.moveTo(x - s * 0.25, y + s * 1.1); c.lineTo(x - s * 0.18, y + s * 0.05); for (let k = 0; k <= 6; k++) c.lineTo(x - s * 0.18 + k * s * 0.06, y + s * (k % 2 ? -0.08 : 0.05)); c.lineTo(x + s * 0.25, y + s * 1.1); }, '#ffd27a', 2.2, 14 * glow, a * (0.5 + 0.5 * glow));
}
SCENES.mind = {
  stars(S) { return 0.6; },
  draw(ctx, S) {
    const t = S.t, L = (i, w, k) => S.w(i, w, k);
    const tAbout = L(0, 'about'), tAfrica = L(0, 'africa'), tSpec = L(0, 'species'), tApp = L(0, 'appeared');
    const tInside = L(1, 'inside'), tSkulls = L(1, 'skulls'), tEighty = L(1, 'eightysix'), tNeur = L(1, 'neurons'), tTrade = L(1, 'trade'), tHund = L(1, 'hundred'), tConn = L(1, 'connections');
    const tRuns = L(2, 'runs'), tTwenty = L(2, 'twenty'), tWatts = L(2, 'watts'), tBulb = L(2, 'bulb'), tYet = L(2, 'yet'), tPic = L(2, 'picture'), tBirth = L(2, 'birth'), tUni = L(2, 'universe');
    // ---- our species: the stardust head
    const zoom = S.io(tInside - 0.3, tSkulls + 0.6), back = S.io(tRuns - 0.6, tTwenty);
    const hA = S.o(0.2, 1.6) * (1 - zoom * (1 - back));
    if (hA > 0) {
      const bx = HEAD.brain[0], by = HEAD.brain[1];
      const Bx = 960 + bx * 600, By = 500 + by * 600;
      const sz = lerp(600, 4200, zoom), czx = Bx - bx * sz, czy = By - by * sz;
      const s = lerp(sz, 520, back), cx = lerp(czx, 620, back), cy = lerp(czy, 530, back);
      HEAD.draw(ctx, cx, cy, s, hA, t, { gather: S.io(0.2, tSpec + 0.4), neurons: S.o(tApp, tApp + 1) * 0.7 + back * 0.3, glow: S.o(tPic - 0.3, tPic + 0.5) * 0.5 });
      const la = S.fade(tSpec - 0.2, tInside - 0.4, 0.5);
      label2(ctx, 'Homo sapiens', '智人', 1420, 470, { size: 54, italic: true, alpha: la, color: C.gold2, gap: 52 });
    }
    // ---- inside the skull: neurons
    const nA = S.o(tInside, tSkulls + 0.6) * (1 - S.io(tRuns - 0.8, tRuns + 0.2));
    if (nA > 0) {
      NEURONS.draw(ctx, t, nA, { grow: S.io(tInside, tNeur + 0.5), color: '#9a7bff', spike: '#ffe7b0' });
      const c1 = S.o(tEighty - 0.2, tNeur + 0.3) * nA;
      if (c1 > 0) {
        card(ctx, 560, 700, 800, 150, C.violet, c1 * 0.9);
        const n1 = 86e9 * eio(S.p(tEighty - 0.2, tNeur + 0.4));
        text(ctx, fmtInt(n1) + '  neurons', 960, 742, { size: 40, font: F.serif, weight: 500, color: C.white, alpha: c1 });
        text(ctx, '约 860 亿个神经元', 960, 784, { size: 22, font: F.zhSans, color: 'rgba(255,217,143,0.9)', alpha: c1 });
        const c2 = S.o(tHund - 0.2, tConn + 0.3) * nA;
        if (c2 > 0) {
          const n2 = 1e14 * eio(S.p(tHund - 0.2, tConn + 0.4));
          text(ctx, '≈ ' + fmtInt(n2) + '  connections · 约 100 万亿个连接', 960, 826, { size: 22, font: F.sans, weight: 500, color: C.gold2, alpha: c2 });
        }
      }
    }
    // ---- twenty watts, and a mind that pictures the Big Bang
    const bA = S.o(tTwenty - 0.3, tWatts + 0.3);
    if (bA > 0) {
      const dimGlow = 0.35 + 0.1 * Math.sin(t * 3);
      bulb(ctx, 1420, 360, 70, dimGlow, bA * (1 - S.io(tYet - 0.3, tPic)));
      text(ctx, '≈ 20 W', 1420, 600, { size: 64, font: F.serif, weight: 500, color: C.gold2, alpha: bA * (1 - S.io(tYet - 0.3, tPic)), glow: 16, glowColor: C.gold });
      label2(ctx, 'less than a dim light bulb', '比一盏昏暗的灯泡还低', 1420, 670, { size: 26, alpha: S.o(tBulb - 0.4, tBulb + 0.4) * (1 - S.io(tYet - 0.3, tPic)) });
      const bb = S.o(tPic - 0.3, tBirth + 0.6);
      if (bb > 0) {
        const bx = 620 + HEAD.brain[0] * 520, by = 530 + HEAD.brain[1] * 520;
        const tx = 1360, ty = 430, R = lerp(40, 260, eout(S.p(tPic - 0.2, tUni + 1.5)));
        // a thought: from the brain to a vision of the beginning
        for (let k = 0; k < 3; k++) dot(ctx, lerp(bx + 120, tx - 280, (k + 1) / 4), lerp(by - 10, ty, (k + 1) / 4) - 30 * Math.sin(PI * (k + 1) / 4), 6 + k * 4, '#ffe7b0', 10, bb * 0.8);
        GL.nebula(ctx, { mode: 1, cx: tx, cy: ty, scale: 1, R, time: t, bright: 1.2, alpha: bb, seed: 1, comp: 'lighter' });
        glowStroke(ctx, c => c.arc(tx, ty, 300, 0, TAU), 'rgba(255,231,176,0.5)', 1.5, 12, bb * S.o(tBirth, tUni + 0.6));
      }
    }
  },
};
