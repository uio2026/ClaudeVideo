/* Chapters VIII-XI and the end: training, why self-attention, results, what came after, the end card.
   Counts come from EX.params and EX.cost; the learning rate from the paper's formula. */
'use strict';
const LR = s => 512 ** -0.5 * Math.min(Math.max(s, 1) ** -0.5, Math.max(s, 1) * 4000 ** -1.5);
const sup = n => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('');
const sci = (v, d = 1) => { const e = Math.floor(Math.log10(v)); return `${(v / 10 ** e).toFixed(d)} × 10${sup(e)}`; };
function factCard(ctx, x, y, w, head, body, zh, col, a) {
  if (a <= 0.002) return;
  glowFill(ctx, c => roundRect(c, x, y, w, 130, 14), 'rgba(14,12,34,0.72)', 0, a);
  glowStroke(ctx, c => roundRect(c, x, y, w, 130, 14), hexA(col, 0.7), 1.4, 0, a);
  text(ctx, head, x + 24, y + 30, { size: 18, font: F.sans, weight: 600, color: col, align: 'left', ls: 2, alpha: a });
  text(ctx, body, x + 24, y + 70, { size: 28, font: MONO, color: C.white, align: 'left', alpha: a });
  text(ctx, zh, x + 24, y + 106, { size: 18, font: F.zhSans, color: 'rgba(255,217,143,0.8)', align: 'left', alpha: a });
}

