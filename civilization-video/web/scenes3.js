/* Scenes, part 3: VI The Engine, VII The Great Acceleration. */
'use strict';

// ------------------------------------------------------------------ VI. The engine
// world population, estimates (HYDE 3.2 / UN World Population Prospects), in millions
const POP = [[-10000, 4], [-8000, 5], [-6000, 7], [-5000, 18], [-4000, 28], [-3000, 45], [-2000, 72], [-1000, 115], [-500, 160], [1, 230], [500, 210], [1000, 275], [1200, 360],
  [1340, 440], [1400, 370], [1500, 460], [1600, 550], [1700, 610], [1750, 790], [1800, 980], [1804, 1000], [1850, 1260], [1900, 1650], [1927, 2000], [1950, 2500],
  [1960, 3020], [1974, 4000], [1987, 5000], [1999, 6000], [2011, 7000], [2022, 8000], [2025, 8200]];
function popAt(y) { for (let i = 0; i < POP.length - 1; i++) if (y <= POP[i + 1][0]) return lerp(POP[i][1], POP[i + 1][1], (y - POP[i][0]) / (POP[i + 1][0] - POP[i][0])); return POP[POP.length - 1][1]; }
function books(ctx, t, n, a) {
  // printed books multiplying: rows of spines on shelves
  if (a <= 0.003) return;
  const r = mulberry(14);
  ctx.save(); ctx.globalAlpha *= a;
  let x = 1100, y = 860, shelf = 0;
  for (let i = 0; i < n; i++) {
    const w = 14 + r() * 16, h = 90 + r() * 60, hue = r();
    if (x + w > 1800) { x = 1100; shelf++; y -= 170; if (shelf > 3) break; }
    const k = clamp((n - i) / 6);
    const col = hue < 0.33 ? '#6b2a1e' : hue < 0.66 ? '#4a3420' : '#2e3a2a';
    ctx.globalAlpha = a * k;
    ctx.fillStyle = col; ctx.fillRect(x, y - h, w, h);
    ctx.fillStyle = 'rgba(236,213,156,0.55)'; ctx.fillRect(x + 2, y - h + 12, w - 4, 2); ctx.fillRect(x + 2, y - 18, w - 4, 2);
    x += w + 2;
  }
  ctx.globalAlpha = a;
  for (let s = 0; s <= Math.min(shelf, 3); s++) { ctx.fillStyle = '#2a1d12'; ctx.fillRect(1080, 860 - s * 170, 740, 8); }
  ctx.restore();
}
function typeSorts(ctx, t, p, a) {
  // movable metal type: mirrored letters on little blocks, set into a line, then printed
  if (a <= 0.003) return;
  const line = 'IN PRINCIPIO CREAVIT DEUS', n = line.length, x0 = 1000, y = 260, w = 32;
  const printed = sstep(0.75, 1, p);
  ctx.save(); ctx.globalAlpha *= a;
  for (let i = 0; i < n; i++) {
    const k = eout(clamp(p * 1.6 * (n + 4) / n - i / n * 1.6 * 1.0));
    if (k <= 0) continue;
    const x = x0 + i * w, yy = y - (1 - k) * 120;
    ctx.globalAlpha = a * k * (1 - printed * 0.6);
    ctx.fillStyle = '#8c8f96'; ctx.fillRect(x, yy - 24, w - 3, 48);
    ctx.fillStyle = '#c9ccd2'; ctx.fillRect(x, yy - 24, w - 3, 5);
    if (line[i] !== ' ') { ctx.save(); ctx.translate(x + (w - 3) / 2, yy + 2); ctx.scale(-1, 1); ctx.font = `600 30px ${F.title}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#2b2b30'; ctx.fillText(line[i], 0, 0); ctx.restore(); }
  }
  ctx.restore();
  if (printed > 0) {
    ctx.save(); ctx.globalAlpha *= a * printed; ctx.fillStyle = '#efe6d2'; ctx.fillRect(x0 - 20, y + 60, n * w + 40, 80); ctx.restore();
    text(ctx, line, x0 + n * w / 2, y + 100, { size: 34, font: F.title, weight: 600, color: '#1c1410', alpha: a * printed, ls: 3 });
    text(ctx, 'Genesis 1:1, as set in the Gutenberg Bible', x0 + n * w / 2, y + 168, { size: 18, italic: true, color: 'rgba(244,236,220,0.7)', alpha: a * printed });
  }
}
function steamEngine(ctx, t, a, speed, fire) {
  if (a <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= a;
  const th = t * speed, phi = 0.22 * Math.sin(th);
  const px = 560, py = 380, L = 300;                     // beam pivot and half-length
  const lx = px - L * Math.cos(phi), ly = py - L * Math.sin(phi), rx = px + L * Math.cos(phi), ry = py + L * Math.sin(phi);
  const fx = 1080, fy = 640, rc = 70, cx = fx + rc * Math.cos(th + PI / 2), cy = fy + rc * Math.sin(th + PI / 2);
  const metal = '#3a332c', edge = 'rgba(236,213,156,0.55)';
  // firebox and boiler
  ctx.fillStyle = '#1a1410'; ctx.fillRect(140, 700, 420, 140);
  const fg = ctx.createRadialGradient(350, 800, 10, 350, 800, 220);
  fg.addColorStop(0, `rgba(255,170,70,${0.9 * fire})`); fg.addColorStop(0.5, `rgba(220,80,20,${0.5 * fire})`); fg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = fg; ctx.fillRect(160, 740, 380, 90);
  for (let i = 0; i < 16; i++) { const k = 0.6 + 0.4 * Math.sin(t * 7 + i * 1.7); ctx.fillStyle = `rgba(${Math.round(200 + 55 * k)},${Math.round(90 + 60 * k)},30,${fire * k})`; ctx.beginPath(); ctx.arc(190 + i * 22, 810 + 6 * Math.sin(i), 10, 0, TAU); ctx.fill(); }
  ctx.fillStyle = metal; ctx.beginPath(); ctx.roundRect(120, 560, 470, 140, 60); ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < 7; i++) { ctx.fillStyle = 'rgba(236,213,156,0.35)'; ctx.beginPath(); ctx.arc(170 + i * 62, 630, 4, 0, TAU); ctx.fill(); }
  // cylinder and piston rod (left end of the beam)
  ctx.fillStyle = metal; ctx.fillRect(220, 420, 110, 150); ctx.strokeStyle = edge; ctx.strokeRect(220, 420, 110, 150);
  ctx.strokeStyle = '#c9b48a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(275, 430); ctx.lineTo(lx, ly); ctx.stroke();
  // the column and the rocking beam
  ctx.fillStyle = '#2a241f'; ctx.beginPath(); ctx.moveTo(px - 60, 860); ctx.lineTo(px - 14, py); ctx.lineTo(px + 14, py); ctx.lineTo(px + 60, 860); ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.strokeStyle = '#5a4a38'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(rx, ry); ctx.stroke();
  ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lx, ly - 12); ctx.lineTo(rx, ry - 12); ctx.stroke();
  ctx.fillStyle = C.goldL; ctx.beginPath(); ctx.arc(px, py, 10, 0, TAU); ctx.fill();
  // connecting rod and flywheel
  ctx.strokeStyle = '#c9b48a'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(cx, cy); ctx.stroke();
  ctx.save(); ctx.translate(fx, fy); ctx.rotate(th);
  ctx.strokeStyle = '#4a3e32'; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(0, 0, 200, 0, TAU); ctx.stroke();
  ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 213, 0, TAU); ctx.stroke();
  for (let i = 0; i < 8; i++) { ctx.rotate(TAU / 8); ctx.strokeStyle = '#4a3e32'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 190); ctx.stroke(); }
  ctx.fillStyle = '#5a4a38'; ctx.beginPath(); ctx.arc(0, 0, 34, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.fillStyle = C.goldL; ctx.beginPath(); ctx.arc(cx, cy, 9, 0, TAU); ctx.fill();
  // chimney and steam
  ctx.fillStyle = '#231d18'; ctx.fillRect(470, 300, 50, 270);
  for (let i = 0; i < 9; i++) {
    const f = ((t * 0.35 + i / 9) % 1), x = 495 + f * 120 + Math.sin(f * 6 + i) * 20, y = 290 - f * 260, r = 20 + f * 70;
    ctx.fillStyle = `rgba(210,200,190,${0.16 * (1 - f) * clamp(speed / 2)})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function skyline(ctx, t, S, a) {
  // factories, a railway, and the electric light coming on
  if (a <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= a;
  const night = sstep(S.w(4, 'electric') - 0.4, S.w(4, 'electric') + 1.2, t);
  const sky = ctx.createLinearGradient(0, 0, 0, 760);
  sky.addColorStop(0, mixHex('#5a4636', '#0a0c18', night)); sky.addColorStop(1, mixHex('#b07a4c', '#1c1a26', night));
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 760);
  const r = mulberry(5);
  for (let i = 0; i < 9; i++) {           // factories with chimneys
    const x = 60 + i * 210 + r() * 40, w = 140 + r() * 60, h = 120 + r() * 120;
    ctx.fillStyle = '#18120e'; ctx.fillRect(x, 760 - h, w, h);
    ctx.beginPath(); for (let s = 0; s < 3; s++) { ctx.moveTo(x + s * w / 3, 760 - h); ctx.lineTo(x + (s + 0.5) * w / 3, 760 - h - 30); ctx.lineTo(x + (s + 1) * w / 3, 760 - h); } ctx.fill();
    const cxp = x + w * 0.7, ch = 120 + r() * 80;
    ctx.fillRect(cxp, 760 - h - ch, 18, ch);
    for (let k = 0; k < 6; k++) { const f = ((t * 0.25 + k / 6 + i * 0.13) % 1); ctx.fillStyle = `rgba(90,80,75,${0.22 * (1 - f)})`; ctx.beginPath(); ctx.arc(cxp + 9 + f * 90, 760 - h - ch - f * 160, 12 + f * 40, 0, TAU); ctx.fill(); }
    for (let wy = 0; wy < 3; wy++) for (let wx = 0; wx < 5; wx++) {
      const on = sstep(r() * 0.8, r() * 0.8 + 0.1, night);
      if (on > 0) { ctx.fillStyle = `rgba(255,214,140,${0.9 * on})`; ctx.fillRect(x + 12 + wx * (w - 24) / 5, 760 - h + 22 + wy * 30, 10, 14); }
    }
  }
  ctx.fillStyle = '#0d0a08'; ctx.fillRect(0, 760, W, 320);
  ctx.strokeStyle = '#3a2e24'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 820); ctx.lineTo(W, 820); ctx.moveTo(0, 836); ctx.lineTo(W, 836); ctx.stroke();
  for (let x = 0; x < W; x += 36) { ctx.fillStyle = '#2a2018'; ctx.fillRect(x, 816, 20, 24); }
  const rail = sstep(S.w(4, 'railways') - 0.4, S.w(4, 'railways') + 0.4, t), tx = -700 + (t - S.w(4, 'railways') + 0.4) * 330;
  if (rail > 0) {
    ctx.save(); ctx.globalAlpha *= rail;
    for (let c = 0; c < 5; c++) { const x = tx - c * 175; ctx.fillStyle = c === 0 ? '#2a1f18' : '#231a14'; ctx.fillRect(x, 740, 160, 72); if (c === 0) { ctx.fillRect(x + 110, 690, 30, 50); ctx.beginPath(); ctx.moveTo(x + 160, 812); ctx.lineTo(x + 190, 812); ctx.lineTo(x + 160, 760); ctx.fill(); } else for (let wv = 0; wv < 4; wv++) { ctx.fillStyle = `rgba(255,214,140,${0.25 + 0.6 * night})`; ctx.fillRect(x + 14 + wv * 36, 756, 24, 20); } ctx.fillStyle = '#100c09'; ctx.beginPath(); ctx.arc(x + 35, 814, 14, 0, TAU); ctx.arc(x + 125, 814, 14, 0, TAU); ctx.fill(); }
    for (let k = 0; k < 8; k++) { const f = ((t * 0.6 + k / 8) % 1); ctx.fillStyle = `rgba(220,210,200,${0.2 * (1 - f)})`; ctx.beginPath(); ctx.arc(tx + 125 - f * 260, 680 - f * 90, 14 + f * 40, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  for (let i = 0; i < 12; i++) {            // street lamps: electric light
    const x = 80 + i * 160, on = sstep(i / 14, i / 14 + 0.12, night);
    ctx.fillStyle = '#16110d'; ctx.fillRect(x, 640, 6, 120);
    if (on > 0) glow(ctx, x + 3, 636, 60, on, 'rgba(255,250,225,1)', 'rgba(255,210,120,0.4)');
  }
  ctx.restore();
}
function popChart(ctx, S, t, a) {
  if (a <= 0.003) return;
  const x0 = 220, x1 = 1700, y0 = 820, y1 = 150, t0 = S.s(5);
  // phase 1: 10,000 years, linear time; phase 2: zoom into the last 300 years
  const zoom = eio((t - S.c(5, 1) + 0.4) / 2.2);
  const ya = lerp(-10000, 1700, zoom), yb = 2030;
  const X = y => lerp(x0, x1, (y - ya) / (yb - ya)), Y = v => lerp(y0, y1, v / 8500);
  ctx.save(); ctx.globalAlpha *= a;
  ctx.strokeStyle = 'rgba(244,236,220,0.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x0, y1 - 20); ctx.lineTo(x0, y0); ctx.lineTo(x1 + 20, y0); ctx.stroke();
  for (let v = 1000; v <= 8000; v += 1000) { const y = Y(v); ctx.strokeStyle = 'rgba(244,236,220,0.07)'; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); text(ctx, `${v / 1000}B`, x0 - 14, y, { size: 16, font: F.sans, color: 'rgba(244,236,220,0.55)', align: 'right' }); }
  const ticks = zoom < 0.5 ? [-10000, -8000, -6000, -4000, -2000, 1, 2000] : [1700, 1750, 1800, 1850, 1900, 1950, 2000];
  ticks.forEach(y => { const x = X(y); if (x < x0 - 1 || x > x1 + 1) return; ctx.strokeStyle = 'rgba(244,236,220,0.35)'; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + 8); ctx.stroke(); text(ctx, y < 0 ? `${-y} BCE` : y === 1 ? '1 CE' : `${y}`, x, y0 + 26, { size: 15, font: F.sans, color: 'rgba(244,236,220,0.55)' }); });
  // the curve, drawn up to the current narration
  const reach = t < S.c(5, 1) ? lerp(-10000, 1700, eio((t - t0 + 0.3) / 3.6)) : t < S.c(5, 3) ? lerp(1700, 1960, clamp((t - S.c(5, 1)) / (S.c(5, 3) - S.c(5, 1)))) : lerp(1960, 2025, eio((t - S.c(5, 3)) / 1.8));
  ctx.beginPath(); let first = true;
  for (let y = ya; y <= Math.min(reach, 2025); y += (yb - ya) / 600) { const x = X(y), v = Y(popAt(y)); if (x < x0) continue; first ? ctx.moveTo(x, v) : ctx.lineTo(x, v); first = false; }
  const ex = X(Math.min(reach, 2025)), ev = Y(popAt(Math.min(reach, 2025)));
  ctx.lineTo(ex, ev);
  ctx.strokeStyle = 'rgba(255,170,80,0.35)'; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = C.emberL; ctx.lineWidth = 3.2; ctx.stroke();
  ctx.restore();
  glow(ctx, ex, ev, 26, a, 'rgba(255,250,230,1)', 'rgba(255,150,60,0.5)');
  const mark = (yr, v, en, zh, k, dx = -16, al = 'right') => { if (k <= 0) return; const x = X(yr), y = Y(v); ctx.save(); ctx.globalAlpha *= a * k; ctx.fillStyle = '#fff4dc'; ctx.beginPath(); ctx.arc(x, y, 6, 0, TAU); ctx.fill(); ctx.restore(); tag(ctx, en, zh, x + dx, y - 40, a * k, { align: al, size: 22 }); };
  mark(1804, 1000, '1 billion · c. 1804', '十亿 · 约1804年', sstep(S.c(5, 1) + 1.6, S.c(5, 1) + 2.3, t), -20);
  mark(1927, 2000, '2 billion · 1927', '二十亿 · 1927年', sstep(S.c(5, 2) + 1.2, S.c(5, 2) + 1.9, t), -20);
  mark(2022, 8000, '8 billion · 2022', '八十亿 · 2022年', sstep(S.c(5, 3) + 1.6, S.c(5, 3) + 2.3, t), -24);
  text(ctx, 'World population (estimates: HYDE, UN)', x0, y1 - 50, { size: 18, font: F.sans, color: 'rgba(244,236,220,0.6)', align: 'left', alpha: a });
  text(ctx, '世界人口（估计值）', x0, y1 - 24, { size: 15, font: F.zhSans, color: 'rgba(236,213,156,0.6)', align: 'left', alpha: a });
}
SCENES.engine = chapter(1000, (ctx, S) => {
  const t = S.t;
  const A0 = pulse(S.s(0) - 1.2, S.s(1) - 0.2, t, 0.7), A1 = pulse(S.s(1) - 0.5, S.s(2) - 0.1, t, 0.6), A2 = pulse(S.s(2) - 0.4, S.s(3) - 0.2, t, 0.6);
  const A3 = pulse(S.s(3) - 0.5, S.s(4) - 0.2, t, 0.7), A4 = pulse(S.s(4) - 0.5, S.c(4, 1) + 1.2, t, 0.7), A5 = sstep(S.c(4, 1) + 0.6, S.s(5), t);
  BG.wall(ctx);
  if (A0 > 0.003) {
    ctx.save(); ctx.globalAlpha *= A0;
    plate(ctx, 'gutenberg', { cx: 560, cy: 440, h: 560, z: 1.02 + 0.06 * clamp((t - S.s(0)) / 8), caption: 'below', glow: 0.5 });
    typeSorts(ctx, t, clamp((t - S.s(0) + 0.6) / 6.2), 1 - sstep(S.c(0, 1) - 0.3, S.c(0, 1) + 0.4, t));
    const bk = sstep(S.c(0, 1) - 0.2, S.c(0, 1) + 0.6, t);
    books(ctx, t, Math.floor(clamp((t - S.c(0, 1)) / 4.5) * 160), bk);
    tag(ctx, 'By 1500: millions of printed books', '到1500年：数以百万计的印刷书籍', 1100, 160, sstep(S.c(0, 1) + 1.0, S.c(0, 1) + 1.8, t), { size: 26 });
    ctx.restore();
  }
  if (A1 > 0.003) {
    ctx.save(); ctx.globalAlpha *= A1;
    const auth = pulse(S.c(1, 1) - 0.4, S.c(1, 2) + 0.2, t, 0.6);
    ['Aristotle', 'Ptolemy', 'Galen', 'Pliny'].forEach((n, i) => text(ctx, n, 480 + i * 320, 300 + 60 * Math.sin(i * 2), { size: 64, italic: true, color: 'rgba(244,236,220,0.5)', alpha: auth * (1 - sstep(0.3, 1, auth) * 0) , glow: 10, glowColor: 'rgba(0,0,0,0.8)' }));
    if (auth > 0) { ctx.save(); ctx.globalAlpha *= auth * sstep(S.c(1, 1) + 0.8, S.c(1, 1) + 1.6, t); ctx.strokeStyle = 'rgba(220,90,70,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(380, 300); ctx.lineTo(1600, 300); ctx.stroke(); ctx.restore(); }
    const gA = sstep(S.c(1, 2) - 0.3, S.c(1, 2) + 0.6, t), nA = sstep(S.w(1, 'newton') - 0.2, S.w(1, 'newton') + 0.6, t);
    plate(ctx, 'galileo', { cx: 640, cy: 400, h: 600, alpha: gA, caption: 'below', credit: false, glow: 0.4 });
    plate(ctx, 'principia', { cx: 1290, cy: 400, h: 600, alpha: nA, caption: 'below', credit: false, glow: 0.4 });
    text(ctx, 'Wikimedia Commons · Public domain', W - 28, 28, { size: 13, font: F.sans, color: 'rgba(244,236,220,0.5)', align: 'right', alpha: gA });
    const test = sstep(S.c(1, 3) - 0.2, S.c(1, 3) + 0.6, t);
    if (test > 0) { glow(ctx, 640, 450, 400, test * 0.15, 'rgba(255,240,210,0.7)', 'rgba(255,200,120,0.1)'); text(ctx, '✓', 900, 400, { size: 54, color: '#a9e08a', alpha: test }); text(ctx, '✓', 1560, 400, { size: 54, color: '#a9e08a', alpha: sstep(0.3, 1, test) }); }
    ctx.restore();
  }
  if (A2 > 0.003) {
    // the method: question, hypothesis, test, and — if wrong — revise
    ctx.save(); ctx.globalAlpha *= A2;
    const facts = 1 - sstep(S.c(2, 1) + 0.2, S.c(2, 2) - 0.1, t);
    ['the Earth is flat?', 'four elements', 'heavy things fall faster', 'the Sun circles the Earth', 'bad air causes disease'].forEach((f, i) =>
      text(ctx, f, 300 + (i % 3) * 620, 250 + Math.floor(i / 3) * 520 + 30 * Math.sin(i), { size: 30, italic: true, color: 'rgba(244,236,220,0.45)', alpha: facts * sstep(S.c(2, 1) - 0.2, S.c(2, 1) + 0.3, t) }));
    const lp = sstep(S.c(2, 2) - 0.4, S.c(2, 2) + 0.6, t), cx = 960, cy = 470, R = 250;
    const nodes = [['Question', '问题'], ['Hypothesis', '假说'], ['Test', '检验'], ['Wrong? Revise', '错了？修正']];
    ctx.save(); ctx.globalAlpha *= lp; ctx.strokeStyle = 'rgba(236,213,156,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke(); ctx.restore();
    nodes.forEach(([en, zh], i) => {
      const ang = -PI / 2 + i * PI / 2, x = cx + Math.cos(ang) * R, y = cy + Math.sin(ang) * R;
      const k = sstep(i * 0.15, i * 0.15 + 0.4, lp), wrong = i === 3;
      glow(ctx, x, y, 40, k * 0.7, 'rgba(255,248,230,1)', wrong ? 'rgba(255,110,80,0.5)' : 'rgba(236,213,156,0.5)');
      tag(ctx, en, zh, x + (i === 1 ? 40 : i === 3 ? -40 : 0), y + (i === 0 ? -56 : i === 2 ? 56 : 0), k, { align: i === 1 ? 'left' : i === 3 ? 'right' : 'center', size: 26, accent: wrong ? '#ff7a5c' : C.goldL });
    });
    const sp = (t * 0.45) % 1, sa = -PI / 2 + sp * TAU;
    glow(ctx, cx + Math.cos(sa) * R, cy + Math.sin(sa) * R, 22, lp, 'rgba(255,255,240,1)', 'rgba(255,190,100,0.6)');
    text(ctx, 'science', cx, cy - 10, { size: 54, font: F.title, weight: 500, color: C.ivory, alpha: lp, ls: 4 });
    text(ctx, '科学', cx, cy + 46, { size: 30, font: F.zhKai, color: C.goldL, alpha: lp, ls: 6 });
    ctx.restore();
  }
  if (A3 > 0.003) {
    ctx.save(); ctx.globalAlpha *= A3;
    const sp = 1.2 + 1.6 * sstep(S.c(3, 1), S.c(3, 1) + 3, t);
    steamEngine(ctx, t, 1, sp, 0.7 + 0.3 * vnoise(t * 4));
    const sun = sstep(S.c(3, 1) - 0.2, S.c(3, 1) + 0.7, t) * (1 - sstep(S.c(3, 2) - 0.2, S.c(3, 2) + 0.4, t));
    [['ancient sunlight', '远古的阳光'], ['coal', '煤炭'], ['motion', '运动']].forEach(([en, zh], i) => {
      const k = sstep(i * 0.25, i * 0.25 + 0.35, sun);
      tag(ctx, en, zh, 1380 + i * 0, 300 + i * 130, sun * k, { size: 28, accent: ['#ffd36a', '#8a7a6a', C.emberL][i] });
      if (i < 2) text(ctx, '↓', 1420, 365 + i * 130, { size: 30, color: C.goldL, alpha: sun * k });
    });
    const lim = sstep(S.c(3, 2) - 0.2, S.c(3, 2) + 0.6, t);
    [['muscle', '肌肉'], ['wind', '风'], ['water', '水']].forEach(([en, zh], i) => {
      const k = sstep(i * 0.2, i * 0.2 + 0.3, lim), x = 1420, y = 260 + i * 120;
      tag(ctx, en, zh, x, y, lim * k * 0.9, { size: 28, accent: '#888' });
      const cross = sstep(S.c(3, 2) + 1.5 + i * 0.3, S.c(3, 2) + 2.0 + i * 0.3, t);
      if (cross > 0) { ctx.save(); ctx.globalAlpha *= lim * cross; ctx.strokeStyle = '#ff8a5c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.lineTo(x - 10 + 180 * cross, y); ctx.stroke(); ctx.restore(); }
    });
    tag(ctx, 'steam power', '蒸汽动力', 1420, 640, lim * sstep(S.c(3, 2) + 2.4, S.c(3, 2) + 3.0, t), { size: 30, accent: C.emberL });
    ctx.restore();
  }
  if (A4 > 0.003) skyline(ctx, t, S, A4 * (1 - sstep(S.c(4, 1) - 0.2, S.c(4, 1) + 1.2, t) * 0.92));
  if (A5 > 0.003) {
    const hit = S.c(5, 3);
    popChart(ctx, S, t, A5);
    const fl = pulse(hit + 0.9, hit + 1.6, t, 0.15);
    if (fl > 0) { ctx.save(); ctx.globalAlpha = fl * 0.15; ctx.fillStyle = '#ffd9a0'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  }
});

// ------------------------------------------------------------------ VII. The great acceleration
// a point on the globe drawn by GL.globe(rot, tilt): screen position and whether it faces us
function globePt(lon, lat, o, lift = 1) {
  const la = lat * PI / 180, lo = lon * PI / 180;
  const b = [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
  const cr = Math.cos(o.rot), sr = Math.sin(o.rot), ct = Math.cos(o.tilt), st = Math.sin(o.tilt);
  const v = [cr * b[0] - sr * b[2], b[1], sr * b[0] + cr * b[2]];
  const n = [v[0], ct * v[1] + st * v[2], -st * v[1] + ct * v[2]];
  return [o.cx + n[0] * o.R * lift, o.cy - n[1] * o.R * lift, n[2]];
}
const NETCITIES = [[-74, 40.7], [-0.1, 51.5], [2.35, 48.85], [13.4, 52.5], [37.6, 55.75], [28.98, 41.0], [31.2, 30.05], [3.4, 6.45], [36.8, -1.3], [28.0, -26.2], [55.3, 25.3],
  [72.9, 19.1], [77.2, 28.6], [77.6, 12.97], [103.8, 1.35], [100.5, 13.75], [106.8, -6.2], [114.2, 22.3], [121.5, 31.2], [116.4, 39.9], [127.0, 37.6], [139.7, 35.7],
  [151.2, -33.9], [-46.6, -23.5], [-58.4, -34.6], [-99.1, 19.4], [-118.2, 34.05], [-122.4, 37.8], [-87.6, 41.9], [-43.2, -22.9], [-77.0, -12.0]];
function statBar(ctx, y, en, zh, v0, v1, max, fmt, k, label0, label1, better) {
  if (k <= 0.003) return;
  const x0 = 760, x1 = 1700, X = v => lerp(x0, x1, v / max), p = eio(clamp((k - 0.15) / 0.85));
  text(ctx, en, 690, y - 10, { size: 32, weight: 600, align: 'right', alpha: k });
  text(ctx, zh, 690, y + 26, { size: 21, font: F.zhSans, color: C.goldL, align: 'right', alpha: k });
  ctx.save(); ctx.globalAlpha *= k;
  ctx.fillStyle = 'rgba(244,236,220,0.08)'; ctx.fillRect(x0, y - 22, x1 - x0, 44);
  ctx.fillStyle = 'rgba(160,150,140,0.45)'; ctx.fillRect(x0, y - 22, X(v0) - x0, 44);
  const v = lerp(v0, v1, p);
  ctx.fillStyle = better ? 'rgba(236,190,110,0.95)' : 'rgba(236,190,110,0.95)'; ctx.fillRect(x0, y - 10, X(v) - x0, 20);
  ctx.restore();
  text(ctx, `${label0} ${fmt(v0)}`, X(v0) + 10, y - 34, { size: 17, font: F.sans, color: 'rgba(244,236,220,0.6)', align: 'left', alpha: k * (1 - sstep(0.6, 0.9, p) * 0) });
  text(ctx, `${label1} ${fmt(v1)}`, X(v) + 12, y + 2, { size: 24, font: F.sans, weight: 700, color: '#ffe3ad', align: 'left', alpha: k * sstep(0.5, 1, p) });
}
SCENES.accel = chapter(1700, (ctx, S) => {
  const t = S.t;
  BG.wall(ctx);
  // two world wars, then a flash
  const A0 = pulse(S.s(0) - 1.2, S.s(1) - 0.2, t, 0.6);
  if (A0 > 0.003) {
    ctx.save(); ctx.globalAlpha *= A0;
    const faces = pulse(S.s(0) - 0.4, S.c(0, 1) + 0.3, t, 0.6);
    if (faces > 0) { flame(ctx, 760, 620, 30, t, faces, 1); ctx.save(); ctx.globalAlpha *= faces; ctx.filter = 'hue-rotate(-25deg) saturate(1.4)'; flame(ctx, 1160, 620, 30, t + 3, 1, 2); ctx.restore(); text(ctx, 'warmth · 温暖', 760, 700, { size: 24, italic: true, alpha: faces }); text(ctx, 'destruction · 毁灭', 1160, 700, { size: 24, italic: true, alpha: faces, color: '#ffb09a' }); }
    const dots = sstep(S.c(0, 1) - 0.3, S.c(0, 1) + 0.3, t), fill = clamp((t - S.c(0, 1)) / 2.6), dim = sstep(S.c(0, 2) - 0.6, S.c(0, 2) + 0.4, t);
    if (dots > 0) {
      const cols = 50, rows = 20, gx = 960 - cols * 15, gy = 300;
      for (let i = 0; i < cols * rows; i++) {
        const k = clamp(fill * cols * rows / 60 - i / 60 * 1.0 + 0) ;
        if (i / (cols * rows) > fill) break;
        const x = gx + (i % cols) * 30 + 15, y = gy + Math.floor(i / cols) * 24;
        ctx.fillStyle = `rgba(255,${Math.round(220 - 120 * dim)},${Math.round(190 - 150 * dim)},${(0.85 - 0.6 * dim) * dots})`; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill();
      }
      tag(ctx, 'two world wars: ~85–105 million dead', '两次世界大战：约8500万至1.05亿人死亡', 960, 220, dots * (1 - dim * 0.5), { align: 'center', size: 26, accent: C.bloodL });
      text(ctx, 'each dot = 100,000 people · 每个点代表十万人', 960, 800, { size: 17, font: F.sans, color: 'rgba(244,236,220,0.55)', alpha: dots * (1 - dim) });
    }
    const tB = S.w(0, 'atomic'), flash = sstep(tB - 0.05, tB + 0.05, t) * (1 - sstep(tB + 0.3, tB + 2.6, t));
    const after = sstep(tB + 0.4, tB + 2.0, t);
    if (after > 0) {
      text(ctx, '1945', 960, 430, { size: 150, font: F.title, weight: 500, color: '#f4ecdc', alpha: after, ls: 18, glow: 30, glowColor: 'rgba(255,240,220,0.5)' });
      tag(ctx, 'Today: more than 12,000 nuclear warheads', '今天：一万两千多枚核弹头', 960, 620, sstep(S.c(0, 3), S.c(0, 3) + 0.8, t), { align: 'center', size: 28, accent: C.bloodL });
      text(ctx, 'Federation of American Scientists, 2025', 960, 678, { size: 15, font: F.sans, color: 'rgba(244,236,220,0.5)', alpha: sstep(S.c(0, 3), S.c(0, 3) + 0.8, t) });
    }
    if (flash > 0) { ctx.save(); ctx.globalAlpha = flash; ctx.fillStyle = '#fffaf0'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    ctx.restore();
  }
  // medicine, and smallpox wiped out
  const A1 = pulse(S.s(1) - 0.5, S.s(2) - 0.2, t, 0.6);
  if (A1 > 0.003) {
    ctx.save(); ctx.globalAlpha *= A1;
    [['vaccines', '疫苗'], ['antibiotics', '抗生素'], ['clean water', '洁净的饮水']].forEach(([w, zh], i) => {
      const cue = Math.min(S.w(1, w.split(' ')[0]), S.s(1) + 0.3 + i * 0.8), k = sstep(cue - 0.3, cue + 0.4, t) * (1 - 0.65 * sstep(S.c(1, 1) - 0.3, S.c(1, 1) + 0.5, t));
      const x = 560 + i * 400, y = 330;
      if (k <= 0.003) return;
      ctx.save(); ctx.globalAlpha *= k; ctx.translate(x, y);
      ctx.strokeStyle = C.goldL; ctx.fillStyle = 'rgba(236,213,156,0.18)'; ctx.lineWidth = 3;
      if (i === 0) { ctx.rotate(-0.6); ctx.strokeRect(-60, -16, 110, 32); ctx.fillRect(-60, -16, 70, 32); ctx.beginPath(); ctx.moveTo(50, 0); ctx.lineTo(95, 0); ctx.moveTo(-60, -26); ctx.lineTo(-60, 26); ctx.moveTo(-60, 0); ctx.lineTo(-90, 0); ctx.moveTo(-90, -18); ctx.lineTo(-90, 18); ctx.stroke(); }
      if (i === 1) { ctx.rotate(-0.5); ctx.beginPath(); ctx.roundRect(-70, -26, 140, 52, 26); ctx.stroke(); ctx.fillStyle = 'rgba(224,112,90,0.6)'; ctx.beginPath(); ctx.roundRect(-70, -26, 70, 52, [26, 0, 0, 26]); ctx.fill(); }
      if (i === 2) { ctx.beginPath(); ctx.moveTo(0, -60); ctx.bezierCurveTo(30, -20, 46, 6, 46, 26); ctx.arc(0, 26, 46, 0, PI); ctx.bezierCurveTo(-46, 6, -30, -20, 0, -60); ctx.fillStyle = 'rgba(143,188,255,0.35)'; ctx.fill(); ctx.strokeStyle = '#8fbcff'; ctx.stroke(); }
      ctx.restore();
      text(ctx, w, x, y + 110, { size: 32, italic: true, weight: 600, alpha: k });
      text(ctx, zh, x, y + 146, { size: 21, font: F.zhSans, color: C.goldL, alpha: k });
    });
    const sp = sstep(S.c(1, 1) - 0.2, S.c(1, 1) + 0.6, t), stamp = sstep(S.c(1, 2) + 0.2, S.c(1, 2) + 0.45, t);
    if (sp > 0) {
      text(ctx, 'Smallpox · 天花', 960, 600, { size: 54, font: F.title, weight: 500, alpha: sp, ls: 4 });
      text(ctx, '~300 million deaths in the 20th century alone · 仅20世纪就夺去约三亿人的生命', 960, 662, { size: 22, font: F.sans, color: 'rgba(244,236,220,0.75)', alpha: sp });
      if (stamp > 0) {
        ctx.save(); ctx.translate(960, 790); ctx.rotate(-0.08); const s = lerp(1.6, 1, eout(stamp)); ctx.scale(s, s); ctx.globalAlpha *= stamp;
        ctx.strokeStyle = '#e0705a'; ctx.lineWidth = 5; ctx.strokeRect(-250, -54, 500, 108); ctx.lineWidth = 2; ctx.strokeRect(-240, -44, 480, 88);
        ctx.restore();
        text(ctx, 'ERADICATED · 1980', 960, 776, { size: 44, font: F.title, weight: 700, color: '#e0705a', alpha: stamp, ls: 6 });
        text(ctx, '已被根除 · 世界卫生大会 1980年5月8日', 960, 818, { size: 19, font: F.zhSans, color: '#e88c78', alpha: stamp });
      }
    }
    ctx.restore();
  }
  // four measures of a human life, 1800 and today
  const A2 = pulse(S.s(2) - 0.5, S.s(3) - 0.2, t, 0.6);
  if (A2 > 0.003) {
    ctx.save(); ctx.globalAlpha *= A2;
    text(ctx, '1800  →  today', 1230, 150, { size: 30, font: F.title, color: C.goldL, alpha: 1, ls: 3 });
    const k = (a, b) => clamp((t - a) / (b - a));
    statBar(ctx, 270, 'Children dying before 5', '五岁前夭折的儿童', 43, 3.7, 50, v => `${v.toFixed(v < 10 ? 1 : 0)}%`, k(S.s(2) - 0.2, S.c(2, 1) + 1.2), '1800', 'today', true);
    statBar(ctx, 430, 'Life expectancy', '预期寿命', 29, 73, 85, v => `${Math.round(v)} yrs`, k(S.c(2, 2) - 0.3, S.c(2, 2) + 1.4), '1800', 'today', true);
    statBar(ctx, 590, 'Adults who can read', '识字的成年人', 12, 87, 100, v => `${Math.round(v)}%`, k(S.c(2, 3) - 0.3, S.c(2, 3) + 1.2), '1800', 'today', true);
    statBar(ctx, 750, 'Extreme poverty', '极端贫困', 76, 10, 100, v => `${v > 70 ? '~' : '~'}${Math.round(v)}%`, k(S.c(2, 4) - 0.3, S.c(2, 5) + 1.0), '1820', 'today', true);
    text(ctx, 'Sources: Gapminder, UN, World Bank, Our World in Data · estimates', 1230, 850, { size: 15, font: F.sans, color: 'rgba(244,236,220,0.45)', alpha: sstep(S.c(2, 5), S.c(2, 5) + 1, t) });
    ctx.restore();
  }
  // Earthrise
  const A3 = pulse(S.s(3) - 0.5, S.s(4) - 0.2, t, 0.8);
  if (A3 > 0.003) {
    ctx.save(); ctx.globalAlpha *= A3;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const z = 1.0 + 0.25 * eio((t - S.s(3)) / (S.s(4) - S.s(3)));
    { const A = IMG.earthrise, sw = A.w / z * 0.92, sh = sw * H / W, sx = clamp(0.47 * A.w - sw / 2, 0, A.w - sw), sy = clamp(0.56 * A.h - sh / 2, 0, A.h - sh);
      ctx.imageSmoothingQuality = 'high'; ctx.drawImage(A.img, sx, sy, sw, sh, 0, 0, W, H); }
    [['small', '渺小'], ['fragile', '脆弱'], ['shared', '为所有人共有']].forEach(([en, zh], i) => {
      const k = sstep(S.c(3, 2 + i) - 0.1, S.c(3, 2 + i) + 0.5, t);
      text(ctx, en, 1500, 330 + i * 150, { size: 64, italic: true, weight: 500, alpha: k, glow: 16, glowColor: 'rgba(140,180,255,0.4)' });
      text(ctx, zh, 1500, 384 + i * 150, { size: 28, font: F.zhKai, color: C.goldL, alpha: k, ls: 4 });
    });
    const cap = sstep(S.s(3) + 0.8, S.s(3) + 1.6, t);
    text(ctx, 'Earthrise · 地出', 1500, 840, { size: 30, italic: true, alpha: cap * 0.9 });
    text(ctx, '24 December 1968 · Apollo 8 · Bill Anders', 1500, 878, { size: 16, font: F.sans, color: 'rgba(244,236,220,0.6)', alpha: cap });
    credit(ctx, IMG.earthrise.credit, cap);
    ctx.restore();
  }
  // the lights of the world, and the network that joins them
  const A4 = pulse(S.s(4) - 0.6, S.s(5) - 0.3, t, 0.8);
  if (A4 > 0.003) {
    ctx.save(); ctx.globalAlpha *= A4;
    ctx.fillStyle = '#020204'; ctx.fillRect(0, 0, W, H);
    GL.sky(ctx, { time: t, alpha: 0.6, bright: 0.7, ang: -0.3, off: [0.2, 0.1], band: 0.5, warm: 0.3 });
    const nightK = sstep(S.c(4, 2) - 0.6, S.c(4, 2) + 1.6, t);
    const go = { cx: 960, cy: 500, R: 410, rot: 0.15 + (t - S.s(4)) * 0.07, tilt: -0.42 };
    const sunAng = lerp(-0.9, 2.3, nightK);
    GL.globe(ctx, { ...go, sun: [Math.sin(sunAng), 0.25, Math.cos(sunAng)], lights: 0.25 + 0.75 * nightK, dayAmt: 1 - 0.85 * nightK, spread: clamp((t - S.c(4, 2)) / 3.2), atmo: 1, glowAmt: 0.6 });
    const net = sstep(S.c(4, 1) - 0.2, S.c(4, 1) + 1.0, t) * (1 - 0.5 * nightK);
    if (net > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < NETCITIES.length; i++) {
        const j = (i * 7 + 3) % NETCITIES.length, a = NETCITIES[i], b = NETCITIES[j];
        const pa = globePt(a[0], a[1], go), pb = globePt(b[0], b[1], go);
        if (pa[2] < 0.05 && pb[2] < 0.05) continue;
        ctx.beginPath();
        for (let s = 0; s <= 24; s++) {
          const f = s / 24, lo = lerp(a[0], b[0], f), la = lerp(a[1], b[1], f), [x, y, z] = globePt(lo, la, go, 1 + 0.12 * Math.sin(f * PI));
          if (z < 0) continue; s ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.strokeStyle = `rgba(140,200,255,${0.45 * net})`; ctx.lineWidth = 1.4; ctx.stroke();
        const f = ((t * 0.3 + i * 0.137) % 1), [hx, hy, hz] = globePt(lerp(a[0], b[0], f), lerp(a[1], b[1], f), go, 1 + 0.12 * Math.sin(f * PI));
        if (hz > 0) glow(ctx, hx, hy, 10, net, 'rgba(235,245,255,1)', 'rgba(120,180,255,0.6)');
      }
      ctx.restore();
    }
    tag(ctx, '8 billion people', '八十亿人', 200, 220, sstep(S.s(4) + 0.4, S.s(4) + 1.2, t) * (1 - nightK), { size: 30 });
    tag(ctx, 'Earth at night · NASA Black Marble', '夜晚的地球 · NASA“黑色弹珠”', 200, 860, nightK, { size: 20 });
    credit(ctx, 'NASA Blue Marble and Black Marble · Public domain', A4);
    ctx.restore();
  }
  // the Keeling curve
  const A5 = sstep(S.s(5) - 0.5, S.s(5) + 0.4, t);
  if (A5 > 0.003) {
    ctx.save(); ctx.globalAlpha *= A5;
    const x0 = 360, x1 = 1640, y0 = 820, y1 = 200, Y = v => lerp(y0, y1, (v - 260) / (440 - 260)), X = yr => lerp(x0, x1, (yr - 1958) / (2027 - 1958));
    const warm = sstep(S.c(5, 3) - 0.4, S.c(5, 3) + 1.6, t);
    if (warm > 0) { const g = ctx.createLinearGradient(0, H, 0, 0); g.addColorStop(0, `rgba(160,40,20,${0.35 * warm})`); g.addColorStop(1, 'rgba(160,40,20,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    ctx.strokeStyle = 'rgba(244,236,220,0.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x0, y1 - 10); ctx.lineTo(x0, y0); ctx.lineTo(x1, y0); ctx.stroke();
    for (let v = 280; v <= 440; v += 40) { text(ctx, `${v}`, x0 - 14, Y(v), { size: 16, font: F.sans, color: 'rgba(244,236,220,0.55)', align: 'right' }); ctx.strokeStyle = 'rgba(244,236,220,0.07)'; ctx.beginPath(); ctx.moveTo(x0, Y(v)); ctx.lineTo(x1, Y(v)); ctx.stroke(); }
    for (let yr = 1960; yr <= 2020; yr += 10) text(ctx, `${yr}`, X(yr), y0 + 24, { size: 15, font: F.sans, color: 'rgba(244,236,220,0.55)' });
    // the natural range over 800,000 years of ice cores, and the pre-industrial level
    const ice = sstep(S.c(5, 2) - 0.3, S.c(5, 2) + 0.8, t);
    ctx.save(); ctx.globalAlpha *= ice; ctx.fillStyle = 'rgba(140,190,255,0.16)'; ctx.fillRect(x0, Y(300), x1 - x0, Y(260) - Y(300)); ctx.restore();
    text(ctx, 'natural range for 800,000 years: 172–300 ppm (ice cores)', x0 + 20, Y(290), { size: 18, font: F.sans, color: '#a9c8ff', align: 'left', alpha: ice });
    text(ctx, '八十万年来的自然波动范围：172–300 ppm（冰芯记录）', x0 + 20, Y(272), { size: 15, font: F.zhSans, color: '#a9c8ff', align: 'left', alpha: ice });
    ctx.save(); ctx.globalAlpha *= sstep(S.c(5, 1) - 0.3, S.c(5, 1) + 0.5, t); ctx.setLineDash([8, 6]); ctx.strokeStyle = 'rgba(236,213,156,0.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x0, Y(280)); ctx.lineTo(x1, Y(280)); ctx.stroke(); ctx.restore();
    text(ctx, 'pre-industrial: ~280 ppm · 工业革命前', x1, Y(280) - 16, { size: 17, font: F.sans, color: C.goldL, align: 'right', alpha: sstep(S.c(5, 1) - 0.3, S.c(5, 1) + 0.5, t) });
    const d = DATA.co2, upto = lerp(1958, 2027, eio((t - S.c(5, 1) + 0.2) / 4.6));
    ctx.beginPath(); let last = null;
    for (const [yr, v] of d) { if (yr > upto) break; const x = X(yr), y = Y(v); last ? ctx.lineTo(x, y) : ctx.moveTo(x, y); last = [x, y, v]; }
    ctx.strokeStyle = 'rgba(255,120,80,0.35)'; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = '#ff8a5c'; ctx.lineWidth = 2.4; ctx.stroke();
    if (last) {
      glow(ctx, last[0], last[1], 22 + 10 * warm * (0.5 + 0.5 * Math.sin(t * 5)), 1, 'rgba(255,250,235,1)', 'rgba(255,90,50,0.6)');
      text(ctx, `${last[2].toFixed(0)} ppm`, last[0] - 10, last[1] - 34, { size: 30, font: F.sans, weight: 700, color: '#ffd2bf', align: 'right' });
    }
    text(ctx, 'Atmospheric CO₂ at Mauna Loa (NOAA)', x0, y1 - 50, { size: 18, font: F.sans, color: 'rgba(244,236,220,0.6)', align: 'left' });
    text(ctx, '冒纳罗亚观测站大气二氧化碳浓度', x0, y1 - 24, { size: 15, font: F.zhSans, color: 'rgba(236,213,156,0.6)', align: 'left' });
    text(ctx, '+50% since 1750 · 比工业革命前高出约50%', (x0 + x1) / 2, y1 - 30, { size: 24, font: F.sans, weight: 600, color: '#ffb59a', alpha: sstep(S.c(5, 1) + 3.5, S.c(5, 1) + 4.3, t) });
    ctx.restore();
  }
});
