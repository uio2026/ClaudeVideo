/* Scenes: VI Words, VII The Method, VIII Machines That Compute. */
'use strict';

// ================================================================== VI · WORDS
function wedge(ctx, x, y, s, ang, a) {
  if (a <= 0.002) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(ang);
  ctx.fillStyle = '#4a2c18';
  ctx.beginPath(); ctx.moveTo(0, -s * 0.34); ctx.lineTo(0, s * 0.34); ctx.lineTo(s * 0.62, 0); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(s * 0.5, -s * 0.07); ctx.lineTo(s * 1.7, -s * 0.02); ctx.lineTo(s * 1.7, s * 0.02); ctx.lineTo(s * 0.5, s * 0.07); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,160,0.6)'; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(0, -s * 0.34); ctx.lineTo(s * 0.62, 0); ctx.stroke();
  ctx.strokeStyle = 'rgba(40,20,10,0.6)';
  ctx.beginPath(); ctx.moveTo(0, -s * 0.34); ctx.lineTo(0, s * 0.34); ctx.stroke();
  ctx.restore();
}
const CUNEI = (() => {
  const r = mulberry(3200);
  const out = [];
  for (let row = 0; row < 6; row++) {
    let x = -200;
    while (x < 190) {
      const n = 1 + Math.floor(r() * 3);
      for (let k = 0; k < n; k++) out.push({ x: x + k * 13, y: -130 + row * 52 + (r() - 0.5) * 6 + (k % 2) * 10, ang: [0, PI / 2, PI / 4, 0][Math.floor(r() * 4)], s: 16 + r() * 8, row });
      x += 24 + n * 13 + r() * 16;
    }
  }
  return out;
})();
function clayTablet(ctx, x, y, w, h, a, t, prog) {
  if (a <= 0.002) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
  const g = ctx.createLinearGradient(x - w / 2, y - h / 2, x + w / 2, y + h / 2);
  g.addColorStop(0, '#c9935e'); g.addColorStop(0.5, '#a8743f'); g.addColorStop(1, '#7a5130');
  ctx.fillStyle = g; ctx.beginPath(); roundRect(ctx, x - w / 2, y - h / 2, w, h, 40); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.globalAlpha *= a; ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(255,220,170,0.35)'; ctx.beginPath(); roundRect(ctx, x - w / 2 + 4, y - h / 2 + 4, w - 8, h - 8, 36); ctx.stroke();
  ctx.strokeStyle = 'rgba(60,30,10,0.35)'; ctx.lineWidth = 10; ctx.beginPath(); roundRect(ctx, x - w / 2 + 14, y - h / 2 + 14, w - 28, h - 28, 30); ctx.stroke();
  ctx.restore();
  // speckle
  const r = mulberry(77);
  ctx.save(); ctx.globalAlpha *= a * 0.25;
  for (let k = 0; k < 260; k++) { ctx.fillStyle = r() < 0.5 ? '#5a3a20' : '#e8c090'; ctx.fillRect(x - w / 2 + 20 + r() * (w - 40), y - h / 2 + 20 + r() * (h - 40), 2, 2); }
  ctx.restore();
  const n = Math.floor(CUNEI.length * prog);
  for (let i = 0; i < n; i++) { const c = CUNEI[i]; const pop = clamp((CUNEI.length * prog - i) / 3); wedge(ctx, x + c.x * (w / 480), y + c.y * (h / 360), c.s * (1.4 - 0.4 * pop), c.ang, a * pop); }
}
const GLYPHS = [
  ['日', 'sun', (c) => { c.arc(0, 0, 0.75, 0, TAU); c.moveTo(-0.25, 0); c.lineTo(0.25, 0); }],
  ['月', 'moon', (c) => { c.arc(0.1, 0, 0.8, PI * 0.55, PI * 1.45); c.quadraticCurveTo(-0.15, 0, -0.14, 0.76); c.moveTo(-0.38, -0.05); c.lineTo(-0.18, 0.08); }],
  ['山', 'mountain', (c) => { c.moveTo(-0.9, 0.7); c.lineTo(-0.55, -0.15); c.lineTo(-0.25, 0.7); c.lineTo(0, -0.85); c.lineTo(0.25, 0.7); c.lineTo(0.55, -0.15); c.lineTo(0.9, 0.7); c.moveTo(-0.95, 0.72); c.lineTo(0.95, 0.72); }],
  ['人', 'person', (c) => { c.moveTo(0.15, -0.9); c.quadraticCurveTo(-0.05, 0.1, -0.55, 0.85); c.moveTo(0.05, -0.05); c.quadraticCurveTo(0.35, 0.3, 0.5, 0.85); }],
  ['水', 'water', (c) => { c.moveTo(0, -0.9); c.bezierCurveTo(0.3, -0.4, -0.3, 0.2, 0.05, 0.9); for (const sx of [-1, 1]) { c.moveTo(sx * 0.4, -0.55); c.lineTo(sx * 0.62, -0.35); c.moveTo(sx * 0.42, -0.05); c.lineTo(sx * 0.68, 0.12); c.moveTo(sx * 0.4, 0.45); c.lineTo(sx * 0.62, 0.65); } }],
];
function oracleBone(ctx, x, y, s, a) {
  if (a <= 0.002) return;
  const pts = [[-0.9, -0.6], [-0.3, -0.95], [0.45, -0.9], [0.95, -0.4], [0.9, 0.35], [0.55, 0.9], [-0.2, 0.95], [-0.85, 0.55], [-1.0, 0.0]].map(([px, py]) => [x + px * s * 1.25, y + py * s]);
  const sm = catmull(pts, 8);
  ctx.save(); ctx.globalAlpha *= a; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
  const g = ctx.createRadialGradient(x - s * 0.3, y - s * 0.3, 10, x, y, s * 1.4);
  g.addColorStop(0, '#f2e6c8'); g.addColorStop(0.7, '#d8c49a'); g.addColorStop(1, '#a89068');
  ctx.fillStyle = g; ctx.beginPath(); polyPath(ctx, sm); ctx.fill(); ctx.restore();
  // a few natural cracks
  glowStroke(ctx, c => { c.moveTo(x - s * 0.7, y + s * 0.5); c.lineTo(x - s * 0.5, y + s * 0.38); c.lineTo(x - s * 0.52, y + s * 0.2); c.moveTo(x + s * 0.6, y - s * 0.6); c.lineTo(x + s * 0.72, y - s * 0.45); }, 'rgba(90,60,30,0.6)', 1.3, 0, a);
}

const PRESS = (() => { const r = mulberry(1040); const zh = '天地玄黄宇宙洪荒日月盈昃辰宿列张寒来暑往秋收冬藏'; const en = 'KNOWLEDGEISLIGHTSHAREDFREELYGROWS'; return { zh, en, order: Array.from({ length: 1000 }, (_, i) => i).sort(() => r() - 0.5) }; })();