// ================================================================== VIII · training
defs([
  ['tr-adam', R`\text{Adam:}\quad \beta_1 = 0.9,\quad \beta_2 = 0.98,\quad \epsilon = 10^{-9}`, 44, C.white],
  ['tr-lr', R`lrate = d_{\text{model}}^{-0.5}\cdot\min\!\left(step^{-0.5},\; step\cdot warmup^{-1.5}\right)`, 36, C.white],
]);
SCENES.training = {
  draw(ctx, S) {
    const t = S.t;
    text(ctx, 'How was it trained?  ·  它是怎么训练的？', 960, 480, { size: 44, font: F.serif, italic: true, color: C.gold2, alpha: vis(S, 0, 1) });
    const ca = vis(S, 1, 6);
    const cards = [
      [1, 'ENGLISH → GERMAN', '≈ 4.5 M pairs · WMT 2014', '约 450 万个句对'], [1, 'ENGLISH → FRENCH', '36 M sentences', '3,600 万个句子', 'french'],
      [2, 'BATCH', '≈ 25,000 + 25,000 tokens', '源词元 + 目标词元'], [3, 'HARDWARE', '1 machine · 8 × P100', '一台机器，8 块 GPU'],
      [4, 'BASE MODEL', '0.4 s × 100,000 ≈ 12 h', '基础模型约 12 小时'], [5, 'BIG MODEL', '1.0 s × 300,000 = 3.5 days', '大模型 3.5 天'],
    ];
    cards.forEach(([li, h, b, z, w2], k) => {
      const x = k % 2 ? 1000 : 300, y = 240 + Math.floor(k / 2) * 165;
      const a = ca * (w2 ? vis(S, [li, w2]) : vis(S, li));
      factCard(ctx, x, y, 620, h, b, z, [C.azure, C.teal, C.gold, C.coral, C.violet, C.rose][k], a);
    });
    show(S, 'tr-adam', 960, 480, 6, 7);
    // the learning-rate schedule
    const la = vis(S, 7, 10);
    if (la > 0.002) {
      const box = { x: 300, y: 300, w: 1100, h: 400 };
      const P = plot(ctx, box, [{ fn: LR, color: C.gold, width: 3.5, p: clamp((t - S.s(7) - 0.5) / 3) }],
        { xmin: 0, xmax: 40000, ymin: 0, ymax: 0.0008, xticks: [[0, '0'], [4000, '4,000'], [20000, '20,000'], [40000, '40,000']], yticks: [[0, '0'], [0.0004, '4e-4'], [0.0007, '7e-4']], xlabel: 'training step', ylabel: 'learning rate', alpha: la, label: 'lr' });
      const wa = la * vis(S, [7, 'warm']);
      ctx.save(); ctx.globalAlpha *= wa; ctx.fillStyle = hexA(C.teal, 0.14); ctx.fillRect(P.X(0), box.y, P.X(4000) - P.X(0), box.h); ctx.restore();
      text(ctx, '← warm-up · 预热', P.X(4000) + 16, box.y + box.h * 0.8, { size: 22, font: F.sans, weight: 600, color: C.teal, align: 'left', alpha: wa });
      text(ctx, '∝ 1 / √step', P.X(26000), P.Y(LR(26000)) - 34, { size: 24, font: F.sans, color: C.gold2, alpha: la * vis(S, [7, 'falls']) });
      const pa = la * vis(S, 8);
      dot(ctx, P.X(4000), P.Y(LR(4000)), 9, C.gold, 18, pa);
      text(ctx, `peak at step 4,000: ${LR(4000).toFixed(4)}`, P.X(4000) + 24, P.Y(LR(4000)) - 6, { size: 24, font: MONO, color: C.gold, align: 'left', alpha: pa });
      show(S, 'tr-lr', 960, 215, [7, 'schedule'], 10);
      text(ctx, 'random weights + noisy estimates → small first steps (a common explanation)', 960, 790, { size: 22, font: F.sans, color: 'rgba(235,232,255,0.8)', alpha: la * vis(S, 9) });
    }
    // dropout
    const da = vis(S, 10, 11);
    if (da > 0.002) {
      const r = mulberry(17);
      for (let i = 0; i < 6; i++) for (let j = 0; j < 20; j++) {
        const off = r() < 0.1, x = 480 + j * 50, y = 360 + i * 50;
        dot(ctx, x, y, 12, off ? 'rgba(120,120,150,0.25)' : C.azure, off ? 0 : 8, da);
        if (off) text(ctx, '×', x, y, { size: 22, font: F.sans, color: C.red, alpha: da });
      }
      note(ctx, 'dropout 0.1: one value in ten is zeroed during training', '0.1 的 dropout：训练时约十分之一的值被置零', 960, 720, da, { size: 26 });
    }
    // label smoothing
    const sa = vis(S, 11, 13);
    if (sa > 0.002) {
      const labs = ['Katze', 'Kater', 'Hund', 'die', 'sich', 'saß', 'Maus', '…'];
      const hard = labs.map((_, i) => (i ? 0 : 1)), soft = labs.map((_, i) => (i ? 0.1 / (labs.length - 1) : 0.9));
      rowBars(ctx, hard, 240, 380, 640, 280, { kind: C.azure, labels: labs, title: 'target without smoothing', digits: 0, alpha: sa * vis(S, [11, 'instead']) });
      rowBars(ctx, soft, 1040, 380, 640, 280, { kind: C.gold, labels: labs, title: 'with label smoothing 0.1', digits: 2, alpha: sa * vis(S, [11, 'trains']) });
      text(ctx, 'perplexity: worse   ·   BLEU: better   ·   困惑度变差，BLEU 提高', 960, 820, { size: 24, font: F.sans, weight: 500, color: C.gold2, alpha: sa * vis(S, [12, 'perplexity']) });
    }
    // checkpoint averaging
    const ka = vis(S, 13, null);
    if (ka > 0.002) {
      glowStroke(ctx, c => { c.moveTo(300, 480); c.lineTo(1620, 480); }, 'rgba(220,218,255,0.4)', 2, 0, ka);
      for (let i = 0; i < 20; i++) {
        const x = 420 + i * 60, last5 = i >= 15;
        dot(ctx, x, 480, last5 ? 11 : 8, last5 ? C.gold : 'rgba(200,200,230,0.6)', last5 ? 14 : 0, ka);
      }
      text(ctx, 'checkpoints during training →', 300, 440, { size: 22, font: F.sans, color: 'rgba(235,232,255,0.75)', align: 'left', alpha: ka });
      text(ctx, 'base model: average the last 5 · big model: the last 20', 960, 600, { size: 28, font: F.sans, weight: 500, color: C.gold2, alpha: ka });
      text(ctx, '基础模型平均最后 5 个检查点，大模型平均最后 20 个', 960, 646, { size: 22, font: F.zhSans, color: 'rgba(255,217,143,0.85)', alpha: ka });
    }
  },
};

