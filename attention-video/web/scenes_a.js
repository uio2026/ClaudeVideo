/* Opening and chapters I-III: the paper, the problem with recurrence, tokens to vectors, scaled dot-product attention.
   Every number of the worked example is read from EX (web/example.js); none is typed here. */
'use strict';
const R = String.raw;
const TOK = EX.tokens;

// ------------------------------------------------------------------ small shared pieces
function chip(ctx, s, x, y, col, a = 1, o = {}) {
  if (a <= 0.002) return 0;
  const fs = o.size || 30, w = measure(ctx, s, { size: fs, font: F.serif, weight: 600, italic: true }) + 40, h = o.h || 54;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = hexA(col, o.fill ?? 0.16); ctx.beginPath(); roundRect(ctx, x - w / 2, y - h / 2, w, h, 12); ctx.fill();
  ctx.strokeStyle = hexA(col, 0.85); ctx.lineWidth = 1.6; if (o.glow) { ctx.shadowColor = col; ctx.shadowBlur = o.glow; } ctx.stroke();
  ctx.restore();
  text(ctx, s, x, y + 1, { size: fs, font: F.serif, weight: 600, italic: true, color: o.color || C.white, alpha: a });
  return w;
}
function chips(ctx, words, cx, y, col, a, o = {}) {
  const gap = o.gap ?? 22, ws = words.map(s => measure(ctx, s, { size: o.size || 30, font: F.serif, weight: 600, italic: true }) + 40);
  let x = cx - (ws.reduce((p, q) => p + q, 0) + gap * (words.length - 1)) / 2;
  const at = [];
  words.forEach((s, i) => { const xc = x + ws[i] / 2; at.push(xc); chip(ctx, s, xc, y, col, a * (o.each ? o.each(i) : 1), o); x += ws[i] + gap; });
  return at;
}
function note(ctx, s, zh, x, y, a, o = {}) {
  text(ctx, s, x, y, { size: o.size || 26, font: F.sans, weight: 500, color: o.color || 'rgba(240,238,255,0.92)', align: o.align || 'center', alpha: a });
  if (zh) text(ctx, zh, x, y + (o.size || 26) + 8, { size: (o.size || 26) - 4, font: F.zhSans, weight: 400, color: 'rgba(255,217,143,0.85)', align: o.align || 'center', alpha: a });
}
const lerp2 = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];

// labels for grids (KaTeX, one id per use)
defs([
  ['L-X', R`X`, 40, KC.x], ['L-X2', R`X`, 40, KC.x], ['L-WQ', R`W_Q`, 40, KC.w], ['L-WK', R`W_K`, 40, KC.w], ['L-WV', R`W_V`, 40, KC.w],
  ['L-Q', R`Q`, 40, KC.q], ['L-Q2', R`Q`, 40, KC.q], ['L-K', R`K`, 40, KC.k], ['L-V', R`V`, 40, KC.v], ['L-V2', R`V`, 40, KC.v],
  ['L-KT', R`K^{\top}`, 40, KC.k], ['L-S', R`QK^{\top}`, 40, KC.s], ['L-Ss', R`QK^{\top}/\sqrt{d_k}`, 40, KC.s],
  ['L-A', R`\mathrm{softmax}\!\left(QK^{\top}/\sqrt{d_k}\right)`, 36, KC.a], ['L-A2', R`\text{weights}`, 36, KC.a],
  ['L-O', R`\text{output}`, 36, KC.o], ['L-O2', R`\text{output}`, 36, KC.o],
]);

// ================================================================== opening
const AUTHORS = [['Ashish', 'Vaswani'], ['Noam', 'Shazeer'], ['Niki', 'Parmar'], ['Jakob', 'Uszkoreit'],
  ['Llion', 'Jones'], ['Aidan N.', 'Gomez'], ['Łukasz', 'Kaiser'], ['Illia', 'Polosukhin']];
const SHAPES = [['tokens', '[n]', KC.x], ['embeddings', '[n × 512]', KC.x], ['8 heads', '8 × [n × 64]', KC.q],
  ['feed-forward', '[n × 2048]', '#3ab4ff'], ['encoder output', '[n × 512]', KC.o], ['next-token scores', '[m × 37,000]', KC.a]];
