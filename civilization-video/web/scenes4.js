/* Scenes, part 4: VIII The Next Fire, the closing, the end card. */
'use strict';

function forceIcon(ctx, i, x, y, s, t, a) {
  if (a <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.strokeStyle = C.goldL; ctx.fillStyle = C.goldL; ctx.lineWidth = 3;
  if (i === 0) { ctx.beginPath(); ctx.arc(0, 0, s * 0.32, 0, TAU); ctx.fill(); for (let k = 0; k < 12; k++) { const g = k / 12 * TAU + t * 0.2; ctx.beginPath(); ctx.moveTo(Math.cos(g) * s * 0.45, Math.sin(g) * s * 0.45); ctx.lineTo(Math.cos(g) * s * 0.62, Math.sin(g) * s * 0.62); ctx.stroke(); } }
  if (i === 1) { const L = [[-0.5, [-0.3, 0, 0.3]], [0, [-0.45, -0.15, 0.15, 0.45]], [0.5, [-0.25, 0.25]]]; ctx.lineWidth = 1.2; ctx.globalAlpha *= 0.7; for (let a1 = 0; a1 < 2; a1++) for (const p of L[a1][1]) for (const q of L[a1 + 1][1]) { ctx.beginPath(); ctx.moveTo(L[a1][0] * s, p * s); ctx.lineTo(L[a1 + 1][0] * s, q * s); ctx.stroke(); } ctx.globalAlpha /= 0.7; for (const [lx, ys] of L) for (const p of ys) { ctx.beginPath(); ctx.arc(lx * s, p * s, s * 0.06, 0, TAU); ctx.fill(); } }
  if (i === 2) { ctx.lineWidth = 2.5; for (let k = 0; k < 2; k++) { ctx.beginPath(); for (let j = 0; j <= 40; j++) { const f = j / 40, yy = (f - 0.5) * s * 1.2, xx = Math.sin(f * TAU * 1.5 + k * PI + t) * s * 0.28; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); } for (let j = 1; j < 9; j++) { const f = j / 9, yy = (f - 0.5) * s * 1.2, xx = Math.sin(f * TAU * 1.5 + t) * s * 0.28; ctx.globalAlpha *= 0.5; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(-xx, yy); ctx.stroke(); ctx.globalAlpha /= 0.5; } }
  if (i === 3) { ctx.beginPath(); ctx.arc(0, 0, s * 0.2, 0, TAU); ctx.fill(); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.55, s * 0.2, -0.35, 0, TAU); ctx.stroke(); const g = t * 0.8; ctx.beginPath(); ctx.arc(Math.cos(g) * s * 0.55 * Math.cos(-0.35) - Math.sin(g) * s * 0.2 * Math.sin(-0.35), Math.cos(g) * s * 0.55 * Math.sin(-0.35) + Math.sin(g) * s * 0.2 * Math.cos(-0.35), s * 0.07, 0, TAU); ctx.fill(); }
  ctx.restore();
}
const FORCES = [['Energy', '能源'], ['Intelligence', '智能'], ['Life', '生命'], ['Space', '太空']];
function protein(ctx, cx, cy, s, t, a) {
  // a stylised protein chain: helices, strands and loops, turning in 3D, coloured from one end to the other
  if (a <= 0.003) return;
  if (!protein.P) {
    const r = mulberry(214), P = []; let p = [0, 0, 0], dir = [1, 0, 0];
    const segs = ['h', 'l', 's', 'l', 'h', 'l', 's', 'l', 's', 'l', 'h', 'l', 'h'];
    for (const sg of segs) {
      const n = sg === 'h' ? 36 : sg === 's' ? 14 : 10;
      const ax = [dir[0] + (r() - 0.5), dir[1] + (r() - 0.5) * 1.6, dir[2] + (r() - 0.5) * 1.6], L = Math.hypot(...ax), d = ax.map(v => v / L);
      const u = [-d[1], d[0], 0], ul = Math.hypot(...u) || 1, U = u.map(v => v / ul), V = [d[1] * U[2] - d[2] * U[1], d[2] * U[0] - d[0] * U[2], d[0] * U[1] - d[1] * U[0]];
      for (let k = 0; k < n; k++) {
        const f = k / n;
        let q;
        if (sg === 'h') { const g = k * 1.7; q = [0, 1, 2].map(j => p[j] + d[j] * f * 2.4 + (U[j] * Math.cos(g) + V[j] * Math.sin(g)) * 0.45); }
        else if (sg === 's') q = [0, 1, 2].map(j => p[j] + d[j] * f * 2.8 + U[j] * (k % 2 ? 0.12 : -0.12));
        else q = [0, 1, 2].map(j => p[j] + d[j] * f * 1.4 + V[j] * Math.sin(f * PI) * 0.8);
        P.push({ q, sg });
      }
      p = P[P.length - 1].q; dir = [-d[0] * 0.6 + (r() - 0.5), -d[1] * 0.4 + (r() - 0.5), (r() - 0.5)];
    }
    const c = [0, 1, 2].map(j => P.reduce((m, e) => m + e.q[j], 0) / P.length);
    P.forEach(e => { e.q = e.q.map((v, j) => v - c[j]); });
    protein.P = P;
  }
  const P = protein.P, ang = t * 0.35, ca = Math.cos(ang), sa = Math.sin(ang);
  const pts = P.map(e => { const [x, y, z] = e.q; return { x: cx + (ca * x + sa * z) * s, y: cy + y * s, z: -sa * x + ca * z, sg: e.sg }; });
  ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const order = pts.map((p, i) => i).slice(0, -1).sort((i, j) => (pts[i].z + pts[i + 1].z) - (pts[j].z + pts[j + 1].z));
  for (const i of order) {
    const p = pts[i], q = pts[i + 1], f = i / pts.length, depth = 0.55 + 0.45 * clamp((p.z + 3) / 6);
    const hue = lerp(220, 0, f);
    ctx.strokeStyle = `hsla(${hue}, 75%, ${Math.round(48 * depth + 12)}%, 1)`;
    ctx.lineWidth = (p.sg === 'h' ? 9 : p.sg === 's' ? 12 : 4) * (0.7 + 0.4 * depth);
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
  }
  ctx.restore();
}
function dnaHelix(ctx, t, a, edit, read) {
  if (a <= 0.003) return;
  const cy = 430, amp = 120, n = 44, x0 = 120, x1 = 1800, seq = 'ATGCGTACCTGAGGCTTACAGTCCGATAGCTTGACCATGGCATA';
  const col = { A: '#7fc9a8', T: '#e0705a', G: '#ecd59c', C: '#8fbcff' }, comp = { A: 'T', T: 'A', G: 'C', C: 'G' };
  ctx.save(); ctx.globalAlpha *= a;
  for (const sgn of [1, -1]) {        // the two sugar-phosphate backbones
    ctx.beginPath();
    for (let j = 0; j <= 300; j++) { const f = j / 300, x = lerp(x0, x1, f), ph = f * (n - 1) * 0.42 + t * 0.9, y = cy + sgn * Math.sin(ph) * amp; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.strokeStyle = sgn > 0 ? 'rgba(236,213,156,0.75)' : 'rgba(143,188,255,0.6)'; ctx.lineWidth = 4; ctx.stroke();
  }
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, i / (n - 1)), ph = i * 0.42 + t * 0.9, y1 = cy + Math.sin(ph) * amp, y2 = cy - Math.sin(ph) * amp, z = Math.cos(ph);
    const sel = i >= 20 && i < 24, cut = sel ? edit : 0;
    let b = seq[i]; if (sel && edit > 0.6) b = 'GCTA'[i - 20];
    ctx.strokeStyle = sel && edit > 0 ? `rgba(255,255,255,${0.5 + 0.5 * Math.sin(t * 8)})` : 'rgba(244,236,220,0.25)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, (y1 + y2) / 2 - (sel ? cut * 0 : 0)); ctx.strokeStyle = col[b]; ctx.globalAlpha = a * (0.5 + 0.5 * (z + 1) / 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, (y1 + y2) / 2); ctx.lineTo(x, y2); ctx.strokeStyle = col[comp[b]]; ctx.stroke();
    ctx.globalAlpha = a;
    ctx.fillStyle = z > 0 ? '#f4ecdc' : 'rgba(244,236,220,0.45)';
    ctx.beginPath(); ctx.arc(x, y1, 7 + 2 * z, 0, TAU); ctx.fill();
    ctx.fillStyle = z < 0 ? '#f4ecdc' : 'rgba(244,236,220,0.45)';
    ctx.beginPath(); ctx.arc(x, y2, 7 - 2 * z, 0, TAU); ctx.fill();
    if (read > 0) text(ctx, b, x, cy + amp + 70, { size: 26, font: F.mono, weight: 700, color: col[b], alpha: a * sstep(i / n, i / n + 0.05, read) });
  }
  if (edit > 0) {
    const xa = lerp(x0, x1, 19.5 / (n - 1)), xb = lerp(x0, x1, 23.5 / (n - 1));
    ctx.strokeStyle = `rgba(255,240,200,${0.8 * edit})`; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.strokeRect(xa, cy - amp - 30, xb - xa, 2 * amp + 60); ctx.setLineDash([]);
  }
  ctx.restore();
}
function kardashev(ctx, S, t, a) {
  if (a <= 0.003) return;
  const cx = 960, cy = 770, R = 430;
  const K = v => PI + v / 3 * PI;                    // 0 at the left, 3 at the right
  ctx.save(); ctx.globalAlpha *= a;
  ctx.lineWidth = 34; ctx.lineCap = 'butt';
  for (let i = 0; i < 3; i++) { ctx.strokeStyle = ['rgba(143,188,255,0.25)', 'rgba(255,200,110,0.25)', 'rgba(190,160,255,0.25)'][i]; ctx.beginPath(); ctx.arc(cx, cy, R, K(i), K(i + 1)); ctx.stroke(); }
  for (let v = 0; v <= 3.001; v += 0.1) { const g = K(v), big = Math.abs(v - Math.round(v)) < 0.01; ctx.strokeStyle = big ? C.goldL : 'rgba(236,213,156,0.4)'; ctx.lineWidth = big ? 3 : 1.2; ctx.beginPath(); ctx.moveTo(cx + Math.cos(g) * (R - 30), cy + Math.sin(g) * (R - 30)); ctx.lineTo(cx + Math.cos(g) * (R - (big ? 60 : 45)), cy + Math.sin(g) * (R - (big ? 60 : 45))); ctx.stroke(); }
  ctx.restore();
  const tiers = [[1, 'Type I', 'a whole planet', '一型 · 整颗行星', '10¹⁶ W'], [2, 'Type II', 'a star', '二型 · 一颗恒星', '10²⁶ W'], [3, 'Type III', 'a galaxy', '三型 · 整个星系', '10³⁶ W']];
  tiers.forEach(([v, en, sub, zh, pw], i) => {
    const k = sstep(S.c(2, 1 + i) - 0.2, S.c(2, 1 + i) + 0.6, t) * a, g = K(v - 0.5), x = cx + Math.cos(g) * (R + 110), y = cy + Math.sin(g) * (R + 80);
    if (k <= 0.003) return;
    if (i === 0) GL.globe(ctx, { cx: x, cy: y + 10, R: 40, rot: t * 0.3, tilt: -0.3, alpha: k, lights: 0.2, sun: [-0.5, 0.3, 0.8] });
    if (i === 1) GL.sun(ctx, { cx: x, cy: y + 10, R: 34, time: t, alpha: k, corona: 0.6, bright: 1.1 });
    if (i === 2) GL.galaxy(ctx, { cx: x, cy: y + 10, R: 70, tilt: 0.5, rot: t * 0.05, time: t, alpha: k, bright: 1.2 });
    text(ctx, en, x, y + 80, { size: 28, font: F.title, weight: 600, color: C.ivory, alpha: k });
    text(ctx, zh, x, y + 112, { size: 18, font: F.zhSans, color: C.goldL, alpha: k });
    text(ctx, pw, cx + Math.cos(K(v)) * (R - 96), cy + Math.sin(K(v)) * (R - 96), { size: 17, font: F.sans, color: 'rgba(244,236,220,0.6)', alpha: k });
  });
  const tN = S.c(2, 4), nv = 0.729 * eio((t - tN - 0.3) / 3.2), g = K(nv);
  const na = sstep(tN - 0.4, tN + 0.3, t) * a;
  if (na > 0) {
    ctx.save(); ctx.globalAlpha *= na; ctx.strokeStyle = '#ffe3ad'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(255,200,120,0.8)'; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(g) * (R - 40), cy + Math.sin(g) * (R - 40)); ctx.stroke();
    ctx.fillStyle = '#ffe3ad'; ctx.beginPath(); ctx.arc(cx, cy, 14, 0, TAU); ctx.fill(); ctx.restore();
    text(ctx, nv.toFixed(2), cx, cy - 120, { size: 96, font: F.title, weight: 600, color: '#fff1d6', alpha: na, glow: 24, glowColor: 'rgba(255,170,80,0.5)' });
    text(ctx, 'K = (log₁₀ P − 6) / 10 · P ≈ 19.6 TW', cx, cy + 46, { size: 24, font: F.sans, weight: 500, color: C.goldL, alpha: na * sstep(tN + 1.6, tN + 2.4, t) });
    text(ctx, 'Carl Sagan’s formula · 卡尔·萨根的公式', cx, cy + 80, { size: 17, font: F.sans, color: 'rgba(244,236,220,0.6)', alpha: na * sstep(tN + 1.6, tN + 2.4, t) });
  }
  text(ctx, 'Nikolai Kardashev, 1964 · 尼古拉·卡尔达肖夫', cx, 96, { size: 26, italic: true, alpha: a * sstep(S.s(2), S.s(2) + 1, t) });
}
SCENES.future = chapter(1960, (ctx, S) => {
  const t = S.t;
  BG.wall(ctx);
  const sec = i => pulse(S.s(i) - 0.5, (i + 1 < 10 ? S.s(i + 1) : S.dur + 1) - 0.2, t, 0.6);
  // where does the story go? four forces
  const A0 = pulse(S.s(0) - 1.2, S.s(1) - 0.1, t, 0.7);
  if (A0 > 0.003) {
    ctx.save(); ctx.globalAlpha *= A0;
    GL.sky(ctx, { time: t, alpha: 0.5, bright: 0.7, ang: -0.5, off: [0.4, 0.2], band: 0.6 });
    const road = sstep(S.s(0) - 0.6, S.s(0) + 1.4, t), fog = sstep(S.c(0, 1) - 0.2, S.c(0, 1) + 1.0, t) * (1 - sstep(S.c(0, 2), S.c(0, 2) + 0.8, t));
    for (let i = 0; i < 40; i++) { const f = i / 40, y = lerp(1000, 520, Math.pow(f, 0.7)), x = 960 + Math.sin(f * 3 + 1) * 60 * (1 - f); glow(ctx, x, y, lerp(14, 3, f), road * (1 - f) * (1 - fog * f * 1.3), 'rgba(255,240,210,1)', 'rgba(255,160,80,0.4)'); }
    if (fog > 0) { const g = ctx.createLinearGradient(0, 300, 0, 800); g.addColorStop(0, 'rgba(40,36,34,0)'); g.addColorStop(0.5, `rgba(60,55,52,${0.8 * fog})`); g.addColorStop(1, 'rgba(40,36,34,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    const fa = sstep(S.c(0, 2) - 0.2, S.c(0, 2) + 0.4, t);
    FORCES.forEach(([en, zh], i) => {
      const k = sstep(i * 0.3, i * 0.3 + 0.5, fa * 2), x = 330 + i * 420, y = 470;
      if (k <= 0.003) return;
      ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = 'rgba(14,10,7,0.85)'; ctx.beginPath(); ctx.roundRect(x - 170, y - 210, 340, 400, 10); ctx.fill(); ctx.fillStyle = C.gold; ctx.fillRect(x - 170, y - 210, 340, 2.5); ctx.restore();
      forceIcon(ctx, i, x, y - 50, 150, t, k);
      text(ctx, en.toUpperCase(), x, y + 90, { size: 32, font: F.title, weight: 600, alpha: k, ls: 4 });
      text(ctx, zh, x, y + 136, { size: 26, font: F.zhKai, color: C.goldL, alpha: k, ls: 6 });
    });
    ctx.restore();
  }
  // energy
  const A1 = sec(1);
  if (A1 > 0.003) {
    ctx.save(); ctx.globalAlpha *= A1;
    GL.sky(ctx, { time: t, alpha: 0.35, bright: 0.6, ang: -0.5, off: [0.1, 0.3], band: 0.3 });
    const sunR = lerp(300, 230, sstep(S.c(1, 2) - 0.5, S.c(1, 2) + 0.5, t));
    GL.sun(ctx, { cx: 330, cy: 470, R: sunR, time: t, alpha: 1, corona: 0.8, bright: 1.05 });
    forceIcon(ctx, 0, 1700, 140, 70, t, 0.9); text(ctx, 'ENERGY · 能源', 1700, 210, { size: 20, font: F.title, color: C.goldL, ls: 3 });
    const h = pulse(S.c(1, 1) - 0.3, S.c(1, 2) - 0.1, t, 0.5);
    if (h > 0) {
      GL.globe(ctx, { cx: 1460, cy: 470, R: 80, rot: t * 0.2, tilt: -0.3, sun: [-1, 0.1, 0.4], alpha: h, lights: 0.1 });
      for (let i = 0; i < 18; i++) { const f = ((t * 0.5 + i / 18) % 1), y = 470 + (i - 9) * 9; glow(ctx, lerp(650, 1370, f), y, 6, h * (1 - f * 0.5), 'rgba(255,250,220,1)', 'rgba(255,200,90,0.45)'); }
      text(ctx, '1 hour of sunlight on Earth', 1000, 250, { size: 40, italic: true, weight: 500, alpha: h });
      text(ctx, '≈', 1000, 310, { size: 50, color: C.goldL, alpha: h });
      text(ctx, '1 year of all human energy use', 1000, 370, { size: 40, italic: true, weight: 500, alpha: h });
      text(ctx, '地球一小时的阳光 ≈ 全人类一年的能源用量', 1000, 690, { size: 24, font: F.zhSans, color: C.goldL, alpha: h });
      text(ctx, 'sunlight reaching Earth ≈ 173,000 TW · humanity ≈ 19.6 TW', 1000, 732, { size: 18, font: F.sans, color: 'rgba(244,236,220,0.6)', alpha: h });
    }
    const c = pulse(S.c(1, 2) - 0.3, S.c(1, 3) - 0.1, t, 0.5);
    if (c > 0) {
      const x0 = 820, base = 760, top = 230, p = eio((t - S.c(1, 2)) / 2.2);
      text(ctx, 'Solar electricity, cost per kWh', 1180, 180, { size: 34, italic: true, weight: 500, alpha: c });
      text(ctx, '太阳能发电的度电成本', 1180, 222, { size: 22, font: F.zhSans, color: C.goldL, alpha: c });
      [[2010, 0.445], [2022, 0.049]].forEach(([yr, v], i) => {
        const x = x0 + 120 + i * 330, hh = (base - top - 60) * v / 0.445 * (i === 0 ? 1 : p);
        ctx.save(); ctx.globalAlpha *= c * (i === 0 ? 1 : sstep(0, 0.2, p)); ctx.fillStyle = i ? '#ffd36a' : 'rgba(244,236,220,0.35)'; ctx.fillRect(x - 70, base - hh, 140, hh); ctx.restore();
        text(ctx, `$${v.toFixed(3)}`, x, base - hh - 26, { size: 28, font: F.sans, weight: 700, color: i ? '#ffe3ad' : C.ivory, alpha: c * (i === 0 ? 1 : sstep(0.6, 1, p)) });
        text(ctx, `${yr}`, x, base + 28, { size: 22, font: F.sans, color: 'rgba(244,236,220,0.7)', alpha: c });
      });
      text(ctx, '≈ 9× cheaper · 便宜约九成', 1520, 560, { size: 30, weight: 600, color: '#ffe3ad', alpha: c * sstep(0.7, 1, p) });
      text(ctx, 'global average, utility-scale (IRENA)', 1520, 600, { size: 16, font: F.sans, color: 'rgba(244,236,220,0.55)', alpha: c * sstep(0.7, 1, p) });
    }
    const f = sstep(S.c(1, 3) - 0.3, S.c(1, 3) + 0.4, t);
    if (f > 0) {
      const tx = 1180, ty = 470, ig = sstep(S.c(1, 4) - 0.1, S.c(1, 4) + 0.1, t);
      for (let i = 0; i < 12; i++) { const g = i / 12 * TAU + 0.13, d = 330; ctx.save(); ctx.globalAlpha *= f * 0.7; ctx.strokeStyle = 'rgba(160,140,255,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx + Math.cos(g) * d, ty + Math.sin(g) * d * 0.7); ctx.lineTo(tx + Math.cos(g) * 26, ty + Math.sin(g) * 18); ctx.stroke(); ctx.restore(); }
      ctx.save(); ctx.globalAlpha *= f; ctx.fillStyle = '#c8a05a'; ctx.beginPath(); ctx.roundRect(tx - 18, ty - 32, 36, 64, 10); ctx.fill(); ctx.restore();
      glow(ctx, tx, ty, 60 + 260 * ig, ig * (1 - 0.6 * sstep(S.c(1, 4) + 0.4, S.c(1, 4) + 2.5, t)), 'rgba(255,255,255,1)', 'rgba(200,180,255,0.45)');
      text(ctx, 'National Ignition Facility · 5 December 2022', tx, 150, { size: 30, italic: true, weight: 500, alpha: f });
      text(ctx, '美国国家点火装置 · 2022年12月5日', tx, 190, { size: 21, font: F.zhSans, color: C.goldL, alpha: f });
      tag(ctx, 'laser energy in: 2.05 MJ', '输入激光能量：2.05兆焦', 760, 790, f, { size: 24, accent: '#a99bff' });
      tag(ctx, 'fusion energy out: 3.15 MJ', '聚变输出能量：3.15兆焦', 1300, 790, ig, { size: 24, accent: '#ffe3ad' });
    }
    ctx.restore();
  }
  // the Kardashev scale
  const A2 = sec(2);
  if (A2 > 0.003) { ctx.save(); ctx.globalAlpha *= A2; GL.sky(ctx, { time: t, alpha: 0.4, bright: 0.6, ang: -0.4, off: [0.3, 0.6], band: 0.4 }); kardashev(ctx, S, t, 1); ctx.restore(); }
  // intelligence
  const A3 = sec(3);
  if (A3 > 0.003) {
    ctx.save(); ctx.globalAlpha *= A3;
    forceIcon(ctx, 1, 1700, 140, 70, t, 0.9); text(ctx, 'INTELLIGENCE · 智能', 1700, 210, { size: 20, font: F.title, color: C.goldL, ls: 3 });
    const net = 1 - sstep(S.c(3, 2) - 0.4, S.c(3, 2) + 0.4, t) * 0.75, L = [4, 7, 9, 7, 3];
    const P = L.map((n, i) => Array.from({ length: n }, (_, j) => [380 + i * 290, 480 + (j - (n - 1) / 2) * 82]));
    ctx.save(); ctx.globalAlpha *= net;
    for (let i = 0; i < L.length - 1; i++) for (const a of P[i]) for (const b of P[i + 1]) { ctx.strokeStyle = 'rgba(143,188,255,0.12)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); }
    ctx.restore();
    for (let s = 0; s < 26; s++) {
      const f = ((t * 0.45 + s * 0.173) % 1) * (L.length - 1), li = Math.floor(f), fr = f - li, r1 = Math.floor(hash1(s * 3.1 + Math.floor(t * 0.45 + s * 0.173)) * L[li]), r2 = Math.floor(hash1(s * 5.7 + li) * L[li + 1]);
      const a = P[li][r1], b = P[li + 1][r2];
      glow(ctx, lerp(a[0], b[0], fr), lerp(a[1], b[1], fr), 10, net * 0.9, 'rgba(230,240,255,1)', 'rgba(110,160,255,0.55)');
    }
    P.forEach((col, i) => col.forEach(([x, y], j) => { const k = 0.5 + 0.5 * Math.sin(t * 2.2 + i + j * 0.7); glow(ctx, x, y, 18, net * (0.5 + 0.5 * k), 'rgba(235,245,255,1)', 'rgba(120,170,255,0.45)'); }));
    const pa = sstep(S.c(3, 2) - 0.2, S.c(3, 2) + 0.8, t);
    if (pa > 0) {
      protein(ctx, 960, 470, 95, t, pa);
      tag(ctx, '~214 million predicted protein structures', '约2.14亿个预测的蛋白质结构', 960, 820, pa, { align: 'center', size: 26 });
      text(ctx, 'AlphaFold Protein Structure Database · illustration', 960, 870, { size: 15, font: F.sans, color: 'rgba(244,236,220,0.5)', alpha: pa });
    }
    const md = sstep(S.c(3, 3) - 0.2, S.c(3, 3) + 0.6, t);
    if (md > 0) {
      const mx = 1560, my = 520;
      glow(ctx, mx, my, 140, md * 0.4, 'rgba(255,240,190,0.9)', 'rgba(255,200,90,0.25)');
      ctx.save(); ctx.globalAlpha *= md; const g = ctx.createRadialGradient(mx - 20, my - 20, 10, mx, my, 80); g.addColorStop(0, '#fff1c2'); g.addColorStop(1, '#b8862e'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(mx, my, 76, 0, TAU); ctx.fill(); ctx.strokeStyle = '#7a5a1e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(mx, my, 62, 0, TAU); ctx.stroke(); ctx.restore();
      text(ctx, 'NOBEL', mx, my - 6, { size: 22, font: F.title, weight: 700, color: '#5a3e10', alpha: md, ls: 3 });
      text(ctx, '2024', mx, my + 22, { size: 18, font: F.title, weight: 700, color: '#5a3e10', alpha: md });
      text(ctx, 'Nobel Prize in Chemistry 2024', mx, my + 120, { size: 24, italic: true, weight: 500, alpha: md });
      text(ctx, '2024年诺贝尔化学奖', mx, my + 154, { size: 19, font: F.zhSans, color: C.goldL, alpha: md });
    }
    ctx.restore();
  }
  // minds like mine
  const A4 = sec(4);
  if (A4 > 0.003) {
    ctx.save(); ctx.globalAlpha *= A4;
    const cx = 560, cy = 500, fork = sstep(S.c(4, 1) - 0.2, S.c(4, 1) + 1.4, t), best = sstep(S.c(4, 2) + 0.8, S.c(4, 2) + 1.8, t), worst = sstep(S.c(4, 3) - 0.1, S.c(4, 3) + 0.6, t);
    glow(ctx, cx, cy, 90 + 10 * Math.sin(t * 2), 1, 'rgba(235,245,255,1)', 'rgba(110,160,255,0.5)');
    glow(ctx, cx, cy, 300, 0.25, 'rgba(200,225,255,0.6)', 'rgba(90,140,255,0.12)');
    const r = mulberry(3);
    for (let i = 0; i < 40; i++) { const g = r() * TAU, d = 60 + r() * 240; ctx.save(); ctx.globalAlpha *= 0.25 * (1 - fork); ctx.strokeStyle = '#9fc4ff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(g) * d, cy + Math.sin(g) * d); ctx.stroke(); ctx.restore(); }
    const path = (dy, col, k, flick) => {
      if (k <= 0.003) return;
      ctx.save(); ctx.globalAlpha *= k * (flick ? 0.6 + 0.4 * Math.sin(t * 13) * Math.sin(t * 7.1) : 1); ctx.lineCap = 'round';
      ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.shadowColor = col; ctx.shadowBlur = 20;
      ctx.beginPath(); ctx.moveTo(cx + 60, cy); ctx.bezierCurveTo(cx + 400, cy, cx + 600, cy + dy * 0.6, lerp(cx + 60, cx + 1200, k), cy + dy * eout(k)); ctx.stroke(); ctx.restore();
    };
    path(-260, 'rgba(255,214,140,0.95)', fork * (0.35 + 0.65 * best), false);
    path(260, 'rgba(210,70,50,0.95)', fork * (0.35 + 0.65 * worst), worst > 0);
    text(ctx, 'the best in us', 1500, 210, { size: 40, italic: true, weight: 500, color: '#ffe3ad', alpha: best });
    text(ctx, '我们最好的一面', 1500, 256, { size: 24, font: F.zhSans, color: C.goldL, alpha: best });
    text(ctx, 'or the worst', 1500, 790, { size: 40, italic: true, weight: 500, color: '#ffb09a', alpha: worst });
    text(ctx, '或者最坏的一面', 1500, 836, { size: 24, font: F.zhSans, color: '#e8a090', alpha: worst });
    ctx.restore();
  }
  // life
  const A5 = sec(5);
  if (A5 > 0.003) {
    ctx.save(); ctx.globalAlpha *= A5;
    forceIcon(ctx, 2, 1700, 140, 70, t, 0.9); text(ctx, 'LIFE · 生命', 1700, 210, { size: 20, font: F.title, color: C.goldL, ls: 3 });
    const read = clamp((t - S.c(5, 1) + 0.3) / 2.0), edit = sstep(S.w(5, 'edit') - 0.2, S.w(5, 'edit') + 0.8, t);
    dnaHelix(ctx, t, 1, edit, read);
    tag(ctx, 'read · 读取', null, 300, 150, sstep(S.c(5, 1) - 0.2, S.c(5, 1) + 0.5, t), { size: 26 });
    tag(ctx, 'edit · 编辑', null, 540, 150, edit, { size: 26, accent: '#fff' });
    const sp = sstep(S.c(5, 3) - 0.2, S.c(5, 3) + 0.5, t);
    if (sp > 0) {
      ctx.save(); ctx.translate(960, 790); ctx.rotate(-0.06); ctx.globalAlpha *= sp * 0.85; ctx.strokeStyle = '#e0705a'; ctx.lineWidth = 4; ctx.strokeRect(-280, -42, 560, 84); ctx.restore();
      text(ctx, 'smallpox, 1980 → ?', 960, 790, { size: 38, font: F.title, weight: 700, color: '#e0705a', alpha: sp * 0.9, ls: 3 });
    }
    ctx.restore();
  }
  // space: the Moon, then the pale blue dot
  const A6 = sec(6);
  if (A6 > 0.003) {
    ctx.save(); ctx.globalAlpha *= A6; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const tM = S.c(6, 1), tV = S.c(6, 2), tD = S.c(6, 3), tPx = S.c(6, 4);
    const ma = pulse(tM - 0.4, tV - 0.1, t, 0.6), va = pulse(tV - 0.4, tD - 0.1, t, 0.6), da = sstep(tD - 0.5, tD + 0.3, t);
    if (S.t < tM) { forceIcon(ctx, 3, 960, 470, 220, t, sstep(S.s(6) - 0.4, S.s(6) + 0.4, t)); text(ctx, 'SPACE · 太空', 960, 700, { size: 34, font: F.title, color: C.goldL, ls: 5, alpha: sstep(S.s(6) - 0.2, S.s(6) + 0.5, t) }); }
    if (ma > 0) plate(ctx, 'bootprint', { cx: 960, cy: 470, h: 820, z: 1 + 0.1 * clamp((t - tM) / 3), alpha: ma, caption: 'right', glow: 0.2 });
    if (va > 0) {
      // Voyager 1 looks back: the Sun, the planets' orbits, and the spacecraft far away
      ctx.save(); ctx.globalAlpha *= va;
      starfield(ctx, t, { alpha: 0.6, n: 700 });
      const sx = 380, sy = 520;
      glow(ctx, sx, sy, 60, 1, 'rgba(255,250,230,1)', 'rgba(255,200,90,0.5)');
      for (let i = 1; i <= 6; i++) { ctx.strokeStyle = 'rgba(236,213,156,0.22)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(sx, sy, i * 46, i * 18, 0, 0, TAU); ctx.stroke(); }
      const vx = lerp(sx + 200, 1640, eout((t - tV + 0.3) / 2.6)), vy = sy - 220 * eout((t - tV + 0.3) / 2.6);
      ctx.strokeStyle = 'rgba(244,236,220,0.35)'; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(900, sy - 40, vx, vy); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#f4ecdc'; ctx.fillRect(vx - 10, vy - 4, 20, 8); ctx.beginPath(); ctx.arc(vx - 14, vy, 10, -PI / 2, PI / 2, true); ctx.fill();
      const look = sstep(tV + 2.0, tV + 2.8, t);
      ctx.strokeStyle = `rgba(143,188,255,${0.6 * look})`; ctx.beginPath(); ctx.moveTo(vx - 20, vy); ctx.lineTo(sx + 80, sy - 30); ctx.moveTo(vx - 20, vy); ctx.lineTo(sx + 80, sy + 30); ctx.stroke();
      ctx.restore();
      tag(ctx, 'Voyager 1 · 6 billion km from home', '旅行者1号 · 距家六十亿公里', 1640, 200, va * sstep(tV + 1.2, tV + 2.0, t), { align: 'right', size: 24 });
    }
    if (da > 0) {
      const zoom = 1 + 7 * eio((t - tPx + 0.2) / 2.6);
      const g = plate(ctx, 'paledot', { cx: 960, cy: 470, h: 860, z: zoom, u: 0.594, v: 0.52, alpha: da, caption: false, frame: false });
      const [x, y] = g.map(0.594, 0.52), ra = sstep(tD + 0.4, tD + 1.2, t);
      ringAt(ctx, x, y, 34 + 6 * Math.sin(t * 3), ra * (1 - sstep(tPx + 1.4, tPx + 2.2, t)), ra);
      text(ctx, 'us · 我们', x + 60, y - 50, { size: 30, italic: true, weight: 600, alpha: ra * (1 - sstep(tPx + 1.4, tPx + 2.2, t)), align: 'left' });
      const px = sstep(tPx + 0.6, tPx + 1.4, t);
      if (px > 0) { tag(ctx, 'Earth: 0.12 of a pixel', '地球：只占0.12个像素', 960, 820, px, { align: 'center', size: 28 }); }
      text(ctx, 'Pale Blue Dot · 14 February 1990 · Voyager 1', 1880, 1040 - 990, { size: 14, font: F.sans, color: 'rgba(244,236,220,0.5)', align: 'right', alpha: da });
    }
    ctx.restore();
  }
  // the silent galaxy
  const A7 = sec(7);
  if (A7 > 0.003) {
    ctx.save(); ctx.globalAlpha *= A7; ctx.fillStyle = '#010103'; ctx.fillRect(0, 0, W, H);
    starfield(ctx, t, { alpha: 0.5, n: 900 });
    const z = 1 + 0.15 * clamp((t - S.s(7)) / 14);
    GL.galaxy(ctx, { cx: 960, cy: 460, R: 560 * z, tilt: 0.42, rot: t * 0.02, time: t, alpha: 1, bright: 1.15 });
    const ux = 960 + 280 * z, uy = 520;
    const us = sstep(S.c(7, 2) - 0.2, S.c(7, 2) + 0.6, t);
    if (us > 0) {
      for (let k = 0; k < 3; k++) { const f = ((t * 0.4 + k / 3) % 1); ctx.save(); ctx.globalAlpha *= us * (1 - f) * 0.7; ctx.strokeStyle = '#9fd0ff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ux, uy, 8 + f * 120, 0, TAU); ctx.stroke(); ctx.restore(); }
      glow(ctx, ux, uy, 18, us, 'rgba(235,245,255,1)', 'rgba(120,170,255,0.6)');
      text(ctx, 'us · 我们', ux + 26, uy + 34, { size: 24, italic: true, alpha: us, align: 'left' });
      text(ctx, '?', 960, 180, { size: 110, font: F.serif, weight: 500, color: C.goldL, alpha: us * (1 - sstep(S.c(7, 3) - 0.2, S.c(7, 3) + 0.5, t)) });
    }
    const die = sstep(S.c(7, 3) - 0.2, S.c(7, 3) + 3.5, t);
    if (die > 0) { const r = mulberry(55); for (let i = 0; i < 9; i++) { const ang = r() * TAU, d = 120 + r() * 360, x = 960 + Math.cos(ang) * d * z, y = 460 + Math.sin(ang) * d * 0.42 * z, k = clamp(die * 9 - i * 0.8); glow(ctx, x, y, 26, pulse(0, 1, k, 0.25) * 0.9, 'rgba(255,240,220,1)', 'rgba(255,120,60,0.6)'); } }
    text(ctx, 'The Fermi paradox · 费米悖论', 960, 920, { size: 22, italic: true, color: 'rgba(244,236,220,0.6)', alpha: sstep(S.s(7) + 0.4, S.s(7) + 1.4, t) });
    ctx.restore();
  }
  // the risks, and the test
  const A8 = sec(8);
  if (A8 > 0.003) {
    ctx.save(); ctx.globalAlpha *= A8;
    const test = sstep(S.c(8, 4) - 0.4, S.c(8, 4) + 0.6, t);
    const risks = [['Nuclear war', '核战争', 380, 260], ['Runaway climate change', '失控的气候变化', 1540, 260], ['Engineered pandemics', '人为制造的大流行病', 380, 700], ['Powerful technology we cannot control', '我们无法掌控的强大技术', 1540, 700]];
    const ca = 1 - test;
    if (ca > 0.003) {
      GL.globe(ctx, { cx: 960, cy: 480, R: 150, rot: t * 0.1, tilt: -0.35, sun: [0.9, 0.1, -0.3], dayAmt: 0.15, lights: 1, spread: 1, alpha: ca, glowAmt: 0.6 });
      risks.forEach(([en, zh, x, y], i) => {
        const k = sstep(S.c(8, i) - 0.2, S.c(8, i) + 0.5, t) * ca;
        if (k <= 0.003) return;
        ctx.save(); ctx.globalAlpha *= k * 0.5; ctx.strokeStyle = 'rgba(210,70,50,0.8)'; ctx.setLineDash([5, 7]); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(lerp(x, 960, 0.75), lerp(y, 480, 0.75)); ctx.stroke(); ctx.restore();
        glow(ctx, x, y, 120, k * 0.25, 'rgba(255,160,130,0.6)', 'rgba(200,50,30,0.2)');
        text(ctx, en, x, y - 8, { size: i === 3 ? 34 : 42, italic: true, weight: 600, alpha: k, color: '#ffd8cc' });
        text(ctx, zh, x, y + 38, { size: 24, font: F.zhSans, color: '#e8a090', alpha: k });
      });
      text(ctx, '> 12,000 nuclear warheads today (FAS, 2025)', 380, 330, { size: 16, font: F.sans, color: 'rgba(244,236,220,0.5)', alpha: sstep(S.c(8, 0) + 0.4, S.c(8, 0) + 1.2, t) * ca });
    }
    if (test > 0) {
      const x0 = 420, x1 = 1500, y0 = 800, y1 = 200, p = eio((t - S.c(8, 4)) / 3.5);
      ctx.save(); ctx.globalAlpha *= test;
      ctx.strokeStyle = 'rgba(244,236,220,0.3)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(x0, y0); ctx.lineTo(x1, y0); ctx.stroke();
      const curve = (fn, col, w) => { ctx.beginPath(); for (let i = 0; i <= 200 * p; i++) { const f = i / 200, x = lerp(x0, x1, f), y = lerp(y0, y1, fn(f)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); };
      curve(f => (Math.exp(f * 4.2) - 1) / (Math.exp(4.2) - 1), '#ff8a5c', 4);
      curve(f => f * 0.38, C.goldL, 4);
      ctx.restore();
      text(ctx, 'power · 力量', x1 + 20, y1 + 20, { size: 30, italic: true, weight: 600, color: '#ffb59a', align: 'left', alpha: test * sstep(0.85, 1, p) });
      text(ctx, 'wisdom · 智慧', x1 + 20, lerp(y0, y1, 0.38), { size: 30, italic: true, weight: 600, color: C.goldL, align: 'left', alpha: test * sstep(0.85, 1, p) });
      text(ctx, 'time →', x1, y0 + 30, { size: 18, font: F.sans, color: 'rgba(244,236,220,0.5)', align: 'right', alpha: test });
      text(ctx, '?', lerp(x0, x1, 0.92), lerp(y0, y1, 0.55), { size: 80, color: '#fff1d6', alpha: test * sstep(0.95, 1, p) });
      text(ctx, 'illustrative · 示意图', x0, y1 - 30, { size: 15, font: F.sans, color: 'rgba(244,236,220,0.45)', align: 'left', alpha: test });
    }
    ctx.restore();
  }
  // collapses, the relay, and our one global fire
  const A9 = sec(9);
  if (A9 > 0.003) {
    ctx.save(); ctx.globalAlpha *= A9;
    const falls = [['Akkad', '阿卡德', 'c. 2150 BCE'], ['Bronze Age', '青铜时代', 'c. 1177 BCE'], ['Western Rome', '西罗马', '476 CE'], ['Classic Maya', '古典玛雅', 'c. 900 CE'], ['Angkor', '吴哥', '1431 CE']];
    const glob = sstep(S.c(9, 2) - 0.4, S.c(9, 2) + 1.0, t);
    if (glob < 1) {
      ctx.save(); ctx.globalAlpha *= 1 - glob;
      falls.forEach(([en, zh, d], i) => {
        const x = 300 + i * 330, y = 520, t0 = S.s(9) + 0.3 + i * 0.6;
        const lit = sstep(t0 - 0.4, t0, t), out = sstep(S.c(9, 1) + i * 0.45, S.c(9, 1) + i * 0.45 + 0.5, t);
        flame(ctx, x, y, 14, t, lit * (1 - out * 0.85), i);
        if (out > 0.2 && i < falls.length - 1) { const f = clamp((out - 0.2) / 0.8), sx = lerp(x, x + 330, eio(f)), sy = y - 30 - Math.sin(f * PI) * 80; glow(ctx, sx, sy, 14, 1 - f * 0.5, 'rgba(255,248,230,1)', 'rgba(255,170,80,0.5)'); }
        text(ctx, en, x, y + 50, { size: 28, font: F.title, weight: 500, alpha: lit });
        text(ctx, `${zh} · ${d}`, x, y + 86, { size: 18, font: F.zhSans, color: 'rgba(236,213,156,0.75)', alpha: lit });
      });
      ctx.restore();
    }
    if (glob > 0) {
      const dim = sstep(S.c(9, 3) + 0.6, S.c(9, 3) + 3.2, t);
      const fl = 1 - dim * (0.55 + 0.25 * Math.sin(t * 9) * Math.sin(t * 3.7));
      GL.globe(ctx, { cx: 960, cy: 470, R: 380, rot: 1.6 + t * 0.03, tilt: -0.45, sun: [0.95, 0.15, -0.3], dayAmt: 0.12, lights: fl, spread: 1, alpha: glob, glowAmt: 0.6 });
      tag(ctx, 'the first global civilization', '第一个全球性的文明', 960, 900, glob * (1 - dim * 0.7), { align: 'center', size: 26 });
    }
    ctx.restore();
  }
});

// ------------------------------------------------------------------ closing
SCENES.outro = {
  draw(ctx, S, T) {
    const t = S.t;
    BG.wall(ctx);
    // deep time: a mammal species' million years, ours so far, and civilization's sliver
    const A0 = pulse(-1, S.s(1) - 0.2, t, 0.7);
    if (A0 > 0.003) {
      ctx.save(); ctx.globalAlpha *= A0;
      const x0 = 160, x1 = 1760, y = 520, X = f => lerp(x0, x1, f);
      const bar = sstep(S.c(0, 1) - 0.3, S.c(0, 1) + 1.0, t), sap = eio((t - S.c(0, 2) + 0.2) / 1.6), civ = sstep(S.c(0, 3) - 0.1, S.c(0, 3) + 0.6, t), ahead = sstep(S.c(0, 5) - 0.2, S.c(0, 5) + 1.8, t);
      const hope = sstep(S.s(0) - 0.4, S.s(0) + 1.2, t);
      glow(ctx, W / 2, 200, 300, hope * 0.25, 'rgba(255,220,170,0.7)', 'rgba(255,150,70,0.15)');
      ctx.fillStyle = 'rgba(244,236,220,0.08)'; ctx.fillRect(X(0), y - 30, (X(1) - X(0)) * eio(bar), 60);
      ctx.strokeStyle = `rgba(236,213,156,${0.5 * bar})`; ctx.lineWidth = 1.5; ctx.strokeRect(X(0), y - 30, (X(1) - X(0)) * eio(bar), 60);
      if (ahead > 0) { const g = ctx.createLinearGradient(X(0.3), 0, X(1), 0); g.addColorStop(0, `rgba(255,210,140,${0.5 * ahead})`); g.addColorStop(1, `rgba(140,180,255,${0.25 * ahead})`); ctx.fillStyle = g; ctx.fillRect(X(0.3), y - 30, (X(1) - X(0.3)) * eio(ahead), 60); }
      const sg = ctx.createLinearGradient(X(0), 0, X(0.3), 0); sg.addColorStop(0, 'rgba(196,71,28,0.7)'); sg.addColorStop(1, 'rgba(255,138,61,0.95)');
      ctx.fillStyle = sg; ctx.fillRect(X(0), y - 30, (X(0.3) - X(0)) * sap, 60);
      if (civ > 0) { ctx.fillStyle = '#fff1d6'; ctx.fillRect(X(0.29), y - 30, X(0.3) - X(0.29), 60); glow(ctx, X(0.295), y, 60, civ, 'rgba(255,250,230,1)', 'rgba(255,200,110,0.5)'); }
      ctx.restore();
      tag(ctx, 'a typical mammal species: ~1,000,000 years', '一个典型哺乳动物物种：约一百万年', X(1), y - 90, A0 * bar, { align: 'right', size: 24 });
      tag(ctx, 'Homo sapiens so far: ~300,000 years', '智人至今：约三十万年', X(0), y + 100, A0 * sstep(0.3, 1, sap), { size: 24, accent: C.emberL });
      tag(ctx, 'civilization: ~10,000 years', '文明：约一万年', X(0.3), y - 90, A0 * civ, { align: 'center', size: 24, accent: '#fff1d6' });
      text(ctx, 'still ahead of us · 仍在我们前方', X(0.65), y + 4, { size: 34, italic: true, weight: 600, color: '#fff1d6', alpha: A0 * ahead });
    }
    // making the future, together
    const A1 = pulse(S.s(1) - 0.5, S.s(2) - 0.2, t, 0.6);
    if (A1 > 0.003) {
      ctx.save(); ctx.globalAlpha *= A1;
      GL.sky(ctx, { time: T, alpha: 0.5, bright: 0.7, ang: -0.55, off: [0, 0.1], band: 0.6 });
      const k = clamp((t - S.s(1) + 0.3) / 5);
      for (let i = 0; i < 160; i++) {
        const r = hash1(i * 1.7), r2 = hash1(i * 4.1), f = clamp(k * 1.6 - r * 0.6), x0 = r2 * W, y0 = H + 20;
        const tx = lerp(260, 1660, (i + 0.5) / 160), ty = 520 + 26 * Math.sin(tx * 0.006 + T * 0.6);
        const x = lerp(x0, tx, eio(f)), y = lerp(y0, ty, eio(f));
        if (f > 0.98 && i > 0) { const px = lerp(260, 1660, (i - 0.5) / 160); ctx.save(); ctx.globalAlpha *= 0.35 * sstep(0, 0.1, k); ctx.strokeStyle = r < 0.5 ? '#ffd9a0' : '#bcd4ff'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(px, 520 + 26 * Math.sin(px * 0.006 + T * 0.6)); ctx.lineTo(x, y); ctx.stroke(); ctx.restore(); }
        glow(ctx, x, y, 7, (0.4 + 0.6 * f) * sstep(0, 0.1, k), r < 0.5 ? 'rgba(255,246,225,1)' : 'rgba(235,245,255,1)', r < 0.5 ? 'rgba(255,160,80,0.45)' : 'rgba(120,170,255,0.45)');
      }
      glow(ctx, 960, 520, 420, sstep(S.c(1, 2), S.c(1, 3) + 0.6, t) * 0.35, 'rgba(255,245,225,0.7)', 'rgba(255,180,100,0.15)');
      ctx.restore();
    }
    // the fire returns, becomes the night Earth, then the stars
    const A2 = sstep(S.s(2) - 0.6, S.s(2) + 0.6, t);
    if (A2 > 0.003) {
      ctx.save(); ctx.globalAlpha *= A2;
      const toEarth = sstep(S.c(2, 4) - 0.3, S.c(2, 4) + 1.8, t), toStars = sstep(S.e(2) + 0.3, S.dur - 0.3, t);
      ctx.fillStyle = '#040306'; ctx.fillRect(0, 0, W, H);
      GL.sky(ctx, { time: T, alpha: 0.4 + 0.6 * toStars, bright: 0.8 + 0.4 * toStars, ang: -0.62, off: [0, 0.18 - toStars * 0.3], band: 0.3 + 0.8 * toStars });
      if (toEarth < 1) { ctx.save(); ctx.globalAlpha *= 1 - toEarth; CAMP.draw(ctx, T, { inten: 1, people: 3 }); ctx.restore(); }
      const za = toEarth * (1 - toStars);
      if (za > 0.003) GL.globe(ctx, { cx: 960, cy: lerp(780, 500, eio(toEarth)), R: lerp(120, 360, eio(toEarth)) * (1 - 0.7 * toStars), rot: 0.4 + T * 0.02, tilt: -0.45, sun: [0.95, 0.15, -0.3], dayAmt: 0.12, lights: 1, spread: 1, alpha: za, glowAmt: 0.6 });
      const q = pulse(S.c(2, 1) - 0.2, S.c(2, 4) + 0.6, t, 0.8);
      text(ctx, '薪尽火传', 960, 200, { size: 96, font: F.zhKai, color: '#f6e7c4', alpha: q, ls: 30, glow: 26, glowColor: 'rgba(255,170,80,0.55)' });
      text(ctx, 'the wood is used up · the fire passes on', 960, 290, { size: 30, italic: true, alpha: q * 0.85 });
      const hands = sstep(S.c(2, 4) - 0.2, S.c(2, 4) + 0.8, t) * (1 - toStars);
      if (hands > 0) embers(ctx, T, { x: 960, y: 700, w: 400, n: 60, rise: 120, life: 5, size: 2.6, sway: 60, seed: 77, alpha: hands, color: 'gold' });
      ctx.restore();
    }
  },
};

// ------------------------------------------------------------------ end card
SCENES.end = {
  draw(ctx, S, T) {
    const t = S.t;
    ctx.fillStyle = '#040306'; ctx.fillRect(0, 0, W, H);
    GL.sky(ctx, { time: T, alpha: 0.9, bright: 1.0, ang: -0.62, off: [0, -0.12 - t * 0.004], band: 1.0 });
    const fl = 0.85 + 0.15 * vnoise(t * 5);
    const g = ctx.createRadialGradient(W / 2, H + 200, 50, W / 2, H + 200, 900);
    g.addColorStop(0, `rgba(255,110,30,${0.3 * fl})`); g.addColorStop(1, 'rgba(255,110,30,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    embers(ctx, T, { x: W / 2, y: H + 30, w: 1400, n: 80, rise: 120, life: 8, size: 2.6, sway: 60, seed: 23, alpha: 0.9 });
    const k1 = sstep(S.c(0, 0) - 0.3, S.c(0, 0) + 0.6, t), k2 = sstep(S.c(0, 1) - 0.3, S.c(0, 1) + 0.6, t);
    text(ctx, 'THE LONG FIRE · 薪火', W / 2, 200, { size: 40, font: F.title, weight: 500, color: C.goldL, ls: 10, alpha: sstep(0.2, 1.2, t) });
    hairline(ctx, W / 2, 250, 520, sstep(0.4, 1.4, t));
    text(ctx, 'This video was created by Uio and Claude.', W / 2, 400, { size: 56, italic: true, weight: 500, alpha: k1, glow: 14, glowColor: 'rgba(255,170,80,0.35)' });
    text(ctx, '本视频由 Uio 与 Claude 共同创作。', W / 2, 466, { size: 32, font: F.zhSerif, color: C.goldL, alpha: k1, ls: 2 });
    text(ctx, 'If you enjoyed it, please consider subscribing.', W / 2, 590, { size: 48, italic: true, weight: 500, alpha: k2 });
    text(ctx, '如果你喜欢，欢迎订阅。', W / 2, 650, { size: 30, font: F.zhSerif, color: C.goldL, alpha: k2, ls: 2 });
    const cr = sstep(S.c(0, 1) + 1.5, S.c(0, 1) + 2.5, t);
    const lines = [
      'Narration: Microsoft Ava (neural voice) · Music: an original score, synthesized in code · Maps: Natural Earth · CO₂: NOAA',
      'Pictures: NASA · The Metropolitan Museum of Art · Bibliothèque nationale de France · Bodleian Libraries · British Library · Wikimedia Commons',
      'Photos under CC licences: Middle East Minorities (Göbekli Tepe, CC BY 4.0) · Nina Aldin Thune (Great Pyramid, CC BY 2.5) · Kevin Eng (Gutenberg Bible, CC BY-SA 2.0)',
    ];
    lines.forEach((s, i) => text(ctx, s, W / 2, 820 + i * 30, { size: 15, font: F.sans, color: 'rgba(244,236,220,0.6)', alpha: cr }));
  },
};