// ================================================================== IX · why self-attention
defs([
  ['w-sa', R`\text{self-attention: } O(n^2\cdot d)`, 40, C.teal],
  ['w-rnn', R`\text{recurrent: } O(n\cdot d^2)`, 40, C.coral],
]);
SCENES.why = {
  draw(ctx, S) {
    const t = S.t;
    const ta = vis(S, 0, 8);
    const r1 = paperFig(ctx, 'table1', { u: 0.5, v: 0.5, z: 1 }, ta, { box: { x: 360, y: 215, w: 1200, h: 300 } });
    tableMark(ctx, r1, 0.575, 0.662, C.teal, ta * vis(S, 1, 8));
    tableMark(ctx, r1, 0.668, 0.754, C.coral, ta * vis(S, [1, 'recurrent'], 8));
    tableMark(ctx, r1, 0.848, 0.933, C.gold, ta * vis(S, 7, 8));
    // work per layer
    const wa = vis(S, 1, 4);
    show(S, 'w-sa', 620, 620, [1, 'squared', 0, -1.5], 4);
    show(S, 'w-rnn', 1300, 620, [1, 'recurrent'], 4);
    text(ctx, 'cheaper whenever n < d  (d = 512)   ·   只要 n < d 就更便宜', 960, 690, { size: 26, font: F.sans, weight: 500, color: C.gold2, alpha: wa * vis(S, 2, 4) });
    const ea = wa * vis(S, 3, 4);
    if (ea > 0.002) {
      const c = EX.cost, mx = c.rnn;
      glowFill(ctx, cc => cc.rect(560, 735, 800 * c.attn / mx, 28), C.teal, 10, ea);
      glowFill(ctx, cc => cc.rect(560, 775, 800, 28), C.coral, 10, ea);
      text(ctx, `n = ${c.n}:  n² d = ${fmtInt(c.attn)}`, 540, 749, { size: 22, font: MONO, color: C.teal, align: 'right', alpha: ea });
      text(ctx, `n d² = ${fmtInt(c.rnn)}`, 540, 789, { size: 22, font: MONO, color: C.coral, align: 'right', alpha: ea });
    }
    // sequential steps and path length: a chain against all-to-all
    const pa = vis(S, 4, 7);
    if (pa > 0.002) {
      const n = 6, L = i => [300 + i * 110, 680], Rt = i => { const an = -PI / 2 + i * TAU / n; return [1350 + 120 * Math.cos(an), 690 + 120 * Math.sin(an)]; };
      for (let i = 0; i < n - 1; i++) arrow(ctx, L(i)[0] + 22, 680, L(i + 1)[0] - 22, 680, C.coral, pa, 1, 2);
      for (let i = 0; i < n; i++) dot(ctx, ...L(i), 16, hexA(C.coral, 0.8), 8, pa);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) glowStroke(ctx, c => { c.moveTo(...Rt(i)); c.lineTo(...Rt(j)); }, C.teal, 1.6, 6, pa * 0.8);
      for (let i = 0; i < n; i++) dot(ctx, ...Rt(i), 16, hexA(C.teal, 0.8), 8, pa);
      text(ctx, 'recurrent: n sequential steps, path n', 575, 770, { size: 24, font: F.sans, weight: 500, color: C.coral, alpha: pa });
      text(ctx, 'self-attention: 1 step, path 1', 1350, 850, { size: 24, font: F.sans, weight: 500, color: C.teal, alpha: pa });
      text(ctx, 'short paths → long-range dependencies are easier to learn', 960, 580, { size: 24, font: F.sans, color: C.gold2, alpha: pa * vis(S, 6) });
    }
    // the price: n squared; restricted attention
    const qa = vis(S, 7, 8);
    if (qa > 0.002) {
      const n = 24, cs = 12, x0 = 830, y0 = 560;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const near = Math.abs(i - j) <= 2, show2 = t > S.w(7, 'restricting') ? near : true;
        ctx.save(); ctx.globalAlpha *= qa; ctx.fillStyle = show2 ? hexA(near ? C.gold : C.coral, near ? 0.8 : 0.45) : 'rgba(60,60,90,0.25)'; ctx.fillRect(x0 + j * cs, y0 + i * cs, cs - 2, cs - 2); ctx.restore();
      }
      text(ctx, 'n × n scores', x0 - 20, y0 + 140, { size: 22, font: F.sans, color: C.coral, align: 'right', alpha: qa });
      text(ctx, 'restricted: a neighborhood r', x0 + n * cs + 20, y0 + 140, { size: 22, font: F.sans, color: C.gold, align: 'left', alpha: qa * vis(S, [7, 'restricting']) });
    }
    // inspectable
    const ia = vis(S, 8, 9);
    if (ia > 0.002) {
      grid(ctx, EX.A, 800, 330, { kind: 'a', cell: 70, size: 22, rows: TOK.en, cols: TOK.en, alpha: ia });
      note(ctx, 'attention weights can be read: what each head looks at', '注意力权重可以直接查看：每个头在看什么', 960, 700, ia * vis(S, [8, 'see']), { size: 24 });
    }
    // summary
    const sa = vis(S, 9, null);
    [['cheaper per layer (when n < d)', '每层更便宜（当 n < d）'], ['fully parallel', '完全并行'], ['shortest paths', '路径最短']].forEach(([en, zh], k) => {
      const y = 360 + k * 120, a = sa * sstep(S.s(9) + k * 0.8, S.s(9) + k * 0.8 + 0.5, t);
      dot(ctx, 620, y, 12, C.teal, 14, a);
      text(ctx, en, 660, y - 8, { size: 34, font: F.sans, weight: 500, color: C.white, align: 'left', alpha: a });
      text(ctx, zh, 660, y + 30, { size: 22, font: F.zhSans, color: 'rgba(255,217,143,0.85)', align: 'left', alpha: a });
    });
  },
};