SCENES.opening = {
  draw(ctx, S) {
    const t = S.t;
    // date, title, authors
    const ta = vis(S, 0, 2, 1.0);
    text(ctx, 'JUNE 2017  ·  2017 年 6 月', W / 2, 250, { size: 22, font: F.sans, weight: 600, color: C.gold, ls: 6, alpha: ta * vis(S, [0, 'june']) });
    // fifteen pages, fanned
    const pa = ta * vis(S, [0, 'fifteen']) * (1 - vis(S, 1, null));
    if (pa > 0.002) for (let k = 14; k >= 0; k--) {
      const sp = eout((t - S.w(0, 'fifteen')) / 1.6);
      ctx.save(); ctx.globalAlpha *= pa * (0.25 + 0.75 * (k === 0)); ctx.translate(W / 2 + (k - 7) * 30 * sp, 600); ctx.rotate((k - 7) * 0.03 * sp);
      ctx.fillStyle = k === 0 ? 'rgba(245,243,255,0.95)' : 'rgba(220,218,240,0.35)'; ctx.fillRect(-46, -60, 92, 120);
      if (k === 0) { ctx.fillStyle = 'rgba(30,28,50,0.55)'; for (let r = 0; r < 9; r++) ctx.fillRect(-32, -42 + r * 10, r === 0 ? 64 : 64 - (r % 3) * 9, 3); }
      ctx.restore();
    }
    const tt = vis(S, [0, 'attention'], 2, 0.8);
    text(ctx, 'Attention Is All You Need', W / 2, 360, { size: 92, font: F.serif, weight: 500, color: C.white, alpha: tt, glow: 22, glowColor: hexA(C.gold, 0.4) });
    // the eight authors, typeset (equal contribution, random order)
    const aa = vis(S, [0, 'eight'], 2);
    AUTHORS.forEach(([f, l], i) => {
      const col = i % 4, row = Math.floor(i / 4), x = W / 2 + (col - 1.5) * 330, y = 760 + row * 52;
      const a = aa * sstep(S.w(0, 'eight') + i * 0.12, S.w(0, 'eight') + i * 0.12 + 0.6, t);
      text(ctx, `${f} ${l}`, x, y, { size: 30, font: F.serif, weight: 500, color: 'rgba(240,238,255,0.92)', alpha: a });
    });
    text(ctx, 'equal contribution · listing order is random   ·   同等贡献 · 排名随机', W / 2, 870, { size: 18, font: F.sans, color: 'rgba(220,218,245,0.6)', alpha: aa * 0.9 });
    // every number checked
    const ca = vis(S, 1, 2);
    if (ca > 0.002) {
      pill(ctx, W / 2, 560, 'every number checked against the paper', '每个数字都对照论文核查过', C.teal, ca, { size: 30 });
      ['512', '8 × 64', '2048', '28.4', '41.8', '4000'].forEach((s, i) => text(ctx, s, W / 2 + (i - 2.5) * 190, 680, { size: 30, font: MONO, color: C.gold2, alpha: ca * sstep(S.s(1) + 1 + i * 0.4, S.s(1) + 1.6 + i * 0.4, t) }));
    }
    // the Transformer, and the shapes we will follow
    const aA = vis(S, 2, null, 0.9) * (1 - sstep(S.e(6) + 0.3, S.e(6) + 1.3, t));
    const slide = eio((t - S.s(4)) / 1.6);
    const ax = lerp(W / 2 - 290, 330, slide);
    ARCH.draw(ctx, ax, 120, 0.72, { built: 'all', a: aA, zh: true, lit: t > S.s(3) && t < S.s(4) ? ['dec-mmha', 'dec-ff', 'linear', 'softmax'] : t > S.s(6) ? ARCH.IDS : [] });
    text(ctx, 'the Transformer', ax + 274, 76, { size: 34, font: F.serif, italic: true, weight: 500, color: C.gold2, alpha: aA * (1 - slide) });
    SHAPES.forEach(([en, sh, col], i) => {
      const a = vis(S, [4, 'shape'], 5) * sstep(S.w(4, 'shape') + i * 0.55, S.w(4, 'shape') + i * 0.55 + 0.5, t);
      const y = 210 + i * 104;
      text(ctx, en, 1000, y, { size: 26, font: F.sans, weight: 500, color: 'rgba(235,232,255,0.85)', align: 'left', alpha: a });
      text(ctx, sh, 1640, y, { size: 30, font: MONO, color: col, align: 'right', alpha: a });
      if (i < SHAPES.length - 1) arrow(ctx, 1320, y + 24, 1320, y + 78, 'rgba(220,218,255,0.5)', a * 0.8, 1, 1.6);
    });
    // a taste of the worked example and the tables
    const ea = vis(S, [5, 'compute'], 6);
    if (ea > 0.002) grid(ctx, EX.A, 1080, 260, { kind: 'a', cell: 50, alpha: ea * (1 - vis(S, [5, 'read'], null)), rows: TOK.en, cols: TOK.en, size: 17 });
    paperFig(ctx, 'table2', { u: 0.5, v: 0.5, z: 1 }, vis(S, [5, 'read'], 6), { box: { x: 960, y: 250, w: 760, h: 420 } });
    // the film's title
    const fa = vis(S, [6, 'memory', 0, 0.8], null, 1.0);
    text(ctx, 'Attention Is All You Need, Explained', W / 2, 400, { size: 70, font: F.serif, weight: 500, color: C.white, alpha: fa, glow: 18, glowColor: hexA(C.gold, 0.4) });
    text(ctx, '《Attention Is All You Need》详解', W / 2, 492, { size: 46, font: F.zhSerif, weight: 500, color: C.gold2, alpha: fa });
    text(ctx, 'The Transformer, layer by layer  ·  逐层拆解 Transformer', W / 2, 580, { size: 26, font: F.sans, weight: 400, color: 'rgba(235,232,255,0.8)', ls: 1, alpha: fa });
  },
};

