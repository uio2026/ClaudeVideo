/* Chapters IV-VII: multi-head attention, one layer then six, positional encoding, the decoder.
   Worked-example numbers come from EX; parameter counts from EX.params. */
'use strict';
const fmtInt = n => n.toLocaleString('en-US');
const tableMark = (ctx, r, v0, v1, col, a) => figMark(ctx, r, [0.005, v0, 0.995, v1], col, a);

// ================================================================== IV · multi-head attention
defs([
  ['h-proj', R`W_Q^{(i)},\;W_K^{(i)},\;W_V^{(i)} \in \mathbb{R}^{512\times 64}`, 38, C.white],
  ['h-dims', R`h = 8,\quad d_k = 64,\quad 8\times 64 = 512`, 46, C.gold2],
  ['h-wo', R`W_O \in \mathbb{R}^{512\times 512}`, 38, KC.o],
  ['h-mh', R`\mathrm{MultiHead}(Q,K,V)=\mathrm{Concat}(\mathrm{head}_1,\dots,\mathrm{head}_8)\,W_O`, 40, C.white],
]);
const HEADPAT = HEADC.map((_, k) => { const r = mulberry(40 + k); return Array.from({ length: 6 }, () => SOFT(Array.from({ length: 6 }, () => gauss(r) * 2.2))); });
const RELS = [['subject', C.azure, 2, 1], ['verb', C.lime, 3, 2], ['neighbor', C.magenta, 0, 1]];   // sat->cat, down->sat, the->cat
SCENES.heads = {
  draw(ctx, S) {
    const t = S.t;
    // one view, many relations
    const a0 = vis(S, 0, 1);
    if (a0 > 0.002) {
      const xs = chips(ctx, TOK.en, 960, 560, C.azure, a0);
      RELS.forEach(([nm, col, i, j], k) => {
        const a = a0 * vis(S, [0, ['subject', 'verb', 'neighbors'][k]]);
        const x1 = xs[i], x2 = xs[j], h = 90 + 50 * k;
        glowStroke(ctx, c => { c.moveTo(x1, 528); c.quadraticCurveTo((x1 + x2) / 2, 528 - h * 2, x2, 528); }, col, 3, 12, a);
        text(ctx, nm, (x1 + x2) / 2, 528 - h - 14, { size: 24, font: F.sans, weight: 600, color: col, alpha: a });
      });
    }
    // the split into eight heads
    const sa = vis(S, 1, 8);
    if (sa > 0.002) {
      const p = t < S.s(5) ? clamp((t - S.w(2, 'projected')) / 2.2) : 1 + clamp((t - S.w(5, 'concatenated')) / 2.2);
      splitHeads(ctx, 480, 420, p, { w: 960, h: 150, alpha: sa });
      text(ctx, 'multi-head attention  ·  多头注意力', 960, 300, { size: 30, font: F.serif, italic: true, color: C.gold2, alpha: sa * vis(S, 1, 2) });
      show(S, 'h-proj', 960, 700, [2, 'own'], 3);
      // each head runs its own attention (illustrative patterns)
      const ha = sa * vis(S, 3, 5);
      if (ha > 0.002 && p >= 0.98 && p <= 1.02) HEADPAT.forEach((M, k) => {
        const sw = 960 / 8, bx = 480 - 7 * 34 / 2 + k * (sw + 34);
        heat(ctx, M, bx + 18, 250, sw - 36, sw - 36, { cmap: 'heat', key: 'hp' + k, alpha: ha * sstep(S.s(3) + k * 0.15, S.s(3) + k * 0.15 + 0.5, t), label: 'headpat' });
      });
      text(ctx, 'each head: its own attention pattern (illustrative)', 960, 690, { size: 22, font: F.sans, color: 'rgba(235,232,255,0.75)', alpha: ha * (1 - vis(S, 4)) });
      show(S, 'h-dims', 960, 700, 4, 5);
      // concatenate, then W_O
      const ca = sa * vis(S, [5, 'concatenated'], 8);
      show(S, 'h-wo', 960, 700, [5, 'mixes', 0, -1.2], 6);
      const wa = sa * vis(S, [5, 'mixes', 0, -1.2], 8);
      if (wa > 0.002) {
        arrow(ctx, 960, 620, 960, 640, KC.o, wa, 1, 2);
      }
      text(ctx, '8 heads × 64  =  1 head × 512  →  about the same cost', 960, 760, { size: 26, font: F.sans, weight: 500, color: C.gold2, alpha: sa * vis(S, 6, 7) });
      text(ctx, '8 个 64 维的头 = 1 个 512 维的头 → 计算量相近', 960, 800, { size: 22, font: F.zhSans, color: 'rgba(255,217,143,0.85)', alpha: sa * vis(S, 6, 7) });
      const pa = sa * vis(S, 7, 8);
      if (pa > 0.002) {
        text(ctx, 'W_Q, W_K, W_V, W_O:  4 × (512 × 512 + 512)  =  ' + fmtInt(EX.params.att), 960, 760, { size: 28, font: MONO, color: C.white, alpha: pa });
        text(ctx, 'parameters in one multi-head attention layer · 一个多头注意力层的参数', 960, 806, { size: 22, font: F.sans, color: 'rgba(235,232,255,0.75)', alpha: pa });
      }
      void ca;
    }
    // why: one head averages everything together
    const ba = vis(S, 8, 9);
    if (ba > 0.002) {
      const pats = [[0.1, 0.75, 0.1, 0.05], [0.05, 0.1, 0.1, 0.75], [0.7, 0.1, 0.15, 0.05]];
      RELS.forEach(([nm, col], k) => rowBars(ctx, pats[k], 240 + k * 340, 330, 260, 180, { kind: col, labels: TOK.en, title: nm, digits: null, alpha: ba }));
      const avg = [0, 1, 2, 3].map(j => (pats[0][j] + pats[1][j] + pats[2][j]) / 3);
      arrow(ctx, 1260, 420, 1340, 420, C.gold, ba * vis(S, [8, 'averaged']), 1, 2.4);
      rowBars(ctx, avg, 1380, 330, 300, 180, { kind: '#9a9ab0', labels: TOK.en, title: 'one head: one blur', digits: null, alpha: ba * vis(S, [8, 'averaged']) });
      note(ctx, 'one head mixes every relation into one average', '一个头把所有关系平均成一份', 960, 680, ba * vis(S, [8, 'blur']), { size: 24 });
    }
    const ea = vis(S, 9, 10);
    if (ea > 0.002) HEADPAT.forEach((M, k) => {
      const x = 330 + k * 160;
      heat(ctx, M, x, 380, 120, 120, { cmap: 'heat', key: 'hp' + k, alpha: ea });
      text(ctx, `head ${k + 1}`, x + 60, 540, { size: 20, font: F.sans, weight: 600, color: HEADC[k], alpha: ea });
    });
    note(ctx, 'different heads, different relations', '不同的头，不同的关系', 960, 640, ea, { size: 26 });
    // Table 3 rows (A), and Figure 2 (right)
    const ta = vis(S, 10, 11);
    const r3 = paperFig(ctx, 'table3', { u: 0.5, v: 0.40, z: 2.0 }, ta);
    tableMark(ctx, r3, 0.268, 0.305, C.teal, ta * vis(S, [10, 'eight']));
    tableMark(ctx, r3, 0.300, 0.330, C.coral, ta * vis(S, [10, 'single']));
    tableMark(ctx, r3, 0.366, 0.440, C.gold, ta * vis(S, [10, 'sixteen']));
    const fa = vis(S, 11, null);
    paperFig(ctx, 'fig2b', { u: 0.5, v: 0.5, z: 1 }, fa, { box: { x: 1180, y: 200, w: 520, h: 620 } });
    if (fa > 0.002) {
      splitHeads(ctx, 200, 420, 2, { w: 760, h: 120, alpha: fa, labels: true });
      show(S, 'h-mh', 600, 700, 11, null);
    }
  },
};