// ================================================================== X · results
defs([
  ['r-cost', R`\text{cost} = \text{time}\times\text{GPUs}\times 9.5\,\text{TFLOPS}`, 34, C.white],
]);
const BIGBOX = { x: 150, y: 240, w: 880, h: 560 };
SCENES.results = {
  draw(ctx, S) {
    const t = S.t;
    // Table 2
    const ta = vis(S, 0, 7);
    const r2 = paperFig(ctx, 'table2', { u: 0.5, v: 0.5, z: 1 }, ta, { box: BIGBOX });
    tableMark(ctx, r2, 0.895, 0.955, C.gold, ta * vis(S, 1, 2));
    tableMark(ctx, r2, 0.759, 0.818, C.teal, ta * vis(S, 2, 3));
    tableMark(ctx, r2, 0.832, 0.891, C.azure, ta * vis(S, 3, 4));
    tableMark(ctx, r2, 0.895, 0.955, C.gold, ta * vis(S, 4, 5));
    tableMark(ctx, r2, 0.697, 0.818, C.coral, ta * vis(S, 6, 7));
    const big = (s, zh, y, col, a) => { text(ctx, s, 1420, y, { size: 50, font: F.sans, weight: 600, color: col, alpha: a }); text(ctx, zh, 1420, y + 50, { size: 24, font: F.zhSans, color: 'rgba(255,217,143,0.85)', alpha: a }); };
    big('EN → DE  28.4', '英译德 BLEU', 330, C.gold, ta * vis(S, 1, 5));
    text(ctx, '> 2.0 above the best ensembles', 1420, 450, { size: 26, font: F.sans, weight: 500, color: C.white, alpha: ta * vis(S, [1, 'above'], 5) });
    text(ctx, 'best earlier: ConvS2S ensemble, 26.36', 1420, 500, { size: 24, font: F.sans, color: C.teal, alpha: ta * vis(S, 2, 5) });
    text(ctx, 'base model: 27.3', 1420, 545, { size: 24, font: F.sans, color: C.azure, alpha: ta * vis(S, 3, 5) });
    big('EN → FR  41.8', '英译法 BLEU（单模型最佳）', 640, C.gold2, ta * vis(S, 4, 5));
    // training cost, recomputed
    const ca = ta * vis(S, 5, 7);
    if (ca > 0.002) {
      show(S, 'r-cost', 1420, 330, [5, 'estimates'], 7);
      text(ctx, `base: 12 h × 8 × 9.5 TFLOPS ≈ ${sci(12 * 3600 * 8 * 9.5e12)}`, 1420, 440, { size: 24, font: MONO, color: C.azure, alpha: ca * vis(S, [5, 'base']) });
      text(ctx, `big: 3.5 days × 8 × 9.5 TFLOPS ≈ ${sci(3.5 * 86400 * 8 * 9.5e12)}`, 1420, 500, { size: 24, font: MONO, color: C.gold, alpha: ca * vis(S, [5, 'big']) });
      text(ctx, 'strongest ensembles: up to ≈ 10²¹', 1420, 590, { size: 26, font: F.sans, weight: 500, color: C.coral, alpha: ca * vis(S, 6) });
      text(ctx, 'better, for a fraction of the cost · 更好，成本只是零头', 1420, 650, { size: 24, font: F.sans, color: C.gold2, alpha: ca * vis(S, [6, 'fraction']) });
    }
    // Table 3: what each change does
    const t3 = vis(S, 7, 8);
    const r3 = paperFig(ctx, 'table3', { u: 0.5, v: 0.5, z: 1 }, t3);
    tableMark(ctx, r3, 0.62, 0.815, C.teal, t3 * vis(S, [7, 'bigger']));
    tableMark(ctx, r3, 0.815, 0.905, C.gold, t3 * vis(S, [7, 'dropout']));
    tableMark(ctx, r3, 0.465, 0.52, C.coral, t3 * vis(S, [7, 'shrinking']));
    // parameter counts
    const pa = vis(S, 8, 9);
    if (pa > 0.002) {
      const P = EX.params;
      const rows = [['embedding (37,000 × 512)', fmtInt(P.emb)], ['6 encoder layers', `6 × ${fmtInt(P.enc)}`], ['6 decoder layers', `6 × ${fmtInt(P.dec)}`], ['base model, our count', fmtInt(P.total)]];
      rows.forEach(([nm, v], i) => {
        const y = 300 + i * 74, a = pa * sstep(S.w(8, 'counting') + i * 0.7, S.w(8, 'counting') + i * 0.7 + 0.5, t), last = i === 3;
        text(ctx, nm, 420, y, { size: 28, font: F.sans, weight: last ? 600 : 400, color: last ? C.gold2 : C.white, align: 'left', alpha: a });
        text(ctx, v, 1500, y, { size: 30, font: MONO, color: last ? C.gold : C.white, align: 'right', alpha: a });
      });
      text(ctx, `≈ ${(P.total / 1e6).toFixed(1)} million  ·  the paper: 65 million`, 960, 640, { size: 32, font: F.sans, weight: 600, color: C.gold2, alpha: pa * vis(S, [8, 'paper', 0, -6.5]) });
      text(ctx, 'the exact vocabulary and bookkeeping make the difference · 差别来自词表大小和计数方式', 960, 700, { size: 22, font: F.sans, color: 'rgba(235,232,255,0.75)', alpha: pa * vis(S, [8, 'bookkeeping']) });
      text(ctx, `big model: ${fmtInt(P.bigTotal)} ≈ ${(P.bigTotal / 1e6).toFixed(0)} million  ·  the paper: 213 million`, 960, 780, { size: 26, font: MONO, color: C.white, alpha: pa * vis(S, [8, 'big']) });
    }
    // Table 4
    const t4 = vis(S, 9, 10);
    const r4 = paperFig(ctx, 'table4', { u: 0.5, v: 0.5, z: 1 }, t4);
    tableMark(ctx, r4, 0.462, 0.527, C.gold, t4 * vis(S, [9, 'scores']));
    tableMark(ctx, r4, 0.776, 0.841, C.teal, t4 * vis(S, [9, 'extra']));
    // what the heads learned: Figures 3-5
    const f3 = vis(S, 10, 12);
    const z3 = 1 + 0.7 * eio((t - S.s(11)) / 2.5);
    const zz = (z3 - 1) / 0.7;
    const r5 = paperFig(ctx, 'fig3', { u: lerp(0.5, 0.64, zz), v: lerp(0.5, 0.42, zz), z: z3 }, f3);
    if (r5) { figMark(ctx, r5, [0.52, 0.14, 0.562, 0.26], C.gold, f3 * vis(S, [11, 'making'])); figMark(ctx, r5, [0.693, 0.545, 0.762, 0.66], C.gold, f3 * vis(S, [11, 'difficult'])); }
    const f4 = vis(S, 12, 13);
    const r6 = paperFig(ctx, 'fig4', { u: 0.5, v: 0.65, z: 2.0 }, f4);
    if (r6) { figMark(ctx, r6, [0.316, 0.505, 0.364, 0.562], C.gold, f4 * vis(S, [12, 'its'])); figMark(ctx, r6, [0.074, 0.743, 0.12, 0.8], C.teal, f4 * vis(S, [12, 'law'])); figMark(ctx, r6, [0.352, 0.743, 0.398, 0.858], C.teal, f4 * vis(S, [12, 'application'])); }
    paperFig(ctx, 'fig5', { u: 0.5, v: 0.5, z: 1.5 }, vis(S, 13, null));
  },
};