// ================================================================== I · the problem
defs([
  ['p-rnn', R`h_t = f\left(h_{t-1},\; x_t\right)`, 52, C.white],
  ['p-quote', R`\textit{“\dots dispensing with recurrence and convolutions entirely.”}`, 36, C.gold2],
]);
function rnnChain(ctx, S, n, x0, y, gapx, o) {
  // n cells h1..hn; o.lit(i) 0..1; o.links alpha; o.tokens; o.drop (0..1 links fall away)
  for (let i = 0; i < n; i++) {
    const x = x0 + i * gapx, L = o.lit ? o.lit(i) : 0;
    if (i < n - 1) {
      const la = o.a * (1 - (o.drop || 0));
      const dy = (o.drop || 0) * 160 * (0.6 + 0.4 * ((i * 7) % 3) / 2);
      if (la > 0.002) arrow(ctx, x + 46, y + dy, x + gapx - 46, y + dy, hexA(C.coral, 0.9), la, 1, 2.4);
    }
    glowFill(ctx, c => roundRect(c, x - 40, y - 40, 80, 80, 14), hexA(C.coral, 0.12 + 0.6 * L), L * 24, o.a);
    glowStroke(ctx, c => roundRect(c, x - 40, y - 40, 80, 80, 14), hexA(C.coral, 0.8), 1.6, 0, o.a);
    text(ctx, `h${'₁₂₃₄₅₆₇₈₉'[i] || ''}`, x, y + 2, { size: 30, font: F.sans, weight: 500, color: C.white, alpha: o.a });
    if (o.tokens) {
      text(ctx, o.tokens[i], x, y + 118, { size: 28, font: F.serif, italic: true, weight: 600, color: C.gold2, alpha: o.a });
      arrow(ctx, x, y + 96, x, y + 46, 'rgba(230,228,250,0.55)', o.a, 1, 1.6);
    }
  }
}
SCENES.problem = {
  draw(ctx, S) {
    const t = S.t;
    // translation: a sequence in, a sequence out
    const a0 = vis(S, 0, 1);
    chips(ctx, TOK.en, 560, 420, C.azure, a0);
    arrow(ctx, 860, 420, 1060, 420, C.gold, a0, eout((t - S.w(0, 'goes')) / 0.8), 2.6);
    chips(ctx, TOK.de, 1380, 420, C.teal, a0 * vis(S, [0, 'comes']));
    note(ctx, 'English → German', '英语 → 德语', 960, 560, a0 * 0.85);
    // the recurrent chain: one step at a time
    const ca = vis(S, 1, 5);
    const step = Math.floor((t - S.w(1, 'reads')) / 1.1);
    rnnChain(ctx, S, 4, 600, 450, 240, { a: ca, tokens: TOK.en, lit: i => (t > S.w(1, 'reads') ? (mod(step, 5) === i ? 1 : 0.1) : 0.1) });
    show(S, 'p-rnn', 960, 270, [2, 'hidden'], 5);
    // waiting in line
    const wa = vis(S, 3, 4);
    if (wa > 0.002) {
      text(ctx, 'step t must wait for step t − 1   ·   第 t 步必须等待第 t − 1 步', 960, 680, { size: 26, font: F.sans, weight: 500, color: C.coral, alpha: wa });
      text(ctx, 'sequential steps: n', 960, 730, { size: 26, font: MONO, color: 'rgba(235,232,255,0.8)', alpha: wa * vis(S, [3, 'parallel']) });
    }
    // GPUs: thousands of cores, waiting
    const ga = vis(S, 4, 5);
    if (ga > 0.002) {
      const k = Math.floor((t - S.s(4)) * 1.6);
      for (let r = 0; r < 6; r++) for (let c = 0; c < 24; c++) {
        const on = (r * 24 + c) === mod(k, 144);
        glowFill(ctx, cc => cc.rect(672 + c * 24, 700 + r * 24, 18, 18), on ? C.gold : 'rgba(150,150,190,0.25)', on ? 14 : 0, ga);
      }
      text(ctx, 'GPU cores, waiting in line   ·   GPU 核心在排队', 960, 672, { size: 22, font: F.sans, color: 'rgba(235,232,255,0.75)', alpha: ga });
    }
    // long paths
    const la = vis(S, 5, 7);
    if (la > 0.002) {
      const n = 9, x0 = 200, gx = 190, y = 470, p = clamp((t - S.w(5, 'signal')) / 3.2);
      for (let i = 0; i < n; i++) {
        const x = x0 + i * gx, lit = p * (n - 1) >= (n - 1 - i) ? 1 : 0;
        if (i < n - 1) arrow(ctx, x + 32, y, x + gx - 32, y, hexA(C.coral, 0.4 + 0.5 * lit), la, 1, 2);
        glowFill(ctx, c => roundRect(c, x - 28, y - 28, 56, 56, 10), hexA(C.coral, 0.12 + 0.5 * lit), lit * 16, la);
      }
      const px = x0 + (n - 1) * gx * (1 - p);
      dot(ctx, px, y - 60, 9, C.gold, 18, la * (p > 0 && p < 1 ? 1 : 0));
      text(ctx, 'first word', x0, y + 70, { size: 22, font: F.sans, color: C.gold2, alpha: la });
      text(ctx, 'last word', x0 + (n - 1) * gx, y + 70, { size: 22, font: F.sans, color: C.gold2, alpha: la });
      text(ctx, 'path length grows with n   ·   路径长度随 n 增长', 960, 640, { size: 26, font: F.sans, weight: 500, color: C.coral, alpha: la * vis(S, 6) });
    }
    // attention, 2014: the decoder looks back at every input word
    const ba = vis(S, 7, 10);
    const drop = sstep(S.w(9, 'throw'), S.w(9, 'throw') + 1.6, t);
    if (ba > 0.002) {
      const xs = [0, 1, 2, 3].map(i => 600 + i * 240), y = 560, dx = 1380, dyy = 280;
      const wts = [0.12, 0.62, 0.18, 0.08];
      const pa = vis(S, [7, 'look'], null);
      xs.forEach((x, i) => glowStroke(ctx, c => { c.moveTo(dx, dyy + 40); c.quadraticCurveTo((dx + x) / 2, dyy - 60, x, y - 44); }, C.gold, 1 + 9 * wts[i], 12, ba * pa));
      glowFill(ctx, c => roundRect(c, dx - 60, dyy - 40, 120, 80, 14), hexA(C.teal, 0.35), 14, ba * pa);
      text(ctx, 'decoder', dx, dyy, { size: 26, font: F.sans, weight: 600, color: C.white, alpha: ba * pa });
      rnnChain(ctx, S, 4, 600, y, 240, { a: ba * (1 - vis(S, 10, null)), tokens: TOK.en, drop, lit: () => 0.15 });
      text(ctx, 'Bahdanau, Cho & Bengio, 2014', 960, 200, { size: 28, font: F.serif, italic: true, color: C.gold2, alpha: ba * vis(S, [7, 'bahdanau'], 8) });
      text(ctx, 'attention on top of recurrence   ·   注意力仍建在循环之上', 960, 780, { size: 26, font: F.sans, weight: 500, color: C.coral, alpha: ba * vis(S, 8, 9) });
      text(ctx, 'keep the attention · drop the recurrence   ·   保留注意力，扔掉循环', 960, 780, { size: 26, font: F.sans, weight: 500, color: C.teal, alpha: ba * vis(S, 9, 10) });
    }
    // self-attention: every word sees every word, at once
    const sa = vis(S, 10, null);
    if (sa > 0.002) {
      const pts = [0, 1, 2, 3].map(i => [600 + i * 240, 520]);
      for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
        const [x1, y1] = pts[i], [x2, y2] = pts[j];
        glowStroke(ctx, c => { c.moveTo(x1, y1 - 40); c.quadraticCurveTo((x1 + x2) / 2, y1 - 120 - 50 * (j - i), x2, y2 - 40); }, C.gold, 2, 10, sa * 0.85);
      }
      pts.forEach(([x, y], i) => { chip(ctx, TOK.en[i], x, y, C.azure, sa); });
      show(S, 'p-quote', 960, 720, [10, 'words'], null);
      text(ctx, '— Vaswani et al., 2017', 1300, 780, { size: 22, font: F.sans, color: 'rgba(235,232,255,0.7)', alpha: sa * vis(S, [10, 'words']) });
    }
  },
};