SCENES.words = {
  stars(S) { return 0.55; },
  draw(ctx, S) {
    const t = S.t, L = (i, w, k) => S.w(i, w, k);
    const tLang = L(0, 'language'), tIdeas = L(0, 'ideas'), tLeap = L(0, 'leap'), tAnother = L(0, 'another');
    const tFive = L(1, 'five'), tWrite = L(1, 'write'), tWedges = L(1, 'wedges'), tClay = L(1, 'clay'), tMeso = L(1, 'mesopotamia'), tLater = L(1, 'later'), tSigns = L(1, 'signs'), tBone = L(1, 'bone'), tChina = L(1, 'china');
    const tFirstT = L(2, 'first'), tKnow = L(2, 'knowledge'), tOut = L(2, 'outlive'), tPeople = L(2, 'people'), tDisc = L(2, 'discovered');
    const tPaper = L(3, 'paper'), tPrint = L(3, 'printing'), tChina2 = L(3, 'china'), tEurope = L(3, 'europe'), tMult = L(3, 'multiplied'), tPage = L(3, 'page'), tThou = L(3, 'thousandfold');
    // ---- two minds and a leaping idea
    const hA = S.o(0.2, 1.4) * (1 - S.io(tFive - 0.4, tWrite));
    if (hA > 0) {
      const s = 420, lx = 470, rx = 1450, hy = 520;
      HEAD.draw(ctx, lx, hy, s, hA, t, { neurons: 0.5, glow: S.o(tIdeas - 0.4, tIdeas) * 0.6 });
      const lit = S.o(tLeap + 0.5, tAnother + 0.3);
      HEAD.draw(ctx, rx, hy, s, hA, t + 3, { mirror: true, neurons: 0.3 + 0.7 * lit, glow: lit * 0.8, color: '#cfe4ff', color2: '#ffe2b0' });
      // speech: waves from the mouth
      const sw = S.fade(tLang - 0.3, tLeap + 0.6, 0.4) * hA;
      if (sw > 0) {
        const mx = lx + HEAD.mouth[0] * s + 10, my = hy + HEAD.mouth[1] * s;
        for (let k = 0; k < 6; k++) {
          const u = mod(t * 0.9 + k / 6, 1), rr = 20 + u * (rx - lx - 2 * HEAD.mouth[0] * s - 40);
          glowStroke(ctx, c => c.arc(mx, my, rr, -0.35, 0.35), C.sky, 2, 10, sw * Math.sin(PI * u) * 0.8);
        }
      }
      // the idea travels brain to brain
      const u = S.io(tLeap - 0.2, tLeap + 0.9);
      if (u > 0 && u < 1) {
        const ax = lx + HEAD.brain[0] * s, ay = hy + HEAD.brain[1] * s, bx = rx - HEAD.brain[0] * s, by = ay;
        const x = lerp(ax, bx, u), y = lerp(ay, by, u) - 160 * Math.sin(PI * u);
        lighter(ctx, () => { for (let k = 0; k < 12; k++) { const v = u - k * 0.012; if (v < 0) break; spark(ctx, lerp(ax, bx, v), lerp(ay, by, v) - 160 * Math.sin(PI * v), 22 - k * 1.5, C.gold, hA * (1 - k / 12)); } });
        starburst(ctx, x, y, 6, C.gold2, hA, 0.6);
      }
      label2(ctx, 'Language', '语言', 960, 760, { size: 40, alpha: S.fade(tLang, tFive - 0.6, 0.5) * hA, color: C.gold2 });
    }
    // ---- writing: clay in Mesopotamia, bone in China
    const wA = S.o(tWrite - 0.4, tWrite + 0.4) * (1 - S.io(tPaper - 0.6, tPaper + 0.2));
    if (wA > 0) {
      const center = S.io(tFirstT - 0.4, tKnow);
      const tx = lerp(560, 960, center), tw = 520, th = 380;
      clayTablet(ctx, tx, 480, tw, th, wA, t, S.p(tWedges - 0.4, tMeso + 1.0));
      label2(ctx, 'Cuneiform · Mesopotamia, c. 3200 BCE', '楔形文字 · 美索不达米亚，约公元前 3200 年', tx, 720, { size: 24, alpha: S.o(tMeso - 0.4, tMeso + 0.4) * wA * (1 - center), font: F.sans, weight: 400 });
      const oA = S.o(tSigns - 0.5, tSigns + 0.3) * wA * (1 - center);
      if (oA > 0) {
        const ox = 1370, oy = 470;
        oracleBone(ctx, ox, oy, 230, oA);
        GLYPHS.forEach(([zh, en, path], i) => {
          const gx = ox - 200 + i * 100, gy = oy - 40 + (i % 2) * 70;
          const ga = S.o(tCarvedAt(S) + i * 0.25, tCarvedAt(S) + i * 0.25 + 0.5) * oA;
          ctx.save(); ctx.translate(gx, gy); ctx.scale(40, 40);
          ctx.globalAlpha = ga; ctx.strokeStyle = '#4a2a10'; ctx.lineWidth = 0.15; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.beginPath(); path(ctx); ctx.stroke(); ctx.restore();
          const ma = S.o(tChina - 0.2 + i * 0.12, tChina + 0.4 + i * 0.12) * oA;
          text(ctx, zh, gx, 680, { size: 50, font: F.zhSerif, weight: 500, color: C.gold2, alpha: ma, glow: 10, glowColor: C.gold });
          text(ctx, en, gx, 724, { size: 16, font: F.sans, color: 'rgba(235,232,255,0.6)', alpha: ma });
        });
        label2(ctx, 'Oracle bones · China, c. 1200 BCE', '甲骨文 · 中国，约公元前 1200 年', ox, 790, { size: 24, alpha: S.o(tChina, tChina + 0.6) * oA, font: F.sans, weight: 400 });
      }
      // knowledge outlives its writer
      const keep = S.o(tFirstT - 0.3, tKnow) * wA;
      if (keep > 0) {
        halo(ctx, 960, 480, 520, C.gold, keep * 0.35);
        const ghost = S.fade(tFirstT - 0.2, tPeople + 0.2, 0.6) * (1 - S.p(tOut, tPeople + 0.4));
        HEAD.draw(ctx, 1440, 520, 380, ghost * wA, t, { mirror: true, fillA: 0.6, outlineA: 0.7 });
        const yr = lerp(-3200, 2026, eio(S.p(tOut - 0.4, tDisc + 0.6)));
        const ys = yr < 0 ? `${Math.round(-yr)} BCE` : `${Math.round(yr)} CE`;
        text(ctx, ys, 960, 760, { size: 46, font: F.serif, weight: 500, color: C.gold2, alpha: keep * S.o(tOut - 0.4, tOut), glow: 12, glowColor: C.gold });
        text(ctx, yr < 0 ? `公元前 ${Math.round(-yr)} 年` : `公元 ${Math.round(yr)} 年`, 960, 806, { size: 22, font: F.zhSans, color: 'rgba(255,217,143,0.85)', alpha: keep * S.o(tOut - 0.4, tOut) });
      }
    }
    // ---- paper and printing multiply the page
    const pA = S.o(tPaper - 0.4, tPaper + 0.5);
    if (pA > 0) {
      // movable type: a grid of blocks
      const bx0 = 220, by0 = 300, bs = 50;
      const zhOn = S.o(tChina2 - 0.3, tChina2 + 0.4), enOn = S.o(tEurope - 0.3, tEurope + 0.4);
      for (let r = 0; r < 7; r++) for (let c = 0; c < 9; c++) {
        const k = r * 9 + c;
        const isZh = c < 5;
        const a = pA * S.o(tPaper - 0.3 + k * 0.012, tPaper + 0.3 + k * 0.012);
        const x = bx0 + c * (bs + 6), y = by0 + r * (bs + 6);
        ctx.save(); ctx.globalAlpha = a;
        const g = ctx.createLinearGradient(x, y, x + bs, y + bs); g.addColorStop(0, '#6a5a48'); g.addColorStop(1, '#3a3028');
        ctx.fillStyle = g; ctx.fillRect(x, y, bs, bs); ctx.strokeStyle = 'rgba(255,230,190,0.25)'; ctx.strokeRect(x + 0.5, y + 0.5, bs - 1, bs - 1); ctx.restore();
        const on = isZh ? zhOn : enOn;
        const ch = isZh ? PRESS.zh[(r * 5 + c) % PRESS.zh.length] : PRESS.en[(r * 4 + c - 5) % PRESS.en.length];
        text(ctx, ch, x + bs / 2, y + bs / 2 + 1, { size: isZh ? 30 : 32, font: isZh ? F.zhSerif : F.serif, weight: 600, color: on > 0.5 ? C.gold2 : '#d8c8a8', alpha: a * (0.6 + 0.4 * on), glow: 10 * on, glowColor: C.gold });
      }
      label2(ctx, 'Bi Sheng · c. 1040', '毕昇 · 活字印刷', bx0 + 2.5 * (bs + 6), by0 + 7 * (bs + 6) + 30, { size: 20, font: F.sans, alpha: pA * zhOn });
      label2(ctx, 'Gutenberg · c. 1450', '古腾堡 · 印刷机', bx0 + 7 * (bs + 6), by0 + 7 * (bs + 6) + 30, { size: 20, font: F.sans, alpha: pA * enOn });
      // the pages multiply
      const k = clamp(S.p(tMult - 0.3, tThou + 0.4) * 10.2, 0, 10);
      const n = Math.min(1000, Math.round(Math.pow(2, k)));
      const gx0 = 830, gy0 = 250, cols = 40, cw = 24, chh = 22;
      ctx.save();
      for (let i = 0; i < n; i++) {
        const j = PRESS.order[i], c = j % cols, r = Math.floor(j / cols);
        const x = gx0 + c * cw, y = gy0 + r * chh;
        ctx.globalAlpha = pA * 0.9;
        ctx.fillStyle = '#efe4cc'; ctx.fillRect(x, y, cw - 6, chh - 4);
        ctx.fillStyle = 'rgba(60,40,20,0.55)'; ctx.fillRect(x + 3, y + 5, cw - 12, 2); ctx.fillRect(x + 3, y + 10, cw - 14, 2);
      }
      ctx.restore();
      const fl = n > 1 ? Math.pow(1 - (k % 1), 3) : 0;
      if (n >= 1) text(ctx, '× ' + fmtInt(n), gx0 + cols * cw / 2, 860 - 20, { size: 46, font: F.serif, weight: 500, color: C.gold2, alpha: pA * S.o(tMult - 0.3, tMult + 0.3), glow: 10 + 20 * fl, glowColor: C.gold });
    }
  },
};
function tCarvedAt(S) { return S.w(1, 'carved') - 0.2; }