// ================================================================== V · one layer, then six
defs([
  ['l-ffn', R`\mathrm{FFN}(x)=\max(0,\;xW_1+b_1)\,W_2+b_2`, 46, C.white],
  ['l-ln', R`\mathrm{LayerNorm}\big(x+\mathrm{Sublayer}(x)\big)`, 46, C.white],
  ['l-post', R`\text{this paper:}\;\;\mathrm{LayerNorm}\big(x+\mathrm{Sublayer}(x)\big)`, 32, C.gold2],
  ['l-pre', R`\text{later models:}\;\;x+\mathrm{Sublayer}\big(\mathrm{LayerNorm}(x)\big)`, 32, 'rgba(235,232,255,0.7)'],
]);
function subBlock(ctx, x, y, w, h, label, col, a, o = {}) {
  glowFill(ctx, c => roundRect(c, x, y, w, h, 12), col, o.lit ? 22 : 0, a);
  glowStroke(ctx, c => roundRect(c, x, y, w, h, 12), o.lit ? C.gold : 'rgba(40,36,60,0.9)', o.lit ? 3 : 2, 0, a);
  text(ctx, label, x + w / 2, y + h / 2, { size: o.size || 24, font: F.sans, weight: 600, color: '#1b1a28', alpha: a });
}
SCENES.layer = {
  draw(ctx, S) {
    const t = S.t;
    const enc = { 'in-emb': 1, 'in-pe': 1, 'enc-mha': 1, 'enc-an1': 1, 'enc-ff': 1, 'enc-an2': 1 };
    const litA = t < S.w(0, 'feed') ? ['enc-mha'] : t < S.s(4) ? ['enc-ff'] : t < S.s(8) ? ['enc-an1', 'enc-an2'] : [];
    ARCH.draw(ctx, 1240, 150, 0.68, { built: enc, lit: litA, a: vis(S, 0, 8), zh: true });
    // the feed-forward network
    const fa = vis(S, 1, 4);
    if (fa > 0.002) {
      show(S, 'l-ffn', 600, 290, 1, 4);
      TOK.en.forEach((w, i) => {
        const y = 420 + i * 80, a = fa * vis(S, [1, 'separately']);
        text(ctx, w, 260, y, { size: 28, font: F.serif, italic: true, color: C.gold2, align: 'right', alpha: a });
        arrow(ctx, 280, y, 380, y, 'rgba(230,228,250,0.6)', a, 1, 1.6);
        subBlock(ctx, 390, y - 26, 200, 52, 'FFN', ARCH.FILL.ff, a, { size: 22 });
        arrow(ctx, 600, y, 700, y, 'rgba(230,228,250,0.6)', a, 1, 1.6);
      });
      text(ctx, 'the same network, applied to every row · 同一个网络作用于每一行', 480, 760, { size: 22, font: F.sans, color: 'rgba(235,232,255,0.8)', alpha: fa * vis(S, 3) });
      // widths 512 -> 2048 -> 512
      const wa = fa * vis(S, 2, 3);
      if (wa > 0.002) {
        const p = clamp((t - S.w(2, 'widens')) / 1.5);
        slab(ctx, 760, 400, 70, 60, { kind: 'x', shape: '512', alpha: wa });
        slab(ctx, 860, 400 - 90 * p, 70, 60 + 180 * p, { kind: '#3ab4ff', shape: '2,048 · ReLU', alpha: wa * sstep(0, 0.2, p) });
        slab(ctx, 960, 400, 70, 60, { kind: 'x', shape: '512', alpha: wa * vis(S, [2, 'back']) });
      }
    }
    // residual connection and layer normalization
    const ra = vis(S, 4, 8);
    if (ra > 0.002) {
      const x0 = 300, y0 = 640;
      show(S, 'l-ln', 620, 270, 4, 6);
      // x -> sublayer -> (+) <- x ; -> LayerNorm
      text(ctx, 'x', x0 - 40, y0, { size: 40, font: F.math, italic: true, color: C.white, alpha: ra });
      arrow(ctx, x0, y0, x0 + 120, y0, 'rgba(230,228,250,0.8)', ra, 1, 2);
      subBlock(ctx, x0 + 130, y0 - 40, 220, 80, 'Sublayer', ARCH.FILL.att, ra);
      const da = ra * vis(S, 7, 8);
      if (da > 0.002) { subBlock(ctx, x0 + 380, y0 - 30, 150, 60, 'Dropout 0.1', '#dcdcf4', da, { size: 20 }); }
      const ox = x0 + (da > 0.5 ? 560 : 380);
      arrow(ctx, x0 + 350, y0, ox + 12, y0, 'rgba(230,228,250,0.8)', ra, 1, 2);
      // the skip path
      const pulse = vis(S, 5, 6) > 0.5 ? mod(t - S.s(5), 1.6) / 1.6 : -1;
      glowStroke(ctx, c => { c.moveTo(x0 + 40, y0); c.lineTo(x0 + 40, y0 - 130); c.lineTo(ox + 40, y0 - 130); c.lineTo(ox + 40, y0 - 30); }, C.gold, 2.6, 12, ra * vis(S, [4, 'residual']));
      if (pulse >= 0) { const L = 130 + (ox - x0) + 100, d = pulse * L, px = d < 130 ? x0 + 40 : d < 130 + (ox - x0) ? x0 + 40 + (d - 130) : ox + 40, py = d < 130 ? y0 - d : d < 130 + (ox - x0) ? y0 - 130 : y0 - 130 + (d - 130 - (ox - x0)); dot(ctx, px, py, 9, C.gold, 18, ra); }
      glowStroke(ctx, c => c.arc(ox + 40, y0, 26, 0, TAU), C.white, 2, 0, ra);
      text(ctx, '+', ox + 40, y0, { size: 34, font: F.sans, color: C.white, alpha: ra });
      arrow(ctx, ox + 68, y0, ox + 130, y0, 'rgba(230,228,250,0.8)', ra, 1, 2);
      subBlock(ctx, ox + 140, y0 - 34, 200, 68, 'LayerNorm', ARCH.FILL.an, ra * vis(S, [4, 'normalization']), { size: 22 });
      text(ctx, 'residual: gradients flow straight through · 残差：梯度直接穿过', 620, 800, { size: 22, font: F.sans, color: C.gold2, alpha: ra * vis(S, 5, 6) });
      // post-norm here; pre-norm later
      const na = ra * vis(S, 6, 7);
      show(S, 'l-post', 620, 380, 6, 7);
      show(S, 'l-pre', 620, 440, [6, 'later'], 7);
      text(ctx, 'later — see chapter XI', 620, 490, { size: 20, font: F.sans, color: 'rgba(235,232,255,0.6)', alpha: na * vis(S, [6, 'later']) });
    }
    // parameters of one encoder layer
    const pa = vis(S, 8, 9);
    if (pa > 0.002) {
      const P = EX.params, rows = [['multi-head attention', P.att], ['feed-forward network', P.ffn], ['two LayerNorms', P.enc - P.att - P.ffn], ['one encoder layer', P.enc]];
      rows.forEach(([nm, v], i) => {
        const y = 330 + i * 90, a = pa * sstep(S.s(8) + 0.6 + i * 1.6, S.s(8) + 1.2 + i * 1.6, t), last = i === 3;
        if (last) glowStroke(ctx, c => { c.moveTo(560, y - 48); c.lineTo(1360, y - 48); }, 'rgba(230,228,250,0.5)', 1.4, 0, a);
        text(ctx, nm, 600, y, { size: 30, font: F.sans, weight: last ? 600 : 400, color: last ? C.gold2 : C.white, align: 'left', alpha: a });
        text(ctx, fmtInt(v), 1320, y, { size: 32, font: MONO, color: last ? C.gold : C.white, align: 'right', alpha: a });
      });
    }
    // stacking six layers
    const sa = vis(S, 9, null);
    if (sa > 0.002) {
      const n6 = t > S.s(10) ? 6 : 1 + Math.min(5, Math.floor(clamp((t - S.s(9) - 2) / 4) * 6));
      for (let k = 0; k < 6; k++) {
        const y = 720 - k * 82, a = sa * (k < n6 ? sstep(0, 1, n6 - k) : 0);
        const lit = vis(S, 11, 12) > 0.5 && Math.floor(mod((t - S.s(11)) * 1.3, 7)) === k;
        subBlock(ctx, 760, y, 400, 64, `encoder layer ${k + 1}`, ARCH.FILL.att, a, { lit, size: 22 });
      }
      text(ctx, '[n × 512]', 960, 820, { size: 26, font: MONO, color: 'rgba(235,232,255,0.85)', alpha: sa });
      arrow(ctx, 960, 800, 960, 790, 'rgba(230,228,250,0.6)', sa, 1, 1.6);
      text(ctx, '[n × 512]', 960, 270, { size: 26, font: MONO, color: 'rgba(235,232,255,0.85)', alpha: sa * vis(S, 12) });
      text(ctx, 'N = 6', 1260, 480, { size: 40, font: F.serif, italic: true, color: C.gold2, alpha: sa * vis(S, 10) });
      text(ctx, 'each word, in the context of the whole sentence', 960, 230, { size: 22, font: F.sans, color: 'rgba(235,232,255,0.75)', alpha: sa * vis(S, [12, 'context']) });
      chip(ctx, 'memory  →  decoder', 1400, 300, KC.o, sa * vis(S, 13), { size: 26 });
    }
  },
};

