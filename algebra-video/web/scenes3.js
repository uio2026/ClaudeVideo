/* Scenes: VII Symmetry of Nature, VIII The Cube, IX The Monster. */
'use strict';

// rock-salt crystal: a cube of alternating ions, drawn back to front
function drawCrystal(ctx, cx, cy, sc, ax, ay, a = 1, n = 2) {
  if (a <= 0.002) return;
  const atoms = [];
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++) {
    const p = rot3([i * sc, j * sc, k * sc], ax, ay);
    atoms.push({ p, big: mod(i + j + k, 2) === 0, q: [i, j, k] });
  }
  const P = p => { const f = 1500 / (1500 + p[2]); return [cx + p[0] * f, cy + p[1] * f, f]; };
  ctx.save(); ctx.globalAlpha *= a;
  ctx.strokeStyle = 'rgba(200,220,255,0.22)'; ctx.lineWidth = 1.2; ctx.beginPath();
  for (const at of atoms) for (let d = 0; d < 3; d++) {
    if (at.q[d] === n) continue;
    const q2 = at.q.slice(); q2[d]++;
    const b = rot3(q2.map(v => v * sc), ax, ay);
    const A = P(at.p), B = P(b);
    ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]);
  }
  ctx.stroke();
  atoms.sort((x, y) => y.p[2] - x.p[2]);
  for (const at of atoms) {
    const [x, y, f] = P(at.p);
    const r = (at.big ? 17 : 10) * f;
    const col = at.big ? '#3fe8b0' : '#b48bff';
    const depth = clamp(0.45 + 0.55 * (1 - (at.p[2] + n * sc * 1.8) / (n * sc * 3.6)));
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, col); g.addColorStop(1, hexA(col, 0.25));
    ctx.globalAlpha = a * depth;
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// ================================================================== VII SYMMETRY OF NATURE
SCENES.nature = {
  draw(ctx, S) {
    const t = S.t, L = (i, w, k) => S.w(i, w, k);
    const tRep = L(0, 'repeating'), t17 = L(0, 'seventeen');
    const tCraft = L(1, 'craftsmen'), tGran = L(1, 'granada'), tFed = L(1, 'fyodorov'), t1891 = L(1, 'eighteen');
    const tThree = L(2, 'three'), tCrys = L(2, 'crystal');
    const tNoe = L(3, 'nurter'), tRes = L(3, 'reshape'), tCont = L(3, 'continuous'), tCons = L(3, 'conservation');
    const tTime = L(4, 'time'), tSpace = L(4, 'space'), tRot = L(4, 'rotation');
    const tGell = L(5, 'gell'), tSU = L(5, 'three'), tEmpty = L(5, 'empty');
    const tPred = L(6, 'predicted'), tTwo = L(6, 'two'), tFound = L(6, 'omega');
    // ---- the 17 wallpaper groups
    const gridA = S.o(tRep - 0.6, tRep + 0.3) * (1 - S.p(tCraft - 0.5, tCraft + 0.3));
    if (gridA > 0) {
      const pw = 214, ph = 160, gx = 18, gy = 52, x0 = (W - (6 * pw + 5 * gx)) / 2, y0 = 225;
      const panels = [];
      WALLPAPER.ORDER.forEach((g, i) => {
        const a = S.o(tRep - 0.4 + i * 0.12, tRep + 0.1 + i * 0.12) * gridA;
        if (a <= 0) return;
        const x = x0 + (i % 6) * (pw + gx), y = y0 + Math.floor(i / 6) * (ph + gy);
        panels.push({ x, y, w: pw, h: ph, group: g, cell: 62, hue: 0.62 + i * 0.045, msize: 0.17, mc: [0.3, 0.22], radius: 12, alpha: a, off: [t * 0.04, t * 0.015], showCell: 0.6 });
      });
      if (panels.length) ctx.drawImage(GL.wallpaper(panels), 0, 0);
      WALLPAPER.ORDER.forEach((g, i) => {
        const a = S.o(tRep - 0.4 + i * 0.12, tRep + 0.1 + i * 0.12) * gridA;
        const x = x0 + (i % 6) * (pw + gx), y = y0 + Math.floor(i / 6) * (ph + gy);
        text(ctx, g, x + pw / 2, y + ph + 22, { size: 24, font: F.serif, italic: true, weight: 500, color: C.gold2, alpha: a });
      });
      const x = x0 + 5 * (pw + gx), y = y0 + 2 * (ph + gy);
      const na = S.o(t17 - 0.2, t17 + 0.5) * gridA;
      card(ctx, x, y, pw, ph, C.gold, na, 12);
      text(ctx, '17', x + pw / 2, y + ph / 2 - 8, { size: 84, font: F.serif, weight: 600, color: C.gold2, alpha: na, glow: 20 });
      text(ctx, 'wallpaper groups · 壁纸群', x + pw / 2, y + ph + 22, { size: 18, font: F.zhSans, color: 'rgba(240,235,255,0.75)', alpha: na });
    }
    // ---- Granada: a star-and-cross wall through a horseshoe arch
    const gr = S.o(tCraft - 0.4, tCraft + 0.6) * (1 - S.p(tThree - 0.5, tThree + 0.4));
    if (gr > 0) {
      const ax = 960, top = 175, bot = 835, hw = 330;
      ctx.save(); ctx.globalAlpha *= gr;
      const arch = c => {
        c.moveTo(ax - hw, bot); c.lineTo(ax - hw, top + 300);
        c.bezierCurveTo(ax - hw - 30, top + 130, ax - 120, top + 10, ax, top);
        c.bezierCurveTo(ax + 120, top + 10, ax + hw + 30, top + 130, ax + hw, top + 300);
        c.lineTo(ax + hw, bot); c.closePath();
      };
      ctx.beginPath(); arch(ctx); ctx.save(); ctx.clip();
      starCross(ctx, ax, 505, 118, { rot: 0.0 + t * 0.012, x0: ax - hw - 40, y0: top - 10, x1: ax + hw + 40, y1: bot + 10, bg: '#e3cfa2' });
      const v = ctx.createRadialGradient(ax, 520, 120, ax, 520, 520);
      v.addColorStop(0, 'rgba(255,220,160,0)'); v.addColorStop(1, 'rgba(20,10,30,0.55)');
      ctx.fillStyle = v; ctx.fillRect(ax - hw - 40, top - 10, 2 * hw + 80, bot - top + 20);
      ctx.restore();
      ctx.restore();
      glowStroke(ctx, c => arch(c), C.gold, 4, 22, gr);
      glowStroke(ctx, c => { ctx.save(); ctx.translate(ax, 505); ctx.scale(1.06, 1.03); ctx.translate(-ax, -505); arch(c); ctx.restore(); }, hexA(C.gold, 0.5), 1.4, 0, gr);
      const fa = S.o(tFed - 0.2, tFed + 0.6) * gr;
      text(ctx, 'E. S. Fedorov, 1891:', 1560, 470, { size: 36, font: F.serif, italic: true, color: 'rgba(240,235,255,0.85)', alpha: fa });
      text(ctx, 'exactly 17', 1560, 532, { size: 58, font: F.serif, weight: 600, color: C.gold2, alpha: S.o(t1891 - 0.2, t1891 + 0.6) * gr, glow: 12 });
      text(ctx, 'p4m · star and cross', 360, 520, { size: 32, font: F.serif, italic: true, color: 'rgba(240,235,255,0.7)', alpha: S.o(tGran, tGran + 0.8) * gr });
    }
    // ---- crystals: 230 space groups
    const cr = S.o(tThree - 0.3, tThree + 0.6) * (1 - S.p(tNoe - 0.6, tNoe + 0.2));
    if (cr > 0) {
      halo(ctx, 760, 480, 420, C.teal, 0.25 * cr);
      drawCrystal(ctx, 760, 480, 78, -0.45 + t * 0.05, 0.6 + t * 0.22, cr);
      const n230 = Math.round(230 * eout(S.p(tThree, tCrys - 0.2)));
      text(ctx, String(n230), 1420, 430, { size: 150, font: F.serif, weight: 600, color: C.teal, alpha: cr, glow: 26 });
      text(ctx, 'space groups · 空间群', 1420, 535, { size: 34, font: F.serif, italic: true, color: 'rgba(230,255,245,0.85)', alpha: cr });
      text(ctx, 'rock salt, NaCl', 760, 800, { size: 22, font: F.sans, weight: 300, color: 'rgba(230,225,255,0.55)', alpha: cr, ls: 1 });
    }
    // ---- Noether: from discrete to continuous symmetry
    const nA = S.o(tNoe - 0.4, tNoe + 0.5) * (1 - S.p(tTime - 0.6, tTime + 0.1));
    if (nA > 0) {
      const cx = 960, cy = 420, R = 200;
      const dens = S.p(tRes, tCont + 0.6);
      const N = Math.round(6 * Math.pow(2, dens * 6));
      const spin = t * 0.5;
      if (dens < 0.98) for (let k = 0; k < N; k++) { const a = spin + k * TAU / N; dot(ctx, cx + R * Math.cos(a), cy + R * Math.sin(a), Math.max(1.5, 7 - dens * 5), hsl(200 + k * 360 / N, 90, 66), 8, nA); }
      const ring = S.p(tCont - 0.2, tCont + 0.8);
      if (ring > 0) {
        ctx.save(); ctx.globalAlpha *= nA * ring;
        const g = ctx.createConicGradient(spin, cx, cy);
        for (let k = 0; k <= 6; k++) g.addColorStop(k / 6, hsl(200 + k * 60, 90, 64));
        ctx.strokeStyle = g; ctx.lineWidth = 6; ctx.shadowColor = '#9fdcff'; ctx.shadowBlur = 24;
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
        ctx.restore();
        jewel(ctx, cx + R * Math.cos(spin * 2.2), cy + R * Math.sin(spin * 2.2), 10, '#ffffff', nA * ring);
      }
      text(ctx, 'Emmy Noether', cx, cy - 18, { size: 60, font: F.serif, italic: true, weight: 500, color: '#fff0d8', alpha: nA * S.o(tNoe - 0.2, tNoe + 0.6), glow: 14 });
      text(ctx, '1882 – 1935', cx, cy + 34, { size: 22, font: F.sans, weight: 300, color: 'rgba(240,235,255,0.7)', alpha: nA * S.o(tNoe, tNoe + 0.8), ls: 3 });
      tex('noether', cx, cy + R + 110, { alpha: nA * S.o(tCons - 0.4, tCons + 0.4) });
    }
    // ---- triptych: time, space, rotation
    const trA = S.o(tTime - 0.4, tTime + 0.3) * (1 - S.p(tGell - 0.5, tGell + 0.3));
    if (trA > 0) {
      const items = [
        [400, tTime, C.amber, 'time · 时间', 'energy  E', '能量', 'tsym'],
        [960, tSpace, C.cyan, 'space · 空间', 'momentum  p', '动量', 'xsym'],
        [1520, tRot, C.rose, 'rotation · 旋转', 'angular momentum  L', '角动量', 'rsym'],
      ];
      items.forEach(([x, t0, col, top, q, zh, id], i) => {
        const a = S.o(t0 - 0.3, t0 + 0.4) * trA;
        if (a <= 0) return;
        card(ctx, x - 240, 272, 480, 540, col, a);
        const cy = 405;
        if (i === 0) {
          // a clock whose hand sweeps: the laws are the same at every moment
          glowStroke(ctx, c => c.arc(x, cy, 80, 0, TAU), col, 2.4, 12, a);
          const h = t * 1.8; glowStroke(ctx, c => { c.moveTo(x, cy); c.lineTo(x + 62 * Math.sin(h), cy - 62 * Math.cos(h)); }, '#ffffff', 3, 10, a);
          for (let k = 0; k < 12; k++) dot(ctx, x + 70 * Math.sin(k * PI / 6), cy - 70 * Math.cos(k * PI / 6), 2.5, col, 0, a);
        } else if (i === 1) {
          // a lattice sliding sideways
          ctx.save(); ctx.beginPath(); ctx.rect(x - 200, cy - 90, 400, 180); ctx.clip();
          const off = (t * 40) % 40;
          for (let gx = -6; gx <= 6; gx++) for (let gy = -2; gy <= 2; gy++) dot(ctx, x + gx * 40 + off, cy + gy * 40, 4, col, 8, a * (1 - Math.abs(gx) / 7));
          ctx.restore();
          glowStroke(ctx, c => { c.moveTo(x - 60, cy + 115); c.lineTo(x + 60, cy + 115); arrowHead(c, x + 60, cy + 115, 0, 14); }, '#ffffff', 2.5, 10, a);
        } else {
          // a spinning wheel
          const sp = t * 1.4;
          glowStroke(ctx, c => c.arc(x, cy, 82, 0, TAU), col, 2.4, 12, a);
          for (let k = 0; k < 6; k++) { const an = sp + k * PI / 3; glowStroke(ctx, c => { c.moveTo(x, cy); c.lineTo(x + 82 * Math.cos(an), cy + 82 * Math.sin(an)); }, hexA(col, 0.8), 1.6, 0, a); }
          arcArrow(ctx, x, cy, 108, -PI * 0.9, -PI * 0.2, '#ffffff', 2.5, a, 13);
        }
        text(ctx, top, x, 540, { size: 30, font: F.serif, italic: true, color: 'rgba(245,240,255,0.92)', alpha: a });
        tex(id, x, 588, { alpha: a });
        const qa = S.o(t0 + 0.5, t0 + 1.1) * trA;
        glowStroke(ctx, c => { c.moveTo(x, 622); c.lineTo(x, 660); arrowHead(c, x, 660, PI / 2, 12); }, col, 2.5, 10, qa);
        text(ctx, q, x, 700, { size: 34, font: F.serif, weight: 600, color: col, alpha: qa, glow: 12 });
        text(ctx, zh, x, 746, { size: 26, font: F.zhSerif, color: hexA(col, 0.85), alpha: qa });
      });
    }
    // ---- the eightfold way: the baryon decuplet
    const dA = S.o(tGell - 0.3, tGell + 0.6);
    if (dA > 0) {
      const ox = 860, rows = [[300, 0, ['Δ⁻', 'Δ⁰', 'Δ⁺', 'Δ⁺⁺']], [420, -1, ['Σ*⁻', 'Σ*⁰', 'Σ*⁺']], [540, -2, ['Ξ*⁻', 'Ξ*⁰']], [660, -3, ['Ω⁻']]];
      const masses = ['1232', '1385', '1530'];
      const nodes = [];
      rows.forEach(([y, s, names], r) => names.forEach((nm, k) => nodes.push({ x: ox + (k - (names.length - 1) / 2) * 150, y, nm, r })));
      // triangle frame
      const tri = [[nodes[0].x, nodes[0].y], [nodes[3].x, nodes[3].y], [nodes[9].x, nodes[9].y]];
      glowStroke(ctx, c => polyPath(c, tri), hexA(C.violet, 0.8), 2, 14, dA * S.o(tGell, tGell + 1));
      glowStroke(ctx, c => { c.moveTo(ox - 330, 760); c.lineTo(ox + 330, 760); arrowHead(c, ox + 330, 760, 0, 12); }, 'rgba(220,215,255,0.4)', 1.4, 0, dA);
      text(ctx, 'isospin I₃', ox + 260, 790, { size: 20, font: F.serif, italic: true, color: 'rgba(220,215,255,0.6)', alpha: dA });
      text(ctx, 'strangeness ↓', ox - 420, 480, { size: 20, font: F.serif, italic: true, color: 'rgba(220,215,255,0.6)', alpha: dA });
      nodes.forEach((n, i) => {
        const a = S.o(tGell + 0.2 + i * 0.12, tGell + 0.6 + i * 0.12) * dA;
        if (n.nm === 'Ω⁻') {
          const found = S.o(tFound - 0.1, tFound + 0.4);
          const em = S.o(tEmpty - 0.3, tEmpty + 0.3) * dA;
          ctx.save(); ctx.setLineDash([7, 7]);
          glowStroke(ctx, c => c.arc(n.x, n.y, 40, 0, TAU), C.rose, 2.4, 14, em * (1 - found) * (0.65 + 0.35 * Math.sin(t * 6)));
          ctx.restore();
          text(ctx, '?', n.x, n.y + 2, { size: 44, font: F.serif, weight: 600, color: C.rose, alpha: em * (1 - found) });
          if (found > 0) {
            halo(ctx, n.x, n.y, 260, C.gold, found * Math.exp(-Math.max(0, t - tFound) * 0.8) * 0.9);
            jewel(ctx, n.x, n.y, 34 * eback(found), C.gold, found);
            text(ctx, n.nm, n.x, n.y + 2, { size: 30, font: F.serif, weight: 600, color: '#2a1206', alpha: found });
          }
          return;
        }
        const col = [C.cyan, C.violet, C.rose][n.r];
        ctx.save(); ctx.globalAlpha *= a;
        const g = ctx.createRadialGradient(n.x - 10, n.y - 10, 2, n.x, n.y, 36);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, col); g.addColorStop(1, hexA(col, 0.25));
        ctx.fillStyle = g; ctx.shadowColor = col; ctx.shadowBlur = 20; ctx.beginPath(); ctx.arc(n.x, n.y, 34, 0, TAU); ctx.fill();
        ctx.restore();
        text(ctx, n.nm, n.x, n.y + 2, { size: 26, font: F.serif, weight: 600, color: '#120c26', alpha: a });
      });
      tex('su3', ox, 205, { alpha: S.o(tSU - 0.2, tSU + 0.5) * dA });
      // mass ladder
      const mx = 1500;
      masses.forEach((m, r) => {
        const a = S.o(tGell + 0.8 + r * 0.25, tGell + 1.3 + r * 0.25) * dA;
        text(ctx, `${m} MeV`, mx, rows[r][0], { size: 36, font: F.serif, weight: 600, color: [C.cyan, C.violet, C.rose][r], alpha: a, align: 'left' });
        if (r) text(ctx, `+${+m - +masses[r - 1]}`, mx - 30, rows[r][0] - 60, { size: 24, font: F.sans, color: 'rgba(230,225,255,0.55)', alpha: a, align: 'right' });
      });
      const pa = S.o(tPred - 0.2, tPred + 0.5) * dA;
      text(ctx, '≈ 1680 MeV  predicted', mx, 660, { size: 34, font: F.serif, italic: true, color: C.gold2, alpha: pa, align: 'left' });
      text(ctx, '+150', mx - 30, 600, { size: 24, font: F.sans, color: 'rgba(230,225,255,0.55)', alpha: pa, align: 'right' });
      const fa2 = S.o(tFound - 0.1, tFound + 0.5) * dA;
      text(ctx, '1672 MeV  found, 1964', mx, 712, { size: 34, font: F.serif, weight: 600, color: C.gold, alpha: fa2, align: 'left', glow: 10 });
    }
  },
};
defTex('noether', String.raw`\text{continuous symmetry} \;\Longrightarrow\; \text{conservation law}`, 40, '#ffe7b0', 8);
defTex('tsym', String.raw`t \;\to\; t + \Delta t`, 32, '#f4f2fb');
defTex('xsym', String.raw`\vec x \;\to\; \vec x + \Delta \vec x`, 32, '#f4f2fb');
defTex('rsym', String.raw`\theta \;\to\; \theta + \Delta\theta`, 32, '#f4f2fb');
defTex('su3', String.raw`\mathrm{SU}(3)`, 50, '#e3d9ff', 10);