// ================================================================== II · tokens to vectors
defs([
  ['t-dm', R`d_{\text{model}} = 512`, 44, C.white],
  ['t-scale', R`\times\sqrt{512}\;\approx\;22.6`, 46, C.gold2],
]);
const strip = (seed, n = 32) => { const r = mulberry(seed); return Array.from({ length: n }, () => gauss(r)); };
const VEC_CAT = strip(7), VEC_DOG = VEC_CAT.map((v, i) => v * 0.8 + 0.45 * strip(99)[i]), VEC_SAT = strip(31);
function vecStrip(ctx, v, x, y, cw, a, col) {
  v.forEach((q, i) => { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = hexA(q < 0 ? '#3ab4ff' : '#ffb347', clamp(Math.abs(q) / 2) * 0.85 + 0.08); ctx.fillRect(x + i * cw, y, cw - 2, 34); ctx.restore(); });
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = hexA(col, 0.7); ctx.lineWidth = 1.2; ctx.strokeRect(x - 2, y - 2, v.length * cw + 2, 38); ctx.restore();
}
SCENES.tokens = {
  draw(ctx, S) {
    const t = S.t;
    const a0 = vis(S, 0, 2);
    text(ctx, 'the cat sat down', 960, 330, { size: 64, font: F.serif, italic: true, weight: 500, color: C.white, alpha: a0 });
    // byte-pair encoding
    const ba = vis(S, 1, 2);
    chips(ctx, TOK.en, 760, 500, C.azure, ba, { each: i => sstep(S.w(1, 'common') + i * 0.15, S.w(1, 'common') + i * 0.15 + 0.4, t) });
    const ra = ba * vis(S, [1, 'rare']);
    text(ctx, 'embeddings', 1430, 440, { size: 34, font: F.serif, italic: true, color: C.white, alpha: ra * (1 - sstep(S.w(1, 'split'), S.w(1, 'split') + 0.6, t)) });
    chips(ctx, ['embed', '##dings'], 1430, 500, C.violet, ra * sstep(S.w(1, 'split'), S.w(1, 'split') + 0.6, t), { size: 26 });
    text(ctx, 'rare word → pieces (illustrative)', 1430, 580, { size: 20, font: F.sans, color: 'rgba(235,232,255,0.65)', alpha: ra });
    // the vocabulary and the embedding table
    const va = vis(S, 2, 6);
    if (va > 0.002) {
      const words = ['the', 'cat', 'sat', 'down', 'die', 'Katze', 'setzte', 'sich', 'embed', '##dings', '…'];
      words.forEach((w, i) => text(ctx, w, 360, 250 + i * 46, { size: 26, font: F.serif, italic: true, color: i < 4 ? C.gold2 : 'rgba(235,232,255,0.7)', alpha: va * sstep(S.s(2) + i * 0.08, S.s(2) + i * 0.08 + 0.4, t) }));
      text(ctx, '≈ 37,000 tokens', 360, 790, { size: 28, font: MONO, color: C.gold, alpha: va });
      text(ctx, 'shared vocabulary · 共享词表', 360, 830, { size: 20, font: F.sans, color: 'rgba(235,232,255,0.7)', alpha: va });
    }
    const ea = vis(S, 3, 9);
    const hi = vis(S, [4, 'looking'], 6);
    if (ea > 0.002) {
      const x = 620, y = 230, w = 420, h = 580;
      ctx.save(); ctx.globalAlpha *= ea;
      ctx.fillStyle = hexA(KC.x, 0.1); ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = hexA(KC.x, 0.8); ctx.lineWidth = 1.6; ctx.strokeRect(x, y, w, h);
      ctx.strokeStyle = hexA(KC.x, 0.12); ctx.lineWidth = 1; for (let k = 1; k < 29; k++) { ctx.beginPath(); ctx.moveTo(x, y + k * 20); ctx.lineTo(x + w, y + k * 20); ctx.stroke(); }
      ctx.restore();
      text(ctx, 'embedding table', x + w / 2, y - 30, { size: 26, font: F.sans, weight: 600, color: KC.x, alpha: ea });
      text(ctx, '[37,000 × 512]', x + w / 2, y + h + 28, { size: 22, font: MONO, color: 'rgba(235,232,255,0.8)', alpha: ea });
      // looking up "cat"
      glowStroke(ctx, c => c.rect(x - 4, y + 40 - 4, w + 8, 28), C.gold, 2.4, 14, ea * hi);
      arrow(ctx, 400, 296, x - 12, y + 54, C.gold, ea * hi, eout((t - S.w(4, 'looking')) / 0.7), 2);
      vecStrip(ctx, VEC_CAT, 1120, 300, 18, ea * hi, C.gold);
      text(ctx, 'cat', 1100, 318, { size: 28, font: F.serif, italic: true, color: C.gold2, align: 'right', alpha: ea * hi });
      show(S, 't-dm', 1410, 400, [4, 'calls'], 6);
      // similar words, similar rows
      const sa = vis(S, 5, 6);
      vecStrip(ctx, VEC_DOG, 1120, 480, 18, ea * sa, C.gold);
      text(ctx, 'dog', 1100, 498, { size: 28, font: F.serif, italic: true, color: C.gold2, align: 'right', alpha: ea * sa });
      vecStrip(ctx, VEC_SAT, 1120, 560, 18, ea * sa * vis(S, [5, 'similar', 1]), C.gold);
      text(ctx, 'sat', 1100, 578, { size: 28, font: F.serif, italic: true, color: C.gold2, align: 'right', alpha: ea * sa * vis(S, [5, 'similar', 1]) });
      note(ctx, 'learned: similar use → similar rows', '学习得到：用法相近 → 行相近', 1410, 660, ea * sa, { size: 22 });
    }
    // stacking into X [n x 512]
    const xa = vis(S, 6, 9);
    if (xa > 0.002) {
      const p = eio((t - S.s(6)) / 1.6);
      TOK.en.forEach((w, i) => {
        const y = lerp(260 + i * 90, 300 + i * 40, p);
        vecStrip(ctx, strip(11 + i * 5), 1180, y, 18, xa, KC.x);
        text(ctx, w, 1160, y + 18, { size: 26, font: F.serif, italic: true, color: C.gold2, align: 'right', alpha: xa });
      });
      text(ctx, 'X', 1468, 250, { size: 40, font: F.math, italic: true, color: KC.x, alpha: xa * p });
      text(ctx, '[n × 512]', 1468, 500, { size: 28, font: MONO, color: 'rgba(235,232,255,0.85)', alpha: xa * p });
      show(S, 't-scale', 1468, 590, [7, 'multiplied'], 8);
      const ra2 = vis(S, 8, 9);
      arrow(ctx, 1070, 300, 1070, 460, C.gold, xa * ra2, 1, 2); text(ctx, 'positions', 1080, 490, { size: 20, font: F.sans, color: C.gold2, align: 'right', alpha: xa * ra2 });
      arrow(ctx, 1180, 480, 1740, 480, C.gold, xa * ra2, 1, 2); text(ctx, 'features (512)', 1740, 510, { size: 20, font: F.sans, color: C.gold2, align: 'right', alpha: xa * ra2 });
      text(ctx, 'rows = positions · columns = features   ·   行是位置，列是特征', 1180, 650, { size: 22, font: F.sans, color: 'rgba(235,232,255,0.8)', align: 'left', alpha: xa * ra2 });
    }
    // the running example, and shrinking to 4
    const rx = vis(S, 9, [10, 'shrink']);
    chips(ctx, TOK.en, 960, 400, C.azure, rx);
    arrow(ctx, 960, 450, 960, 540, C.gold, rx * vis(S, [9, 'german']), 1, 2.4);
    chips(ctx, TOK.de, 960, 590, C.teal, rx * vis(S, [9, 'german']));
    const ga = vis(S, 10, null);
    if (ga > 0.002) {
      grid(ctx, EX.X, 760, 330, { kind: 'x', labelTex: 'L-X', shape: '[4 × 4]   toy', cell: 62, rows: TOK.en, alpha: ga * sstep(S.w(10, 'shrink'), S.w(10, 'shrink') + 0.8, t) });
      slab(ctx, 1200, 360, 380, 190, { kind: 'x', shape: '[n × 512]   real', alpha: ga * vis(S, [11, 'real']) });
      text(ctx, 'same operations, only wider · 运算相同，只是更宽', 1390, 650, { size: 22, font: F.sans, color: 'rgba(235,232,255,0.8)', alpha: ga * vis(S, [11, 'wider']) });
    }
  },
};