// ================================================================== VI · where is the order?
defs([
  ['o-eq1', R`\mathrm{softmax}\!\left(\frac{QK^{\top}}{\sqrt{d_k}}\right)V`, 54, C.white],
  ['o-pe', R`\begin{aligned}PE_{(pos,\,2i)}&=\sin\!\left(pos/10000^{2i/d_{\text{model}}}\right)\\ PE_{(pos,\,2i+1)}&=\cos\!\left(pos/10000^{2i/d_{\text{model}}}\right)\end{aligned}`, 44, C.white],
  ['o-wl', R`\lambda_i = 2\pi\cdot 10000^{2i/d_{\text{model}}}\;:\;\; 2\pi\;\to\;\approx 10000\cdot 2\pi`, 38, C.gold2],
  ['o-rot', R`\begin{pmatrix}PE_{pos+k,\,2i}\\ PE_{pos+k,\,2i+1}\end{pmatrix}=\begin{pmatrix}\cos k\omega_i & \sin k\omega_i\\ -\sin k\omega_i & \cos k\omega_i\end{pmatrix}\begin{pmatrix}PE_{pos,\,2i}\\ PE_{pos,\,2i+1}\end{pmatrix}`, 34, C.white],
]);
const PE50 = Array.from({ length: 50 }, (_, p) => Array.from({ length: 512 }, (_, j) => { const w = 1 / 10000 ** (2 * Math.floor(j / 2) / 512); return j % 2 ? Math.cos(p * w) : Math.sin(p * w); }));
const SHUF = [3, 2, 0, 1];
SCENES.order = {
  draw(ctx, S) {
    const t = S.t;
    const a0 = vis(S, 0, 1);
    show(S, 'o-eq1', 960, 380, 0, 1);
    text(ctx, 'where is the word order?  ·  词序在哪里？', 960, 560, { size: 32, font: F.serif, italic: true, color: C.gold2, alpha: a0 * vis(S, [0, 'order']) });
    // shuffle: the output rows move with their words, unchanged
    const sa = vis(S, 1, 3);
    if (sa > 0.002) {
      const p = eio((t - S.w(1, 'shuffle')) / 1.4);
      for (let i = 0; i < 4; i++) {
        const y = lerp(330 + i * 80, 330 + SHUF.indexOf(i) * 80, p);
        chip(ctx, TOK.en[i], 560, y + 28, C.azure, sa);
        grid(ctx, [EX.O[i]], 700, y, { kind: 'o', cell: 56, size: 19, alpha: sa, key: 'orow' + i });
      }
      text(ctx, 'output rows: same values, new order · 输出行：数值不变，顺序随之改变', 960, 700, { size: 24, font: F.sans, color: 'rgba(235,232,255,0.8)', alpha: sa * vis(S, [1, 'same']) });
      const ba = sa * vis(S, 2, 3);
      text(ctx, 'the cat sat down', 1420, 380, { size: 40, font: F.serif, italic: true, color: C.white, alpha: ba });
      text(ctx, '≡', 1420, 450, { size: 48, font: F.sans, color: C.coral, alpha: ba * vis(S, [2, 'down', 1]) });
      text(ctx, 'down sat the cat', 1420, 520, { size: 40, font: F.serif, italic: true, color: C.white, alpha: ba * vis(S, [2, 'down', 1]) });
      text(ctx, 'a bag of words · 一袋词', 1420, 600, { size: 24, font: F.sans, color: C.coral, alpha: ba });
    }
    // embedding + positional encoding
    const ea = vis(S, 3, 6);
    if (ea > 0.002) {
      const y = 330;
      text(ctx, 'embedding', 420, y - 50, { size: 24, font: F.sans, weight: 600, color: KC.x, alpha: ea });
      vecStrip(ctx, VEC_CAT, 280, y, 9, ea, KC.x);
      text(ctx, '+', 620, y + 17, { size: 44, font: F.sans, color: C.white, alpha: ea * vis(S, [3, 'adds']) });
      text(ctx, 'positional encoding', 820, y - 50, { size: 24, font: F.sans, weight: 600, color: C.gold, alpha: ea * vis(S, [3, 'adds']) });
      vecStrip(ctx, PE50[5].slice(0, 32), 680, y, 9, ea * vis(S, [3, 'adds']), C.gold);
      text(ctx, '=', 1020, y + 17, { size: 44, font: F.sans, color: C.white, alpha: ea * vis(S, 5) });
      vecStrip(ctx, VEC_CAT.map((v, i) => v + PE50[5][i]), 1080, y, 9, ea * vis(S, 5), C.white);
      text(ctx, 'still 512 numbers: added, not appended · 仍是 512 个数：相加，而非拼接', 960, 430, { size: 24, font: F.sans, color: C.gold2, alpha: ea * vis(S, 5) });
      show(S, 'o-pe', 960, 640, 4, 6);
    }
    // waves of many frequencies, the heatmap
    const wa = vis(S, 6, 9);
    if (wa > 0.002) {
      [0, 20, 60, 120].forEach((i, k) => {
        const w = 1 / 10000 ** (2 * i / 512), y = 300 + k * 120;
        plot(ctx, { x: 260, y, w: 620, h: 80 }, [{ fn: x => Math.sin(x * w), color: HEADC[k], p: clamp((t - S.s(6)) / 1.5) }],
          { xmin: 0, xmax: 50, ymin: -1.2, ymax: 1.2, alpha: wa * (1 - vis(S, 8)), label: 'wave' + k });
        text(ctx, `pair ${i}`, 240, y + 40, { size: 20, font: MONO, color: HEADC[k], align: 'right', alpha: wa * (1 - vis(S, 8)) });
      });
      text(ctx, 'position →', 880, 790, { size: 20, font: F.sans, color: 'rgba(235,232,255,0.7)', align: 'right', alpha: wa * (1 - vis(S, 8)) });
      show(S, 'o-wl', 1360, 420, 7, 8);
      const ha = wa * vis(S, 8, 9);
      heat(ctx, PE50, 420, 260, 1080, 520, { vmax: 1, key: 'pe50', alpha: ha });
      text(ctx, 'dimension (512) →', 1500, 805, { size: 20, font: F.sans, color: 'rgba(235,232,255,0.75)', align: 'right', alpha: ha });
      text(ctx, '↓ position', 400, 280, { size: 20, font: F.sans, color: 'rgba(235,232,255,0.75)', align: 'right', alpha: ha });
    }
    // rotation of one sine-cosine pair
    const ra = vis(S, 9, 12);
    if (ra > 0.002) {
      const cx = 560, cy = 520, Rr = 200, w = 1 / 10000 ** (2 * 6 / 512), k = 3;
      glowStroke(ctx, c => c.arc(cx, cy, Rr, 0, TAU), 'rgba(220,218,255,0.4)', 1.5, 0, ra);
      const pos = 2 + 3 * clamp((t - S.w(9, 'moving')) / 2.5);
      const ang = p => -p * w * 6;
      for (let q = 2; q <= 5; q++) { const an = ang(q); dot(ctx, cx + Rr * Math.cos(an), cy + Rr * Math.sin(an), 7, 'rgba(235,232,255,0.35)', 0, ra); }
      const an = ang(pos);
      dot(ctx, cx + Rr * Math.cos(an), cy + Rr * Math.sin(an), 12, C.gold, 20, ra);
      glowStroke(ctx, c => { c.moveTo(cx, cy); c.lineTo(cx + Rr * Math.cos(an), cy + Rr * Math.sin(an)); }, C.gold, 2, 8, ra);
      text(ctx, 'sin', cx + Rr + 40, cy, { size: 22, font: F.sans, color: 'rgba(235,232,255,0.7)', alpha: ra });
      text(ctx, 'cos', cx, cy - Rr - 30, { size: 22, font: F.sans, color: 'rgba(235,232,255,0.7)', alpha: ra });
      text(ctx, `moving k = ${k} positions rotates the pair by a fixed angle`, 560, 790, { size: 22, font: F.sans, color: C.gold2, alpha: ra * vis(S, [9, 'rotates']) });
      show(S, 'o-rot', 1300, 480, 10, 12);
      text(ctx, 'a linear function of PE(pos), the same for every pos', 1300, 640, { size: 22, font: F.sans, color: 'rgba(235,232,255,0.8)', alpha: ra * vis(S, [10, 'same']) });
      text(ctx, '→ attend by relative position · 按相对位置关注', 1300, 700, { size: 24, font: F.sans, weight: 500, color: C.teal, alpha: ra * vis(S, 11) });
    }
    // Table 3, row (E)
    const ta = vis(S, 12, 13);
    const r3 = paperFig(ctx, 'table3', { u: 0.5, v: 0.6, z: 1.2 }, ta);
    tableMark(ctx, r3, 0.268, 0.305, C.teal, ta * vis(S, [12, 'against']));
    tableMark(ctx, r3, 0.905, 0.945, C.gold, ta * vis(S, [12, 'row']));
    note(ctx, 'sinusoids kept: they may extend to longer sentences', '保留正弦编码：它可能推广到更长的句子', 960, 480, vis(S, 13, null), { size: 30 });
  },
};

