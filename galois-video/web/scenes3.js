/* Chapters VIII–XI and the end card: radicals give solvable groups, the general polynomial has group Sₙ,
   Sₙ is not solvable for n ≥ 5, and the conclusion. */
'use strict';

// ================================================================== chapter VIII: radicals make abelian layers
defs([
  ['ra-z', R`\zeta^n = 1: \qquad 1,\ \zeta,\ \zeta^2,\ \dots,\ \zeta^{n-1}`, 44],
  ['ra-Kz', R`K(\zeta) = \text{splitting field of } x^n - 1`, 42],
  ['ra-ab', R`\zeta \mapsto \zeta^k, \ \ \zeta \mapsto \zeta^l: \qquad \sigma_k\sigma_l(\zeta) = \zeta^{kl} = \sigma_l\sigma_k(\zeta)`, 42],
  ['ra-w', R`\omega \;\mapsto\; \omega^2 = \bar{\omega}`, 54, C.gold2],
  ['ra-k1', R`\alpha^n = a \in K: \qquad \text{roots } \alpha,\ \alpha\zeta,\ \dots,\ \alpha\zeta^{n-1} \in K(\alpha)`, 42],
  ['ra-k2', R`\sigma(\alpha) = \alpha\,\zeta_\sigma, \qquad \sigma\tau(\alpha) = \alpha\,\zeta_\sigma\,\zeta_\tau`, 44],
  ['ra-k3', R`\mathrm{Gal}(K(\alpha)/K) \;\hookrightarrow\; \{1, \zeta, \dots, \zeta^{n-1}\}: \ \text{cyclic}`, 42, C.gold2],
  ['ra-sol', R`G = G_0 \trianglerighteq G_1 \trianglerighteq \cdots \trianglerighteq G_k = \{e\}, \qquad G_i / G_{i+1} \text{ abelian}`, 42],
  ['ra-l3', R`(H \cap G_i) / (H \cap G_{i+1}) \;\hookrightarrow\; G_i / G_{i+1}`, 36],
  ['ra-l4', R`\pi(G_i) / \pi(G_{i+1}) \ \text{ is a quotient of } \ G_i / G_{i+1}`, 36],
  ['ra-thm', R`f \text{ solvable by radicals} \;\Longrightarrow\; \mathrm{Gal}(f) \text{ solvable}`, 50, C.gold2],
  ['ra-s1', R`N = n_1 n_2 \cdots n_r: \quad \text{adjoin } \zeta_N \text{ first}`, 40],
  ['ra-s2', R`\text{adjoin every conjugate} \;\Rightarrow\; M/K \text{ a splitting field}, \ \ L \subseteq M`, 40],
  ['ra-s3', R`\text{each step: an abelian Galois group}`, 40],
  ['ra-s4', R`\mathrm{Gal}(M/K) \text{ is solvable}`, 44, C.gold2],
  ['ra-s5', R`\mathrm{Gal}(L/K) \cong \mathrm{Gal}(M/K)\,/\,\mathrm{Gal}(M/L) \;\Rightarrow\; \text{solvable}`, 40, C.gold2],
  ['tw-K', R`K`, 32], ['tw-Kz', R`K(\zeta)`, 32], ['tw-K1', R`K(\zeta, \alpha_1, \dots)`, 32], ['tw-M', R`M`, 32], ['tw-L', R`L`, 32],
  ['tw-G0', R`\mathrm{Gal}(M/K)`, 30], ['tw-G1', R`\mathrm{Gal}(M/K(\zeta))`, 30], ['tw-G2', R`\cdots`, 30], ['tw-G3', R`\{e\}`, 30],
  ['tx-Q', R`\mathbb{Q}`, 34], ['tx-Qw', R`\mathbb{Q}(\omega)`, 34], ['tx-L', R`\mathbb{Q}(\omega, \sqrt[3]{2})`, 34],
  ['tx-S3', R`S_3`, 34], ['tx-A3', R`A_3`, 34], ['tx-e', R`\{e\}`, 34],
]);
// the n-th roots of unity (or the roots of x^n - a, radius r) on a circle; perm k sends ζ^j to ζ^(kj)
function unityCircle(ctx, cx, cy, R, n, a, o = {}) {
  if (a <= 0.002) return;
  glowStroke(ctx, c => c.arc(cx, cy, R, 0, TAU), 'rgba(215,210,255,0.25)', 1.2, 0, a);
  const rot = (o.turn || 0) * TAU / n;
  const P = j => [cx + R * Math.cos(j * TAU / n + rot + (o.phase || 0)), cy - R * Math.sin(j * TAU / n + rot + (o.phase || 0))];
  if (o.mul && o.arrows) for (let j = 1; j < n; j++) {
    const k = (j * o.mul) % n; if (k === j) continue;
    const [x1, y1] = P(j), [x2, y2] = P(k);
    glowStroke(ctx, c => { c.moveTo(x1, y1); c.quadraticCurveTo(cx + (x1 + x2 - 2 * cx) * 0.2, cy + (y1 + y2 - 2 * cy) * 0.2, x2, y2); }, hexA(C.gold, 0.7), 1.8, 6, a * o.arrows);
  }
  for (let j = 0; j < n; j++) {
    const [x, y] = P(j);
    jewel(ctx, x, y, 8, j === 0 && !o.alpha ? C.gold2 : C.cyan, a);
    const lb = o.alpha ? (j === 0 ? 'α' : `αζ${j > 1 ? '⁰¹²³⁴⁵⁶'[j] : ''}`) : (j === 0 ? '1' : `ζ${j > 1 ? '⁰¹²³⁴⁵⁶'[j] : ''}`);
    const ux = (x - cx) / R, uy = (y - cy) / R;
    text(ctx, lb, x + ux * 40, y + uy * 36, { size: 28, font: F.serif, italic: true, color: C.white, alpha: a });
  }
}
// tower of fields (left) matched to a chain of groups (right)
function towerChain(ctx, S, rows, a, o = {}) {
  if (a <= 0.002) return;
  const n = rows.length, y0 = o.y0 || 760, dy = o.dy || 140, xl = o.xl || 520, xr = o.xr || 1400;
  rows.forEach(([f, g, wf, wg, c, lab], i) => {
    const b = a * (c ? vis(S, c, null) : 1), y = y0 - i * dy;
    lattice(ctx, [[f, xl, y, wf]], [], b);
    lattice(ctx, [[g, xr, y, wg]], [], b);
    ctx.save(); ctx.setLineDash([4, 10]); glowStroke(ctx, cc => { cc.moveTo(xl + wf / 2 + 14, y); cc.lineTo(xr - wg / 2 - 14, y); }, hexA(C.gold, 0.4), 1.2, 0, b); ctx.restore();
    if (i) {
      text(ctx, '∪', xl, y + dy / 2, { size: 34, font: F.serif, color: C.dim, alpha: b, rot: 0 });
      text(ctx, '⊴', xr, y + dy / 2, { size: 32, font: F.serif, color: C.gold, alpha: b });
      if (lab) text(ctx, lab, xr + 40, y + dy / 2, { size: 24, font: F.serif, italic: true, color: C.teal, alpha: b * (o.labs ?? 1), align: 'left' });
    }
  });
}
SCENES.radicals = {
  draw(ctx, S) {
    const ia = vis(S, 0, 1);
    if (ia > 0.002) {
      pill(ctx, 700, 540, 'adjoin a root', '添加一个根', C.violet, ia, { size: 34 });
      arrow(ctx, 860, 540, 1060, 540, C.gold, ia, eout(prog(S, [0, 'groups'], 0.8)));
      pill(ctx, 1240, 540, 'an abelian group', '交换群', C.cyan, ia * vis(S, [0, 'groups'], null), { size: 34 });
    }
    // lemma one: roots of unity
    const ua = vis(S, 1, 4);
    if (ua > 0.002) {
      theorem(ctx, { x: 960, y: 250, w: 840, h: 112, title: 'Roots of unity', zh: '单位根', kind: 'lemma' }, vis(S, 1, 3));
      const n = S.t < S.s(3) ? 5 : 3;
      const mulOn = S.t >= cue(S, [2, 'every']) && S.t < S.s(3);
      unityCircle(ctx, 560, 560, 200, n, ua * (n === 5 ? vis(S, 1, 3) : vis(S, 3, 4)), { mul: 2, arrows: mulOn ? vis(S, [2, 'every'], 3) : 0 });
      show(S, 'ra-z', 1380, 440, [1, 'zeta'], 3, { wipe: true });
      show(S, 'ra-Kz', 1380, 540, [1, 'splitting'], 3, { wipe: true });
      show(S, 'ra-ab', 1380, 660, [2, 'combine'], 3, { wipe: true, scale: 0.86 });
      label(ctx, S, 'the group is abelian', 1380, 760, [2, 'abelian'], 3, { size: 30, font: F.serif, italic: true, color: C.gold2 });
      label(ctx, S, 'ζ ↦ ζ²', 560, 820, [2, 'every'], 3, { size: 30, font: F.serif, italic: true, color: C.gold });
      show(S, 'ra-w', 1300, 540, [3, 'omega'], 4, { wipe: true });
    }
    // lemma two: adjoining an n-th root
    const ka = vis(S, 4, 6);
    if (ka > 0.002) {
      theorem(ctx, { x: 960, y: 250, w: 840, h: 112, title: 'Adjoining n-th roots', zh: '添加 n 次根', kind: 'lemma' }, ka);
      const turn = S.t >= cue(S, [5, 'sends']) ? eio(prog(S, [5, 'sends'], 1.4)) : 0;
      unityCircle(ctx, 560, 560, 220, 5, ka, { alpha: true, turn, phase: 0.35 });
      show(S, 'ra-k1', 1380, 440, [4, 'let'], 6, { wipe: true, scale: 0.86 });
      show(S, 'ra-k2', 1380, 560, [5, 'sends'], 6, { wipe: true });
      show(S, 'ra-k3', 1380, 680, [5, 'cyclic'], 6, { wipe: true, scale: 0.86 });
    }
    // solvable groups: commutative layers
    const sa = vis(S, 6, 9);
    if (sa > 0.002) {
      theorem(ctx, { x: 260, y: 236, w: 1400, h: 190, title: 'Solvable group', zh: '可解群', kind: 'definition' }, vis(S, 6, 7));
      tex('ra-sol', 960, 375, { alpha: vis(S, 6, 7) * vis(S, [6, 'chain'], null) });
      const la = vis(S, [6, 'apart'], 7);
      for (let i = 0; i < 4; i++) {
        const y = 520 + i * 70, w = 700 - i * 110;
        const sep = 14 * eout(prog(S, [6, 'apart'], 1.2));
        glowFill(ctx, c => roundRect(c, 960 - w / 2, y + i * sep, w, 56, 12), hexA([C.cyan, C.teal, C.lime, C.gold][i], 0.22), 0, la);
        glowStroke(ctx, c => roundRect(c, 960 - w / 2, y + i * sep, w, 56, 12), [C.cyan, C.teal, C.lime, C.gold][i], 1.5, 8, la);
        text(ctx, 'abelian layer', 960, y + 28 + i * sep, { size: 24, font: F.serif, italic: true, alpha: la });
      }
      const l3 = vis(S, 7, 9), l4 = vis(S, 8, 9);
      theorem(ctx, { x: 160, y: 300, w: 780, h: 220, title: 'Subgroups', zh: '子群', kind: 'lemma' }, l3);
      tex('ra-l3', 550, 460, { alpha: l3 });
      theorem(ctx, { x: 980, y: 300, w: 780, h: 220, title: 'Quotients', zh: '商群', kind: 'lemma' }, l4);
      tex('ra-l4', 1370, 460, { alpha: l4 });
      label(ctx, S, 'stay solvable  ·  仍然可解', 960, 620, 7, 9, { size: 32, font: F.serif, italic: true, color: C.gold2 });
    }
    // the theorem and its proof
    const ta = vis(S, 9, 10);
    if (ta > 0.002) { theorem(ctx, { x: 260, y: 360, w: 1400, h: 200, title: 'Radicals give solvable groups', zh: '根式给出可解群', kind: 'theorem' }, ta); tex('ra-thm', 960, 505, { alpha: ta }); }
    const pa = vis(S, 10, 15);
    if (pa > 0.002) {
      [['ra-s1', 10, 11], ['ra-s2', 11, 12], ['ra-s3', 12, 13], ['ra-s4', [13, 'solvable'], 14], ['ra-s5', 14, 15]].forEach(([id, f, t]) => show(S, id, 960, 262, f, t, { wipe: true }));
      towerChain(ctx, S, [['tw-K', 'tw-G0', 70, 170, null], ['tw-Kz', 'tw-G1', 110, 240, [10, 'adjoin'], 'abelian (lemma one)'], ['tw-K1', 'tw-G2', 200, 80, [11, 'step'], 'abelian (lemma two)'], ['tw-M', 'tw-G3', 70, 80, [11, 'top'], 'abelian (lemma two)']],
        pa, { y0: 780, dy: 140, labs: vis(S, 12, null) });
      const lm = pa * vis(S, [11, 'containing'], null);
      lattice(ctx, [['tw-L', 220, 430, 70, C.rose]], [], lm);
      glowStroke(ctx, c => { c.moveTo(256, 410); c.lineTo(484, 360); }, hexA(C.rose, 0.6), 1.4, 0, lm);
      text(ctx, '⊆', 370, 370, { size: 30, font: F.serif, color: C.rose, alpha: lm });
    }
    const xa = vis(S, 15, null);
    if (xa > 0.002) {
      label(ctx, S, 'x³ − 2', 960, 270, 15, null, { size: 44, font: F.serif, weight: 600, color: C.gold2 });
      towerChain(ctx, S, [['tx-Q', 'tx-S3', 70, 80, null], ['tx-Qw', 'tx-A3', 110, 80, [15, 'omega'], 'quotient of size 2'], ['tx-L', 'tx-e', 190, 80, [15, 'cube'], 'quotient of size 3']],
        xa, { y0: 740, dy: 180, labs: vis(S, [15, 'quotients'], null) });
    }
  },
};

