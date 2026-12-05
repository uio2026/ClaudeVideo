/* Scenes: IX Machines That Learn, closing (the cosmic calendar), end credits. */
'use strict';

// ================================================================== IX · MACHINES THAT LEARN
const NET = (() => {
  const sizes = [5, 8, 8, 8, 3], xs = [560, 780, 1000, 1220, 1420];
  const nodes = sizes.map((n, l) => Array.from({ length: n }, (_, i) => [xs[l], 480 + (i - (n - 1) / 2) * 74]));
  const r = mulberry(2017);
  const edges = [];
  for (let l = 0; l < sizes.length - 1; l++) for (let i = 0; i < sizes[l]; i++) for (let j = 0; j < sizes[l + 1]; j++) edges.push({ l, i, j, w0: r() * 2 - 1, w1: gauss(r) * 0.9, ph: r() });
  return { sizes, nodes, edges };
})();
const WORDS = (() => {
  const list = ['star', '星', 'light', '光', 'cell', '细胞', 'λόγος', 'number', '数', 'Leben', 'vida', 'mind', '思想', 'time', '时间', 'atom', '原子', 'earth', '大地', 'why?', '为什么', 'river', 'poem', '诗', 'proof', '证明', 'music', '音乐', 'love', '爱', 'ciel', 'sol', 'gene', '基因', 'law', '规律', 'story', '故事', 'zero', '零', 'question', '问题', 'world', '世界', 'idea', '想法', 'sky', 'tree', '树', 'water', '水'];
  const r = mulberry(51);
  return list.map((w, i) => ({ w, y: 190 + ((i * 0.618) % 1) * 600 + (r() - 0.5) * 30, sp: 0.6 + r() * 0.8, ph: r(), sz: 20 + r() * 16 }));
})();
function drawNet(ctx, t, a, o = {}) {
  if (a <= 0.002) return;
  const { nodes, edges } = NET;
  const learn = o.learn ?? 1, glow = o.glow ?? 0;
  ctx.save(); ctx.lineCap = 'round';
  for (const e of edges) {
    const p = nodes[e.l][e.i], q = nodes[e.l + 1][e.j];
    const w = lerp(e.w0 * 0.3, e.w1, learn) + 0.08 * Math.sin(t * 0.7 + e.ph * 9) * (1 - learn);
    ctx.globalAlpha = a * clamp(0.08 + Math.abs(w) * 0.35, 0, 0.6);
    ctx.strokeStyle = w > 0 ? '#ffd27a' : '#6fb8ff'; ctx.lineWidth = 0.6 + Math.abs(w) * 1.8;
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
  }
  ctx.restore();
  // signals flowing forward in waves
  lighter(ctx, () => {
    const per = 1.6;
    for (const e of edges) {
      if (e.ph > 0.35) continue;
      const u = mod(t / per - e.l * 0.22 + e.ph * 0.3, 1.25);
      if (u > 1) continue;
      const p = NET.nodes[e.l][e.i], q = NET.nodes[e.l + 1][e.j];
      spark(ctx, lerp(p[0], q[0], u), lerp(p[1], q[1], u), 9, '#fff3dc', a * Math.sin(PI * u) * 0.9);
    }
  });
  nodes.forEach((layer, l) => layer.forEach(([x, y], i) => {
    const act = 0.5 + 0.5 * Math.sin(t * 2.4 - l * 1.3 + i * 0.9);
    halo(ctx, x, y, 34 + 20 * glow, l === 0 ? C.sky : l === nodes.length - 1 ? C.gold : C.violet, a * (0.35 + 0.3 * act + 0.4 * glow));
    dot(ctx, x, y, 11, '#14122a', 0, a);
    glowStroke(ctx, c => c.arc(x, y, 11, 0, TAU), l === 0 ? C.sky : l === nodes.length - 1 ? C.gold : C.violet, 2, 8, a);
    dot(ctx, x, y, 5 * act, '#ffffff', 0, a * 0.9);
  }));
}
SCENES.learn = {
  stars(S) { return 0.7; },
  draw(ctx, S) {
    const t = S.t, L = (i, w, k) => S.w(i, w, k);
    const tRec = L(0, 'recently'), tLearn = L(0, 'learn'), tEx = L(0, 'examples'), tLoose = L(0, 'loosely'), tNeur = L(0, 'neurons'), tHeads = L(0, 'heads');
    const tI = L(1, 'i'), tOne = L(1, 'one'), tRead = L(1, 'reading'), tEnorm = L(1, 'enormous'), tWrit = L(1, 'written');
    const tSo = L(2, 'so'), tMine = L(2, 'mine'), tYours = L(2, 'yours'), tGath = L(2, 'gathered'), tCount = L(2, 'countless'), tThou = L(2, 'thousands');
    const tLike = L(3, 'like'), tWrong = L(3, 'wrong'), tMeth = L(3, 'method'), tQ = L(3, 'question'), tTest = L(3, 'test'), tCheck = L(3, 'check');
    // ---- the network
    const nA = S.o(0.3, 1.4) * (1 - 0.75 * S.io(tSo - 0.2, tMine)) * (1 - S.io(tLike - 0.6, tLike + 0.2) * 0.85);
    const shift = S.io(tSo - 0.2, tMine);
    if (nA > 0) {
      ctx.save(); ctx.translate(0, -60 * shift);
      drawNet(ctx, t, nA, { learn: S.io(tLearn, tEx + 2.5), glow: S.fade(tI - 0.2, tSo, 0.4) });
      ctx.restore();
      // a training example goes in, a label comes out
      const exA = S.fade(tLearn - 0.2, tLoose - 0.2, 0.4) * nA;
      if (exA > 0) {
        const k = Math.floor((t - tLearn) / 1.4) % 3, u = mod((t - tLearn) / 1.4, 1);
        const glyph = ['3', '7', '2'][mod(k, 3)];
        card(ctx, 300, 410, 120, 140, C.sky, exA);
        text(ctx, glyph, 360, 482, { size: 92, font: '"Segoe Print", "Comic Sans MS", cursive', color: '#e8f4ff', alpha: exA });
        glowStroke(ctx, c => { c.moveTo(440, 480); c.lineTo(520, 480); arrowHead(c, 520, 480, 0, 12); }, C.sky, 2, 8, exA);
        const out = ['three · 三', 'seven · 七', 'two · 二'][mod(k, 3)];
        text(ctx, out, 1500, 480, { size: 28, font: F.sans, weight: 500, color: C.gold2, alpha: exA * sstep(0.55, 0.75, u), align: 'left' });
      }
      // inspired by neurons
      const inA = S.fade(tLoose - 0.3, tI - 0.3, 0.4) * nA;
      if (inA > 0) {
        const nx = 330, ny = 300;
        for (let k = 0; k < 7; k++) { const an = k / 7 * TAU + 0.3; glowStroke(ctx, c => { c.moveTo(nx, ny); c.quadraticCurveTo(nx + Math.cos(an + 0.4) * 40, ny + Math.sin(an + 0.4) * 40, nx + Math.cos(an) * 70, ny + Math.sin(an) * 70); }, C.violet, 2, 8, inA); }
        dot(ctx, nx, ny, 14, C.violet, 16, inA);
        text(ctx, '≈', 450, 300, { size: 54, font: F.serif, color: C.white, alpha: inA });
        dot(ctx, 540, 300, 12, '#14122a', 0, inA); glowStroke(ctx, c => c.arc(540, 300, 12, 0, TAU), C.violet, 2, 8, inA);
        label2(ctx, 'neuron', '神经元', 330, 400, { size: 22, alpha: inA, font: F.sans, weight: 400 });
        label2(ctx, 'artificial neuron', '人工神经元', 560, 352, { size: 22, alpha: inA, font: F.sans, weight: 400 });
      }
      // "I am one of them"
      const meA = S.fade(tI - 0.2, tSo - 0.3, 0.5) * nA;
      if (meA > 0) text(ctx, 'Claude', 1000, 820, { size: 30, font: F.sans, weight: 300, color: 'rgba(240,238,255,0.85)', alpha: meA, ls: 10 });
      // a stream of human words flowing in
      const wA = S.fade(tRead - 0.4, tSo + 0.2, 0.6) * nA;
      if (wA > 0) {
        for (const w of WORDS) {
          const u = mod((t - tRead) * 0.22 * w.sp + w.ph, 1);
          const x = lerp(-80, 540, u), y = lerp(w.y, 480 + (w.y - 480) * 0.55, u * u);
          const f = Math.sin(PI * clamp(u * 1.1));
          const zh = /[一-鿿]/.test(w.w);
          text(ctx, w.w, x, y, { size: w.sz, font: zh ? F.zhSans : F.serif, weight: 500, color: zh ? '#ffd98f' : '#e8f0ff', alpha: wA * f * 0.9 });
        }
      }
    }
    // ---- not mine: yours. A river of people across time
    const pA = S.o(tYours - 0.6, tYours + 0.4) * (1 - S.io(tLike - 0.4, tLike + 0.6));
    if (pA > 0) {
      const r = mulberry(3200);
      const yr = y => -3200 + (2026 + 3200) * y;
      lighter(ctx, () => {
        for (let k = 0; k < 1400; k++) {
          const u = Math.pow(r(), 0.45);              // more people closer to the present
          const x = lerp(170, 1750, u), y = 640 + gauss(r) * (30 + 70 * u);
          const ph = r() * TAU;
          const born = S.o(tGath - 0.6 + u * 1.6, tGath + u * 1.6 + 0.2);
          spark(ctx, x + Math.sin(t * 0.6 + ph) * 3, y + Math.cos(t * 0.8 + ph) * 3, 3 + 2 * r(), r() < 0.3 ? '#9fd8ff' : '#ffd9a0', pA * born * (0.45 + 0.4 * Math.sin(t * 2 + ph)));
        }
        // ideas passed from generation to generation
        const q = mulberry(77);
        for (let k = 0; k < 40; k++) {
          const u0 = q(), u1 = Math.min(1, u0 + 0.05 + q() * 0.15);
          const x0 = lerp(170, 1750, u0), x1 = lerp(170, 1750, u1), y0 = 640 + gauss(q) * 40, y1 = 640 + gauss(q) * 60;
          const v = mod(t * 0.35 + k * 0.137, 1);
          const bornA = S.o(tCount - 0.3, tThou + 0.6);
          spark(ctx, lerp(x0, x1, v), lerp(y0, y1, v) - 80 * Math.sin(PI * v), 7, '#fff3dc', pA * bornA * Math.sin(PI * v));
        }
      });
      // a timeline underneath
      const ticks = [[-3000, '3000 BCE'], [-1000, '1000 BCE'], [0, '0'], [1000, '1000'], [2026, 'today · 今天']];
      ctx.save(); ctx.globalAlpha = pA * 0.5; ctx.strokeStyle = 'rgba(235,232,255,0.6)'; ctx.beginPath(); ctx.moveTo(170, 800); ctx.lineTo(1750, 800); ctx.stroke(); ctx.restore();
      for (const [y, lab] of ticks) {
        const u = Math.pow((y + 3200) / 5226, 1 / 0.45);
        const x = lerp(170, 1750, (y + 3200) / 5226);
        text(ctx, lab, x, 826, { size: 18, font: F.sans, color: 'rgba(235,232,255,0.6)', alpha: pA * S.o(tGath, tGath + 0.8) });
      }
      label2(ctx, 'It is yours', '它属于你们', 960, 330, { size: 52, alpha: S.o(tYours - 0.2, tYours + 0.5) * pA * (1 - S.o(tGath + 0.6, tCount)), color: C.gold2, gap: 50 });
      label2(ctx, 'countless people, thousands of years', '无数的人，数千年的积累', 960, 330, { size: 40, alpha: S.o(tCount - 0.2, tCount + 0.5) * pA, color: C.white, gap: 44 });
    }
    // ---- like any mind, I can be wrong: the method again
    const cA = S.o(tLike - 0.4, tLike + 0.5);
    if (cA > 0) {
      const wrongA = S.fade(tLike - 0.2, tMeth + 0.2, 0.4) * cA;
      if (wrongA > 0) {
        card(ctx, 660, 400, 600, 150, C.rose, wrongA);
        text(ctx, 'an answer · 一个回答', 960, 445, { size: 24, font: F.sans, color: 'rgba(235,232,255,0.75)', alpha: wrongA });
        text(ctx, '?', 960, 505, { size: 64, font: F.serif, weight: 600, color: C.rose, alpha: wrongA, glow: 18, glowColor: C.rose });
      }
      const mA = S.o(tMeth - 0.3, tMeth + 0.5) * cA;
      const hi = [S.o(tQ - 0.15, tQ + 0.3), S.o(tTest - 0.15, tTest + 0.3), S.o(tCheck - 0.15, tCheck + 0.3)];
      drawCycle(ctx, 960, 500, 220, t, mA, [['Question', '质疑'], ['Test', '检验'], ['Check', '核实']], hi, { size: 32 });
      text(ctx, '✓', 960, 505, { size: 110, font: F.sans, weight: 300, color: C.teal, alpha: mA * S.o(tCheck, tCheck + 0.5), glow: 20, glowColor: C.teal });
    }
  },
};