// ================================================================== III · scaled dot-product attention
defs([
  ['a-q', R`Q = X\,W_Q`, 46, KC.q], ['a-k', R`K = X\,W_K`, 46, KC.k], ['a-v', R`V = X\,W_V`, 46, KC.v],
  ['a-div', R`\div\sqrt{d_k} \;=\; \div\,2`, 44, C.gold2],
  ['a-eq1', R`\mathrm{Attention}(Q,K,V) = \mathrm{softmax}\!\left(\frac{QK^{\top}}{\sqrt{d_k}}\right)V`, 58, C.white],
  ['a-why', R`\text{why}\;\;\div\sqrt{d_k}\;?`, 64, C.gold2],
  ['a-dot', R`q\cdot k=\sum_{i=1}^{d_k} q_i k_i`, 50, C.white],
  ['a-var', R`\mathbb{E}[q\cdot k]=0,\qquad \mathrm{Var}[q\cdot k]=d_k`, 44, C.white],
  ['a-64', R`d_k = 64\;\Rightarrow\;\sigma = \sqrt{64} = 8`, 44, C.gold2],
  ['a-foot', R`\text{footnote 4:}\;\; q\cdot k \text{ has mean } 0 \text{ and variance } d_k`, 30, C.gold2],
]);
const SOFT = r => { const m = Math.max(...r); const e = r.map(v => Math.exp(v - m)); const s = e.reduce((a, b) => a + b, 0); return e.map(v => v / s); };
const KT = EX.K[0].map((_, j) => EX.K.map(r => r[j]));
const READ = [[0, 1, [10, 'word']], [1, 2, [10, 'cat', 1]], [2, 1, [10, 'sat', 1]], [3, 2, [10, 'down']]];
SCENES.attention = {
  draw(ctx, S) {
    const t = S.t;
    // where we are
    ARCH.draw(ctx, 1100, 150, 0.62, { built: { 'in-emb': 1, 'in-pe': 1, 'enc-mha': 1, 'enc-an1': 0.25, 'enc-ff': 0.25, 'enc-an2': 0.25 }, lit: ['enc-mha'], a: vis(S, 0, 1) });
    text(ctx, 'self-attention', 820, 560, { size: 36, font: F.serif, italic: true, color: C.gold2, alpha: vis(S, 0, 1) });
    // a soft dictionary lookup
    const da = vis(S, 1, 3);
    if (da > 0.002) {
      chip(ctx, 'query  ·  查询', 420, 470, KC.q, da * vis(S, [1, 'query']), { size: 28 });
      const keys = ['key · 键', 'key · 键', 'key · 键', 'key · 键'], wts = [0.1, 0.65, 0.2, 0.05];
      keys.forEach((k, i) => {
        const y = 300 + i * 110, a = da * vis(S, [1, 'key']);
        chip(ctx, k, 960, y, KC.k, a, { size: 24 });
        chip(ctx, 'value · 值', 1260, y, KC.v, da * vis(S, [1, 'value']), { size: 24 });
        const m = vis(S, 2) * da;
        glowStroke(ctx, c => { c.moveTo(540, 470); c.bezierCurveTo(700, 470, 760, y, 880, y); }, C.gold, 1 + 10 * wts[i], 10, m);
        text(ctx, wts[i].toFixed(1).replace(/^0/, '0'), 760, y - 26 + (y - 470) * 0.05, { size: 20, font: MONO, color: C.gold2, alpha: m * 0 });
      });
      const ma = vis(S, [2, 'flows']) * da;
      arrow(ctx, 1380, 470, 1560, 470, KC.v, ma, 1, 2.6);
      chip(ctx, 'answer', 1650, 470, KC.o, ma, { size: 26 });
      text(ctx, 'weighted by match', 1650, 530, { size: 20, font: F.sans, color: 'rgba(235,232,255,0.7)', alpha: ma });
    }
    // Q, K, V from X
    const fa = vis(S, 3, 4);
    if (fa > 0.002) {
      slab(ctx, 300, 380, 170, 230, { kind: 'x', shape: '[n × 512]', label: 'X', alpha: fa });
      [['q', 'a-q', 'Q', 0], ['k', 'a-k', 'K', 1], ['v', 'a-v', 'V', 2]].forEach(([kd, id, L, i]) => {
        const y = 270 + i * 190, nm = S.w(3, ['queries', 'keys', 'values'][i]);
        const a = fa * sstep(nm - 0.2, nm + 0.5, t);
        arrow(ctx, 480, 495, 760, y + 50, KC[kd], a, 1, 2.2);
        slab(ctx, 780, y, 150, 100, { kind: kd, shape: '[n × 64]', alpha: a });
        text(ctx, L, 855, y + 52, { size: 40, font: F.math, italic: true, color: C.white, alpha: a });
        show(S, id, 1300, y + 50, [3, 'equals', i], 4, { anchor: 'left' });
      });
    }
    // the toy example: X and the weights, then Q, K, V
    const ta = vis(S, 4, 6, 0.8);
    if (ta > 0.002) {
      const c = 48, Y1 = 290, Y2 = 600;
      const bx = grid(ctx, EX.X, 240, Y1, { kind: 'x', labelTex: 'L-X', cell: c, rows: TOK.en, size: 18, alpha: ta });
      const W3 = [[EX.Wq, 'L-WQ', EX.Q, 'L-Q', 'q'], [EX.Wk, 'L-WK', EX.K, 'L-K', 'k'], [EX.Wv, 'L-WV', EX.V, 'L-V', 'v']];
      W3.forEach(([Wm, wl, Rm, rl, kd], i) => {
        const x = 620 + i * 340;
        const bw = grid(ctx, Wm, x, Y1, { kind: 'w', labelTex: wl, cell: c, size: 18, alpha: ta * sstep(S.s(4) + 0.5 + i * 0.3, S.s(4) + 1.1 + i * 0.3, t) });
        const p0 = S.s(5) + i * 2.1, p = clamp((t - p0) / 2.0);
        if (t > p0) matmul(ctx, EX.X, Wm, Rm, { a: bx, b: bw }, [x, Y2], p, { kind: kd, labelTex: rl, cell: c, size: 18, alpha: ta, shape: '[4 × 4]' });
      });
      note(ctx, 'toy weights, made up for this example', '示例权重为虚构，仅作演示', 360, 760, ta * vis(S, [4, 'made']), { size: 22 });
    }
    // step one to step four: scores, scaling, softmax, weighted sum
    const sa = vis(S, 6, 13, 0.8);
    if (sa > 0.002) {
      const c = 58, QP = [640, 510], TP = [1000, 178], SP = [1000, 510];
      const mv = eio((t - S.s(11)) / 1.2);            // step four: the weights move to the left
      const sAt = lerp2(SP, QP, mv);
      const stepTag = (s, zh, a) => { text(ctx, s, 180, 300, { size: 30, font: F.sans, weight: 600, color: C.gold, align: 'left', alpha: a }); text(ctx, zh, 180, 340, { size: 24, font: F.zhSans, color: C.gold2, align: 'left', alpha: a }); };
      stepTag('1  ·  Q Kᵀ', '第一步：点积', sa * vis(S, 6, 8));
      stepTag('2  ·  ÷ √dₖ', '第二步：缩放', sa * vis(S, 8, 9));
      stepTag('3  ·  softmax', '第三步：softmax', sa * vis(S, 9, 11));
      stepTag('4  ·  × V', '第四步：乘以 V', sa * vis(S, 11, 13));
      // Q on the left, K transposed on top (steps 1-3)
      const qa = sa * (1 - sstep(S.s(11) - 0.4, S.s(11) + 0.4, t));
      const bq = grid(ctx, EX.Q, QP[0], QP[1], { kind: 'q', labelTex: 'L-Q2', cell: c, rows: TOK.en, size: 20, alpha: qa });
      const bk = grid(ctx, KT, TP[0], TP[1], { kind: 'k', labelTex: 'L-KT', cell: c, cols: TOK.en, size: 20, alpha: qa });
      // the scores fill in, then are halved, then become weights
      const p1 = clamp((t - S.w(6, 'matrix')) / 3.2);
      const half = sstep(S.w(8, 'divide', 1) - 0.2, S.w(8, 'divide', 1) + 0.8, t);
      const rowT = r => S.s(9) + 1.2 + r * 0.9;
      const wa = r => sstep(rowT(r) + 0.3, rowT(r) + 0.7, t), wOut = r => 1 - sstep(rowT(r), rowT(r) + 0.3, t);
      if (t < S.s(11) + 0.6) {
        const fadeOld = r => wOut(r);
        if (half < 1) matmul(ctx, EX.Q, KT, EX.S, { a: bq, b: bk }, SP, t > S.w(6, 'matrix') ? p1 : 0,
          { kind: 's', labelTex: half < 0.5 && wa(0) < 0.5 ? 'L-S' : undefined, cell: c, size: 20, digits: 0, alpha: sa * (1 - half) });
        if (half > 0) grid(ctx, EX.Ss, SP[0], SP[1], { kind: 's', labelTex: wa(0) < 0.5 ? 'L-Ss' : undefined, cell: c, size: 20, digits: 1, alpha: sa * half, cellAlpha: (i) => fadeOld(i) });
        show(S, 'a-div', 1560, 580, [8, 'divide'], 9);
      }
      // weights (rows turn into softmax rows one by one), then move left for step four
      const lit = READ.filter(([r, , cu]) => t > cue(S, cu)).map(([r, j]) => [r, j]);
      const ba = grid(ctx, EX.A, sAt[0], sAt[1], { kind: 'a', labelTex: wa(0) > 0.5 || t >= S.s(11) ? 'L-A2' : undefined, cell: c, rows: mv > 0.5 ? TOK.en : undefined, size: 20, alpha: sa,
        cellAlpha: i => (t >= S.s(11) ? 1 : wa(i)), hi: t < S.s(11) ? { cells: lit } : undefined, cols: mv < 0.5 ? undefined : undefined });
      if (t < S.s(11)) {
        EX.A.forEach((r, i) => text(ctx, 'Σ = 1', SP[0] + 4 * (c + 5) + 22, SP[1] + i * (c + 5) + c / 2, { size: 20, font: MONO, color: C.gold2, align: 'left', alpha: sa * wa(i) * vis(S, [9, 'sums']) }));
        READ.forEach(([r, j, cu]) => {
          const a = sa * vis(S, cu, 11);
          text(ctx, `${TOK.en[r]}  →  ${TOK.en[j]}`, 1460, SP[1] + r * (c + 5) + c / 2, { size: 28, font: F.serif, italic: true, weight: 600, color: C.gold2, align: 'left', alpha: a });
        });
      }
      // step four: weights x V
      if (t > S.s(11) - 0.2) {
        const va = sa * sstep(S.s(11), S.s(11) + 0.6, t);
        const bv = grid(ctx, EX.V, TP[0], TP[1], { kind: 'v', labelTex: 'L-V2', cell: c, size: 20, alpha: va, hi: vis(S, [12, 'value']) > 0.5 ? { rows: [2] } : undefined });
        const p4 = clamp((t - S.w(11, 'multiply') - 0.3) / 3.2);
        matmul(ctx, EX.A, EX.V, EX.O, { a: ba, b: bv }, SP, p4, { kind: 'o', labelTex: 'L-O', cell: c, size: 20, alpha: va, hi: vis(S, [12, 'output']) > 0.5 ? { rows: [1] } : undefined });
        const w12 = sa * vis(S, [12, 'output'], 13);
        if (w12 > 0.002) {
          text(ctx, `cat = ${fmtNum(EX.A[1][2])} × V(sat) + …`, 1300, SP[1] + 1 * (c + 5) + c / 2, { size: 26, font: MONO, color: C.gold2, align: 'left', alpha: w12 });
        }
      }
    }
    // same shape in and out; all matrix products
    const oa = vis(S, 13, 15);
    if (oa > 0.002) {
      const ia = vis(S, 13, 14);
      grid(ctx, EX.X, 520, 380, { kind: 'x', labelTex: 'L-X2', cell: 54, rows: TOK.en, size: 19, alpha: ia, shape: '[4 × 4]' });
      arrow(ctx, 800, 500, 1080, 500, C.gold, ia, 1, 2.6);
      text(ctx, 'attention', 940, 470, { size: 26, font: F.serif, italic: true, color: C.gold2, alpha: ia });
      grid(ctx, EX.O, 1120, 380, { kind: 'o', labelTex: 'L-O2', cell: 54, size: 19, alpha: ia, shape: '[4 × 4]' });
      note(ctx, 'same shape, new content', '形状不变，内容改变', 960, 720, ia * vis(S, [13, 'keeps']), { size: 26 });
      const ga = vis(S, 14, 15);
      const steps4 = [['X W', true], ['Q Kᵀ', true], ['÷ √dₖ', false], ['softmax', false], ['× V', true]];
      steps4.forEach(([s, mm], i) => {
        const x = 420 + i * 270;
        glowFill(ctx, c2 => roundRect(c2, x - 100, 420, 200, 90, 14), hexA(mm ? C.gold : '#8888aa', mm ? 0.25 : 0.12), mm ? 16 : 0, ga);
        text(ctx, s, x, 466, { size: 32, font: MONO, color: C.white, alpha: ga });
        if (i < 4) arrow(ctx, x + 104, 466, x + 166, 466, 'rgba(230,228,250,0.6)', ga, 1, 1.8);
      });
      note(ctx, 'matrix products: what a GPU does best', '矩阵乘法：GPU 最擅长的工作', 960, 600, ga * vis(S, [14, 'gpu']), { size: 26 });
    }
    // equation (1), and the paper's own figure
    const qa = vis(S, 15, 17);
    if (qa > 0.002) {
      show(S, 'a-eq1', 680, 400, [15, 'equation'], 17, { wipe: true, wipeDur: 1.8 });
      text(ctx, 'equation (1)  ·  公式 (1)', 680, 270, { size: 24, font: F.sans, weight: 600, color: C.gold, ls: 2, alpha: qa });
      paperFig(ctx, 'fig2a', { u: 0.5, v: 0.5, z: 1 }, qa * vis(S, [15, 'paper']), { box: { x: 1290, y: 210, w: 420, h: 600 } });
      const ca = qa * vis(S, 16, 17);
      text(ctx, '3 matrix products + 1 softmax   ·   no loop over time', 680, 560, { size: 26, font: F.sans, weight: 500, color: C.gold2, alpha: ca });
      text(ctx, '三次矩阵乘法 + 一次 softmax · 没有时间上的循环', 680, 600, { size: 22, font: F.zhSans, color: 'rgba(255,217,143,0.85)', alpha: ca });
    }
    // the real shapes
    const ra = vis(S, 17, 18);
    if (ra > 0.002) {
      slab(ctx, 360, 330, 110, 330, { kind: 'q', label: 'Q', shape: '[n × 64]', alpha: ra });
      text(ctx, '×', 540, 495, { size: 48, font: F.sans, color: C.white, alpha: ra });
      slab(ctx, 610, 430, 330, 110, { kind: 'k', label: 'Kᵀ', shape: '[64 × n]', alpha: ra });
      text(ctx, '=', 1010, 495, { size: 48, font: F.sans, color: C.white, alpha: ra });
      slab(ctx, 1090, 330, 330, 330, { kind: 's', label: 'scores', shape: '[n × n]', alpha: ra * vis(S, [17, 'scores']) });
      note(ctx, 'every word against every word, in one step', '每个词与每个词比较，一步完成', 1255, 760, ra * vis(S, [17, 'every']), { size: 22 });
    }
    // why divide by the square root of d_k
    const wa = vis(S, 18, null);
    if (wa > 0.002) {
      show(S, 'a-why', 960, 300, 18, 19);
      show(S, 'a-dot', 520, 300, 19, 21);
      show(S, 'a-var', 520, 420, [19, 'variance', 1], 21);
      show(S, 'a-64', 520, 540, 20, 21);
      const pa = vis(S, 20, 21);
      if (pa > 0.002) {
        const g = x => Math.exp(-x * x / 128) / Math.sqrt(2 * PI * 64);
        const P = plot(ctx, { x: 1060, y: 300, w: 620, h: 300 }, [{ fn: g, color: C.coral, p: clamp((t - S.s(20)) / 1.2) }],
          { xmin: -26, xmax: 26, ymin: 0, ymax: 0.055, xticks: [[-16, '−16'], [-8, '−8'], [0, '0'], [8, '8'], [16, '16']], xlabel: 'score q · k', alpha: pa, label: 'bell' });
        for (const s of [-8, 8]) glowStroke(ctx, c => { c.moveTo(P.X(s), 300); c.lineTo(P.X(s), 600); }, C.gold, 1.6, 8, pa * vis(S, [20, 'spread']));
      }
      // saturation: the softmax of eight scores, unscaled and scaled
      const ba = vis(S, 21, null);
      if (ba > 0.002) {
        rowBars(ctx, EX.sat.pRaw, 240, 360, 620, 300, { kind: 'a', title: 'softmax(scores)', digits: 2, alpha: ba * vis(S, [21, 'feed']) });
        rowBars(ctx, EX.sat.pScaled, 1060, 360, 620, 300, { kind: 'a', title: 'softmax(scores ÷ 8)', digits: 2, alpha: ba * vis(S, [22, 'divided']) });
        text(ctx, 'saturated: gradients ≈ 0   ·   饱和：梯度几乎为 0', 550, 760, { size: 22, font: F.sans, weight: 500, color: C.coral, alpha: ba * vis(S, 23) });
        text(ctx, 'healthy range   ·   健康的范围', 1370, 760, { size: 22, font: F.sans, weight: 500, color: C.teal, alpha: ba * vis(S, [23, 'healthy']) });
        show(S, 'a-foot', 960, 250, 24, null);
      }
    }
  },
};