// ================================================================== chapter IX: the general polynomial
defs([
  ['ge-gen', R`x^n + a_1x^{n-1} + a_2x^{n-2} + \cdots + a_n`, 60],
  ['ge-quad', R`x^2 + ax + b: \qquad x = -\frac{a}{2} \pm \sqrt{\frac{a^2}{4} - b}`, 50],
  ['ge-prod', R`(x - x_1)(x - x_2)\cdots(x - x_n)`, 54],
  ['ge-el', R`= x^n - s_1x^{n-1} + s_2x^{n-2} - \cdots + (-1)^n s_n`, 48],
  ['ge-s', R`s_1 = \textstyle\sum_i x_i, \qquad s_2 = \sum_{i<j} x_ix_j, \qquad \dots, \qquad s_n = x_1x_2\cdots x_n`, 42, C.gold2],
  ['ge-2', R`(x - x_1)(x - x_2) = x^2 - (x_1 + x_2)\,x + x_1x_2`, 46],
  ['ge-3', R`s_1 = x_1 + x_2 + x_3, \qquad s_2 = x_1x_2 + x_1x_3 + x_2x_3, \qquad s_3 = x_1x_2x_3`, 42],
  ['ge-ind', R`P(s_1, \dots, s_n) = 0 \;\Longrightarrow\; P = 0`, 56, C.gold2],
  ['ge-ps', R`s_1^2 - 2s_2 = x_1^2 + x_2^2 + \cdots + x_n^2 \;\neq\; 0`, 48],
  ['ge-lt', R`\mathrm{lead}(s_k) = x_1x_2\cdots x_k`, 44],
  ['ge-lm', R`\mathrm{lead}\big(s_1^{a_1}s_2^{a_2}\cdots s_n^{a_n}\big) = x_1^{a_1 + \cdots + a_n}\, x_2^{a_2 + \cdots + a_n} \cdots x_n^{a_n}`, 42],
  ['ge-y1', R`s_1^2\,s_2 \;\to\; x_1^3x_2`, 42], ['ge-y2', R`s_1\,s_3 \;\to\; x_1^2x_2x_3`, 42],
  ['ge-yex', R`s_1^2\,s_2\,s_3 \;\to\; x_1^4\,x_2^2\,x_3`, 42],
  ['ge-KL', R`K = \mathbb{Q}(s_1, \dots, s_n) \;\subset\; L = \mathbb{Q}(x_1, \dots, x_n)`, 48],
  ['ge-sh', R`\sigma(s_k) = s_k \;\Rightarrow\; \sigma \in \mathrm{Gal}(L/K)`, 46],
  ['ge-le', R`|\mathrm{Gal}(L/K)| \le n!`, 46],
  ['ge-sn', R`\mathrm{Gal}(L/K) = S_n`, 64, C.gold2],
]);
// a staircase (Young diagram) for s1^a1 ... sn^an: a_k columns of height k; row i has x_i's exponent boxes
function staircase(ctx, x, y, a, sz, A, p = 1) {
  if (A <= 0.002) return;
  const cols = []; for (let k = a.length; k >= 1; k--) for (let j = 0; j < a[k - 1]; j++) cols.push(k);
  const kc = [C.gold, C.cyan, C.rose, C.lime];
  cols.forEach((h, ci) => {
    const ca = A * sstep(ci / cols.length, (ci + 1) / cols.length, p);
    for (let r = 0; r < h; r++) {
      glowFill(ctx, c => roundRect(c, x + ci * sz + 3, y + r * sz + 3, sz - 6, sz - 6, 6), hexA(kc[h - 1], 0.3), 0, ca);
      glowStroke(ctx, c => roundRect(c, x + ci * sz + 3, y + r * sz + 3, sz - 6, sz - 6, 6), kc[h - 1], 1.4, 6, ca);
    }
    text(ctx, `s${'₁₂₃₄'[h - 1]}`, x + ci * sz + sz / 2, y - 22, { size: 22, font: F.serif, italic: true, color: kc[h - 1], alpha: ca });
  });
  for (let r = 0; r < a.length; r++) text(ctx, `x${'₁₂₃₄'[r]}`, x - 34, y + r * sz + sz / 2, { size: 26, font: F.serif, italic: true, color: C.white, alpha: A });
}
const SHUF = [[1, 2, 3, 4, 0], [2, 0, 4, 1, 3], [4, 3, 0, 2, 1], [3, 4, 1, 0, 2], [0, 2, 1, 4, 3], [2, 3, 4, 0, 1]];
SCENES.general = {
  draw(ctx, S) {
    show(S, 'ge-gen', 960, 440, 0, 1, { wipe: true });
    label(ctx, S, 'coefficients: free symbols, not numbers', 960, 560, [0, 'symbols'], 1, { size: 32, font: F.serif, italic: true, color: C.gold2 });
    show(S, 'ge-quad', 960, 440, 1, 2, { wipe: true });
    label(ctx, S, 'an expression in radicals over ℚ(a, b)', 960, 580, [1, 'expression'], 2, { size: 30, font: F.serif, italic: true, color: C.gold2 });
    // roots first, coefficients second
    const ra = vis(S, 2, 5);
    if (ra > 0.002) {
      for (let i = 0; i < 5; i++) { const t = -PI / 2 + i * TAU / 5; jewel(ctx, 1580 + 110 * Math.cos(t), 330 + 110 * Math.sin(t), 8, [C.gold, C.cyan, C.rose, C.lime, C.violet][i], ra * vis(S, [2, 'variables', 0, i * 0.2], null)); text(ctx, `x${'₁₂₃₄₅'[i]}`, 1580 + 150 * Math.cos(t), 330 + 150 * Math.sin(t), { size: 26, font: F.serif, italic: true, alpha: ra * vis(S, [2, 'variables', 0, i * 0.2], null) }); }
      show(S, 'ge-prod', 780, 380, [2, 'multiply'], 4, { wipe: true });
      show(S, 'ge-el', 780, 480, 3, 4, { wipe: true });
      show(S, 'ge-s', 960, 620, [3, 'elementary'], 4, { wipe: true });
      label(ctx, S, 'the elementary symmetric polynomials  ·  初等对称多项式', 960, 720, [3, 'elementary'], 4, { size: 26, font: F.serif, italic: true, color: C.gold2 });
      show(S, 'ge-2', 960, 440, 4, 5, { wipe: true }); show(S, 'ge-3', 960, 590, [4, 'three'], 5, { wipe: true, scale: 0.9 });
    }
    // independence
    const ia = vis(S, 5, 7);
    if (ia > 0.002) { theorem(ctx, { x: 460, y: 250, w: 1000, h: 200, title: 'The sᵢ are algebraically independent', zh: '代数无关', kind: 'theorem' }, ia); tex('ge-ind', 960, 395, { alpha: ia * vis(S, [5, 'nonzero'], null) }); }
    show(S, 'ge-ps', 960, 580, [6, 'example'], 7, { wipe: true });
    show(S, 'ge-lt', 960, 280, 7, 8, { wipe: true });
    label(ctx, S, 'dictionary order: x₁ first, then x₂, …', 960, 360, [7, 'dictionary'], 8, { size: 28, font: F.serif, italic: true, color: C.dim });
    show(S, 'ge-lm', 960, 280, 8, 10, { wipe: true, scale: 0.9 });
    const ya = vis(S, 8, 10);
    staircase(ctx, 760, 470, [2, 1, 1], 70, ya, prog(S, [8, 'leading'], 2.4));
    show(S, 'ge-yex', 1340, 560, [8, 'leading'], 10, { wipe: true });
    label(ctx, S, 'read the a’s back: count the columns of each height', 960, 780, [9, 'read'], 10, { size: 28, font: F.serif, italic: true, color: C.gold2 });
    const za = vis(S, 10, 11);
    staircase(ctx, 420, 420, [2, 1, 0], 64, za, prog(S, [10, 'squared'], 1.6));
    staircase(ctx, 1160, 420, [1, 0, 1], 64, za * vis(S, [10, 'three', 1], null), prog(S, [10, 'three', 1], 1.6));
    show(S, 'ge-y1', 560, 700, [10, 'leading'], 11); show(S, 'ge-y2', 1280, 700, [10, 'while'], 11);
    label(ctx, S, 'different shapes never cancel', 960, 790, [10, 'different'], 11, { size: 28, font: F.serif, italic: true, color: C.gold2 });
    show(S, 'ge-KL', 960, 440, 11, 12, { wipe: true });
    // the Galois group is all of S_n
    const pa = vis(S, 12, null);
    if (pa > 0.002) {
      const t0 = cue(S, [12, 'shuffle']), k = Math.max(0, Math.floor((S.t - t0) / 2.4));
      let from = [0, 1, 2, 3, 4]; for (let i = 0; i < Math.min(k, 40); i++) from = from.map(p => SHUF[i % SHUF.length][p]);
      const perm = SHUF[k % SHUF.length];
      permDots(ctx, 520, 560, 200, 5, S.t >= t0 ? perm : null, S.t >= t0 ? clamp(((S.t - t0) % 2.4) / 1.6) : 0, pa, { from, arrows: false, labels: ['x₁', 'x₂', 'x₃', 'x₄', 'x₅'] });
      show(S, 'ge-sh', 1330, 440, [12, 'fixes'], 13, { wipe: true });
      label(ctx, S, 'all n! shuffles are symmetries', 1330, 540, [12, 'all'], 13, { size: 28, font: F.serif, italic: true, color: C.dim });
      show(S, 'ge-le', 1330, 440, 13, [13, 'so', 1]);
      show(S, 'ge-sn', 1330, 470, [13, 'so', 1], null);
      label(ctx, S, 'n = 5: all 120 permutations', 1330, 580, 14, null, { size: 32, font: F.serif, italic: true, color: C.gold2 });
      label(ctx, S, 'nothing breaks the symmetry of the roots', 1330, 650, 15, null, { size: 28, font: F.serif, italic: true, color: C.dim });
    }
  },
};