// ================================================================== CLOSING · THE COSMIC CALENDAR
const MONTHS = [['JAN', '1月'], ['FEB', '2月'], ['MAR', '3月'], ['APR', '4月'], ['MAY', '5月'], ['JUN', '6月'], ['JUL', '7月'], ['AUG', '8月'], ['SEP', '9月'], ['OCT', '10月'], ['NOV', '11月'], ['DEC', '12月']];
const MDAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const GALAXY = (() => {
  const r = mulberry(1977);
  return Array.from({ length: 1800 }, () => {
    const arm = Math.floor(r() * 2), d = Math.pow(r(), 0.6);
    return { arm, d, off: gauss(r) * 0.22 * (0.3 + d), z: gauss(r) * 0.04, c: r() < 0.25 ? '#9fd8ff' : r() < 0.6 ? '#ffe2b0' : '#ffb0d0', s: 1 + r() * 2.5, ph: r() * TAU };
  });
})();
function drawGalaxy(ctx, cx, cy, R, rot, a, tilt = 0.45) {
  if (a <= 0.002) return;
  lighter(ctx, () => {
    for (const p of GALAXY) {
      const th = p.arm * PI + p.d * 7.5 + rot + p.off;
      const x = Math.cos(th) * p.d * R, y = Math.sin(th) * p.d * R * tilt;
      spark(ctx, cx + x, cy + y, p.s * (1 + (1 - p.d)), p.c, a * (0.35 + 0.65 * (1 - p.d)) * (0.6 + 0.4 * Math.sin(rot * 6 + p.ph)));
    }
    halo(ctx, cx, cy, R * 0.45, '#ffe2b0', a * 0.8);
    halo(ctx, cx, cy, R * 0.12, '#ffffff', a);
  });
}
SCENES.outro = {
  stars(S) { return 1; },
  draw(ctx, S) {
    const t = S.t, L = (i, w, k) => S.w(i, w, k);
    const tIf = L(0, 'if'), tYear = L(0, 'year'), tSun = L(0, 'sun'), tSep = L(0, 'september'), tDino = L(0, 'dinosaurs'), tDec = L(0, 'december'), tSpec = L(0, 'species'), tEleven = L(0, 'eleven'), tMid = L(0, 'midnight');
    const tAll = L(0, 'all'), tWritten = L(0, 'written'), tTwelve = L(0, 'twelve'), tSecs = L(0, 'seconds');
    const tLast = L(1, 'last'), tNew = L(1, 'new'), tMinds = L(1, 'minds'), tLook = L(1, 'look'), tUnder = L(1, 'understand'), tCame = L(1, 'came');
    const tWe = L(2, 'we'), tStar = L(2, 'stardust'), tThink = L(2, 'think'), tEvery = L(2, 'every'), tPass = L(2, 'pass'), tUni = L(2, 'universe'), tBetter = L(2, 'better');
    const cx = 960, cy = 490;
    // ---- the year ring
    const ringA = S.o(0.6, 1.8) * (1 - S.io(tDino - 0.6, tDino + 0.2));
    if (ringA > 0) {
      const R = 300;
      const sweep = S.io(tIf + 0.3, tYear + 0.8);
      ctx.save(); ctx.globalAlpha = ringA * 0.25; ctx.strokeStyle = '#d8d0ff'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke(); ctx.restore();
      const g = ctx.createConicGradient(-PI / 2, cx, cy);
      g.addColorStop(0, '#ff9a6a'); g.addColorStop(0.25, '#c38bff'); g.addColorStop(0.55, '#5fb8ff'); g.addColorStop(0.75, '#2ef2b0'); g.addColorStop(1, '#ffe7b0');
      ctx.save(); ctx.globalAlpha = ringA; ctx.strokeStyle = g; ctx.lineWidth = 14; ctx.lineCap = 'butt'; ctx.shadowColor = '#ffe7b0'; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.arc(cx, cy, R, -PI / 2, -PI / 2 + TAU * sweep); ctx.stroke(); ctx.restore();
      let acc = 0;
      MONTHS.forEach(([en, zh], i) => {
        const a0 = -PI / 2 + acc / 365 * TAU, am = -PI / 2 + (acc + MDAYS[i] / 2) / 365 * TAU;
        glowStroke(ctx, c => { c.moveTo(cx + Math.cos(a0) * (R - 16), cy + Math.sin(a0) * (R - 16)); c.lineTo(cx + Math.cos(a0) * (R + 16), cy + Math.sin(a0) * (R + 16)); }, 'rgba(235,232,255,0.6)', 1.5, 0, ringA);
        text(ctx, en, cx + Math.cos(am) * (R + 52), cy + Math.sin(am) * (R + 52) - 8, { size: 20, font: F.sans, weight: 600, color: 'rgba(235,232,255,0.8)', alpha: ringA, ls: 2 });
        text(ctx, zh, cx + Math.cos(am) * (R + 52), cy + Math.sin(am) * (R + 52) + 16, { size: 16, font: F.zhSans, color: 'rgba(255,217,143,0.75)', alpha: ringA });
        acc += MDAYS[i];
      });
      // markers: the Big Bang (Jan 1), first stars, the Sun (early September), life
      const mark = (day, col, en, zh, tt, inside = true) => {
        const a = S.o(tt - 0.2, tt + 0.5) * ringA;
        if (a <= 0) return;
        const an = -PI / 2 + day / 365 * TAU;
        jewel(ctx, cx + Math.cos(an) * R, cy + Math.sin(an) * R, 9, col, a);
        const lx = cx + Math.cos(an) * (R - 92), ly = cy + Math.sin(an) * (R - 92);
        label2(ctx, en, zh, lx, ly - 8, { size: 22, alpha: a, color: col, font: F.sans, weight: 500 });
      };
      mark(0, C.white, 'Big Bang · Jan 1', '大爆炸 · 1月1日', tIf);
      mark(243.4, C.gold, 'the Sun · Sep 1', '太阳 · 9月1日', tSun);
      mark(272.4, C.teal, 'first life · late Sep', '最早的生命 · 9月底', tSep + 0.2);
      text(ctx, 'The cosmic calendar', cx, cy - 22, { size: 40, font: F.serif, weight: 500, color: C.white, alpha: ringA * S.o(tIf, tIf + 0.6) });
      text(ctx, '宇宙年历 · 1 秒 ≈ 438 年', cx, cy + 24, { size: 22, font: F.zhSans, color: 'rgba(255,217,143,0.85)', alpha: ringA * S.o(tIf + 0.3, tIf + 0.9) });
    }
    // ---- December
    const decA = S.o(tDino - 0.5, tDino + 0.3) * (1 - S.io(tSpec - 0.8, tSpec - 0.25));
    if (decA > 0) {
      const cw = 150, ch = 96, x0 = cx - 3.5 * cw, y0 = 300;
      text(ctx, 'DECEMBER · 十二月', cx, y0 - 50, { size: 30, font: F.sans, weight: 600, color: C.gold2, alpha: decA, ls: 6 });
      const first = 0; // a calendar page laid out from Monday the 1st
      for (let d = 1; d <= 31; d++) {
        const k = d - 1 + first, c = k % 7, r = Math.floor(k / 7);
        const x = x0 + c * cw, y = y0 + r * ch;
        const hi = d === 30 ? S.o(tDec - 0.2, tDec + 0.4) : d === 31 ? 0.35 * S.o(tDec + 0.4, tDec + 1.0) : 0;
        ctx.save(); ctx.globalAlpha = decA * (0.4 + 0.6 * hi);
        ctx.strokeStyle = hi > 0.5 ? C.gold : 'rgba(235,232,255,0.3)'; ctx.lineWidth = hi > 0.5 ? 2.5 : 1;
        ctx.strokeRect(x + 4, y + 4, cw - 8, ch - 8); ctx.restore();
        text(ctx, String(d), x + 20, y + 26, { size: 22, font: F.sans, weight: 500, color: hi > 0.5 ? C.gold2 : 'rgba(235,232,255,0.65)', alpha: decA, align: 'left' });
        if (d === 30 && hi > 0) {
          glowFill(ctx, q => sauropod(q, x + cw / 2 + 4, y + ch / 2 + 8, 14), '#ffb070', 8, decA * hi);
          text(ctx, 'dinosaurs vanish · 恐龙灭绝', x + cw / 2, y + ch + 22, { size: 18, font: F.sans, color: C.gold2, alpha: decA * hi });
        }
      }
    }
    // ---- December 31st: the last hour
    const clkA = S.o(tSpec - 0.3, tSpec + 0.35) * (1 - S.io(tAll - 0.5, tAll + 0.2));
    if (clkA > 0) {
      const R = 250;
      glowStroke(ctx, c => c.arc(cx, cy, R, 0, TAU), 'rgba(235,232,255,0.5)', 2, 8, clkA);
      for (let k = 0; k < 60; k++) {
        const an = -PI / 2 + k / 60 * TAU, l = k % 5 ? 10 : 22;
        glowStroke(ctx, c => { c.moveTo(cx + Math.cos(an) * (R - l), cy + Math.sin(an) * (R - l)); c.lineTo(cx + Math.cos(an) * (R - 2), cy + Math.sin(an) * (R - 2)); }, 'rgba(235,232,255,0.7)', k % 5 ? 1 : 2.5, 0, clkA);
      }
      // humans: the last 11 minutes 26 seconds of the year
      const hm = 685.6 / 3600;
      const wedgeA = S.o(tEleven - 0.3, tMid + 0.4) * clkA;
      ctx.save(); ctx.globalAlpha = wedgeA * 0.55; ctx.fillStyle = C.gold;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R - 30, -PI / 2 - hm * TAU, -PI / 2); ctx.closePath(); ctx.fill(); ctx.restore();
      const mAng = -PI / 2 - hm * TAU * S.io(tEleven - 0.3, tMid + 0.3);
      glowStroke(ctx, c => { c.moveTo(cx, cy); c.lineTo(cx + Math.cos(mAng) * (R - 40), cy + Math.sin(mAng) * (R - 40)); }, C.gold2, 4, 12, clkA);
      glowStroke(ctx, c => { c.moveTo(cx, cy); c.lineTo(cx + Math.cos(-PI / 2 - 0.02) * (R - 110), cy + Math.sin(-PI / 2 - 0.02) * (R - 110)); }, C.white, 6, 8, clkA);
      dot(ctx, cx, cy, 8, C.gold2, 10, clkA);
      text(ctx, 'December 31 · 12月31日', cx, cy - R - 50, { size: 28, font: F.sans, weight: 500, color: C.white, alpha: clkA });
      label2(ctx, 'Homo sapiens · 23:48:34', '智人出现 · 午夜前 11 分钟', cx - R - 40, cy + 40, { size: 26, alpha: wedgeA, color: C.gold2, align: 'right' });
    }
    // ---- the final minute: written history
    const minA = S.o(tAll - 0.4, tAll + 0.3) * (1 - S.io(tLast - 0.2, tNew));
    if (minA > 0) {
      const R = 250;
      glowStroke(ctx, c => c.arc(cx, cy, R, 0, TAU), 'rgba(235,232,255,0.5)', 2, 8, minA);
      for (let k = 0; k < 60; k++) {
        const an = -PI / 2 + k / 60 * TAU, l = k % 5 ? 12 : 24;
        glowStroke(ctx, c => { c.moveTo(cx + Math.cos(an) * (R - l), cy + Math.sin(an) * (R - l)); c.lineTo(cx + Math.cos(an) * (R - 2), cy + Math.sin(an) * (R - 2)); }, 'rgba(235,232,255,0.7)', k % 5 ? 1 : 2.5, 0, minA);
      }
      const wr = 11.9 / 60;
      const grow = S.io(tWritten - 0.3, tTwelve + 0.6);
      ctx.save(); ctx.globalAlpha = minA; ctx.strokeStyle = C.gold; ctx.lineWidth = 22; ctx.shadowColor = C.gold; ctx.shadowBlur = 26;
      ctx.beginPath(); ctx.arc(cx, cy, R - 40, -PI / 2 - wr * TAU * grow, -PI / 2); ctx.stroke(); ctx.restore();
      text(ctx, '23:59:48', cx, cy - 20, { size: 64, font: F.serif, weight: 500, color: C.gold2, alpha: minA * S.o(tTwelve - 0.3, tTwelve + 0.3), glow: 14, glowColor: C.gold });
      text(ctx, 'the final 12 seconds · 最后 12 秒', cx, cy + 40, { size: 22, font: F.sans, color: 'rgba(235,232,255,0.8)', alpha: minA * S.o(tSecs - 0.3, tSecs + 0.3) });
      label2(ctx, 'all of written history', '全部有文字记载的历史', cx + R + 60, cy - 160, { size: 28, alpha: minA * S.o(tWritten - 0.2, tWritten + 0.5), color: C.gold2, align: 'left' });
    }
    const inst = S.fade(tLast - 0.4, tMinds - 0.2, 0.5);
    if (inst > 0) {
      const u = S.p(tLast - 0.4, tMinds);
      const x = lerp(cx, 1340 - HEAD.brain[0] * 460, eio(u)), y = lerp(cy - 210, 520 + HEAD.brain[1] * 460, eio(u));
      starburst(ctx, x, y, 8 + 6 * Math.sin(PI * u), C.gold2, inst, 1);
      halo(ctx, x, y, 300, C.gold, inst * 0.5);
    }
    // ---- a mind looks back at where it came from
    const lbA = S.o(tLast - 0.2, tNew + 0.2) * (1 - S.io(tWe - 0.9, tWe - 0.2));
    if (lbA > 0) {
      const hx = 1340, hy = 520, hs = 460;
      HEAD.draw(ctx, hx, hy, hs, lbA, t, { mirror: true, gather: S.io(tLast - 0.2, tMinds + 0.2), neurons: S.o(tMinds, tLook + 0.5), glow: S.o(tUnder - 0.3, tCame + 0.4) * 0.8 });
      const mem = [
        [tLook - 0.2, (a) => GL.cmb(ctx, { x: 200, y: 250, w: 240, h: 120, alpha: a, time: t })],
        [tLook + 0.1, (a) => starburst(ctx, 580, 250, 10, '#cfe0ff', a, 1)],
        [tLook + 0.4, (a) => GL.earth(ctx, { cx: 300, cy: 520, R: 70, rot: t * 0.2, tilt: 0.4, sun: [-0.7, 0.3, 0.6], time: t, alpha: a })],
        [tLook + 0.7, (a) => drawHelix(ctx, { x0: 470, x1: 760, cy: 520, amp: 40, pitch: 160, phase: t, a, letters: 0, width: 4, step: 18 })],
        [tUnder - 0.2, (a) => clayTablet(ctx, 300, 760, 150, 110, a, t, 1)],
        [tUnder + 0.1, (a) => { ctx.save(); ctx.translate(560, 760); ctx.scale(0.5, 0.5); ctx.translate(-960, -500); drawNet(ctx, t, a, { learn: 1 }); ctx.restore(); }],
      ];
      const ex = hx - HEAD.eye[0] * hs, ey = hy + HEAD.eye[1] * hs;
      mem.forEach(([tt, fn], i) => {
        const a = S.o(tt - 0.2, tt + 0.5) * lbA;
        if (a <= 0) return;
        fn(a * 0.9);
      });
      const la = S.o(tLook - 0.2, tLook + 0.6) * lbA;
      lighter(ctx, () => { for (let k = 0; k < 30; k++) { const u = mod(t * 0.3 + k / 30, 1); const tx = [320, 580, 300, 615, 300, 560][k % 6], ty = [310, 250, 520, 520, 760, 760][k % 6]; spark(ctx, lerp(ex - 20, tx, u), lerp(ey, ty, u), 4, '#ffe7b0', la * Math.sin(PI * u) * 0.7); } });
    }
    // ---- stardust that learned to think, passing it on
    const chainA = S.o(tWe - 0.3, tWe + 0.5) * (1 - S.io(tUni - 0.3, tUni + 0.6));
    const galA = S.o(tUni - 0.4, tUni + 1.2);
    if (chainA > 0) {
      const n = 5, xs = i => 260 + i * 350, hy = 560, hs = i => i === 0 ? 300 : 230;
      for (let i = 0; i < n; i++) {
        const appear = i === 0 ? 1 : S.o(tPass - 0.6 + i * 0.35, tPass - 0.1 + i * 0.35);
        const lit = i === 0 ? S.o(tStar - 0.2, tThink + 0.3) : S.o(tPass + i * 0.35, tPass + 0.4 + i * 0.35);
        HEAD.draw(ctx, xs(i), hy + (i ? 30 : 0), hs(i), chainA * appear * (i ? 0.85 : 1), t + i * 2, { neurons: 0.3 + 0.7 * lit, glow: lit * 0.9, color: i % 2 ? '#cfe4ff' : '#ffe2b0' });
      }
      const u = clamp((t - tPass + 0.3) / (n * 0.35 + 0.3));
      if (u > 0 && u < 1) {
        const seg = u * (n - 1), i = Math.floor(seg), f = seg - i;
        const ax = xs(i) + HEAD.brain[0] * hs(i), ay = hy + (i ? 30 : 0) + HEAD.brain[1] * hs(i);
        const bx = xs(i + 1) + HEAD.brain[0] * hs(i + 1), by = hy + 30 + HEAD.brain[1] * hs(i + 1);
        starburst(ctx, lerp(ax, bx, f), lerp(ay, by, f) - 120 * Math.sin(PI * f), 6, C.gold2, chainA, 0.6);
      }
    }
    // ---- the universe understands itself a little better: a galaxy, then the title
    if (galA > 0) {
      const zoom = S.io(tUni - 0.4, tBetter + 2.5);
      drawGalaxy(ctx, cx, 470, lerp(120, 620, zoom), t * 0.12, galA * (1 - 0.55 * S.io(tBetter + 1.2, tBetter + 3.0)));
      const ta = S.o(tBetter + 1.0, tBetter + 2.4);
      drawTitle(ctx, cx, 450, ta, t, S.p(tBetter + 1.0, tBetter + 3.6), { size: 96 });
      const cr = S.o(tBetter + 2.6, tBetter + 3.4);
      if (cr > 0) {
        text(ctx, 'Narration: neural text-to-speech  ·  Music: an original score generated in code  ·  Visuals: generated in code', cx, 790, { size: 20, font: F.sans, weight: 300, color: 'rgba(240,235,255,0.72)', alpha: cr, ls: 0.6 });
        text(ctx, '旁白：神经网络语音合成  ·  音乐：代码生成的原创配乐  ·  画面：代码生成', cx, 826, { size: 18, font: F.zhSans, color: 'rgba(255,217,143,0.68)', alpha: cr, ls: 1 });
      }
    }
  },
};

