/* Shared objects: the dihedral group D4 and its square, a snowflake, a Rubik's cube, the icosahedron, E8. */
'use strict';

// ------------------------------------------------------------------ D4: the eight symmetries of a square
// Screen coordinates (y down): positive angles turn clockwise on screen.
// r = quarter turn; s = mirror in the vertical axis; s r^k = "first r^k, then s".
const D4 = (() => {
  const els = [
    { name: 'e', tex: 'e', kind: 'rot', ang: 0 },
    { name: 'r', tex: 'r', kind: 'rot', ang: PI / 2 },
    { name: 'r²', tex: 'r^2', kind: 'rot', ang: PI },
    { name: 'r³', tex: 'r^3', kind: 'rot', ang: 3 * PI / 2 },
    { name: 's', tex: 's', kind: 'ref', axis: PI / 2 },
    { name: 'sr', tex: 'sr', kind: 'ref', axis: PI / 4 },
    { name: 'sr²', tex: 'sr^2', kind: 'ref', axis: 0 },
    { name: 'sr³', tex: 'sr^3', kind: 'ref', axis: -PI / 4 },
  ];
  els.forEach((e, i) => {
    e.i = i; e.col = D4COL[i];
    e.M = e.kind === 'rot' ? [Math.cos(e.ang), -Math.sin(e.ang), Math.sin(e.ang), Math.cos(e.ang)]
      : [Math.cos(2 * e.axis), Math.sin(2 * e.axis), Math.sin(2 * e.axis), -Math.cos(2 * e.axis)];
    e.M = e.M.map(v => Math.round(v));
  });
  const mul = (A, B) => [A[0] * B[0] + A[1] * B[2], A[0] * B[1] + A[1] * B[3], A[2] * B[0] + A[3] * B[2], A[2] * B[1] + A[3] * B[3]];
  const find = M => els.findIndex(e => e.M.every((v, k) => v === M[k]));
  // "a then b"
  const then = (a, b) => find(mul(els[b].M, els[a].M));
  const table = els.map((_, a) => els.map((_, b) => then(a, b)));
  // corner positions: 0 TL, 1 TR, 2 BR, 3 BL (clockwise)
  const CORNERS = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const LABCOL = [C.gold, C.cyan, C.rose, C.lime];
  // animate one element applied to a point (u from 0 to 1)
  function anim(e, u, p) {
    const el = els[e];
    if (el.kind === 'rot') {
      const a = el.ang * u, c = Math.cos(a), s = Math.sin(a);
      return [p[0] * c - p[1] * s, p[0] * s + p[1] * c];
    }
    const d = [Math.cos(el.axis), Math.sin(el.axis)], n = [-d[1], d[0]];
    const pd = p[0] * d[0] + p[1] * d[1], pn = (p[0] * n[0] + p[1] * n[1]) * Math.cos(PI * u);
    return [pd * d[0] + pn * n[0], pd * d[1] + pn * n[1]];
  }
  // permutation of corner labels, in cycle notation
  function cycles(e) {
    const M = els[e].M, img = CORNERS.map(p => CORNERS.findIndex(q => q[0] === M[0] * p[0] + M[1] * p[1] && q[1] === M[2] * p[0] + M[3] * p[1]));
    const seen = new Set(), out = [];
    for (let i = 0; i < 4; i++) {
      if (seen.has(i)) continue;
      let c = [], j = i; while (!seen.has(j)) { seen.add(j); c.push(j + 1); j = img[j]; }
      if (c.length > 1) out.push('(' + c.join(' ') + ')');
    }
    return out.length ? out.join('') : 'id';
  }
  // draw a square of half-size h at (cx,cy) after the motion `seq` = [[element, u], ...]
  // o: {labels, labelAlpha, fill, stroke, alpha, ghost, glow, axis (show reflection axis of seq element), dotR}
  function square(ctx, cx, cy, h, seq = [], o = {}) {
    const a = o.alpha ?? 1; if (a <= 0.002) return;
    const map = p => { let q = p; for (const [e, u] of seq) q = anim(e, u, q); return q; };
    const pts = CORNERS.map(p => { const q = map(p); return [cx + q[0] * h, cy + q[1] * h]; });
    ctx.save(); ctx.globalAlpha *= a;
    // squash factor for flips gives a sense of depth
    const g = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[2][0], pts[2][1]);
    g.addColorStop(0, hexA(o.fill || C.violet, o.fillA ?? 0.55)); g.addColorStop(1, hexA(o.fill2 || C.azure, (o.fillA ?? 0.55) * 0.45));
    ctx.fillStyle = g; ctx.beginPath(); polyPath(ctx, pts); ctx.fill();
    ctx.restore();
    glowStroke(ctx, c => polyPath(c, pts), o.stroke || C.gold2, o.lw || 3, o.glow ?? 16, a);
    if (o.inner !== false) {
      // a faint inner star makes the square feel like an ornament but keeps all eight symmetries
      const ip = CORNERS.map(p => map([p[0] * 0.55, p[1] * 0.55])).map(q => [cx + q[0] * h, cy + q[1] * h]);
      const mid = [[0, -1], [1, 0], [0, 1], [-1, 0]].map(p => map([p[0] * 0.92, p[1] * 0.92])).map(q => [cx + q[0] * h, cy + q[1] * h]);
      glowStroke(ctx, c => { for (let i = 0; i < 4; i++) { c.moveTo(mid[i][0], mid[i][1]); c.lineTo(ip[(i + 1) % 4][0], ip[(i + 1) % 4][1]); c.lineTo(mid[(i + 1) % 4][0], mid[(i + 1) % 4][1]); } }, hexA(C.gold2, 0.85), 2, 10, a);
      const cc = map([0, 0]);
      halo(ctx, cx + cc[0] * h, cy + cc[1] * h, h * 0.9, o.fill || C.violet, 0.35 * a);
    }
    if (o.labels) {
      const la = (o.labelAlpha ?? 1) * a;
      pts.forEach((p, i) => {
        const dr = o.dotR ?? Math.max(6, h * 0.075);
        jewel(ctx, p[0], p[1], dr, LABCOL[i], la);
        if (o.numbers !== false) {
          const out = [p[0] - cx, p[1] - cy], L = Math.hypot(out[0], out[1]) || 1;
          text(ctx, String(i + 1), p[0] + out[0] / L * dr * 3.4, p[1] + out[1] / L * dr * 3.4, { size: Math.max(16, h * 0.2), font: F.serif, weight: 600, color: LABCOL[i], alpha: la, glow: 8 });
        }
      });
    }
    return pts;
  }
  function axisLine(ctx, cx, cy, h, e, a = 1, color) {
    const el = els[e]; if (el.kind !== 'ref' || a <= 0.002) return;
    const d = [Math.cos(el.axis), Math.sin(el.axis)], L = h * 1.45;
    ctx.save(); ctx.setLineDash([10, 9]);
    glowStroke(ctx, c => { c.moveTo(cx - d[0] * L, cy - d[1] * L); c.lineTo(cx + d[0] * L, cy + d[1] * L); }, color || el.col, 2.2, 10, a);
    ctx.restore();
  }
  function rotArc(ctx, cx, cy, h, e, a = 1, prog = 1) {
    const el = els[e]; if (el.kind !== 'rot' || el.ang === 0 || a <= 0.002) return;
    const r = h * 1.32, a0 = -PI / 2 + 0.25;
    arcArrow(ctx, cx, cy, r, a0, a0 + (el.ang - 0.5) * prog, el.col, 2.6, a, Math.max(9, h * 0.13));
  }
  // compact icon of an element: square after the motion, with its axis or turn arrow
  function icon(ctx, cx, cy, h, e, a = 1, o = {}) {
    if (a <= 0.002) return;
    const el = els[e];
    halo(ctx, cx, cy, h * 2.2, el.col, 0.25 * a);
    square(ctx, cx, cy, h, [[e, 1]], { labels: o.labels ?? true, numbers: o.numbers ?? false, alpha: a, fill: el.col, fill2: el.col, stroke: el.col, lw: 2, glow: 10, dotR: Math.max(3.5, h * 0.11), inner: false });
    if (el.kind === 'ref') axisLine(ctx, cx, cy, h * 0.85, e, a * 0.9, '#ffffff');
    else if (e) rotArc(ctx, cx, cy, h, e, a * 0.9);
    if (o.label !== false) text(ctx, el.name, cx, cy + h * (o.labelGap ?? 2.05), { size: o.labelSize || Math.max(20, h * 0.5), font: F.math, italic: true, color: el.col, alpha: a, glow: 6 });
  }
  return { els, table, then, anim, square, axisLine, rotArc, icon, cycles, LABCOL, CORNERS };
})();