// ================================================================== chapter X: five is where it breaks
defs([
  ['fv-q', R`\text{For which } n \text{ is } S_n \text{ solvable?}`, 56],
  ['fv-v4', R`V_4 = \{\, e,\ (1\,2)(3\,4),\ (1\,3)(2\,4),\ (1\,4)(2\,3) \,\}`, 46],
  ['fv-lem', R`n \ge 5: \quad \text{every 3-cycle is a commutator } [g, h] \text{ of two 3-cycles}`, 42],
  ['fv-gh', R`g = (a\;b\;d), \qquad h = (a\;c\;e)`, 46],
  ['fv-c', R`g\,h\,g^{-1}h^{-1} \quad (\text{right to left})`, 40, C.dim],
  ['fv-res', R`[(a\;b\;d), (a\;c\;e)] = (a\;b\;c)`, 54, C.gold2],
  ['fv-any', R`(a\;b\;c) = [(a\;b\;d), (a\;c\;e)], \qquad d, e \notin \{a, b, c\}`, 46],
  ['fv-ltr', R`\text{left to right:} \quad g\,h\,g^{-1}h^{-1} = (a\;e\;d)`, 46],
  ['fv-a5', R`[A_5, A_5] = A_5`, 50, C.rose],
  ['fv-s1', R`S_n = G_0 \trianglerighteq G_1 \trianglerighteq \cdots \trianglerighteq G_k = \{e\}`, 42],
  ['fv-s2', R`G_i / G_{i+1} \text{ abelian} \;\Rightarrow\; [G_i, G_i] \subseteq G_{i+1}`, 40],
  ['fv-s3', R`\text{3-cycles} \subseteq G_i \;\Rightarrow\; \text{3-cycles} = [\text{3-cycles}, \text{3-cycles}] \subseteq G_{i+1}`, 40],
  ['fv-s4', R`\text{3-cycles} \subseteq G_k = \{e\}: \quad \text{a contradiction}`, 40, C.rose],
  ['fv-thm', R`S_n \text{ is not solvable for } n \ge 5`, 56, C.gold2],
  ['fv-any5', R`\text{any group of permutations containing every 3-cycle, e.g. } A_5`, 40],
]);
// a chain of groups as a column of boxes with quotient sizes beside the steps
function chainCol(ctx, x, y0, items, a, dy = 130) {
  if (a <= 0.002) return;
  items.forEach(([en, ord, q, col], i) => {
    const y = y0 + i * dy;
    pill(ctx, x, y, en, ord, col || C.gold, a, { w: 150, size: 30 });
    if (i < items.length - 1) {
      arrow(ctx, x, y + 40, x, y + dy - 40, hexA(C.gold, 0.6), a, 1, 1.6);
      if (q) text(ctx, q, x + 30, y + dy / 2, { size: 22, font: F.serif, italic: true, color: C.teal, alpha: a, align: 'left' });
    }
  });
}
// five letters on a circle, with the 3-cycles g and h drawn as coloured loops
const LET = ['a', 'b', 'c', 'd', 'e'];
function letters(ctx, cx, cy, R, a, ga, ha) {
  if (a <= 0.002) return;
  const P = i => [cx + R * Math.cos(-PI / 2 + i * TAU / 5), cy + R * Math.sin(-PI / 2 + i * TAU / 5)];
  const loop = (cyc, col, al, bend) => {
    if (al <= 0.002) return;
    for (let k = 0; k < cyc.length; k++) {
      const [x1, y1] = P(cyc[k]), [x2, y2] = P(cyc[(k + 1) % cyc.length]);
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, qx = mx + (cx - mx) * bend, qy = my + (cy - my) * bend;
      const d = Math.hypot(x2 - x1, y2 - y1), s = 34 / d;
      glowStroke(ctx, c => { c.moveTo(lerp(x1, qx, s), lerp(y1, qy, s)); c.quadraticCurveTo(qx, qy, lerp(x2, qx, s), lerp(y2, qy, s)); }, col, 2.4, 10, al);
      glowStroke(ctx, c => arrowHead(c, lerp(x2, qx, s), lerp(y2, qy, s), Math.atan2(lerp(y2, qy, s) - qy, lerp(x2, qx, s) - qx), 13), col, 2.4, 10, al);
    }
  };
  loop([0, 1, 3], C.cyan, a * ga, 0.35);
  loop([0, 2, 4], C.rose, a * ha, -0.25);
  for (let i = 0; i < 5; i++) { const [x, y] = P(i); dot(ctx, x, y, 28, 'rgba(14,12,34,0.9)', 0, a); glowStroke(ctx, c => c.arc(x, y, 28, 0, TAU), 'rgba(215,210,255,0.5)', 1.4, 0, a); text(ctx, LET[i], x, y - 2, { size: 34, font: F.serif, italic: true, weight: 600, alpha: a }); }
  text(ctx, 'g', cx - R - 70, cy - 40, { size: 32, font: F.serif, italic: true, color: C.cyan, alpha: a * ga });
  text(ctx, 'h', cx + R + 70, cy - 40, { size: 32, font: F.serif, italic: true, color: C.rose, alpha: a * ha });
}
// a letter's journey under h⁻¹, g⁻¹, h, g (applied in that order: right to left)
function journey(ctx, S, x, y, path, cues, a) {
  if (a <= 0.002) return;
  const ops = ['h⁻¹', 'g⁻¹', 'h', 'g'], dx = 170;
  const b0 = a; dot(ctx, x, y, 28, 'rgba(14,12,34,0.9)', 0, b0); glowStroke(ctx, c => c.arc(x, y, 28, 0, TAU), C.gold, 1.6, 8, b0);
  text(ctx, path[0], x, y - 2, { size: 32, font: F.serif, italic: true, weight: 600, alpha: b0 });
  for (let k = 0; k < 4; k++) {
    const b = a * vis(S, cues[k], null), x1 = x + k * dx, x2 = x1 + dx;
    arrow(ctx, x1 + 34, y, x2 - 34, y, k % 2 ? C.cyan : C.rose, b, eout(prog(S, cues[k], 0.5)), 2);
    text(ctx, ops[k], (x1 + x2) / 2, y - 30, { size: 24, font: F.serif, italic: true, color: k % 2 ? C.cyan : C.rose, alpha: b });
    dot(ctx, x2, y, 28, 'rgba(14,12,34,0.9)', 0, b); glowStroke(ctx, c => c.arc(x2, y, 28, 0, TAU), k === 3 ? C.gold : 'rgba(215,210,255,0.5)', 1.6, k === 3 ? 10 : 0, b);
    text(ctx, path[k + 1], x2, y - 2, { size: 32, font: F.serif, italic: true, weight: 600, color: k === 3 ? C.gold2 : C.white, alpha: b });
  }
}
SCENES.five = {
  draw(ctx, S) {
    show(S, 'fv-q', 960, 270, 0, 4);
    const ca = vis(S, 1, 4) + vis(S, 12, 13);
    if (ca > 0.002) {
      const A = Math.min(1, ca);
      chainCol(ctx, 330, 360, [['S₂', '2'], ['{e}', '1', null, C.teal]], A * vis(S, 1, null), 150);
      chainCol(ctx, 760, 360, [['S₃', '6', 'quotient 2'], ['A₃', '3', 'quotient 3'], ['{e}', '1', null, C.teal]], A * vis(S, 2, null), 150);
      chainCol(ctx, 1190, 360, [['S₄', '24', 'quotient 2'], ['A₄', '12', 'quotient 3'], ['V₄', '4', 'quotient 4, abelian'], ['{e}', '1', null, C.teal]], A * vis(S, 3, null), 120);
      const fa = vis(S, 12, 13);
      chainCol(ctx, 1620, 360, [['S₅', '120', 'quotient 2'], ['A₅', '60', null, C.rose]], fa, 150);
      if (fa > 0.002) {
        glowStroke(ctx, c => c.arc(1620, 600, 54, -PI * 0.1, PI * 1.6), C.rose, 2.4, 12, fa);
        tex('fv-a5', 1620, 720, { alpha: fa * vis(S, [12, 'commutators'], null) });
        label(ctx, S, 'stuck', 1620, 790, [12, 'never'], 13, { size: 28, font: F.serif, italic: true, color: C.rose });
      }
      ['solvable', 'solvable', 'solvable'].forEach((s, i) => label(ctx, S, '✓ ' + s, [330, 760, 1190][i], 820, [[1, 'works'], [2, 'solvable'], [3, 'solvable']][i], 4, { size: 26, font: F.serif, italic: true, color: C.teal }));
    }
    show(S, 'fv-v4', 960, 440, 4, 5, { wipe: true });
    label(ctx, S, 'conjugation renames letters; the cycle shape stays', 960, 560, [4, 'conjugation'], 5, { size: 30, font: F.serif, italic: true, color: C.gold2 });
    const la = vis(S, 5, 6);
    if (la > 0.002) {
      [['quadratic', '√', 1, 'S₂ ⊵ 1'], ['Cardano', '∛ √', 2, 'S₃ ⊵ A₃ ⊵ 1'], ['Ferrari', '√ ∛ √', 3, 'S₄ ⊵ A₄ ⊵ V₄ ⊵ 1']].forEach(([n, g, k, ch], i) => {
        const a = la * vis(S, [[5, 'quadratic'], [5, 'cardano'], [5, 'ferrari']][i], null), y = 380 + i * 140;
        text(ctx, n, 420, y, { size: 32, font: F.serif, weight: 600, alpha: a, align: 'left' });
        text(ctx, g, 860, y, { size: 44, font: F.serif, color: C.gold2, alpha: a });
        text(ctx, `${k} layer${k > 1 ? 's' : ''}`, 1060, y, { size: 26, font: F.serif, italic: true, color: C.dim, alpha: a });
        text(ctx, ch, 1460, y, { size: 32, font: F.serif, color: C.cyan, alpha: a * vis(S, [5, 'mirror'], null) });
      });
      label(ctx, S, 'the converse: Galois’s full criterion (not proved here)', 960, 800, [5, 'converse'], 6, { size: 26, font: F.serif, italic: true, color: C.dim });
    }
    // the 3-cycle lemma
    const ka = vis(S, 6, 12);
    if (ka > 0.002) {
      theorem(ctx, { x: 260, y: 236, w: 1400, h: 120, title: 'The 3-cycle lemma', zh: '三轮换引理', kind: 'lemma' }, ka);
      show(S, 'fv-lem', 960, 400, 6, 7, { wipe: true });
      letters(ctx, 470, 610, 170, vis(S, 7, 12) , vis(S, [7, 'g'], null), vis(S, [7, 'h'], null));
      show(S, 'fv-gh', 1300, 400, [7, 'take'], 10);
      show(S, 'fv-c', 1300, 470, [7, 'compute'], 10);
      journey(ctx, S, 1000, 590, ['a', 'e', 'e', 'a', 'b'], [[8, 'inverse', 0], [8, 'inverse', 1], [8, 'sends', 1], [8, 'sends', 2]], vis(S, 8, 10));
      journey(ctx, S, 1000, 720, ['b', 'b', 'a', 'c', 'c'], [[9, 'inverse', 0], [9, 'inverse', 1], [9, 'sends', 1], [9, 'leaves', 1]], vis(S, 9, 10));
      show(S, 'fv-res', 1300, 820, [8, 'commutator'], 10);
      show(S, 'fv-any', 1240, 470, 10, 11, { wipe: true, scale: 0.82 });
      label(ctx, S, 'needs five different letters; with four it fails', 1240, 560, [10, 'needs'], 11, { size: 28, font: F.serif, italic: true, color: C.gold2 });
      show(S, 'fv-ltr', 1240, 470, 11, 12, { wipe: true, scale: 0.9 });
      label(ctx, S, 'one convention, kept throughout', 1240, 560, [11, 'convention'], 12, { size: 28, font: F.serif, italic: true, color: C.dim });
    }
    // S_n is not solvable
    const pa = vis(S, 13, null);
    if (pa > 0.002) {
      show(S, 'fv-s1', 960, 270, 13, 16, { wipe: true });
      const ys = [400, 520, 640, 760], names = ['G₀ = Sₙ', 'G₁', 'G₂', 'Gₖ = {e}'];
      const down = S.t < S.s(14) ? 0 : S.t < S.s(15) ? 1 + 2 * prog(S, [14, 'suppose'], 6) : 3;
      ys.forEach((y, i) => {
        pill(ctx, 420, y, names[i], null, i === 3 ? C.rose : C.gold, pa * vis(S, [13, ['now', 'g', 'two', 'identity'][i]], null), { w: 200, size: 30 });
        if (i) text(ctx, '⊴', 420, y - 60, { size: 30, font: F.serif, color: C.gold, alpha: pa * vis(S, [13, 'each'], null) });
        const has = sstep(i - 0.1, i + 0.3, down) * vis(S, 14, null);
        if (has > 0.002) { jewel(ctx, 560, y, 7, i === 3 ? C.red : C.gold2, pa * has); text(ctx, 'all 3-cycles', 586, y, { size: 24, font: F.serif, italic: true, color: i === 3 ? C.red : C.gold2, alpha: pa * has, align: 'left' }); }
      });
      if (vis(S, [15, 'contradiction'], null) > 0.002) cross(ctx, 420, 760, 26, pa * vis(S, [15, 'contradiction'], null));
      steps(ctx, S, [[14, 'fv-s2', 'since'], [14, 'fv-s3', 'particular'], [15, 'fv-s4', 'last']], 820, 420, { alpha: vis(S, 14, [15, 'contradiction', 0, 1.2]), dy: 110 });
      const ta = vis(S, [15, 'contradiction'], null);
      if (ta > 0.002) {
        const tb = vis(S, [15, 'contradiction', 0, 0.9], 16);
        theorem(ctx, { x: 760, y: 440, w: 1000, h: 180, title: 'Five is where it breaks', zh: '五次是分水岭', kind: 'theorem' }, tb);
        tex('fv-thm', 1260, 570, { alpha: tb });
      }
      show(S, 'fv-any5', 1260, 560, 16, null, { wipe: true, scale: 0.8 });
      show(S, 'fv-thm', 1260, 450, 16, null);
    }
  },
};