// ================================================================== VII · THE METHOD
function apple(ctx, x, y, r, a) {
  if (a <= 0.002) return;
  ctx.save(); ctx.globalAlpha *= a;
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.3, r * 0.1, x, y, r * 1.1);
  g.addColorStop(0, '#ff8a8a'); g.addColorStop(0.6, '#e0283c'); g.addColorStop(1, '#7a0a18');
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(x, y - r * 0.7);
  ctx.bezierCurveTo(x + r * 0.5, y - r * 1.15, x + r * 1.2, y - r * 0.6, x + r * 0.95, y + r * 0.3);
  ctx.bezierCurveTo(x + r * 0.8, y + r * 0.95, x + r * 0.25, y + r * 1.05, x, y + r * 0.85);
  ctx.bezierCurveTo(x - r * 0.25, y + r * 1.05, x - r * 0.8, y + r * 0.95, x - r * 0.95, y + r * 0.3);
  ctx.bezierCurveTo(x - r * 1.2, y - r * 0.6, x - r * 0.5, y - r * 1.15, x, y - r * 0.7);
  ctx.fill();
  ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = r * 0.12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y - r * 0.65); ctx.quadraticCurveTo(x + r * 0.05, y - r * 1.0, x + r * 0.18, y - r * 1.2); ctx.stroke();
  ctx.fillStyle = '#4fbf5a'; ctx.beginPath(); ctx.ellipse(x + r * 0.45, y - r * 1.05, r * 0.38, r * 0.16, -0.5, 0, TAU); ctx.fill();
  ctx.restore();
}
function hornAntenna(ctx, x, y, s, a) {
  if (a <= 0.002) return;
  ctx.save(); ctx.globalAlpha *= a;
  // support frame
  ctx.fillStyle = '#10121c';
  ctx.beginPath(); ctx.moveTo(x - s * 1.2, y + s * 0.9); ctx.lineTo(x - s * 0.9, y + s * 0.2); ctx.lineTo(x + s * 0.9, y + s * 0.2); ctx.lineTo(x + s * 1.2, y + s * 0.9); ctx.closePath(); ctx.fill();
  // the horn: a flaring pyramid, mouth up and to the left
  ctx.fillStyle = '#1a1d2a';
  ctx.beginPath(); ctx.moveTo(x + s * 1.35, y + s * 0.15); ctx.lineTo(x + s * 1.5, y - s * 0.05); ctx.lineTo(x - s * 0.55, y - s * 1.35); ctx.lineTo(x - s * 1.25, y - s * 0.25); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0c0e16';
  ctx.beginPath(); ctx.moveTo(x - s * 0.55, y - s * 1.35); ctx.lineTo(x - s * 1.25, y - s * 0.25); ctx.lineTo(x - s * 1.05, y - s * 0.05); ctx.lineTo(x - s * 0.35, y - s * 1.12); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(160,200,255,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + s * 1.5, y - s * 0.05); ctx.lineTo(x - s * 0.55, y - s * 1.35); ctx.lineTo(x - s * 1.25, y - s * 0.25); ctx.stroke();
  ctx.fillStyle = 'rgba(120,160,230,0.18)';
  ctx.beginPath(); ctx.moveTo(x - s * 0.55, y - s * 1.35); ctx.lineTo(x - s * 1.25, y - s * 0.25); ctx.lineTo(x - s * 1.6, y - s * 0.7); ctx.lineTo(x - s * 0.95, y - s * 1.75); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(160,200,255,0.6)'; ctx.stroke();
  // cabin
  ctx.fillStyle = '#151824'; ctx.fillRect(x + s * 1.2, y - s * 0.05, s * 0.55, s * 0.4);
  ctx.restore();
}
function diffraction(ctx, cx, cy, R, a, t) {
  if (a <= 0.002) return;
  ctx.save(); ctx.globalAlpha *= a;
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
  g.addColorStop(0, '#2a2a30'); g.addColorStop(0.8, '#121216'); g.addColorStop(1, '#000000');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill(); ctx.restore();
  lighter(ctx, () => {
    const sp = R * 0.085;
    for (let l = -9; l <= 9; l++) {
      if (l === 0 || Math.abs(l) === 4) continue;           // the missing fourth layer line of B-DNA
      const y = cy + l * sp, xo = Math.abs(l) * sp * 0.62;
      const I = Math.exp(-Math.abs(l) * 0.18);
      for (const sx of [-1, 1]) {
        spark(ctx, cx + sx * xo, y, sp * 0.75, '#f0f0ff', a * 0.75 * I);
        spark(ctx, cx + sx * (xo + sp * 0.5), y, sp * 0.45, '#c0c0d8', a * 0.4 * I);
      }
    }
    for (const sy of [-1, 1]) { ctx.globalAlpha = a * 0.7; ctx.strokeStyle = '#e8e8ff'; ctx.lineWidth = sp * 0.5; ctx.beginPath(); ctx.arc(cx, cy, sp * 10, sy > 0 ? 1.3 : -1.84, sy > 0 ? 1.84 : -1.3); ctx.stroke(); }
    spark(ctx, cx, cy, sp * 1.6, '#ffffff', a * 0.5);
  });
}
// spacetime mesh with a gravity well
function spacetime(ctx, cx, cy, a, t, depth, tilt = 1.05) {
  if (a <= 0.002) return;
  const N = 26, S = 1000 / N, f = 1100;
  const P = (gx, gz) => {
    const x = (gx - N / 2) * S, z = (gz - N / 2) * S;
    const r = Math.hypot(x, z);
    const y = -depth * 260 / Math.sqrt(1 + (r / 120) ** 2);
    const c = Math.cos(tilt), s = Math.sin(tilt);
    const Y = -y * c - z * s, Z = -y * s + z * c + 1150;
    return [cx + x * f / Z, cy + Y * f / Z];
  };
  ctx.save(); ctx.globalAlpha = a * 0.6; ctx.strokeStyle = '#6fb8ff'; ctx.lineWidth = 1.2;
  for (let i = 0; i <= N; i++) {
    ctx.beginPath(); for (let j = 0; j <= N; j++) { const p = P(i, j); j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
    ctx.beginPath(); for (let j = 0; j <= N; j++) { const p = P(j, i); j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
  }
  ctx.restore();
  return P;
}
SCENES.science = {
  stars(S) { return 0.8; },
  setup() {
    defTex('newton', String.raw`F = G\,\frac{m_1 m_2}{r^2}`, 52, '#fff3dc', 10);
    defTex('maxwell', String.raw`\begin{aligned} \nabla\cdot\mathbf{E} &= \rho/\varepsilon_0 & \nabla\times\mathbf{E} &= -\partial_t\mathbf{B} \\ \nabla\cdot\mathbf{B} &= 0 & \nabla\times\mathbf{B} &= \mu_0\mathbf{J} + \mu_0\varepsilon_0\,\partial_t\mathbf{E} \end{aligned}`, 34, '#e8f0ff', 6);
    defTex('emc2', String.raw`E = mc^2`, 96, '#fff3dc', 18);
  },
  draw(ctx, S) {
    const t = S.t, L = (i, w, k) => S.w(i, w, k);
    const tCent = L(0, 'centuries'), tTrue = L(0, 'true'), tQ = L(0, 'question'), tTest = L(0, 'test'), tEv = L(0, 'evidence'), tDec = L(0, 'decide');
    const tNewt = L(1, 'newton'), tForce = L(1, 'force'), tApple = L(1, 'apple'), tGround = L(1, 'ground'), tHolds = L(1, 'holds'), tMoon = L(1, 'moon'), tOrbit = L(1, 'orbit');
    const tMax = L(2, 'maxwell'), tLight = L(2, 'light'), tWave = L(2, 'wave'), tElec = L(2, 'electricity'), tMag = L(2, 'magnetism');
    const tEin = L(3, 'einstein'), tMass = L(3, 'mass'), tEnergy = L(3, 'energy'), tSpace = L(3, 'space'), tBend = L(3, 'bend');
    const tRead = L(4, 'read'), tShape = L(4, 'shape'), tDNA = L(4, 'dna'), tDouble = L(4, 'double'), tHelix = L(4, 'helix');
    const tRadio = L(5, 'radio'), tHiss = L(5, 'hiss'), tEvery = L(5, 'every'), tDir = L(5, 'direction'), tFirst = L(5, 'first'), tStar = L(5, 'stardust'), tGlow = L(5, 'glow'), tBirth = L(5, 'birth');
    // ---- the method
    const mA = S.o(0.3, 1.4) * (1 - S.io(tNewt - 0.6, tNewt + 0.2));
    if (mA > 0) {
      const hi = [S.fade(tQ - 0.2, tTest - 0.4, 0.3), S.fade(tQ + 0.5, tTest - 0.1, 0.3), S.fade(tTest - 0.1, tEv - 0.2, 0.3), S.o(tEv - 0.1, tEv + 0.3)];
      drawCycle(ctx, 960, 500, 230, t, mA, [['Question', '提问'], ['Hypothesis', '假设'], ['Test', '检验'], ['Evidence', '证据']], hi, { size: 32 });
      text(ctx, '?', 960, 500, { size: 120, font: F.serif, weight: 500, color: C.gold2, alpha: mA * (1 - S.o(tEv, tDec + 0.3)), glow: 20, glowColor: C.gold });
      text(ctx, '✓', 960, 505, { size: 110, font: F.sans, weight: 300, color: C.teal, alpha: mA * S.o(tDec - 0.2, tDec + 0.3), glow: 20, glowColor: C.teal });
    }
    // ---- Newton: the apple and the Moon
    const nA = S.o(tNewt - 0.4, tNewt + 0.4) * (1 - S.io(tMax - 0.5, tMax + 0.3));
    if (nA > 0) {
      const gy = 760;
      glowStroke(ctx, c => { c.moveTo(380, gy); c.lineTo(820, gy); }, 'rgba(160,220,140,0.7)', 2, 6, nA);
      // tree branch
      glowStroke(ctx, c => { c.moveTo(330, 330); c.quadraticCurveTo(500, 350, 650, 400); }, '#7a5a3a', 10, 0, nA);
      const fall = S.p(tApple - 0.2, tGround + 0.2);
      const ay = lerp(420, gy - 28, fall * fall);
      for (let k = 1; k < 5; k++) apple(ctx, 600, lerp(420, gy - 28, Math.max(0, fall - k * 0.06) ** 2), 26, nA * 0.12 * (fall < 1 ? 1 : 0));
      apple(ctx, 600, ay, 26, nA);
      const ga = S.o(tGround - 0.1, tGround + 0.5) * nA;
      glowStroke(ctx, c => { c.moveTo(680, 470); c.lineTo(680, 700); arrowHead(c, 680, 700, PI / 2, 16); }, C.gold, 3, 10, ga);
      // Earth and the Moon
      const ex = 1260, ey = 470;
      GL.earth(ctx, { cx: ex, cy: ey, R: 120, rot: t * 0.2, tilt: 0.4, sun: [-0.8, 0.3, 0.5], time: t, clouds: 0.9, alpha: nA * S.o(tForce - 0.3, tForce + 0.4) });
      const mo = S.o(tHolds - 0.3, tMoon) * nA;
      if (mo > 0) {
        ctx.save(); ctx.globalAlpha = mo * 0.35; ctx.strokeStyle = '#cfd8ff'; ctx.setLineDash([4, 8]); ctx.beginPath(); ctx.ellipse(ex, ey, 330, 120, -0.12, 0, TAU); ctx.stroke(); ctx.restore();
        const an = t * 0.6 + 1.4;
        const mx = ex + 330 * Math.cos(an) * Math.cos(-0.12) - 120 * Math.sin(an) * Math.sin(-0.12), my = ey + 330 * Math.cos(an) * Math.sin(-0.12) + 120 * Math.sin(an) * Math.cos(-0.12);
        ball(ctx, mx, my, 26, '#d8d4cc', mo);
        const da = S.o(tOrbit - 0.3, tOrbit + 0.4) * mo;
        const dx = ex - mx, dy = ey - my, dl = Math.hypot(dx, dy);
        glowStroke(ctx, c => { c.moveTo(mx + dx / dl * 36, my + dy / dl * 36); c.lineTo(mx + dx / dl * 140, my + dy / dl * 140); arrowHead(c, mx + dx / dl * 140, my + dy / dl * 140, Math.atan2(dy, dx), 16); }, C.gold, 3, 10, da);
      }
      tex('newton', 960, 840 - 30, { alpha: S.o(tHolds, tHolds + 0.6) * nA });
      label2(ctx, 'One law for the apple and the Moon', '苹果与月亮遵循同一条定律', 1260, 250, { size: 30, alpha: S.o(tOrbit - 0.2, tOrbit + 0.6) * nA });
    }
    // ---- Maxwell: light is an electromagnetic wave
    const wA = S.o(tMax - 0.3, tMax + 0.5) * (1 - S.io(tEin - 0.5, tEin + 0.3));
    if (wA > 0) {
      const x0 = 300, x1 = 1640, cy = 440, amp = 150, lam = 300;
      const k = TAU / lam, ph = t * 5;
      const zx = 0.55, zy = -0.32;
      const grow = S.io(tMax - 0.2, tWave + 0.4);
      const xe = lerp(x0, x1, grow);
      glowStroke(ctx, c => { c.moveTo(x0 - 40, cy); c.lineTo(x1 + 60, cy); arrowHead(c, x1 + 60, cy, 0, 16); }, 'rgba(235,232,255,0.7)', 1.5, 0, wA);
      const eA = S.o(tElec - 0.3, tElec + 0.3), bA2 = S.o(tMag - 0.3, tMag + 0.3);
      // field vectors
      ctx.save(); ctx.lineCap = 'round';
      for (let x = x0; x <= xe; x += 14) {
        const v = Math.sin(k * (x - x0) - ph);
        ctx.globalAlpha = wA * (0.35 + 0.4 * eA); ctx.strokeStyle = '#ff5f7a'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x, cy); ctx.lineTo(x, cy - v * amp); ctx.stroke();
        ctx.globalAlpha = wA * (0.25 + 0.4 * bA2); ctx.strokeStyle = '#5fb8ff';
        ctx.beginPath(); ctx.moveTo(x, cy); ctx.lineTo(x + v * amp * zx * 0.8, cy + v * amp * zy * 0.8 * -1); ctx.stroke();
      }
      ctx.restore();
      glowStroke(ctx, c => { for (let x = x0; x <= xe; x += 4) { const v = Math.sin(k * (x - x0) - ph); x === x0 ? c.moveTo(x, cy - v * amp) : c.lineTo(x, cy - v * amp); } }, '#ff5f7a', 3.5, 14, wA);
      glowStroke(ctx, c => { for (let x = x0; x <= xe; x += 4) { const v = Math.sin(k * (x - x0) - ph); const px = x + v * amp * zx * 0.8, py = cy - v * amp * zy * 0.8; x === x0 ? c.moveTo(px, py) : c.lineTo(px, py); } }, '#5fb8ff', 3.5, 14, wA);
      label2(ctx, 'electric field', '电场', x0 + 60, cy - amp - 40, { size: 24, color: '#ff8a9a', alpha: wA * eA, align: 'left', font: F.sans, weight: 400 });
      label2(ctx, 'magnetic field', '磁场', x0 + 210, cy + amp * 0.4 + 40, { size: 24, color: '#8ac8ff', alpha: wA * bA2, align: 'left', font: F.sans, weight: 400 });
      text(ctx, 'c ≈ 299,792 km/s', x1 + 40, cy + 44, { size: 22, font: F.sans, color: 'rgba(235,232,255,0.75)', alpha: wA * grow, align: 'right' });
      tex('maxwell', 960, 760, { alpha: S.o(tWave, tWave + 0.8) * wA });
    }
    // ---- Einstein: E = mc^2, curved spacetime
    const eA2 = S.o(tEin - 0.3, tEin + 0.5) * (1 - S.io(tRead - 0.6, tRead + 0.2));
    if (eA2 > 0) {
      const bend = S.io(tSpace - 0.3, tBend + 0.8);
      const P = spacetime(ctx, 960, 470, eA2 * S.o(tSpace - 0.4, tSpace + 0.4), t, bend);
      if (P) {
        const [sx, sy] = P(13, 13);
        if (bend > 0.02) { halo(ctx, sx, sy + 10, 160, C.gold, eA2 * bend); dot(ctx, sx, sy + 10, 22 * bend, '#fff3dc', 20, eA2 * bend); }
        const an = t * 1.2;
        const ox = 13 + 6 * Math.cos(an), oz = 13 + 6 * Math.sin(an);
        const [px, py] = P(ox, oz);
        if (bend > 0.3) ball(ctx, px, py - 8, 9, '#5fb0ff', eA2 * (bend - 0.3) / 0.7);
      }
      tex('emc2', 960, lerp(450, 200, S.io(tSpace - 0.5, tSpace + 0.3)), { alpha: S.o(tMass - 0.3, tEnergy) * eA2, scale: lerp(1.2, 0.75, S.io(tSpace - 0.5, tSpace + 0.3)) });
    }
    // ---- 1953: the double helix
    const dA = S.o(tRead - 0.4, tRead + 0.4) * (1 - S.io(tRadio - 1.2, tRadio - 0.2));
    if (dA > 0) {
      const morph = S.io(tDouble - 0.4, tHelix + 0.4);
      diffraction(ctx, 960, 480, 300, dA * (1 - morph), t);
      text(ctx, 'X-ray diffraction of DNA (stylised) · DNA 的 X 射线衍射（示意）', 960, 820, { size: 20, font: F.sans, color: 'rgba(235,232,255,0.7)', alpha: dA * (1 - morph) * S.o(tShape - 0.3, tShape + 0.4) });
      drawHelix(ctx, { x0: 300, x1: 1620, cy: 480, amp: 140, pitch: 520, phase: t * 1.0, a: dA * morph, letters: 0, width: 10, step: 40, reveal: morph });
    }
    // ---- 1965: the hiss from every direction
    const hA = S.o(tRadio - 1.0, tRadio);
    if (hA > 0) {
      const gy = 820;
      ctx.save(); ctx.globalAlpha = hA;
      const hg = ctx.createLinearGradient(0, gy - 140, 0, gy + 40); hg.addColorStop(0, 'rgba(60,90,160,0)'); hg.addColorStop(1, 'rgba(60,90,160,0.25)');
      ctx.fillStyle = hg; ctx.fillRect(0, gy - 140, W, 180);
      const gg = ctx.createLinearGradient(0, gy, 0, H); gg.addColorStop(0, '#0d1220'); gg.addColorStop(1, '#03040a');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.moveTo(0, gy + 10); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, gy + 6 * Math.sin(x * 0.004) + 4 * Math.sin(x * 0.013)); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      ctx.restore();
      hornAntenna(ctx, 420, gy - 110, 120, hA);
      // waves arriving from every direction
      const wv = S.fade(tHiss - 0.6, tFirst + 0.2, 0.5) * hA;
      if (wv > 0) for (let k = 0; k < 7; k++) {
        const u = mod(t * 0.5 + k / 7, 1), rr = 900 * (1 - u);
        glowStroke(ctx, c => c.arc(360, gy - 230, rr, PI * 1.05, PI * 1.95), '#9fd8ff', 1.6, 8, wv * Math.sin(PI * u) * 0.6);
      }
      // the hiss on a trace
      const tr = S.fade(tHiss - 0.4, tStar, 0.5) * hA;
      if (tr > 0) {
        card(ctx, 1180, 640, 560, 140, C.sky, tr * 0.9);
        glowStroke(ctx, c => { for (let x = 0; x <= 520; x += 3) { const v = vnoise(x * 0.35 + t * 40) * 0.6 + vnoise(x * 1.7 - t * 90) * 0.4; x ? c.lineTo(1200 + x, 710 + v * 40) : c.moveTo(1200 + x, 710 + v * 40); } }, '#9fd8ff', 1.6, 6, tr);
        text(ctx, 'excess noise ≈ 3.5 K · 3.5 K 的多余噪声', 1460, 662, { size: 18, font: F.sans, color: 'rgba(235,232,255,0.7)', alpha: tr });
      }
      const cA = S.o(tFirst - 0.4, tFirst + 0.8) * hA;
      if (cA > 0) {
        GL.cmb(ctx, { x: 980, y: 150, w: 760, h: 380, alpha: cA, reveal: S.io(tFirst - 0.4, tFirst + 1.4), time: t, bright: 0.95 });
        label2(ctx, 'the first light, seen at last', '终于看见的最初之光', 1360, 560, { size: 26, alpha: S.o(tFirst + 0.4, tFirst + 1.0) * hA * (1 - S.o(tStar - 0.3, tStar + 0.3)) });
      }
      const hd = S.o(tStar - 0.5, tStar + 0.6) * hA;
      if (hd > 0) {
        HEAD.draw(ctx, 760, 560, 360, hd, t, { neurons: 0.6, glow: S.o(tGlow, tBirth + 0.3) * 0.8 });
        const ex = 760 + HEAD.eye[0] * 360, ey = 560 + HEAD.eye[1] * 360;
        lighter(ctx, () => { for (let k = 0; k < 20; k++) { const u = mod(t * 0.4 + k / 20, 1); spark(ctx, lerp(1080, ex + 20, u), lerp(330, ey, u), 5, '#ffe7b0', hd * Math.sin(PI * u) * 0.8); } });
      }
    }
  },
};