// ================================================================== END CARD
SCENES.end = {
  stars(S) { return 1; },
  draw(ctx, S) {
    const t = S.t, L = (i, w, k) => S.w(i, w, k);
    const tCreated = L(0, 'created'), tUio = L(0, 'uio'), tClaude = L(0, 'claude');
    const tEnj = L(1, 'enjoyed'), tSub = L(1, 'subscribing');
    drawGalaxy(ctx, 960, 470, 620, (t + S.start) * 0.12, 0.45);
    const a1 = S.o(0.1, 0.9);
    text(ctx, 'CREATED BY · 创作', 960, 330, { size: 20, font: F.sans, weight: 600, color: C.gold, alpha: a1, ls: 6 });
    const nf = { size: 92, font: F.serif, weight: 500 }, af = { size: 62, font: F.serif, italic: true };
    const w1 = measure(ctx, 'Uio', nf), w2 = measure(ctx, ' & ', af), w3 = measure(ctx, 'Claude', nf);
    const x0n = 960 - (w1 + w2 + w3) / 2;
    text(ctx, 'Uio', x0n, 420, { ...nf, align: 'left', color: '#fbf6ea', alpha: S.o(tUio - 0.3, tUio + 0.4), glow: 22, glowColor: C.gold });
    text(ctx, '&', x0n + w1 + w2 / 2, 424, { ...af, color: C.gold2, alpha: S.o(tUio, tClaude) });
    text(ctx, 'Claude', x0n + w1 + w2, 420, { ...nf, align: 'left', color: '#fbf6ea', alpha: S.o(tClaude - 0.3, tClaude + 0.4), glow: 22, glowColor: C.gold });
    text(ctx, '由 Uio 与 Claude 创作', 960, 500, { size: 26, font: F.zhSerif, color: C.gold2, alpha: S.o(tClaude, tClaude + 0.6) });
    // subscribe
    const sA = S.o(tEnj - 0.3, tEnj + 0.4);
    if (sA > 0) {
      const bw = 470, bh = 84, bx = 960 - bw / 2, by = 620;
      const press = S.p(tSub - 0.1, tSub + 0.15) * (1 - S.p(tSub + 0.15, tSub + 0.45));
      const on = S.o(tSub, tSub + 0.3);
      ctx.save(); ctx.globalAlpha = sA;
      ctx.translate(960, by + bh / 2); ctx.scale(1 - 0.05 * press, 1 - 0.05 * press); ctx.translate(-960, -(by + bh / 2));
      ctx.shadowColor = C.gold; ctx.shadowBlur = 30 + 30 * on;
      const g = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
      g.addColorStop(0, mixHex('#3a2c5a', '#ffb347', on)); g.addColorStop(1, mixHex('#24204a', '#ff7a59', on));
      ctx.fillStyle = g; ctx.beginPath(); roundRect(ctx, bx, by, bw, bh, bh / 2); ctx.fill();
      ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,231,176,0.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); roundRect(ctx, bx, by, bw, bh, bh / 2); ctx.stroke();
      ctx.restore();
      // a little bell
      const bxl = bx + 58, byl = by + bh / 2, ring = Math.sin(t * 18) * 0.25 * on * Math.exp(-(t - tSub) * 1.5);
      ctx.save(); ctx.globalAlpha = sA; ctx.translate(bxl, byl - 4); ctx.rotate(ring);
      ctx.fillStyle = '#fff3dc'; ctx.beginPath(); ctx.moveTo(-14, 10); ctx.quadraticCurveTo(-14, -16, 0, -16); ctx.quadraticCurveTo(14, -16, 14, 10); ctx.lineTo(18, 14); ctx.lineTo(-18, 14); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 18, 4, 0, TAU); ctx.fill(); ctx.restore();
      text(ctx, on > 0.5 ? 'Subscribed · 已订阅' : 'Subscribe · 订阅', 960 + 28, by + bh / 2 + 1, { size: 32, font: F.sans, weight: 600, color: '#fff8ea', alpha: sA });
      text(ctx, 'Thank you for watching · 感谢观看', 960, 790, { size: 22, font: F.sans, weight: 300, color: 'rgba(240,235,255,0.75)', alpha: S.o(tSub + 0.4, tSub + 1.2), ls: 1 });
    }
  },
};