// ------------------------------------------------------------------ snowflake (D6)
const SNOW = (() => {
  // one arm: a dendrite with side branches, built once; drawn 12 times (6 rotations x mirror)
  const arm = [];
  const r = mulberry(1796);
  arm.push([[0, 0], [1, 0], 0.012]);
  const sides = [0.16, 0.28, 0.40, 0.52, 0.63, 0.74, 0.84, 0.92];
  sides.forEach((x, i) => {
    const len = (0.30 - 0.23 * x) * (i % 2 ? 0.75 : 1.0) * (0.85 + 0.3 * r());
    const ang = PI / 3;
    const ex = x + Math.cos(ang) * len, ey = Math.sin(ang) * len;
    arm.push([[x, 0], [ex, ey], 0.008]);
    if (len > 0.12) {
      const m = 0.55, sx = x + (ex - x) * m, sy = ey * m, l2 = len * 0.35;
      arm.push([[sx, sy], [sx + l2, sy], 0.005]);
      arm.push([[sx, sy], [sx + Math.cos(2 * PI / 3) * l2 * 0.8, sy + Math.sin(2 * PI / 3) * l2 * 0.8], 0.004]);
    }
  });
  return function draw(ctx, cx, cy, R, rot = 0, a = 1, grow = 1, color = '#bfefff') {
    if (a <= 0.002) return;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
    ctx.globalCompositeOperation = 'lighter';
    halo(ctx, 0, 0, R * 0.7, '#5fb8ff', 0.35 * a * grow);
    for (const pass of [[1.9, 16, 0.5], [0.75, 0, 1.0]]) {
      ctx.save(); ctx.globalAlpha *= a * pass[2];
      ctx.strokeStyle = pass[2] < 1 ? '#7fd4ff' : color; ctx.lineCap = 'round';
      if (pass[1]) { ctx.shadowColor = '#7fd4ff'; ctx.shadowBlur = pass[1]; }
      for (let k = 0; k < 6; k++) for (const m of [1, -1]) {
        ctx.save(); ctx.rotate(k * PI / 3); ctx.scale(1, m);
        for (const [p, q, w] of arm) {
          const g0 = Math.hypot(p[0], p[1]), len = Math.hypot(q[0] - p[0], q[1] - p[1]);
          const u = clamp((grow * 1.2 - g0) / Math.max(0.12, len));
          if (u <= 0) continue;
          ctx.lineWidth = Math.max(0.8, pass[0] * w * R);
          ctx.beginPath(); ctx.moveTo(p[0] * R, p[1] * R); ctx.lineTo(lerp(p[0], q[0], u) * R, lerp(p[1], q[1], u) * R); ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
    }
    // central hexagonal plate
    const hp = [];
    for (let k = 0; k < 6; k++) hp.push([Math.cos(k * PI / 3) * R * 0.14, Math.sin(k * PI / 3) * R * 0.14]);
    glowStroke(ctx, c => polyPath(c, hp), '#dff6ff', 2, 12, a * clamp(grow * 3));
    const hp2 = hp.map(p => [p[0] * 0.55, p[1] * 0.55]);
    glowStroke(ctx, c => polyPath(c, hp2), '#9fdcff', 1.5, 8, a * clamp(grow * 3) * 0.8);
    ctx.restore();
  };
})();

// ------------------------------------------------------------------ Rubik's cube (sticker model, painter's algorithm)
const CUBE = (() => {
  const COLS = { U: '#f4f4f4', D: '#ffd23f', F: '#2fd06a', B: '#2f7dff', R: '#ff3b3b', L: '#ff8a1f' };
  function solved() {
    const st = [];
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
      if (y === -1) st.push({ p: [x, y, z], n: [0, -1, 0], c: COLS.U, id: st.length });
      if (y === 1) st.push({ p: [x, y, z], n: [0, 1, 0], c: COLS.D, id: st.length });
      if (z === -1) st.push({ p: [x, y, z], n: [0, 0, -1], c: COLS.F, id: st.length });
      if (z === 1) st.push({ p: [x, y, z], n: [0, 0, 1], c: COLS.B, id: st.length });
      if (x === 1) st.push({ p: [x, y, z], n: [1, 0, 0], c: COLS.R, id: st.length });
      if (x === -1) st.push({ p: [x, y, z], n: [-1, 0, 0], c: COLS.L, id: st.length });
    }
    return st;
  }
  // face moves: axis (0 x, 1 y, 2 z), layer, direction (sign of the rotation about the axis)
  const MOVES = { R: [0, 1, 1], L: [0, -1, -1], U: [1, -1, -1], D: [1, 1, 1], F: [2, -1, -1], B: [2, 1, 1] };
  function rotV(v, axis, ang) {
    const c = Math.cos(ang), s = Math.sin(ang); const [x, y, z] = v;
    if (axis === 0) return [x, y * c - z * s, y * s + z * c];
    if (axis === 1) return [x * c + z * s, y, -x * s + z * c];
    return [x * c - y * s, x * s + y * c, z];
  }
  const parse = m => { const f = m[0], k = m.includes("'") ? -1 : 1, n = m.includes('2') ? 2 : 1; const [ax, layer, dir] = MOVES[f]; return { ax, layer, ang: dir * k * n * PI / 2 }; };
  function apply(st, m, u = 1) {
    const { ax, layer, ang } = parse(m);
    return st.map(s => {
      if (Math.round(s.p[ax]) !== layer) return s;
      const p = rotV(s.p, ax, ang * u), n = rotV(s.n, ax, ang * u);
      return u >= 1 ? { ...s, p: p.map(Math.round), n: n.map(Math.round) } : { ...s, p, n, moving: true };
    });
  }
  // state at local time t for a timed sequence [{m, t0, d}]
  function stateAt(seq, t, start) {
    let st = start || solved();
    for (const q of seq) {
      if (t >= q.t0 + q.d) st = apply(st, q.m, 1);
      else if (t > q.t0) { const u = eio((t - q.t0) / q.d); st = apply(st, q.m, u); const pm = parse(q.m); st.turn = { ax: pm.ax, layer: pm.layer, ang: pm.ang * u }; break; }
      else break;
    }
    return st;
  }
  // o: {yaw, pitch, alpha, highlight: Set(ids), glow}
  function draw(ctx, cx, cy, size, st, o = {}) {
    const a = o.alpha ?? 1; if (a <= 0.002) return;
    const yaw = o.yaw ?? -0.6, pitch = o.pitch ?? -0.5;
    const view = v => rot3(v, pitch, yaw);
    const faces = [];
    const s = size / 3;
    for (const k of st) {
      const n = view(k.n);
      if (n[2] > 0.02) continue;                       // back-facing
      // tangent axes of the sticker
      const nn = k.n, t1 = Math.abs(nn[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
      const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const t2 = cr(nn, t1), t1b = cr(t2, nn);
      const c0 = [k.p[0] + nn[0] * 0.5, k.p[1] + nn[1] * 0.5, k.p[2] + nn[2] * 0.5];
      const quad = (sz, off) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => view([
        (c0[0] + nn[0] * off + (t1b[0] * u + t2[0] * v) * sz) * s, (c0[1] + nn[1] * off + (t1b[1] * u + t2[1] * v) * sz) * s, (c0[2] + nn[2] * off + (t1b[2] * u + t2[2] * v) * sz) * s]));
      const body = quad(0.5, 0), stick = quad(0.43, 0.004);
      const depth = view(c0.map(v => v * s))[2];
      faces.push({ depth, body, stick, c: k.c, lit: -n[2], id: k.id });
    }
    if (st.turn) {                                       // dark plates where the turning layer separates
      const { ax, layer, ang } = st.turn;
      const b = layer * 0.5, o1 = (ax + 1) % 3, o2 = (ax + 2) % 3;
      for (const rotd of [0, 1]) {
        const corner = [[-1.5, -1.5], [1.5, -1.5], [1.5, 1.5], [-1.5, 1.5]].map(([u, v]) => { const q = [0, 0, 0]; q[ax] = b; q[o1] = u; q[o2] = v; return rotd ? rotV(q, ax, ang) : q; });
        const vq = corner.map(q => view(q.map(x => x * s)));
        const cen = [0, 0, 0]; cen[ax] = b;
        faces.push({ depth: view(cen.map(x => x * s))[2] + (rotd ? -0.01 : 0.01), body: vq, stick: null });
      }
    }
    faces.sort((p, q) => q.depth - p.depth);
    const P = v => { const k = 900 / (900 + v[2]); return [cx + v[0] * k, cy + v[1] * k]; };
    ctx.save(); ctx.globalAlpha *= a;
    halo(ctx, cx, cy, size * 1.4, o.haloCol || C.violet, 0.25);
    for (const f of faces) {
      const b = f.body.map(P);
      ctx.fillStyle = '#0a0912'; ctx.beginPath(); polyPath(ctx, b); ctx.fill();
      ctx.strokeStyle = '#0a0912'; ctx.lineWidth = 1.5; ctx.stroke();
      if (!f.stick) continue;
      const sp = f.stick.map(P);
      const hl = o.highlight && o.highlight.has(f.id);
      const shade = 0.55 + 0.45 * f.lit;
      const [r0, g0, b0] = hexRGB(f.c);
      ctx.save();
      if (hl) { ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 22 * (o.glow ?? 1); }
      ctx.fillStyle = `rgb(${Math.round(r0 * shade)},${Math.round(g0 * shade)},${Math.round(b0 * shade)})`;
      ctx.beginPath(); polyPath(ctx, sp); ctx.fill();
      ctx.restore();
      if (o.dim && !hl) { ctx.fillStyle = `rgba(6,5,14,${o.dim})`; ctx.beginPath(); polyPath(ctx, sp); ctx.fill(); }
      // specular sheen
      const g = ctx.createLinearGradient(sp[0][0], sp[0][1], sp[2][0], sp[2][1]);
      g.addColorStop(0, 'rgba(255,255,255,0.22)'); g.addColorStop(0.5, 'rgba(255,255,255,0.02)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); polyPath(ctx, sp); ctx.fill();
      if (hl) glowStroke(ctx, c => polyPath(c, sp), '#ffffff', 2.5, 16, 0.9 * (o.glow ?? 1));
    }
    ctx.restore();
  }
  // stickers whose position or orientation differ from the solved cube
  function moved(st) {
    const s0 = solved(); const out = new Set();
    st.forEach(k => { const z = s0[k.id]; if (k.p.some((v, i) => Math.round(v) !== z.p[i]) || k.n.some((v, i) => Math.round(v) !== z.n[i])) out.add(k.id); });
    // a sticker belongs to a cubie: highlight every sticker on a moved cubie
    const cub = new Set([...out].map(i => s0[i].p.join()));
    s0.forEach(k => { if (cub.has(k.p.join())) out.add(k.id); });
    return out;
  }
  return { solved, apply, stateAt, draw, moved, COLS };
})();

// ------------------------------------------------------------------ icosahedron
const ICOSA = (() => {
  const p = (1 + Math.sqrt(5)) / 2;
  const V = [];
  for (const a of [-1, 1]) for (const b of [-1, 1]) { V.push([0, a, b * p]); V.push([a, b * p, 0]); V.push([b * p, 0, a]); }
  const nv = V.map(v => { const l = Math.hypot(...v); return v.map(x => x / l); });
  const E = [], Fc = [];
  const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) if (Math.abs(d2(V[i], V[j]) - 4) < 1e-6) E.push([i, j]);
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++)
    if ([[i, j], [j, k], [i, k]].every(([a, b]) => Math.abs(d2(V[a], V[b]) - 4) < 1e-6)) Fc.push([i, j, k]);
  // o: {ax, ay, az, R, alpha, axes: {five, three, two} alphas}
  function draw(ctx, cx, cy, R, o = {}) {
    const a = o.alpha ?? 1; if (a <= 0.002) return;
    const T = v => rot3(v, o.ax || 0, o.ay || 0, o.az || 0);
    const P = nv.map(v => { const q = T(v); const k = 4 / (4 + q[2]); return [cx + q[0] * R * k, cy + q[1] * R * k, q[2]]; });
    ctx.save(); ctx.globalAlpha *= a;
    halo(ctx, cx, cy, R * 1.9, o.haloCol || C.rose, 0.35);
    // faces, back to front
    const faces = Fc.map(f => ({ f, z: (P[f[0]][2] + P[f[1]][2] + P[f[2]][2]) / 3 })).sort((x, y) => y.z - x.z);
    for (const { f, z } of faces) {
      const pts = f.map(i => P[i]);
      const n = (() => { const A = T(nv[f[0]]), B = T(nv[f[1]]), Cc = T(nv[f[2]]); const c = [(A[0] + B[0] + Cc[0]) / 3, (A[1] + B[1] + Cc[1]) / 3, (A[2] + B[2] + Cc[2]) / 3]; return c; })();
      const front = n[2] < 0;
      const lit = clamp(0.35 + 0.65 * (-n[0] * 0.3 - n[1] * 0.5 - n[2] * 0.8));
      const col = mixHex(o.c1 || '#5a1d7a', o.c2 || '#ff4f8b', lit);
      ctx.fillStyle = hexA(col, front ? 0.42 : 0.12); ctx.beginPath(); polyPath(ctx, pts); ctx.fill();
    }
    // symmetry axes
    const ax = o.axes || {};
    const axis = (v, len, col, al) => { if (al <= 0.002) return; const q = T(v); glowStroke(ctx, c => { c.moveTo(cx - q[0] * R * len, cy - q[1] * R * len); c.lineTo(cx + q[0] * R * len, cy + q[1] * R * len); }, col, 1.6, 8, al); };
    if (ax.five) for (let i = 0; i < 12; i++) if (nv[i][0] > 1e-6 || (Math.abs(nv[i][0]) < 1e-6 && (nv[i][1] > 1e-6 || (Math.abs(nv[i][1]) < 1e-6 && nv[i][2] > 0)))) axis(nv[i], 1.45, C.gold, ax.five);
    if (ax.three) Fc.forEach(f => { const c = [0, 1, 2].map(k => (nv[f[0]][k] + nv[f[1]][k] + nv[f[2]][k]) / 3); const l = Math.hypot(...c); if (c[0] + 1e-3 * c[1] + 1e-6 * c[2] > 0) axis(c.map(x => x / l), 1.35, C.cyan, ax.three); });
    if (ax.two) E.forEach(([i, j]) => { const c = [0, 1, 2].map(k => (nv[i][k] + nv[j][k]) / 2); const l = Math.hypot(...c); if (c[0] + 1e-3 * c[1] + 1e-6 * c[2] > 0) axis(c.map(x => x / l), 1.3, C.lime, ax.two); });
    // edges
    for (const [i, j] of E) {
      const z = (P[i][2] + P[j][2]) / 2;
      glowStroke(ctx, c => { c.moveTo(P[i][0], P[i][1]); c.lineTo(P[j][0], P[j][1]); }, z < 0.15 ? (o.edge || C.gold2) : hexA(o.edge || C.gold2, 0.35), z < 0.15 ? 2.4 : 1.2, z < 0.15 ? 12 : 0, 1);
    }
    for (const q of P) dot(ctx, q[0], q[1], q[2] < 0.15 ? 4.5 : 2.5, '#fff6e0', q[2] < 0.15 ? 12 : 0, q[2] < 0.15 ? 1 : 0.5);
    ctx.restore();
  }
  return { draw, V: nv, E, F: Fc };
})();

// ------------------------------------------------------------------ E8 root system in its Coxeter plane
function drawE8(ctx, cx, cy, R, rot, a = 1, prog = 1, hue0 = 270) {
  if (a <= 0.002) return;
  const P = DATA.e8.p.map(([x, y]) => { const c = Math.cos(rot), s = Math.sin(rot); return [cx + (x * c - y * s) * R, cy + (x * s + y * c) * R]; });
  const ring = DATA.e8.ring;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= a;
  // edges grouped by ring pair so each group is one path
  const groups = {};
  const n = Math.floor(DATA.e8.e.length * clamp(prog));
  for (let k = 0; k < n; k++) {
    const [i, j] = DATA.e8.e[k];
    const key = Math.min(ring[i], ring[j]) * 8 + Math.max(ring[i], ring[j]);
    (groups[key] = groups[key] || []).push([i, j]);
  }
  for (const key in groups) {
    const r1 = Math.floor(key / 8), r2 = key % 8;
    ctx.strokeStyle = hsl(hue0 + (r1 + r2) * 14, 90, 62, 0.16);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (const [i, j] of groups[key]) { ctx.moveTo(P[i][0], P[i][1]); ctx.lineTo(P[j][0], P[j][1]); }
    ctx.stroke();
  }
  P.forEach((p, i) => dot(ctx, p[0], p[1], 2.6, hsl(hue0 + ring[i] * 22, 95, 72), 8, clamp(prog * 1.5)));
  ctx.restore();
}

// ------------------------------------------------------------------ Moorish star-and-cross tiling (p4m)
// eight-pointed stars on a square lattice; the gaps between them are crosses
function starCross(ctx, cx, cy, a, o = {}) {
  const al = o.alpha ?? 1; if (al <= 0.002) return;
  const rot = o.rot || 0, x0 = o.x0 ?? 0, y0 = o.y0 ?? 0, x1 = o.x1 ?? W, y1 = o.y1 ?? H;
  const R = a / 2, r = R * Math.cos(PI / 4) / Math.cos(PI / 8);
  const star = (px, py) => { const pts = []; for (let k = 0; k < 16; k++) { const ang = rot + PI / 8 + k * PI / 8 - PI / 8; const rr = k % 2 ? r : R; pts.push([px + rr * Math.cos(ang + PI / 8 * 0), py + rr * Math.sin(ang)]); } return pts; };
  const span = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / a) + 2;
  const c = Math.cos(rot), s = Math.sin(rot);
  const cols = o.cols || ['#1f5fbf', '#138a72', '#c7902c', '#a33a5c'];
  ctx.save(); ctx.globalAlpha *= al;
  ctx.fillStyle = o.bg || '#e9d9b8'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  const cen = [];
  for (let i = -span; i <= span; i++) for (let j = -span; j <= span; j++) {
    const px = cx + (i * c - j * s) * a, py = cy + (i * s + j * c) * a;
    if (px < x0 - a || px > x1 + a || py < y0 - a || py > y1 + a) continue;
    cen.push([px, py, i, j]);
  }
  // cross-shaped gaps show the background; stars get jewel colours in a checkerboard of two pairs
  for (const [px, py, i, j] of cen) {
    const pts = star(px, py);
    const col = cols[mod(i + j, 2) + 2 * mod(Math.floor((i - j) / 2), 2)];
    const g = ctx.createRadialGradient(px, py, 0, px, py, R);
    g.addColorStop(0, mixHex(col, '#ffffff', 0.25)); g.addColorStop(1, col);
    ctx.fillStyle = g; ctx.beginPath(); polyPath(ctx, pts); ctx.fill();
    const ip = []; for (let k = 0; k < 8; k++) { const ang = rot + k * PI / 4 + PI / 8; ip.push([px + r * 0.62 * Math.cos(ang - PI / 8), py + r * 0.62 * Math.sin(ang - PI / 8)]); }
    ctx.fillStyle = 'rgba(255,248,230,0.85)'; ctx.beginPath(); polyPath(ctx, ip); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(px, py, r * 0.22, 0, TAU); ctx.fill();
  }
  // interlace strap
  ctx.lineJoin = 'miter';
  for (const [w, colr] of [[a * 0.075, o.strap || '#2a1c10'], [a * 0.032, o.strap2 || '#f4dca4']]) {
    ctx.strokeStyle = colr; ctx.lineWidth = w;
    ctx.beginPath();
    for (const [px, py] of cen) polyPath(ctx, star(px, py));
    ctx.stroke();
  }
  ctx.restore();
}