// ================================================================== chapter XI: conclusion
defs([
  ['co-6', R`f \text{ solvable by radicals} \iff \mathrm{Gal}(f) \text{ solvable}`, 50, C.gold2],
  ['co-x2', R`x^5 - 2`, 46], ['co-x1', R`x^5 - x - 1`, 46],
  ['co-8', R`x = \sqrt[5]{2}\;\zeta^k, \qquad k = 0, 1, 2, 3, 4, \qquad \zeta = e^{2\pi i/5}`, 46, C.gold2],
]);
SCENES.conclusion = {
  draw(ctx, S, T) {
    // the whole proof, assembled
    const ma = vis(S, 0, 5);
    if (ma > 0.002) {
      const pulse = {
        radical: cue(S, [1, 'formula']), sn: cue(S, [2, 'all']), notsolvable: cue(S, [2, 'solvable', 1]),
        tower: cue(S, [4, 'tower']), extend: cue(S, [4, 'extension']), artin: cue(S, [4, 'artin']), ftgt: cue(S, [4, 'fundamental']),
        commutator: cue(S, [4, 'lemma', 1]), independent: cue(S, [4, 'group']),
      };
      pulse.radical = Math.min(pulse.radical, cue(S, [4, 'radical']));
      PROOF_MAP.draw(ctx, T, { x: 40, y: 196, w: 1840, h: 690, alpha: ma, pulse });
    }
    // what radicals can and cannot build
    const la = vis(S, 5, 6);
    if (la > 0.002) {
      for (let i = 0; i < 5; i++) { const t = -PI / 2 + i * TAU / 5 + S.t * 0.12; for (let j = i + 1; j < 5; j++) { const t2 = -PI / 2 + j * TAU / 5 + S.t * 0.12; glowStroke(ctx, c => { c.moveTo(560 + 190 * Math.cos(t), 560 + 190 * Math.sin(t)); c.lineTo(560 + 190 * Math.cos(t2), 560 + 190 * Math.sin(t2)); }, hexA(C.gold, 0.35), 1.2, 6, la); } }
      for (let i = 0; i < 5; i++) { const t = -PI / 2 + i * TAU / 5 + S.t * 0.12; jewel(ctx, 560 + 190 * Math.cos(t), 560 + 190 * Math.sin(t), 9, [C.gold, C.cyan, C.rose, C.lime, C.violet][i], la); }
      text(ctx, 'radicals build commutative layers', 1340, 470, { size: 34, font: F.serif, italic: true, color: C.white, alpha: la * vis(S, [5, 'radicals'], null) });
      text(ctx, 'the symmetry of five roots has none to take apart', 1340, 560, { size: 30, font: F.serif, italic: true, color: C.rose, alpha: la * vis(S, [5, 'symmetry'], null) });
      text(ctx, 'Ruffini · Abel · Galois', 1340, 680, { size: 30, font: F.serif, weight: 600, color: C.gold2, alpha: la });
    }
    const ga = vis(S, 6, 7);
    if (ga > 0.002) { theorem(ctx, { x: 360, y: 340, w: 1200, h: 200, title: "Galois's criterion", zh: '伽罗瓦判别法', kind: 'theorem' }, ga); tex('co-6', 960, 485, { alpha: ga }); label(ctx, S, 'we proved ⇒; ⇐ is why degrees 2, 3, 4 have formulas', 960, 640, [6, 'half'], 7, { size: 28, font: F.serif, italic: true, color: C.dim }); }
    // two quintics
    const qa = vis(S, 7, 9);
    if (qa > 0.002) {
      const k = 150, r5 = Math.pow(2, 0.2);
      [[560, 'co-x2', [7, 'fifth', 0], C.teal, 'solvable: a group of order 20', null], [1360, 'co-x1', [7, 'but'], C.rose, 'not solvable: S₅', QUINTIC]].forEach(([cx, id, c, col, cap, rts]) => {
        const a = qa * vis(S, c, null);
        cplane(ctx, cx, 520, 520, 420, a);
        const pts = rts || Array.from({ length: 5 }, (_, j) => [r5 * Math.cos(j * TAU / 5), r5 * Math.sin(j * TAU / 5)]);
        pts.forEach(([re, im]) => jewel(ctx, cx + re * k, 520 - im * k, 8, col, a));
        tex(id, cx, 260 + 0, { alpha: a });
        text(ctx, cap, cx, 790, { size: 28, font: F.serif, italic: true, color: col, alpha: a * (1 - vis(S, 8, null)) });
      });
      show(S, 'co-8', 960, 800, 8, 9, { scale: 0.8, wipe: true });
    }
    // Galois's last night
    const sa = vis(S, 9, 11);
    if (sa > 0.002) {
      ctx.save(); ctx.globalAlpha *= sa;
      const g = ctx.createLinearGradient(560, 260, 1360, 800); g.addColorStop(0, 'rgba(255,236,200,0.10)'); g.addColorStop(1, 'rgba(255,220,170,0.04)');
      ctx.fillStyle = g; ctx.beginPath(); roundRect(ctx, 560, 250, 800, 560, 10); ctx.fill();
      ctx.strokeStyle = 'rgba(255,220,170,0.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); roundRect(ctx, 560, 250, 800, 560, 10); ctx.stroke(); ctx.restore();
      text(ctx, 'Paris, 29 May 1832', 1320, 300, { size: 26, font: F.serif, italic: true, color: C.gold2, alpha: sa, align: 'right' });
      text(ctx, 'Mon cher ami,', 620, 370, { size: 36, font: F.serif, italic: true, color: 'rgba(255,240,215,0.9)', alpha: sa * vis(S, [9, 'letter'], null), align: 'left' });
      for (let i = 0; i < 4; i++) { const w = [600, 640, 560, 420][i]; glowStroke(ctx, c => { c.moveTo(620, 430 + i * 44); c.lineTo(620 + w * eout(prog(S, [9, 'letter', 0, i * 0.6], 1.4)), 430 + i * 44); }, 'rgba(255,230,200,0.22)', 2, 0, sa); }
      text(ctx, '— to Auguste Chevalier', 1300, 640, { size: 24, font: F.serif, italic: true, color: C.dim, alpha: sa * vis(S, [9, 'chevalier'], null), align: 'right' });
      label(ctx, S, '« Il y a quelque chose à compléter dans cette démonstration.', 960, 700, [10, 'margin'], 11, { size: 28, font: F.serif, italic: true, color: 'rgba(255,240,215,0.95)' });
      label(ctx, S, 'Je n’ai pas le temps. »', 960, 744, [10, 'margin'], 11, { size: 28, font: F.serif, italic: true, color: 'rgba(255,240,215,0.95)' });
    }
    const aa = vis(S, 11, 12);
    if (aa > 0.002) {
      [[620, 'Niels Henrik Abel', '阿贝尔', '1802 – 1829'], [1300, 'Évariste Galois', '伽罗瓦', '1811 – 1832']].forEach(([x, n, zh, d], i) => {
        const a = aa * vis(S, i === 0 ? 11 : [11, 'between'], null);
        text(ctx, n, x, 470, { size: 46, font: F.serif, weight: 500, alpha: a });
        text(ctx, zh, x, 530, { size: 28, font: F.zhSerif, color: C.gold2, alpha: a });
        text(ctx, d, x, 590, { size: 26, font: F.sans, color: C.dim, alpha: a, ls: 2 });
      });
      label(ctx, S, 'not formulas, but symmetry  ·  不是公式，而是对称', 960, 720, [11, 'formulas'], 12, { size: 32, font: F.serif, italic: true, color: C.gold2 });
    }
    const fa = vis(S, 12, null);
    if (fa > 0.002) {
      for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) {
        const t1 = -PI / 2 + i * TAU / 5 + S.t * 0.1, t2 = -PI / 2 + j * TAU / 5 + S.t * 0.1;
        glowStroke(ctx, c => { c.moveTo(960 + 220 * Math.cos(t1), 500 + 220 * Math.sin(t1)); c.lineTo(960 + 220 * Math.cos(t2), 500 + 220 * Math.sin(t2)); }, hexA(C.gold, 0.4), 1.4, 10, fa);
      }
      for (let i = 0; i < 5; i++) { const t = -PI / 2 + i * TAU / 5 + S.t * 0.1; jewel(ctx, 960 + 220 * Math.cos(t), 500 + 220 * Math.sin(t), 10, [C.gold, C.cyan, C.rose, C.lime, C.violet][i], fa); }
    }
  },
};

// ================================================================== end card
SCENES.end = {
  draw(ctx, S) {
    const a = vis(S, 0, null, 0.8);
    text(ctx, 'Why There Is No Quintic Formula', 960, 330, { size: 40, font: F.serif, weight: 500, color: C.dim, alpha: a, ls: 1 });
    text(ctx, 'This video was created by Uio and Claude', 960, 470, { size: 50, font: F.serif, weight: 500, color: C.white, alpha: a, glow: 14, glowColor: hexA(C.gold, 0.35) });
    text(ctx, '本视频由 Uio 与 Claude 创作', 960, 535, { size: 30, font: F.zhSerif, color: C.gold2, alpha: a });
    const b = vis(S, 1, null, 0.8);
    text(ctx, 'If you enjoyed it, please consider subscribing', 960, 640, { size: 38, font: F.serif, italic: true, color: C.white, alpha: b });
    text(ctx, '如果你喜欢这个视频，欢迎订阅', 960, 694, { size: 28, font: F.zhSerif, color: C.gold2, alpha: b });
  },
};