// ================================================================== XI · what came after
defs([
  ['af-pre', R`\text{later (pre-norm):}\;\; x+\mathrm{Sublayer}\big(\mathrm{LayerNorm}(x)\big)`, 34, C.gold2],
]);
const PATCH = (() => { const r = mulberry(2020); return Array.from({ length: 16 }, () => [r(), r(), r()]); })();
SCENES.after = {
  draw(ctx, S) {
    const t = S.t;
    // the paper's plans
    const pa = vis(S, 0, 1);
    ['images · 图像', 'audio · 音频', 'video · 视频', 'less sequential generation · 更少依赖顺序的生成'].forEach((s, k) => {
      chip(ctx, s, 960, 330 + k * 110, [C.azure, C.teal, C.violet, C.gold][k], pa * sstep(S.s(0) + 1 + k * 0.8, S.s(0) + 1.5 + k * 0.8, t), { size: 28 });
    });
    // the Transformer taken apart
    const sp = eio((t - S.s(2)) / 2.0);
    const aa = vis(S, 1, 5);
    const encIds = { 'in-emb': 1, 'in-pe': 1, 'enc-mha': 1, 'enc-an1': 1, 'enc-ff': 1, 'enc-an2': 1 };
    const decIds = { 'out-emb': 1, 'out-pe': 1, 'dec-mmha': 1, 'dec-an1': 1, 'dec-ff': 1, 'dec-an3': 1, 'linear': 1, 'softmax': 1, 'dec-cross': 1 - sp, 'dec-an2': 1 - sp };
    ARCH.draw(ctx, lerp(720, 400, sp), 240, 0.6, { built: encIds, a: aa * (t < S.s(4) ? 1 : 1 - vis(S, 4)), lit: t > S.s(3) ? ['enc-mha'] : [] });
    ARCH.draw(ctx, lerp(720, 1040, sp), 240, 0.6, { built: decIds, a: aa * (t < S.s(4) ? 1 : 1 - vis(S, 4)), lit: t > S.s(2) ? ['dec-mmha'] : [] });
    const la0 = aa * (1 - vis(S, 4));
    text(ctx, 'GPT (2018): the decoder alone, with its mask', 1340, 215, { size: 26, font: F.sans, weight: 600, color: C.gold, alpha: la0 * vis(S, [2, 'gpt']) });
    text(ctx, 'no encoder → no cross-attention', 1340, 250, { size: 20, font: F.sans, color: 'rgba(235,232,255,0.7)', alpha: la0 * vis(S, [2, 'decoder']) });
    text(ctx, 'BERT (2018): the encoder alone', 620, 215, { size: 26, font: F.sans, weight: 600, color: C.teal, alpha: la0 * vis(S, 3) });
    // the Vision Transformer
    const va = vis(S, 4, 5);
    if (va > 0.002) {
      PATCH.forEach(([r, g, b], k) => {
        const i = Math.floor(k / 4), j = k % 4, p = eio((t - S.w(4, 'patches')) / 1.2);
        const x = lerp(560 + j * 82, 560 + k * 60 - 0, p * 0), y = 330 + i * 82;
        ctx.save(); ctx.globalAlpha *= va; ctx.fillStyle = `rgb(${60 + r * 160},${60 + g * 140},${90 + b * 140})`; ctx.fillRect(x + (p * j * 8), y + (p * i * 8), 74, 74); ctx.restore();
      });
      arrow(ctx, 960, 480, 1120, 480, C.gold, va * vis(S, [4, 'tokens']), 1, 2.4);
      slab(ctx, 1150, 400, 200, 160, { kind: 'x', label: 'encoder', shape: '[16 × d]', alpha: va * vis(S, [4, 'tokens']) });
      text(ctx, 'Vision Transformer (2020): image patches as tokens', 960, 760, { size: 26, font: F.sans, weight: 600, color: C.violet, alpha: va });
    }
    // later changes, and the block that stayed
    const la = vis(S, 5, 7);
    if (la > 0.002) {
      show(S, 'af-pre', 960, 300, 5, 6);
      text(ctx, 'and new ways to encode positions · 位置编码方式也有变化', 960, 380, { size: 24, font: F.sans, color: 'rgba(235,232,255,0.8)', alpha: la * vis(S, [5, 'positions'], 6) });
      for (let k = 0; k < 7; k++) {
        const y = 760 - k * 64, a = la * vis(S, [5, 'block']) * (1 - k * 0.12);
        subBlock(ctx, 700, y, 250, 52, 'Attention', ARCH.FILL.att, a, { size: 20 });
        subBlock(ctx, 970, y, 250, 52, 'Feed Forward', ARCH.FILL.ff, a, { size: 20 });
      }
      text(ctx, '+ residual · + normalization · × many', 1360, 600, { size: 24, font: F.sans, color: C.gold2, align: 'left', alpha: la * vis(S, 6) });
    }
    // the eight authors
    const na = vis(S, 7, 8);
    if (na > 0.002) {
      const cues = ['vaswani', 'shazeer', 'parmar', 'uszkoreit', 'jones', 'gomez', 'kaiser', 'polosukhin'];
      AUTHORS.forEach(([f, l], i) => {
        const x = i < 4 ? 640 : 1280, y = 330 + (i % 4) * 90, a = na * vis(S, [7, cues[i], 0, -0.3]);
        text(ctx, `${f} ${l}`, x, y, { size: 40, font: F.serif, weight: 500, color: C.white, alpha: a });
      });
      text(ctx, 'the eight authors  ·  八位作者', 960, 240, { size: 26, font: F.sans, weight: 600, color: C.gold, ls: 3, alpha: na });
      text(ctx, 'equal contribution · listing order is random  ·  同等贡献 · 排名随机', 960, 740, { size: 24, font: F.sans, color: C.gold2, alpha: na * vis(S, [7, 'contributors']) });
    }
    // fifteen pages; a sentence translated
    const fa = vis(S, 8, 9);
    if (fa > 0.002) for (let k = 14; k >= 0; k--) {
      ctx.save(); ctx.globalAlpha *= fa * (0.25 + 0.75 * (k === 0)); ctx.translate(960 + (k - 7) * 34, 500); ctx.rotate((k - 7) * 0.035);
      ctx.fillStyle = k === 0 ? 'rgba(245,243,255,0.95)' : 'rgba(220,218,240,0.35)'; ctx.fillRect(-60, -80, 120, 160); ctx.restore();
    }
    const ta = vis(S, 9, null);
    chips(ctx, TOK.en, 960, 400, C.azure, ta, { size: 34 });
    arrow(ctx, 960, 450, 960, 540, C.gold, ta, eout((t - S.s(9) - 0.5) / 1), 2.4);
    chips(ctx, TOK.de, 960, 590, C.gold, ta * sstep(S.s(9) + 1.2, S.s(9) + 2, t), { size: 34 });
  },
};