// ================================================================== VII · the decoder
defs([
  ['d-mask', R`\text{score}_{ij} = -\infty \quad (j > i)`, 40, C.red],
  ['d-beam', R`\text{beam}=4,\qquad \alpha = 0.6`, 40, C.gold2],
]);
const DEC_IN = ['<s>', 'die', 'Katze', 'setzte'];
const BEAM = [['die', 'der', 'eine', 'das'], ['Katze', 'Kater', 'Katz', 'Hund'], ['setzte', 'saß', 'legte', 'sitzt'], ['sich', 'hin', 'nieder', '.']];
SCENES.decoder = {
  draw(ctx, S) {
    const t = S.t;
    const dec = ['out-emb', 'out-pe', 'dec-mmha', 'dec-an1', 'dec-cross', 'dec-an2', 'dec-ff', 'dec-an3', 'linear', 'softmax'];
    const order3 = [S.w(12, 'masked'), S.w(12, 'cross'), S.w(12, 'feed')];
    const lit = t < S.s(1) ? dec : t < S.s(2) ? ['dec-mmha', 'dec-cross', 'dec-ff'] : t > S.s(9) && t < S.s(12) ? ['dec-cross'] :
      t >= S.s(12) ? [['dec-mmha'], ['dec-cross'], ['dec-ff']][order3.filter(x => t >= x).length - 1] || [] : [];
    const aA = Math.max(vis(S, 0, 2), vis(S, 9, 11), vis(S, 12, 13));
    ARCH.draw(ctx, 1120, 130, 0.7, { built: 'all', lit, a: aA, zh: true });
    // shifted right
    const sa = vis(S, 2, 4);
    if (sa > 0.002) {
      DEC_IN.forEach((w, i) => {
        const x = 420 + i * 190;
        chip(ctx, w, x, 520, C.teal, sa, { size: 26 });
        chip(ctx, TOK.de[i], x + 95 * 0 + 0, 360, C.gold, sa * vis(S, [2, 'shifted']), { size: 26 });
        arrow(ctx, x, 488, x, 396, 'rgba(230,228,250,0.6)', sa * vis(S, [2, 'shifted']), 1, 1.6);
      });
      text(ctx, 'input (shifted right)', 310, 520, { size: 20, font: F.sans, color: 'rgba(235,232,255,0.75)', align: 'right', alpha: sa });
      text(ctx, 'predicts', 310, 360, { size: 20, font: F.sans, color: 'rgba(235,232,255,0.75)', align: 'right', alpha: sa * vis(S, [2, 'shifted']) });
      const ia = sa * vis(S, 3);
      if (ia > 0.002) {
        const i = 2, x = 420 + i * 190;
        for (let j = 0; j < 4; j++) {
          const ok = j <= i, xj = 420 + j * 190;
          glowStroke(ctx, c => { c.moveTo(x, 560); c.quadraticCurveTo((x + xj) / 2, 660, xj, 560); }, ok ? C.teal : C.red, 2.4, 10, ia * (j === i ? 0 : 1));
          if (!ok) text(ctx, '✕', xj, 600, { size: 30, font: F.sans, color: C.red, alpha: ia });
        }
        text(ctx, 'may look back, never ahead · 只能往回看，不能往前看', 710, 720, { size: 24, font: F.sans, weight: 500, color: C.gold2, alpha: ia });
      }
    }
    // the mask on the worked example
    const ma = vis(S, 4, 7);
    if (ma > 0.002) {
      const mk = sstep(S.w(4, 'minus') - 0.3, S.w(4, 'minus') + 0.8, t);
      const after = sstep(S.s(5) + 1.0, S.s(5) + 1.8, t);
      grid(ctx, EX.Ss, 560, 330, { kind: 's', cell: 64, size: 21, digits: 1, rows: TOK.en, cols: TOK.en, mask: mk, alpha: ma * (1 - after), label: 'masked scores' });
      grid(ctx, EX.masked.A, 560, 330, { kind: 'a', cell: 64, size: 21, rows: TOK.en, cols: TOK.en, alpha: ma * after,
        hi: { cells: t > S.w(6, 'first') ? (t > S.w(6, 'turns') ? [[0, 0], [1, 0]] : [[0, 0]]) : [] } });
      show(S, 'd-mask', 1200, 400, [4, 'minus'], 5);
      const ca = ma * vis(S, [6, 'cat']);
      if (ca > 0.002) {
        text(ctx, 'before the mask:  cat → sat  ' + fmtNum(EX.A[1][2]), 1000, 420, { size: 28, font: MONO, color: 'rgba(235,232,255,0.6)', align: 'left', alpha: ca });
        text(ctx, 'with the mask:  cat → the  ' + fmtNum(EX.masked.A[1][0]), 1000, 480, { size: 28, font: MONO, color: C.gold2, align: 'left', alpha: ca * vis(S, [6, 'turns']) });
      }
      text(ctx, 'after softmax: exactly 0 above the diagonal · softmax 之后：对角线以上恰好为 0', 840, 680, { size: 22, font: F.sans, color: C.teal, alpha: ma * vis(S, 5, 6) });
    }
    // training: all at once; generating: one at a time
    const pa = vis(S, 7, 9);
    if (pa > 0.002) {
      const tr = vis(S, 7, 8);
      text(ctx, 'training: every position at once · 训练：所有位置同时计算', 960, 300, { size: 28, font: F.sans, weight: 600, color: C.teal, alpha: pa * tr });
      DEC_IN.forEach((w, i) => {
        const x = 520 + i * 290, on = tr > 0.5 && t > S.w(7, 'parallel');
        chip(ctx, w, x, 560, C.teal, pa * tr, { size: 26 });
        arrow(ctx, x, 528, x, 420, on ? C.gold : 'rgba(230,228,250,0.5)', pa * tr, 1, on ? 3 : 1.6);
        chip(ctx, TOK.de[i], x, 384, C.gold, pa * tr, { size: 26, glow: on ? 14 : 0 });
      });
      const ga = vis(S, 8, 9);
      text(ctx, 'generating: one token at a time · 生成：一次一个词元', 960, 300, { size: 28, font: F.sans, weight: 600, color: C.gold, alpha: pa * ga });
      const n = Math.floor(clamp((t - S.s(8)) / 4) * 5);
      ['<s>', ...TOK.de].forEach((w, i) => chip(ctx, w, 420 + i * 260, 500, i ? C.gold : C.teal, pa * ga * (i <= n ? 1 : 0), { size: 28 }));
    }
    // cross-attention: queries from the decoder, keys and values from the encoder
    const xa = vis(S, 10, 12);
    if (xa > 0.002) {
      grid(ctx, EX.cross.Q, 220, 360, { kind: 'q', cell: 50, size: 18, alpha: xa, label: 'Q  (decoder)' });
      grid(ctx, EX.K, 520, 360, { kind: 'k', cell: 50, size: 18, alpha: xa * vis(S, [10, 'keys']), label: 'K  (encoder)' });
      grid(ctx, EX.V, 820, 360, { kind: 'v', cell: 50, size: 18, alpha: xa * vis(S, [10, 'keys']), label: 'V  (encoder)' });
      text(ctx, 'each German position searches the English sentence', 520, 680, { size: 24, font: F.sans, color: C.gold2, alpha: xa * vis(S, 11) });
    }
    // the decoder layer's three sub-layers
    const la = vis(S, 12, 13);
    [['masked self-attention · 掩码自注意力', 'over the German so far'], ['cross-attention · 交叉注意力', 'over the English'], ['feed-forward · 前馈网络', 'each position']].forEach(([a, b], i) => {
      const y = 380 + i * 110, aa = la * sstep(order3[i] - 0.2, order3[i] + 0.4, t);
      text(ctx, `${i + 1}`, 200, y, { size: 36, font: F.serif, weight: 600, color: C.gold, alpha: aa });
      text(ctx, a, 250, y - 8, { size: 28, font: F.sans, weight: 600, color: C.white, align: 'left', alpha: aa });
      text(ctx, b, 250, y + 28, { size: 20, font: F.sans, color: 'rgba(235,232,255,0.7)', align: 'left', alpha: aa });
    });
    // cross-attention weights on the toy example
    const wa = vis(S, 13, 15);
    if (wa > 0.002) {
      const cues = [[13, 'produce'], [13, 'kat'], [13, 'zets'], [13, 'zikh']];
      const lit2 = cues.map((c, i) => [i, i]).filter((_, i) => t > cue(S, cues[i]));
      grid(ctx, EX.cross.A, 700, 330, { kind: 'a', cell: 70, size: 22, rows: TOK.de.map(w => '→ ' + w), cols: TOK.en, alpha: wa * vis(S, 13, 14), hi: { cells: lit2 } });
      // every decoder position to every input word
      const ba = wa * vis(S, 14, 15);
      if (ba > 0.002) {
        const xt = i => 520 + i * 290;
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
          const w = EX.cross.A[i][j];
          glowStroke(ctx, c => { c.moveTo(xt(i), 400); c.lineTo(xt(j), 640); }, C.gold, 0.6 + 8 * w, 8 * w, ba * (0.25 + 0.75 * w));
        }
        TOK.de.forEach((w, i) => chip(ctx, w, xt(i), 370, C.teal, ba, { size: 26 }));
        TOK.en.forEach((w, i) => chip(ctx, w, xt(i), 670, C.azure, ba, { size: 26 }));
        text(ctx, 'the 2014 idea, now without recurrence · 2014 年的想法，如今不再需要循环', 960, 780, { size: 24, font: F.sans, color: C.gold2, alpha: ba * vis(S, [14, 'recurrence']) });
      }
    }
    // the output layer: 37,000 scores, softmax; shared weights; beam search
    const oa = vis(S, 15, 17);
    if (oa > 0.002) {
      slab(ctx, 240, 420, 60, 160, { kind: 'o', shape: '[512]', alpha: oa });
      arrow(ctx, 320, 500, 420, 500, C.gold, oa, 1, 2);
      text(ctx, 'Linear', 370, 470, { size: 20, font: F.sans, color: C.gold2, alpha: oa });
      const bars = Array.from({ length: 120 }, (_, i) => { const r = mulberry(5 + i); return 0.05 + 0.2 * r(); });
      bars[37] = 1;
      bars.forEach((v, i) => glowFill(ctx, c => c.rect(440 + i * 9, 600 - 160 * v, 6, 160 * v), i === 37 ? C.gold : 'rgba(150,150,200,0.5)', 0, oa));
      text(ctx, '37,000 scores, one per token  →  softmax  →  probabilities', 980, 660, { size: 24, font: F.sans, color: 'rgba(235,232,255,0.85)', alpha: oa });
      text(ctx, 'Katze', 440 + 37 * 9, 410, { size: 26, font: F.serif, italic: true, color: C.gold2, alpha: oa * vis(S, [15, 'softmax']) });
      slab(ctx, 1500, 400, 200, 140, { kind: 'a', shape: '[m × 37,000]', label: 'output', alpha: oa * vis(S, 16) });
    }
    const ea = vis(S, 17, 18);
    if (ea > 0.002) {
      slab(ctx, 820, 330, 280, 300, { kind: 'x', shape: '[37,000 × 512]', label: 'one matrix', alpha: ea });
      [['input embedding', 400, [17, 'input']], ['output embedding', 960, [17, 'output']], ['final linear layer', 1520, [17, 'final']]].forEach(([nm, x, c]) => {
        const a = ea * vis(S, c);
        arrow(ctx, 960, 690, x, 760, C.gold, a, 1, 2.2);
        text(ctx, nm, x, 800, { size: 26, font: F.sans, weight: 500, color: C.gold2, alpha: a });
      });
    }
    const ba = vis(S, 18, null);
    if (ba > 0.002) {
      const steps = Math.floor(clamp((t - S.s(18)) / 7) * 4.99);
      BEAM.forEach((col, s) => col.forEach((w, k) => {
        const x = 360 + s * 330, y = 300 + k * 110, a = ba * (s <= steps ? 1 : 0), kept = k < 4;
        chip(ctx, w, x, y, k === 0 ? C.gold : C.teal, a * (kept ? (k === 0 ? 1 : 0.6) : 0.3), { size: 24 });
        if (s > 0) arrow(ctx, x - 250, 300, x - 70, y, 'rgba(230,228,250,0.35)', a * 0.8, 1, 1.4);
      }));
      text(ctx, 'beam search (illustrative): keep the 4 best partial translations · 束搜索（示意）：每步保留 4 个最佳部分译文', 960, 760, { size: 22, font: F.sans, color: 'rgba(235,232,255,0.8)', alpha: ba });
      show(S, 'd-beam', 960, 220, [18, 'penalty'], null);
    }
  },
};