// ================================================================== VIII THE CUBE
const CUBESEQ = (() => {
  const r = mulberry(1974), faces = 'RLUDFB', opp = { R: 'L', L: 'R', U: 'D', D: 'U', F: 'B', B: 'F' };
  const sc = []; let last = '';
  while (sc.length < 20) {
    const f = faces[Math.floor(r() * 6)];
    if (f === last || f === opp[last] && sc.length && sc[sc.length - 1][0] === opp[f]) continue;
    const k = r(); sc.push(f + (k < 0.33 ? "'" : k < 0.66 ? '' : '2')); last = f;
  }
  const inv = sc.slice().reverse().map(m => m.includes('2') ? m : m.includes("'") ? m[0] : m + "'");
  return { scramble: sc, solve: inv };
})();
SCENES.cube = {
  draw(ctx, S) {
    const t = S.t, L = (i, w, k) => S.w(i, w, k);
    const tHold = L(0, 'hold'), tForty = L(1, 'fortythree'), tPos = L(1, 'positions'), tSolved = L(1, 'solved'), tTwenty = L(1, 'twenty'), tFewer = L(1, 'fewer');
    const tComm = L(2, 'commutators'), tUndo2 = L(2, 'undo', 1), tDist = L(2, 'disturb'), tFew = L(2, 'few');
    // timed move list
    const seq = [{ m: 'R', t0: 1.0, d: 0.6 }, { m: "R'", t0: 1.8, d: 0.6 }];
    const s0 = tForty - 0.2, ds = (tPos + 0.4 - s0) / 20;
    CUBESEQ.scramble.forEach((m, i) => seq.push({ m, t0: s0 + i * ds, d: ds * 0.9 }));
    const v0 = tSolved - 0.1, dv = (tFewer + 0.2 - v0) / 20;
    CUBESEQ.solve.forEach((m, i) => seq.push({ m, t0: v0 + i * dv, d: dv * 0.9 }));
    const comm = ["R'", "D'", 'R', 'U', "R'", 'D', 'R', "U'"];
    const c0 = tComm + 0.3, dc = (tUndo2 + 0.5 - c0) / 8;
    comm.forEach((m, i) => seq.push({ m, t0: c0 + i * dc, d: dc * 0.85 }));
    const st = CUBE.stateAt(seq, t);
    const A = S.o(0.1, 1.2);
    const showHL = S.o(tDist - 0.3, tFew + 0.2);
    const hl = showHL > 0 && t > c0 + 8 * dc ? CUBE.moved(st) : null;
    const cx = 660, cy = 505;
    CUBE.draw(ctx, cx, cy, 270 * (0.9 + 0.1 * eout(S.p(0, 1.6))), st, { yaw: 0.62 + Math.sin(t * 0.33) * 0.14, pitch: 0.5 + Math.sin(t * 0.21) * 0.06, alpha: A, highlight: hl, dim: hl ? 0.55 * showHL : 0, glow: showHL, haloCol: C.coral });
    // the number of positions
    const nA = S.o(tForty - 0.2, tForty + 0.5) * (1 - S.p(tComm - 0.6, tComm));
    if (nA > 0) {
      const full = '43,252,003,274,489,856,000';
      const shown = Math.floor(full.length * S.p(tForty, tPos + 0.3));
      text(ctx, full.slice(0, Math.max(1, shown)), 1080, 380, { size: 58, font: F.serif, weight: 600, color: C.gold2, alpha: nA, align: 'left', glow: 14 });
      text(ctx, 'positions · 种状态', 1080, 440, { size: 30, font: F.serif, italic: true, color: 'rgba(245,240,255,0.85)', alpha: nA * S.o(tPos, tPos + 0.5), align: 'left' });
      const gA = S.o(tSolved - 0.2, tSolved + 0.5) * nA;
      if (gA > 0) {
        const done = Math.max(0, Math.min(20, Math.floor((t - v0) / dv)));
        text(ctx, String(20 - done), 1080, 590, { size: 130, font: F.serif, weight: 600, color: done >= 20 ? C.teal : '#ffffff', alpha: gA, align: 'left', glow: 20 });
        text(ctx, 'moves to solve', 1260, 570, { size: 30, font: F.serif, italic: true, color: 'rgba(245,240,255,0.85)', alpha: gA, align: 'left' });
        text(ctx, '“God’s number” = 20', 1260, 615, { size: 28, font: F.serif, weight: 600, color: C.gold2, alpha: gA * S.o(tTwenty, tTwenty + 0.6), align: 'left' });
      }
    }
    // the commutator
    const cA = S.o(tComm - 0.3, tComm + 0.4);
    if (cA > 0) {
      tex('comm', 1380, 330, { alpha: cA });
      const labels = ['R′', 'D′', 'R', 'U', 'R′', 'D', 'R', 'U′'];
      const groups = [[0, 3, 'X'], [3, 4, 'Y'], [4, 7, 'X⁻¹'], [7, 8, 'Y⁻¹']];
      labels.forEach((m, i) => {
        const x = 1110 + i * 70 + Math.floor((i >= 3) + (i >= 4) + (i >= 7)) * 26, y = 470;
        const act = t >= c0 + i * dc ? 1 : 0.3;
        const now = pulse(c0 + i * dc - 0.05, c0 + (i + 1) * dc, t, 0.08);
        if (now > 0) halo(ctx, x, y, 60, C.coral, now * 0.6);
        text(ctx, m, x, y, { size: 40, font: F.serif, weight: 600, color: act > 0.5 ? '#ffffff' : 'rgba(255,255,255,0.4)', alpha: cA });
      });
      groups.forEach(([a, b, nm], k) => {
        const xa = 1110 + a * 70 + Math.floor((a >= 3) + (a >= 4) + (a >= 7)) * 26 - 22, xb = 1110 + (b - 1) * 70 + Math.floor((b - 1 >= 3) + (b - 1 >= 4) + (b - 1 >= 7)) * 26 + 22;
        glowStroke(ctx, c => { c.moveTo(xa, 505); c.lineTo(xb, 505); }, [C.cyan, C.rose, C.cyan, C.rose][k], 2.2, 8, cA);
        text(ctx, nm, (xa + xb) / 2, 535, { size: 26, font: F.math, italic: true, color: [C.cyan, C.rose, C.cyan, C.rose][k], alpha: cA });
      });
      const fA = S.o(tFew - 0.2, tFew + 0.5) * cA;
      text(ctx, 'only 3 corners move', 1380, 640, { size: 36, font: F.serif, italic: true, color: C.gold2, alpha: fA, glow: 10 });
    }
  },
};
defTex('comm', String.raw`[X, Y] = X\,Y\,X^{-1}\,Y^{-1}`, 46, '#ffe7b0', 8);