// ================================================================== the end
SCENES.end = {
  draw(ctx, S) {
    const t = S.t;
    const a = vis(S, 0, null, 1.0);
    text(ctx, 'Attention Is All You Need, Explained', W / 2, 250, { size: 54, font: F.serif, weight: 500, color: C.white, alpha: a, glow: 16, glowColor: hexA(C.gold, 0.35) });
    text(ctx, '《Attention Is All You Need》详解', W / 2, 322, { size: 34, font: F.zhSerif, weight: 500, color: C.gold2, alpha: a });
    text(ctx, 'Created by Uio and Claude', W / 2, 450, { size: 40, font: F.serif, italic: true, color: C.white, alpha: vis(S, 0) });
    text(ctx, '本视频由 Uio 和 Claude 制作', W / 2, 500, { size: 26, font: F.zhSans, color: C.gold2, alpha: vis(S, 0) });
    text(ctx, 'If you enjoyed it, please consider subscribing', W / 2, 590, { size: 32, font: F.sans, weight: 500, color: C.gold, alpha: vis(S, 1) });
    text(ctx, '如果你喜欢这个视频，请考虑订阅', W / 2, 636, { size: 24, font: F.zhSans, color: C.gold2, alpha: vis(S, 1) });
    const ca = a * 0.8;
    text(ctx, 'Paper: A. Vaswani, N. Shazeer, N. Parmar, J. Uszkoreit, L. Jones, A. N. Gomez, Ł. Kaiser, I. Polosukhin, “Attention Is All You Need”, NIPS 2017, arXiv:1706.03762', W / 2, 730, { size: 18, font: F.sans, color: 'rgba(235,232,255,0.8)', alpha: ca });
    text(ctx, 'The paper\'s figures and tables are reproduced with Google\'s permission for scholarly use · every number checked against the paper', W / 2, 760, { size: 18, font: F.sans, color: 'rgba(235,232,255,0.8)', alpha: ca });
    text(ctx, 'Narration: Microsoft Andrew (neural voice) · original music · drawn in code', W / 2, 790, { size: 18, font: F.sans, color: 'rgba(235,232,255,0.65)', alpha: ca });
  },
};