// ================================================================== VIII · MACHINES THAT COMPUTE
const TM = (() => {
  // a Turing machine that counts in binary: R = run right to the end, C = carry
  const tape = new Map([[0, 1], [1, 0], [2, 1], [3, 1]]);
  let head = 0, st = 'R';
  const steps = [];
  for (let k = 0; k < 90; k++) {
    steps.push({ tape: new Map(tape), head, st });
    const v = tape.has(head) ? tape.get(head) : -1;
    if (st === 'R') { if (v >= 0) head++; else { head--; st = 'C'; } }
    else { if (v === 1) { tape.set(head, 0); head--; } else { tape.set(head, 1); head++; st = 'R'; } }
  }
  return steps;
})();
const LATTICE = (() => {
  const pts = [], bonds = [];
  const a = 92, nx = 9, ny = 6, x0 = 960 - (nx - 1) * a / 2, y0 = 470 - (ny - 1) * a / 2;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) pts.push([x0 + i * a, y0 + j * a, 0]);
  const n1 = pts.length;
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) pts.push([x0 + (i + 0.5) * a, y0 + (j + 0.5) * a, 1]);
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const c = n1 + j * (nx - 1) + i;
    for (const [di, dj] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if ((i + j + di + dj) % 2 === 0) bonds.push([c, (j + dj) * nx + i + di]);
  }
  return { pts, bonds };
})();
const CITIES = (() => { const r = mulberry(1969); return Array.from({ length: 40 }, () => { const u = r() * 2 - 1, th = r() * TAU, s = Math.sqrt(1 - u * u); return [s * Math.cos(th), u * 0.8, s * Math.sin(th)]; }); })();
SCENES.compute = {
  stars(S) { return 0.7; },
  draw(ctx, S) {
    const t = S.t, L = (i, w, k) => S.w(i, w, k);
    const tNext = L(0, 'next'), tSand = L(0, 'sand'), tCalc = L(0, 'calculate');
    const tTur = L(1, 'turing'), tSimple = L(1, 'simple'), tMach = L(1, 'machine'), tAny = L(1, 'any'), tSteps = L(1, 'steps');
    const tTrans = L(2, 'transistor'), tSwitch = L(2, 'switch'), tOn = L(2, 'on'), tOff = L(2, 'off'), tOne = L(2, 'one'), tZero = L(2, 'zero');
    const tToday = L(3, 'today'), tChip = L(3, 'chip'), tTens = L(3, 'tens'), tFlip = L(3, 'flipping'), tSec = L(3, 'second');
    const tWired = L(4, 'wired'), tWorld = L(4, 'world'), tKnow = L(4, 'knowledge'), tTouch = L(4, 'touch');
    // ---- sand becomes a silicon crystal
    const sA = S.o(0.3, 1.2) * (1 - S.io(tTur - 1.0, tTur - 0.2));
    if (sA > 0) {
      const u = S.io(tSand, tCalc + 0.6);
      const { pts, bonds } = LATTICE;
      if (u > 0.6) {
        ctx.save(); ctx.globalAlpha = sA * (u - 0.6) / 0.4 * 0.7; ctx.strokeStyle = '#9fd8ff'; ctx.lineWidth = 3;
        for (const [i, j] of bonds) { ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[j][0], pts[j][1]); ctx.stroke(); }
        ctx.restore();
      }
      const r = mulberry(14);
      lighter(ctx, () => {
        for (let k = 0; k < 600; k++) {
          const px = 960 + gauss(r) * 260, py = 860 - Math.abs(gauss(r)) * 70;
          const tgt = pts[k % pts.length];
          const own = k < pts.length;
          const x = lerp(px, tgt[0], own ? u : u * 0.0), y = lerp(py, tgt[1], own ? u : 0);
          const fade = own ? 1 : 1 - u;
          spark(ctx, x, y, own ? lerp(5, 16, u) : 5, own && u > 0.5 ? '#9fd8ff' : '#e8c070', sA * fade * 0.9);
        }
      });
      label2(ctx, 'Silicon crystal', '硅晶体', 960, 140 + 40, { size: 32, alpha: S.o(tCalc, tCalc + 0.6) * sA });
    }
    // ---- Turing's machine
    const tA = S.o(tTur - 0.6, tTur + 0.4) * (1 - S.io(tTrans - 0.6, tTrans + 0.2));
    if (tA > 0) {
      const dt = 0.32, k = clamp((t - tSimple) / dt, 0, TM.length - 1.001);
      const i = Math.floor(k), f = k - i;
      const cur = TM[i], nxt = TM[Math.min(i + 1, TM.length - 1)];
      const cw = 92, cy = 500;
      const headX = lerp(cur.head, nxt.head, eio(clamp((f - 0.5) / 0.5)));
      const camX = 960 - lerp(1.5, 4, S.io(tSimple, tSteps + 2)) * cw;
      for (let c = -10; c <= 16; c++) {
        const x = camX + c * cw;
        if (x < -cw || x > W + cw) continue;
        ctx.save(); ctx.globalAlpha = tA; ctx.strokeStyle = 'rgba(200,210,255,0.5)'; ctx.lineWidth = 1.5;
        ctx.fillStyle = 'rgba(20,18,40,0.7)'; ctx.fillRect(x - cw / 2 + 3, cy - 44, cw - 6, 88); ctx.strokeRect(x - cw / 2 + 3, cy - 44, cw - 6, 88); ctx.restore();
        const tp = f > 0.45 ? nxt.tape : cur.tape;
        const v = tp.has(c) ? tp.get(c) : -1;
        const changed = (cur.tape.get(c) ?? -1) !== (nxt.tape.get(c) ?? -1) && c === cur.head;
        const flash = changed ? Math.sin(PI * clamp((f - 0.3) / 0.4)) : 0;
        if (v >= 0) text(ctx, String(v), x, cy + 2, { size: 54, font: F.mono, weight: 500, color: v ? C.gold2 : C.sky, alpha: tA, glow: 8 + 30 * flash, glowColor: v ? C.gold : C.sky });
      }
      const hx = camX + headX * cw;
      glowFill(ctx, c => { c.moveTo(hx, cy - 58); c.lineTo(hx - 20, cy - 92); c.lineTo(hx + 20, cy - 92); c.closePath(); }, C.gold, 14, tA);
      card(ctx, hx - 70, cy - 190, 140, 92, C.gold, tA);
      text(ctx, 'state', hx, cy - 166, { size: 16, font: F.sans, color: 'rgba(235,232,255,0.65)', alpha: tA });
      text(ctx, (f > 0.45 ? nxt.st : cur.st) === 'R' ? 'q₀' : 'q₁', hx, cy - 130, { size: 40, font: F.serif, italic: true, weight: 500, color: C.gold2, alpha: tA });
      card(ctx, 1300, 650, 470, 170, C.violet, tA * S.o(tMach, tMach + 0.6));
      const ra = tA * S.o(tMach, tMach + 0.6);
      const rules = ['q₀ · 0/1 → move right', 'q₀ · blank → left, q₁', 'q₁ · 1 → write 0, left', 'q₁ · 0/blank → write 1, q₀'];
      rules.forEach((s2, j) => text(ctx, s2, 1330, 684 + j * 34, { size: 22, font: F.mono, color: 'rgba(235,232,255,0.85)', alpha: ra, align: 'left' }));
      label2(ctx, 'A Turing machine: read, write, move — counting in binary', '图灵机：读、写、移动——用二进制计数', 640, 700, { size: 24, alpha: S.o(tAny - 0.3, tAny + 0.4) * tA, font: F.sans, weight: 400 });
      // binary readout
      const tp = cur.tape; let sval = ''; for (let c = 0; c < 6; c++) if (tp.has(c)) sval += tp.get(c);
      text(ctx, `= ${parseInt(sval || '0', 2)}`, camX + 7 * cw, cy + 2, { size: 40, font: F.serif, color: 'rgba(235,232,255,0.8)', alpha: tA * S.o(tAny, tAny + 0.6), align: 'left' });
    }
    // ---- the transistor
    const trA = S.o(tTrans - 0.4, tTrans + 0.4) * (1 - S.io(tToday - 0.4, tToday + 0.4));
    if (trA > 0) {
      const on = Math.max(S.fade(tOn - 0.1, tOff - 0.1, 0.15), S.fade(tOne - 0.1, tZero - 0.1, 0.15), S.fade(tSwitch, tOn - 0.3, 0.15));
      const x0 = 560, y0 = 420, w = 800, h = 240;
      ctx.save(); ctx.globalAlpha = trA;
      ctx.fillStyle = '#1a1630'; ctx.fillRect(x0, y0 + 60, w, h - 60);
      ctx.fillStyle = '#2a3a6a'; ctx.fillRect(x0 + 30, y0 + 60, 200, 80); ctx.fillRect(x0 + w - 230, y0 + 60, 200, 80);
      ctx.fillStyle = '#3a3550'; ctx.fillRect(x0 + 250, y0 + 40, 300, 18);
      ctx.fillStyle = on > 0.5 ? '#ffd27a' : '#6a6580'; ctx.shadowColor = '#ffd27a'; ctx.shadowBlur = 30 * on; ctx.fillRect(x0 + 250, y0 - 10, 300, 50);
      ctx.restore();
      label2(ctx, 'source', '源极', x0 + 130, y0 + 210, { size: 22, alpha: trA, font: F.sans, weight: 400 });
      label2(ctx, 'gate', '栅极', x0 + 400, y0 - 70, { size: 22, alpha: trA, font: F.sans, weight: 400 });
      label2(ctx, 'drain', '漏极', x0 + w - 130, y0 + 210, { size: 22, alpha: trA, font: F.sans, weight: 400 });
      // channel and electrons
      if (on > 0.01) {
        ctx.save(); ctx.globalAlpha = trA * on * 0.6; ctx.fillStyle = '#3ab4ff'; ctx.fillRect(x0 + 230, y0 + 62, 340, 14); ctx.restore();
        lighter(ctx, () => { for (let k = 0; k < 26; k++) { const u = mod(t * 0.8 + k / 26, 1); spark(ctx, lerp(x0 + 80, x0 + w - 80, u), y0 + 69 + Math.sin(k * 7) * 4, 10, '#9fd8ff', trA * on * Math.sin(PI * u)); } });
      }
      const big = on > 0.5 ? '1' : '0';
      text(ctx, big, 1560, 480, { size: 160, font: F.mono, weight: 500, color: on > 0.5 ? C.gold2 : 'rgba(150,160,200,0.6)', alpha: trA, glow: 40 * on, glowColor: C.gold });
      text(ctx, on > 0.5 ? 'ON · 开' : 'OFF · 关', 1560, 600, { size: 26, font: F.sans, weight: 500, color: on > 0.5 ? C.gold2 : 'rgba(200,205,230,0.7)', alpha: trA });
    }
    // ---- a chip: tens of billions of switches
    const cA = S.o(tToday - 0.3, tToday + 0.9) * (1 - S.io(tWired - 0.6, tWired + 0.3));
    if (cA > 0) {
      const z = S.io(tToday - 0.3, tChip + 0.8);
      const sz = lerp(620, 470, z), cx = 960, cy = 520;
      const x0 = cx - sz / 2, y0 = cy - sz / 2;
      // pins
      ctx.save(); ctx.globalAlpha = cA * z;
      ctx.fillStyle = '#c8a050';
      for (let k = 0; k < 16; k++) { const p = x0 + (k + 0.5) * sz / 16; ctx.fillRect(p - 6, y0 - 34, 12, 30); ctx.fillRect(p - 6, y0 + sz + 4, 12, 30); ctx.fillRect(x0 - 34, y0 + (k + 0.5) * sz / 16 - 6, 30, 12); ctx.fillRect(x0 + sz + 4, y0 + (k + 0.5) * sz / 16 - 6, 30, 12); }
      ctx.restore();
      ctx.save(); ctx.globalAlpha = cA;
      const g = ctx.createLinearGradient(x0, y0, x0 + sz, y0 + sz); g.addColorStop(0, '#2a2a40'); g.addColorStop(1, '#14142a');
      ctx.fillStyle = g; ctx.fillRect(x0, y0, sz, sz);
      ctx.strokeStyle = 'rgba(255,210,122,0.8)'; ctx.lineWidth = 2; ctx.strokeRect(x0, y0, sz, sz);
      ctx.restore();
      // blocks of switching cells
      const n = 48, cs = sz / n;
      const r = mulberry(7);
      ctx.save();
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const blk = ((i >> 3) + (j >> 3)) % 3;
        const v = hash1(i * 131 + j * 71 + Math.floor(t * (6 + blk * 5)) * 17.3);
        if (v < 0.55) continue;
        ctx.globalAlpha = cA * (0.25 + 0.6 * (v - 0.55) / 0.45);
        ctx.fillStyle = blk === 0 ? '#3ab4ff' : blk === 1 ? '#ffd27a' : '#2ef2b0';
        ctx.fillRect(x0 + i * cs + 1, y0 + j * cs + 1, cs - 2, cs - 2);
      }
      ctx.restore();
      const ca = S.o(tTens - 0.3, tTens + 0.5) * cA;
      text(ctx, 'tens of billions of transistors', 960, 800, { size: 34, font: F.serif, weight: 500, color: C.gold2, alpha: ca, glow: 10, glowColor: C.gold });
      text(ctx, '数百亿个晶体管 · 每秒翻转数十亿次', 960, 842, { size: 22, font: F.zhSans, color: 'rgba(255,217,143,0.85)', alpha: S.o(tFlip - 0.3, tFlip + 0.4) * cA });
      // clock
      const ka = S.o(tFlip - 0.3, tFlip + 0.3) * cA;
      if (ka > 0) glowStroke(ctx, c => { for (let x = 0; x <= 300; x += 2) { const v = mod(x - t * 300, 40) < 20 ? -1 : 1; x ? c.lineTo(1480 + x, 470 + v * 22) : c.moveTo(1480 + x, 470 + v * 22); } }, C.teal, 2, 8, ka);
      if (ka > 0) text(ctx, 'GHz', 1630, 530, { size: 24, font: F.sans, weight: 500, color: C.teal, alpha: ka });
    }
    // ---- a wired world
    const nA = S.o(tWired - 0.5, tWired + 0.6);
    if (nA > 0) {
      const ex = 960, ey = 500, R = 340, rot = t * 0.08 + 2.0, tilt = 0.3;
      GL.earth(ctx, { cx: ex, cy: ey, R, rot, tilt, sun: [0.95, 0.15, -0.45], time: t, clouds: 0.5, night: 1.6, alpha: nA, atmo: 0.8 });
      // body -> view: inverse of the shader's ry(rot) * rx(tilt)
      const toView = b => {
        let [x, y, z] = b;
        const c = Math.cos(rot), s = Math.sin(rot);
        [x, z] = [c * x - s * z, s * x + c * z];
        const ct = Math.cos(tilt), st = Math.sin(tilt);
        [y, z] = [ct * y + st * z, -st * y + ct * z];
        return [x, y, z];
      };
      const pts = CITIES.map(toView);
      const grow = S.io(tWired - 0.2, tWorld + 1.2);
      lighter(ctx, () => {
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i];
          if (p[2] < 0.05) continue;
          spark(ctx, ex + p[0] * R, ey - p[1] * R, 10, '#ffd27a', nA * Math.min(1, p[2] * 3));
        }
        for (let i = 0; i < pts.length; i++) {
          const j = (i * 7 + 3) % pts.length;
          const a = pts[i], b = pts[j];
          if (a[2] < 0.1 || b[2] < 0.1) continue;
          const lim = clamp(grow * 1.4 - (i / pts.length) * 0.4);
          if (lim <= 0) continue;
          ctx.globalAlpha = nA * 0.55; ctx.strokeStyle = '#9fd8ff'; ctx.lineWidth = 1.4;
          ctx.beginPath();
          for (let k = 0; k <= 30 * lim; k++) {
            const u = k / 30;
            let v = [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
            const l = Math.hypot(...v), lift = 1 + 0.25 * Math.sin(PI * u);
            v = v.map(q => q / l * lift);
            const x = ex + v[0] * R, y = ey - v[1] * R;
            k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
          }
          ctx.stroke();
          if (lim >= 1) {
            const u = mod(t * 0.5 + i * 0.13, 1);
            let v = [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
            const l = Math.hypot(...v), lift = 1 + 0.25 * Math.sin(PI * u);
            spark(ctx, ex + v[0] / l * lift * R, ey - v[1] / l * lift * R, 8, '#ffffff', nA);
          }
        }
      });
      label2(ctx, 'The internet', '互联网', 960, 905 - 60, { size: 30, alpha: S.o(tKnow - 0.3, tKnow + 0.5) * nA * 0 });
    }
  },
};