// ================================================================== IX THE MONSTER
const LIE = ['ℤₚ', 'Aₙ', 'Aₙ(q)', 'Bₙ(q)', 'Cₙ(q)', 'Dₙ(q)', '²Aₙ(q²)', '²Dₙ(q²)', 'E₆(q)', 'E₇(q)', 'E₈(q)', 'F₄(q)', 'G₂(q)', '²E₆(q²)', '³D₄(q³)', '²B₂(q)', '²F₄(q)', '²G₂(q)'];
const SPOR = ['M₁₁', 'M₁₂', 'M₂₂', 'M₂₃', 'M₂₄', 'J₁', 'J₂', 'J₃', 'J₄', 'Co₁', 'Co₂', 'Co₃', 'Fi₂₂', 'Fi₂₃', 'Fi₂₄′', 'HS', 'McL', 'He', 'Ru', 'Suz', 'O′N', 'HN', 'Ly', 'Th', 'B', 'M'];
SCENES.monster = {
  draw(ctx, S) {
    const t = S.t, L = (i, w, k) => S.w(i, w, k);
    const tNum = L(0, 'numbers'), tPrimes = L(0, 'primes'), tFin = L(0, 'finite'), tSimple = L(0, 'simple');
    const tClass = L(1, 'classifying'), tHund = L(1, 'hundred'), tPages = L(1, 'pages'), tHalf = L(1, 'half');
    const tAns = L(2, 'answer'), tFam = L(2, 'families'), tReb = L(2, 'rebels');
    const tLarg = L(3, 'largest'), tMon = L(3, 'monster'), tEl = L(3, 'elements');
    const tSmall = L(4, 'smallest'), tDim = L(4, 'dimensions');
    const tMcK = L(5, 'mckay'), tFun = L(5, 'spotted') + 0.4, tPlus = L(5, 'plus');
    const tBor = L(6, 'borcherds'), tMoon = L(6, 'moonshine'), tFields = L(6, 'fields');
    // ---- numbers from primes, groups from simple groups
    const trA = S.o(tNum - 0.3, tNum + 0.5) * (1 - S.p(tClass - 0.5, tClass + 0.2));
    if (trA > 0) {
      const tree = (x, root, kids, leaves, col, t0) => {
        const a0 = S.o(t0 - 0.2, t0 + 0.4) * trA;
        text(ctx, root, x, 300, { size: 64, font: F.serif, weight: 600, color: '#ffffff', alpha: a0, glow: 12 });
        kids.forEach((k, i) => {
          const a = S.o(t0 + 0.4 + i * 0.15, t0 + 0.9 + i * 0.15) * trA;
          const kx = x + (i - (kids.length - 1) / 2) * 130;
          glowStroke(ctx, c => { c.moveTo(x, 340); c.lineTo(kx, 455); }, hexA(col, 0.7), 2, 8, a);
          jewel(ctx, kx, 500, 30, col, a);
          text(ctx, k, kx, 502, { size: 32, font: F.serif, weight: 600, color: '#140c26', alpha: a });
        });
        text(ctx, leaves, x, 620, { size: 30, font: F.serif, italic: true, color: hexA(col, 0.95), alpha: S.o(t0 + 1.0, t0 + 1.6) * trA });
      };
      tree(560, '60', ['2', '2', '3', '5'], 'primes · 素数', C.gold, tPrimes - 0.6);
      tree(1360, 'S₄', ['ℤ₂', 'ℤ₃', 'ℤ₂', 'ℤ₂'], 'simple groups · 单群', C.cyan, tSimple - 0.6);
      text(ctx, '≈', 960, 470, { size: 70, font: F.mathR, color: C.gold2, alpha: S.o(tFin - 0.2, tFin + 0.4) * trA });
    }
    // ---- the classification: pages through the decades
    const clA = S.o(tClass - 0.3, tClass + 0.4) * (1 - S.p(tAns - 0.5, tAns + 0.2));
    if (clA > 0) {
      const x0 = 330, x1 = 1590, yb = 760;
      const r = mulberry(1955);
      const prog = S.p(tClass, tHalf + 1.0);
      glowStroke(ctx, c => { c.moveTo(x0 - 20, yb); c.lineTo(x1 + 20, yb); }, 'rgba(220,215,255,0.5)', 1.4, 0, clA);
      for (let y = 1955; y <= 2004; y++) {
        const x = lerp(x0, x1, (y - 1955) / 49);
        const h = (40 + 380 * Math.exp(-Math.pow((y - 1978) / 13, 2)) * (0.6 + 0.6 * r())) * clamp((prog * 49 - (y - 1955)) / 3);
        if (h <= 0) continue;
        const g = ctx.createLinearGradient(0, yb - h, 0, yb);
        g.addColorStop(0, hexA(C.gold2, 0.95)); g.addColorStop(1, hexA(C.amber, 0.25));
        ctx.save(); ctx.globalAlpha *= clA; ctx.fillStyle = g; ctx.fillRect(x - 9, yb - h, 18, h); ctx.restore();
        if (y % 10 === 5 || y === 2004) text(ctx, String(y), x, yb + 26, { size: 20, font: F.sans, color: 'rgba(230,225,255,0.6)', alpha: clA });
      }
      text(ctx, '~100 mathematicians', 520, 270, { size: 40, font: F.serif, italic: true, color: C.gold2, alpha: S.o(tHund - 0.2, tHund + 0.5) * clA });
      text(ctx, 'tens of thousands of pages', 1080, 270, { size: 40, font: F.serif, italic: true, color: C.gold2, alpha: S.o(tPages - 0.4, tPages + 0.4) * clA });
      text(ctx, '1955 – 2004', 1450, 330, { size: 34, font: F.sans, weight: 300, color: 'rgba(240,235,255,0.85)', alpha: S.o(tHalf - 0.2, tHalf + 0.5) * clA, ls: 3 });
    }
    // ---- the periodic table of finite simple groups
    const ptA = S.o(tAns - 0.3, tAns + 0.5) * (1 - S.p(tMon - 0.3, tMon + 0.5));
    const fly = S.io(tMon - 0.3, tMon + 1.0);
    if (ptA > 0 || (fly > 0 && fly < 1)) {
      const cw = 56, ch = 44, x0 = 130, y0 = 300;
      LIE.forEach((nm, c) => {
        const a = S.o(tFam - 1.2 + c * 0.06, tFam - 0.6 + c * 0.06) * ptA;
        if (a <= 0) return;
        const col = c === 0 ? C.gold : c === 1 ? C.amber : hslHex(185 + c * 8, 0.75, 0.6);
        const x = x0 + c * (cw + 4);
        text(ctx, nm, x + cw / 2, y0 - 22, { size: 15, font: F.serif, weight: 600, color: col, alpha: a });
        for (let k = 0; k < 7; k++) {
          const ta = a * (1 - k / 8);
          ctx.save(); ctx.globalAlpha *= ta; ctx.fillStyle = hexA(col, 0.7); ctx.shadowColor = col; ctx.shadowBlur = 8; ctx.beginPath(); roundRect(ctx, x, y0 + k * (ch + 4), cw, ch, 6); ctx.fill(); ctx.restore();
          const lab = c === 0 ? ['ℤ₂', 'ℤ₃', 'ℤ₅', 'ℤ₇', 'ℤ₁₁', 'ℤ₁₃', 'ℤ₁₇'][k] : c === 1 ? `A${'₅₆₇₈₉'[k] || ''}${k > 4 ? '₁₀₁₁'.slice((k - 5) * 2, (k - 5) * 2 + 2) : ''}` : '';
          if (lab) text(ctx, lab, x + cw / 2, y0 + k * (ch + 4) + ch / 2 + 1, { size: 17, font: F.serif, weight: 600, color: '#140c26', alpha: ta });
        }
        text(ctx, '⋮', x + cw / 2, y0 + 7 * (ch + 4) + 18, { size: 26, font: F.serif, color: col, alpha: a * 0.8 });
      });
      text(ctx, '18 infinite families · 18 个无穷族', x0 + 9 * (cw + 4), 790, { size: 28, font: F.serif, italic: true, color: 'rgba(240,235,255,0.85)', alpha: S.o(tFam - 0.2, tFam + 0.5) * ptA });
      const sx0 = 1260, sw = 92, sh = 62;
      SPOR.forEach((nm, i) => {
        const a = S.o(tReb - 1.0 + i * 0.05, tReb - 0.5 + i * 0.05) * (nm === 'M' ? 1 : ptA);
        if (a <= 0) return;
        let x = sx0 + (i % 6) * (sw + 6), y = y0 + Math.floor(i / 6) * (sh + 8);
        let sz = 1;
        if (nm === 'M') { x = lerp(x, 960 - sw / 2, fly); y = lerp(y, 420 - sh / 2, fly); sz = lerp(1, 2.6, fly); }
        const col = nm === 'M' ? C.magenta : nm === 'B' ? C.violet : hslHex(290 + i * 3, 0.7, 0.62);
        ctx.save(); ctx.globalAlpha *= a * (nm === 'M' ? 1 - S.p(tMon + 0.9, tMon + 1.4) : 1);
        ctx.translate(x + sw / 2, y + sh / 2); ctx.scale(sz, sz);
        ctx.fillStyle = hexA(col, nm === 'M' ? 0.9 : 0.6); if (nm === 'M') { ctx.shadowColor = col; ctx.shadowBlur = 24; }
        ctx.beginPath(); roundRect(ctx, -sw / 2, -sh / 2, sw, sh, 8); ctx.fill(); ctx.restore();
        text(ctx, nm, x + sw / 2, y + sh / 2 + 1, { size: 24 * sz, font: F.serif, weight: 600, color: '#160c26', alpha: a * (nm === 'M' ? 1 - S.p(tMon + 0.9, tMon + 1.4) : 1) });
      });
      text(ctx, '26 sporadic groups · 26 个散在单群', sx0 + 3 * (sw + 6), 690, { size: 26, font: F.serif, italic: true, color: 'rgba(255,200,240,0.9)', alpha: S.o(tReb - 0.2, tReb + 0.5) * ptA });
    }
    // ---- the Monster's order
    const moA = S.o(tMon + 0.6, tMon + 1.3) * (1 - S.p(tSmall - 0.4, tSmall + 0.2));
    if (moA > 0) {
      halo(ctx, 960, 470, 600, C.magenta, 0.35 * moA);
      text(ctx, '𝕄', 960, 240, { size: 110, font: F.serif, weight: 600, color: C.magenta, alpha: moA, glow: 30 });
      const digits = ['808 017 424 794 512 875 886 459 904', '961 710 757 005 754 368 000 000 000'];
      const sh = S.p(tMon + 0.8, tEl);
      digits.forEach((d, i) => {
        const n = Math.floor(d.length * clamp(sh * 2 - i));
        text(ctx, d.slice(0, n), 960, 400 + i * 74, { size: 56, font: F.serif, weight: 500, color: '#ffe9f6', alpha: moA, glow: 10, ls: 2 });
      });
      tex('mfact', 960, 600, { alpha: S.o(tEl - 0.4, tEl + 0.4) * moA });
      text(ctx, '≈ 8 × 10⁵³', 960, 700, { size: 48, font: F.serif, weight: 600, color: C.gold2, alpha: S.o(tEl - 1.6, tEl - 0.8) * moA, glow: 12 });
    }
    // ---- 196,883 dimensions, with E8 as a glimpse of high-dimensional symmetry
    const e8A = S.o(tSmall - 0.3, tSmall + 0.8) * (1 - S.p(S.dur - 1.0, S.dur));
    if (e8A > 0) {
      const back = S.io(tMcK - 0.5, tMcK + 0.8);
      const R = lerp(360, 470, back);
      drawE8(ctx, 960, 480, R, t * 0.04, e8A * (1 - 0.6 * back), S.p(tSmall - 0.3, tDim + 0.5), 280);
      const dA2 = S.o(tDim - 0.6, tDim + 0.2) * (1 - back);
      if (dA2 > 0) {
        ctx.save(); const g = ctx.createRadialGradient(960, 470, 0, 960, 470, 360); g.addColorStop(0, `rgba(5,4,13,${0.75 * dA2})`); g.addColorStop(1, 'rgba(5,4,13,0)'); ctx.fillStyle = g; ctx.fillRect(560, 120, 800, 700); ctx.restore();
        text(ctx, '196 883', 960, 455, { size: 140, font: F.serif, weight: 600, color: '#ffffff', alpha: dA2, glow: 30, glowColor: C.magenta });
        text(ctx, 'dimensions · 维', 960, 545, { size: 36, font: F.serif, italic: true, color: C.gold2, alpha: dA2 });
      }
      text(ctx, 'E₈ root system, projected from 8 dimensions — the Monster needs 196 883', 960, 852, { size: 19, font: F.sans, weight: 300, color: 'rgba(230,225,255,0.5)', alpha: e8A * (1 - back), ls: 0.5 });
      // moonshine
      const jA = S.o(tFun - 0.3, tFun + 0.5) * (1 - S.p(tBor - 0.5, tBor + 0.2));
      if (jA > 0) {
        tex('jfun', 960, 370, { alpha: jA });
        const eqA = S.o(tPlus - 0.6, tPlus + 0.2) * jA;
        tex('moon1', 960, 540, { alpha: eqA });
        tex('moon2', 960, 640, { alpha: S.o(tPlus + 0.6, tPlus + 1.4) * jA * 0.8 });
        text(ctx, 'John McKay, 1978', 960, 250, { size: 30, font: F.serif, italic: true, color: 'rgba(240,235,255,0.8)', alpha: S.o(tMcK - 0.2, tMcK + 0.6) * jA });
      }
      const bA = S.o(tBor - 0.3, tBor + 0.5);
      if (bA > 0) {
        // a crescent moon
        const mx = 960, my = 400, mr = 150;
        const mc = SCENES.monster.moon || (SCENES.monster.moon = (() => {
          const cv = document.createElement('canvas'); cv.width = cv.height = 420; const g = cv.getContext('2d');
          const gr = g.createRadialGradient(170, 230, 20, 210, 210, 160); gr.addColorStop(0, '#fff8e6'); gr.addColorStop(1, '#ffd98a');
          g.fillStyle = gr; g.beginPath(); g.arc(210, 210, 150, 0, TAU); g.fill();
          g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(275, 170, 138, 0, TAU); g.fill();
          return cv;
        })());
        ctx.save(); ctx.globalAlpha *= bA; ctx.shadowColor = '#ffd98a'; ctx.shadowBlur = 50;
        ctx.drawImage(mc, mx - 210, my - 210); ctx.restore();
        text(ctx, 'Monstrous Moonshine', 960, 640, { size: 74, font: F.serif, italic: true, weight: 500, color: '#fff0d8', alpha: S.o(tMoon - 0.4, tMoon + 0.4), glow: 20, glowColor: C.magenta });
        text(ctx, '魔群月光', 960, 712, { size: 40, font: F.zhSerif, color: C.gold2, alpha: S.o(tMoon - 0.2, tMoon + 0.6), ls: 10 });
        text(ctx, 'Richard Borcherds · proof 1992 · Fields Medal 1998', 960, 780, { size: 26, font: F.sans, weight: 300, color: 'rgba(240,235,255,0.8)', alpha: S.o(tFields - 0.6, tFields + 0.2), ls: 1 });
      }
    }
  },
};
defTex('mfact', String.raw`2^{46} \cdot 3^{20} \cdot 5^{9} \cdot 7^{6} \cdot 11^{2} \cdot 13^{3} \cdot 17 \cdot 19 \cdot 23 \cdot 29 \cdot 31 \cdot 41 \cdot 47 \cdot 59 \cdot 71`, 36, '#f4f2fb', 4);
defTex('jfun', String.raw`j(\tau) = \frac{1}{q} + 744 + \textcolor{#ff6ad5}{196884}\,q + 21493760\,q^2 + 864299970\,q^3 + \cdots`, 44, '#f4f2fb', 6);
defTex('moon1', String.raw`\textcolor{#ff6ad5}{196884} \;=\; 1 \;+\; \textcolor{#ffd27a}{196883}`, 72, '#ffffff', 16);
defTex('moon2', String.raw`21493760 = 1 + 196883 + 21296876`, 36, '#e6e2ff', 4);
