/* Chapters IV–VII: splitting fields, the Galois group, fixed fields, and the fundamental theorem. */
'use strict';

// ================================================================== chapter IV: roots and splitting fields
defs([
  ['sp-def', R`f = a\,(x - r_1)\cdots(x - r_n) \text{ in } L, \qquad L = K(r_1, \dots, r_n)`, 44],
  ['sp-x32', R`x^3 - 2 = (x - \sqrt[3]{2})\,(x - \sqrt[3]{2}\,\omega)\,(x - \sqrt[3]{2}\,\omega^2)`, 40],
  ['sp-L', R`L = \mathbb{Q}(\sqrt[3]{2}, \omega), \qquad \omega = e^{2\pi i/3}`, 44, C.gold2],
  ['sp-l1', R`f \text{ irreducible over } K \supseteq \mathbb{Q} \;\Rightarrow\; \text{no repeated root}`, 44],
  ['sp-p1', R`f = (x - r)^2 g \;\Rightarrow\; f' = (x - r)\,\big(2g + (x - r)g'\big) \;\Rightarrow\; f'(r) = 0`, 40],
  ['sp-p2', R`f \text{ is the minimal polynomial of } r \;\Rightarrow\; f \mid f'`, 40],
  ['sp-p3', R`f' \neq 0, \ \ \deg f' < \deg f \;\Rightarrow\; \text{impossible}`, 40, C.rose],
  ['sp-iso', R`\varphi(x + y) = \varphi(x) + \varphi(y), \qquad \varphi(xy) = \varphi(x)\,\varphi(y)`, 46],
  ['sp-K', R`K`, 40], ['sp-K2', R`K'`, 40], ['sp-Lx', R`L`, 40], ['sp-L2', R`L'`, 40],
  ['sp-phi', R`\varphi`, 40, C.gold2],
  ['sp-ext', R`\text{exactly } [L : K] \text{ extensions}`, 40, C.gold2],
  ['sp-q7', R`g \mid f \text{ irreducible}, \ \deg g = d \ge 2, \ \ g(\alpha) = 0`, 40],
  ['sp-q8', R`\alpha \;\mapsto\; \beta, \quad g'(\beta) = 0: \quad d \text{ choices}`, 40],
  ['sp-q9', R`K(\alpha) \cong K'(\beta): \quad 1, \alpha, \dots, \alpha^{d-1} \;\mapsto\; 1, \beta, \dots, \beta^{d-1}`, 40],
  ['sp-q10', R`d \times \frac{[L : K]}{d} = [L : K]`, 46, C.gold2],
  ['sp-e1', R`\sqrt{2} \mapsto \sqrt{2}`, 42], ['sp-e2', R`\sqrt{2} \mapsto -\sqrt{2}`, 42],
]);
// a tree of choices: d branches, each with m leaves
function choiceTree(ctx, S, x0, y0, d, m, c1, c2, a, names) {
  if (a <= 0.002) return;
  jewel(ctx, x0, y0, 9, C.gold2, a);
  text(ctx, 'φ', x0 - 34, y0, { size: 34, font: F.serif, italic: true, color: C.gold2, alpha: a });
  for (let i = 0; i < d; i++) {
    const y1 = y0 + (i - (d - 1) / 2) * 150, x1 = x0 + 330;
    const b = a * vis(S, [c1[0], c1[1], 0, i * 0.35], null);
    glowStroke(ctx, c => { c.moveTo(x0 + 12, y0); c.bezierCurveTo(x0 + 160, y0, x0 + 170, y1, x1 - 12, y1); }, hexA(C.cyan, 0.8), 2, 8, b);
    jewel(ctx, x1, y1, 7, C.cyan, b);
    text(ctx, names ? names[i] : `β${'₁₂₃₄'[i]}`, x1 + 2, y1 - 30, { size: 28, font: F.serif, italic: true, color: C.cyan, alpha: b });
    for (let j = 0; j < m; j++) {
      const y2 = y1 + (j - (m - 1) / 2) * 56, x2 = x1 + 300;
      const e = b * vis(S, [c2[0], c2[1], 0, (i * m + j) * 0.12], null);
      glowStroke(ctx, c => { c.moveTo(x1 + 10, y1); c.bezierCurveTo(x1 + 140, y1, x1 + 150, y2, x2 - 8, y2); }, hexA(C.violet, 0.8), 1.6, 6, e);
      dot(ctx, x2, y2, 6, C.violet, 10, e);
    }
  }
}
SCENES.splitting = {
  draw(ctx, S) {
    const da = vis(S, 0, 1);
    if (da > 0.002) {
      theorem(ctx, { x: 360, y: 260, w: 1200, h: 230, title: 'Splitting field', zh: '分裂域', kind: 'definition' }, da);
      tex('sp-def', 960, 420, { alpha: da * vis(S, [0, 'splitting'], null) });
    }
    const pa = vis(S, 1, 2);
    if (pa > 0.002) {
      cubePlane(ctx, 600, 540, 150, pa, { names: vis(S, [1, 'real'], null), omega: vis(S, [1, 'omega', 2], null) });
      show(S, 'sp-x32', 1300, 440, [1, 'two'], 2, { wipe: true, scale: 0.85 });
      show(S, 'sp-L', 1300, 580, [1, 'splitting'], 2, { wipe: true });
    }
    const la = vis(S, 2, 4);
    if (la > 0.002) {
      theorem(ctx, { x: 360, y: 250, w: 1200, h: 190, title: 'Distinct roots', zh: '无重根', kind: 'lemma' }, la);
      tex('sp-l1', 960, 390, { alpha: la });
    }
    steps(ctx, S, [[3, 'sp-p1', 'derivative'], [3, 'sp-p2', 'since'], [3, 'sp-p3', 'zero']], 400, 530, { alpha: vis(S, 3, 4), dy: 96 });
    show(S, 'sp-iso', 960, 440, 4, 5, { wipe: true });
    label(ctx, S, 'an isomorphism relabels a field, keeping its arithmetic', 960, 550, [4, 'relabelling'], 5, { size: 30, font: F.serif, italic: true, color: C.gold2 });
    label(ctx, S, '同构：换个标签，运算不变', 960, 600, [4, 'relabelling'], 5, { size: 24, font: F.zhSans, color: C.gold2 });
    // the extension lemma as a square
    const ea = vis(S, 5, 7);
    if (ea > 0.002) {
      theorem(ctx, { x: 460, y: 236, w: 1000, h: 112, title: 'Extension lemma', zh: '延拓引理', kind: 'lemma' }, ea);
      const P = { K: [700, 720], K2: [1220, 720], L: [700, 470], L2: [1220, 470] };
      const sa = ea * vis(S, [5, 'phi'], null), ta = ea * vis(S, [5, 'splitting'], null);
      lattice(ctx, [['sp-K', ...P.K, 80], ['sp-K2', ...P.K2, 80]], [], sa);
      lattice(ctx, [['sp-Lx', ...P.L, 80], ['sp-L2', ...P.L2, 80]], [], ta);
      arrow(ctx, P.K[0] + 54, P.K[1], P.K2[0] - 54, P.K2[1], C.gold, sa, eout(prog(S, [5, 'phi'], 0.8)));
      tex('sp-phi', 960, 690, { alpha: sa });
      glowStroke(ctx, c => { c.moveTo(P.K[0], P.K[1] - 36); c.lineTo(P.L[0], P.L[1] + 36); c.moveTo(P.K2[0], P.K2[1] - 36); c.lineTo(P.L2[0], P.L2[1] + 36); }, 'rgba(215,210,255,0.5)', 1.6, 0, ta);
      const xa = ea * vis(S, 6, null);
      ctx.save(); ctx.setLineDash([10, 8]); arrow(ctx, P.L[0] + 54, P.L[1], P.L2[0] - 54, P.L2[1], C.gold2, xa, eout(prog(S, 6, 1)), 2.4); ctx.restore();
      tex('sp-ext', 960, 420, { alpha: xa * vis(S, [6, 'exactly'], null) });
    }
    // the proof as a tree of choices
    const ta = vis(S, 7, 11);
    if (ta > 0.002) {
      [['sp-q7', 7, 8], ['sp-q8', 8, 9], ['sp-q9', 9, 10], ['sp-q10', [10, 'total'], 11]].forEach(([id, f, t]) => show(S, id, 960, 300, f, t, { wipe: true }));
      label(ctx, S, 'degree 1: L = K, and φ is the only extension', 960, 300, 7, [7, 'otherwise'], { size: 30, font: F.serif, italic: true, color: C.dim });
      choiceTree(ctx, S, 520, 600, 3, 2, [8, 'root'], [10, 'induction'], ta * vis(S, [7, 'otherwise'], null));
      label(ctx, S, 'd roots of g′', 850, 800, [8, 'exactly'], 11, { size: 26, font: F.serif, italic: true, color: C.cyan });
      label(ctx, S, '[L : K(α)] = [L : K] / d each', 1150, 800, [10, 'induction'], 11, { size: 26, font: F.serif, italic: true, color: C.violet });
    }
    const xa = vis(S, 11, 12);
    if (xa > 0.002) {
      choiceTree(ctx, S, 640, 560, 2, 0, [11, 'identity'], [11, 'identity'], xa, ['', '']);
      tex('sp-e1', 1120, 485, { alpha: xa * vis(S, [11, 'root', 1], null), anchor: 'left' });
      tex('sp-e2', 1120, 635, { alpha: xa * vis(S, [11, 'minus'], null), anchor: 'left' });
      label(ctx, S, '[ℚ(√2) : ℚ] = 2  →  two extensions', 960, 300, 11, 12, { size: 32, font: F.serif, italic: true, color: C.gold2 });
    }
    const ca = vis(S, 12, null);
    if (ca > 0.002) {
      theorem(ctx, { x: 460, y: 380, w: 1000, h: 200, title: 'Unique splitting fields', zh: '分裂域唯一', kind: 'corollary' }, ca);
      text(ctx, 'take φ = identity: any two splitting fields of f are isomorphic', 960, 530, { size: 28, font: F.serif, italic: true, alpha: ca });
    }
  },
};

// ================================================================== chapter V: the Galois group
defs([
  ['ga-def', R`\mathrm{Gal}(L/K) = \{\, \sigma : L \xrightarrow{\;\sim\;} L \ \ \text{with}\ \ \sigma(k) = k \text{ for all } k \in K \,\}`, 42],
  ['ga-grp', R`\sigma, \tau \in \mathrm{Gal}(L/K) \;\Rightarrow\; \sigma\tau, \ \sigma^{-1} \in \mathrm{Gal}(L/K)`, 42],
  ['ga-cr', R`\mathrm{Gal}(\mathbb{C}/\mathbb{R}) = \{\, \mathrm{id},\ \ z \mapsto \bar{z} \,\}`, 48, C.gold2],
  ['ga-sh', R`f(\alpha) = 0 \;\Rightarrow\; f(\sigma(\alpha)) = 0`, 54],
  ['ga-p1', R`f(x) = \textstyle\sum_k c_k x^k, \qquad c_k \in K, \ \ \sigma(c_k) = c_k`, 42],
  ['ga-p2', R`f(\sigma(\alpha)) = \textstyle\sum_k c_k\,\sigma(\alpha)^k = \sigma\big(\sum_k c_k\alpha^k\big) = \sigma(f(\alpha)) = \sigma(0) = 0`, 40],
  ['ga-emb', R`\mathrm{Gal}(L/K) \;\hookrightarrow\; S_n`, 54, C.gold2],
  ['ga-6', R`[\mathbb{Q}(\sqrt[3]{2}, \omega) : \mathbb{Q}] = 3 \times 2 = 6`, 46, C.gold2],
  ['ga-t1', R`\mathbb{Q}`, 40], ['ga-t2', R`\mathbb{Q}(\sqrt[3]{2})`, 40], ['ga-t3', R`\mathbb{Q}(\sqrt[3]{2}, \omega)`, 40],
  ['ga-s3', R`\mathrm{Gal}(L/\mathbb{Q}) = S_3`, 54, C.gold2],
  ['ga-c23', R`\text{conjugation} = (2\;3)`, 44], ['ga-c123', R`\sqrt[3]{2} \mapsto \sqrt[3]{2}\,\omega: \ \ (1\;2\;3)`, 44], ['ga-gen', R`\langle (2\;3),\, (1\;2\;3) \rangle = S_3`, 48, C.gold2],
  ['ga-thm', R`|\mathrm{Gal}(L/K)| = [L : K]`, 60, C.gold2],
  ['ga-pr', R`\mathrm{Gal}(L/K) = \{\text{extensions of } \mathrm{id}_K \text{ to } L \to L\}`, 42],
  ['ga-chk', R`\begin{array}{lcc} & [L : \mathbb{Q}] & |\mathrm{Gal}| \\ \hline \mathbb{Q}(\sqrt{2}, \sqrt{3}) & 4 & 4 \\ \mathbb{Q}(\sqrt[3]{2}, \omega) & 6 & 6 \end{array}`, 46],
]);
const Q23 = [['id', '+', '+'], ['σ', '−', '+'], ['τ', '+', '−'], ['στ', '−', '−']];
// the two circles of the bridge, with a half arc in either direction
function bridge(ctx, a, dir, p, cap) {
  if (a <= 0.002) return;
  const L = [640, 560], Rr = [1280, 560];
  [[L, C.cyan, 'Groups', '群'], [Rr, C.violet, 'Fields', '域']].forEach(([c, col, en, zh]) => {
    glowFill(ctx, cc => cc.arc(c[0], c[1], 140, 0, TAU), 'rgba(14,12,34,0.6)', 0, a);
    glowStroke(ctx, cc => cc.arc(c[0], c[1], 140, 0, TAU), col, 2, 14, a);
    text(ctx, en, c[0], c[1] - 8, { size: 40, font: F.serif, weight: 600, alpha: a });
    text(ctx, zh, c[0], c[1] + 34, { size: 24, font: F.zhSerif, color: C.gold2, alpha: a });
  });
  const y = dir > 0 ? 470 : 650, s = dir > 0 ? -1 : 1;
  const x0 = dir > 0 ? Rr[0] - 120 : L[0] + 120, x1 = dir > 0 ? L[0] + 120 : Rr[0] - 120;
  const pts = []; for (let k = 0; k <= 40; k++) { const t = k / 40 * p; pts.push([lerp(x0, x1, t), y + s * 150 * Math.sin(PI * t)]); }
  glowStroke(ctx, c => { c.moveTo(pts[0][0], pts[0][1]); pts.forEach(q => c.lineTo(q[0], q[1])); }, C.gold, 3, 18, a);
  if (p > 0.97) glowStroke(ctx, c => arrowHead(c, x1, y, Math.atan2(-s * 150 * PI, x1 - x0), 16), C.gold, 3, 10, a);
  text(ctx, cap, 960, y + s * 190, { size: 32, font: F.serif, italic: true, color: C.gold2, alpha: a * p });
}
SCENES.galois = {
  draw(ctx, S) {
    const da = vis(S, 0, 2);
    if (da > 0.002) {
      theorem(ctx, { x: 260, y: 250, w: 1400, h: 210, title: 'The Galois group', zh: '伽罗瓦群', kind: 'definition' }, da);
      tex('ga-def', 960, 405, { alpha: da * vis(S, [0, 'automorphisms'], null) });
    }
    show(S, 'ga-grp', 960, 600, 1, 2, { wipe: true });
    // C over R: conjugation flips the plane
    const ca = vis(S, 2, 3);
    if (ca > 0.002) {
      const cx = 600, cy = 540, k = 150, f = eio(prog(S, [2, 'conjugation'], 1.4)) * (S.t < cue(S, [2, 'conjugation']) ? 0 : 1);
      cplane(ctx, cx, cy, 560, 440, ca);
      [[0, 1, 'i', C.cyan], [0, -1, '−i', C.rose], [1.2, 0.6, '', C.gold], [-0.9, 0.9, '', C.lime], [1.3, -0.5, '', C.violet]].forEach(([re, im, lb, col], i) => {
        const y = cy - lerp(im, -im, f) * k;
        const a = ca * vis(S, i < 2 ? [2, 'i'] : [2, 'conjugation'], null);
        jewel(ctx, cx + re * k, y, 8, col, a);
        if (lb) text(ctx, lb, cx + re * k + 30, y, { size: 30, font: F.serif, italic: true, color: col, alpha: a });
      });
      show(S, 'ga-cr', 1330, 540, [2, 'gives'], 3, { wipe: true });
    }
    const sa = vis(S, 3, 6);
    if (sa > 0.002) {
      theorem(ctx, { x: 460, y: 250, w: 1000, h: 200, title: 'Automorphisms move roots to roots', zh: '自同构把根送到根', kind: 'fact' }, sa);
      tex('ga-sh', 960, 395, { alpha: sa * vis(S, [3, 'alpha'], null) });
    }
    steps(ctx, S, [[4, 'ga-p1', 'fixes'], [4, 'ga-p2', 'equals']], 240, 560, { alpha: vis(S, 4, 5), dy: 100 });
    show(S, 'ga-emb', 960, 590, [5, 'subgroup'], 6);
    label(ctx, S, 'σ is fixed by where the roots go', 960, 690, [5, 'determined'], 6, { size: 30, font: F.serif, italic: true, color: C.dim });
    // Q(√2, √3): four sign choices
    const qa = vis(S, 6, 8);
    if (qa > 0.002) {
      label(ctx, S, 'ℚ(√2, √3)', 960, 270, 6, 8, { size: 44, font: F.serif, weight: 600, color: C.gold2 });
      Q23.forEach(([n, s2, s3], i) => {
        const a = qa * vis(S, [6, 'four', 0, i * 0.3], null), x = 390 + i * 380, y = 540;
        card(ctx, x - 160, y - 160, 320, 320, [C.gold, C.cyan, C.rose, C.violet][i], a);
        text(ctx, n, x, y - 108, { size: 44, font: F.serif, weight: 600, italic: i > 0, color: C.white, alpha: a * vis(S, 7, null) });
        text(ctx, `√2 ↦ ${s2 === '+' ? '' : '−'}√2`, x, y - 30, { size: 34, font: F.serif, alpha: a });
        text(ctx, `√3 ↦ ${s3 === '+' ? '' : '−'}√3`, x, y + 30, { size: 34, font: F.serif, alpha: a });
        text(ctx, `√6 ↦ ${s2 === s3 ? '' : '−'}√6`, x, y + 100, { size: 34, font: F.serif, color: C.gold2, alpha: a * vis(S, [7, 'six'], null) });
      });
      label(ctx, S, 'each one, done twice, is the identity', 960, 790, [6, 'twice'], 7, { size: 28, font: F.serif, italic: true, color: C.dim });
    }
    // x^3 - 2: degree 6 and the whole of S3
    const xa = vis(S, 8, 12);
    if (xa > 0.002) {
      const ta = vis(S, 8, 10);
      [['ga-t1', 760], ['ga-t2', 590], ['ga-t3', 420]].forEach(([id, y], i) => {
        const a = ta * vis(S, [8, ['splitting', 'cube', 'omega'][i]], null);
        tex(id, 330, y, { alpha: a });
        if (i) { arrow(ctx, 330, y + 130, 330, y + 40, hexA(C.gold, 0.7), a, 1, 1.6); text(ctx, ['', '3', '2'][i], 370, y + 85, { size: 30, font: F.serif, weight: 600, color: C.gold, alpha: a }); }
      });
      show(S, 'ga-6', 1330, 300, [8, 'degree'], 10, { wipe: true });
      // each move plays on its cue and is undone before the next one
      const moves = [[[10, 'complex'], [10, 'automorphism'], 'conj'], [[10, 'cycles'], 11, 'rot'], [[11, 'swap'], [11, 'second'], 'conj'], [[11, 'cycle'], 12, 'rot']];
      let rot = null;
      for (const [f, t, kind] of moves) if (S.t >= cue(S, f) && S.t < cue(S, t)) rot = { kind, p: prog(S, f, 1.4) * (1 - sstep(cue(S, t) - 0.9, cue(S, t) - 0.1, S.t)) };
      cubePlane(ctx, 940, 560, 120, xa, { move: rot, names: vis(S, 8, 11) });
      show(S, 'ga-s3', 1450, 470, [9, 'all'], 10);
      label(ctx, S, 'every shuffle of the roots is a symmetry', 1450, 560, [9, 'every'], 10, { size: 26, font: F.serif, italic: true, color: C.dim });
      show(S, 'ga-c23', 1450, 430, [11, 'conjugation'], 12, { wipe: true }); show(S, 'ga-c123', 1450, 520, [11, 'second'], 12, { wipe: true });
      show(S, 'ga-gen', 1450, 640, [11, 'together'], 12, { wipe: true });
    }
    const ta = vis(S, 12, 15);
    if (ta > 0.002) {
      theorem(ctx, { x: 460, y: 250, w: 1000, h: 200, title: 'Counting symmetries', zh: '数对称', kind: 'theorem' }, ta);
      tex('ga-thm', 960, 395, { alpha: ta });
    }
    show(S, 'ga-pr', 960, 560, [13, 'automorphism'], 14, { wipe: true });
    label(ctx, S, 'and by the extension lemma there are exactly [L : K] of them', 960, 660, [13, 'extension'], 14, { size: 28, font: F.serif, italic: true, color: C.gold2 });
    show(S, 'ga-chk', 960, 620, 14, 15);
    bridge(ctx, vis(S, 15, null), -1, eout(prog(S, [15, 'counted'], 1.6)), '|Gal(L/K)| = [L : K]');
  },
};

// ================================================================== chapter VI: fixed fields and Artin's theorem
defs([
  ['ar-def', R`L^G = \{\, x \in L \;:\; \sigma(x) = x \ \text{ for all } \sigma \in G \,\}`, 46],
  ['ar-fld', R`\sigma(x \pm y) = \sigma(x) \pm \sigma(y), \quad \sigma(xy) = \sigma(x)\,\sigma(y), \quad \sigma(x/y) = \sigma(x)/\sigma(y)`, 38],
  ['ar-thm', R`[L : L^G] = |G|`, 64, C.gold2],
  ['ar-ex1', R`L = \mathbb{C}, \ G = \{\mathrm{id},\, z \mapsto \bar z\}: \qquad L^G = \mathbb{R}, \quad [\mathbb{C} : \mathbb{R}] = 2 = |G|`, 40],
  ['ar-ex2', R`L = \mathbb{Q}(\sqrt2, \sqrt3), \ G = \{\mathrm{id}, \sigma\}: \qquad L^G = \mathbb{Q}(\sqrt3), \quad [L : \mathbb{Q}(\sqrt3)] = 2 = |G|`, 40],
  ['ar-le', R`\text{Part 1:}\quad [L : L^G] \le n = |G|`, 46, C.gold2],
  ['ar-sys', R`\begin{pmatrix} \sigma_1(x_1) & \sigma_1(x_2) & \cdots & \sigma_1(x_{n+1}) \\ \vdots & \vdots & & \vdots \\ \sigma_n(x_1) & \sigma_n(x_2) & \cdots & \sigma_n(x_{n+1}) \end{pmatrix} \begin{pmatrix} c_1 \\ \vdots \\ c_{n+1} \end{pmatrix} = 0`, 36],
  ['ar-a7', R`c = (1, c_2, \dots, c_{n+1}) \ \text{ with the fewest nonzero entries}`, 38],
  ['ar-a8', R`\tau \in G: \ \ \tau\sigma \text{ runs through } G \;\Rightarrow\; \tau(c) \text{ is a solution too}`, 38],
  ['ar-a9', R`c - \tau(c) \text{ has fewer nonzeros} \;\Rightarrow\; c = \tau(c) \;\Rightarrow\; c_j \in L^G`, 38],
  ['ar-a10', R`x_1 c_1 + \cdots + x_{n+1}c_{n+1} = 0, \ \ c_j \in L^G \;\Rightarrow\; [L : L^G] \le n`, 38, C.gold2],
  ['ar-ded', R`a_1\sigma_1 + \cdots + a_k\sigma_k = 0 \;\Rightarrow\; a_1 = \cdots = a_k = 0`, 46],
  ['ar-d1', R`\text{shortest such combination: all } a_i \neq 0, \quad \sigma_1(y) \neq \sigma_2(y)`, 38],
  ['ar-d2', R`\textstyle\sum_i a_i\sigma_i(yx) - \sigma_1(y)\sum_i a_i\sigma_i(x) = \sum_{i \ge 2} a_i\big(\sigma_i(y) - \sigma_1(y)\big)\,\sigma_i(x) = 0`, 38],
  ['ar-d3', R`\text{shorter, and still zero everywhere: a contradiction}`, 38, C.rose],
  ['ar-ge', R`\text{Part 2:}\quad [L : L^G] \ge n`, 46, C.gold2],
  ['ar-b1', R`[L : L^G] = r < n, \quad \text{basis } y_1, \dots, y_r`, 38],
  ['ar-b2', R`\textstyle\sum_{\sigma} a_\sigma\, \sigma(y_i) = 0 \ \ (i = 1, \dots, r): \ \ r \text{ equations}, \ n \text{ unknowns}`, 38],
  ['ar-b3', R`x = \textstyle\sum_i b_i y_i, \ b_i \in L^G \;\Rightarrow\; \sum_\sigma a_\sigma\sigma(x) = \sum_i b_i \sum_\sigma a_\sigma\sigma(y_i) = 0`, 38],
  ['ar-b4', R`\text{contradicts Dedekind} \;\Rightarrow\; [L : L^G] = |G|`, 40, C.gold2],
]);
// a solution vector as a row of boxes: 'one' | 'x' (nonzero) | '0'
function vec(ctx, x, y, cells, a, col, lab) {
  if (a <= 0.002) return;
  text(ctx, lab, x - 30, y, { size: 30, font: F.serif, italic: true, color: col, alpha: a, align: 'right' });
  cells.forEach((c, i) => {
    const bx = x + i * 66;
    glowStroke(ctx, cc => roundRect(cc, bx, y - 26, 56, 52, 10), c === '0' ? 'rgba(215,210,255,0.3)' : col, 1.6, c === '0' ? 0 : 8, a);
    text(ctx, c === 'x' ? '•' : c, bx + 28, y + 2, { size: c === 'x' ? 40 : 28, font: F.serif, weight: 600, color: c === '0' ? C.dim : C.white, alpha: a });
  });
}
SCENES.artin = {
  draw(ctx, S) {
    const da = vis(S, 0, 2);
    if (da > 0.002) {
      theorem(ctx, { x: 360, y: 250, w: 1200, h: 200, title: 'The fixed field', zh: '不动域', kind: 'definition' }, da);
      tex('ar-def', 960, 400, { alpha: da * vis(S, [0, 'fixed'], null) });
    }
    show(S, 'ar-fld', 960, 600, 1, 2, { wipe: true });
    const ta = vis(S, 2, 5);
    if (ta > 0.002) {
      theorem(ctx, { x: 560, y: 250, w: 800, h: 200, title: "Artin's theorem", zh: '阿廷定理', kind: 'theorem' }, ta);
      tex('ar-thm', 960, 395, { alpha: ta });
    }
    show(S, 'ar-ex1', 960, 580, 3, 4, { wipe: true });
    show(S, 'ar-ex2', 960, 580, 4, 5, { wipe: true });
    // part 1: at most |G|
    show(S, 'ar-le', 960, 270, 5, 11);
    show(S, 'ar-sys', 960, 420, [6, 'write'], 11, { wipe: true });
    label(ctx, S, 'n equations, n + 1 unknowns: a nonzero solution in L', 960, 540, [6, 'equations'], 7, { size: 28, font: F.serif, italic: true, color: C.dim });
    steps(ctx, S, [[7, 'ar-a7'], [8, 'ar-a8'], [9, 'ar-a9'], [10, 'ar-a10']], 160, 560, { alpha: vis(S, 7, 11), dy: 74 });
    const va = vis(S, 7, 10);
    vec(ctx, 1440, 560, ['1', 'x', '0', 'x', '0'], va, C.gold, 'c');
    vec(ctx, 1440, 634, ['1', 'x', '0', 'x', '0'], va * vis(S, 8, null), C.cyan, 'τ(c)');
    vec(ctx, 1440, 708, ['0', 'x', '0', 'x', '0'], va * vis(S, 9, null), C.rose, 'c − τ(c)');
    // Dedekind's lemma
    show(S, 'ar-ge', 960, 260, 11, 16);
    const dd = vis(S, 11, 14);
    if (dd > 0.002) {
      theorem(ctx, { x: 360, y: 320, w: 1200, h: 190, title: "Dedekind's lemma", zh: '戴德金引理', kind: 'lemma' }, dd);
      tex('ar-ded', 960, 460, { alpha: dd * vis(S, [11, 'combination'], null) });
    }
    steps(ctx, S, [[12, 'ar-d1'], [13, 'ar-d2', 'evaluate'], [13, 'ar-d3', 'shorter']], 160, 580, { alpha: vis(S, 12, 14), dy: 84 });
    steps(ctx, S, [[14, 'ar-b1'], [14, 'ar-b2', 'equations'], [15, 'ar-b3'], [15, 'ar-b4', 'contradicting']], 160, 380, { alpha: vis(S, 14, 16), dy: 96 });
    bridge(ctx, vis(S, 16, null), 1, eout(prog(S, [16, 'size'], 1.6)), '[L : Lᴳ] = |G|');
  },
};

// ================================================================== chapter VII: the fundamental theorem
defs([
  ['fu-1', R`H \;\longmapsto\; L^H, \qquad\qquad E \;\longmapsto\; \mathrm{Gal}(L/E)`, 48],
  ['fu-2', R`\text{inverse to each other}, \qquad H_1 \subseteq H_2 \iff L^{H_1} \supseteq L^{H_2}, \qquad [L : L^H] = |H|`, 38],
  ['lg-G', R`G`, 34], ['lg-H1', R`H`, 34], ['lg-H2', R`H'`, 34], ['lg-1', R`\{e\}`, 34],
  ['lg-K', R`K`, 34], ['lg-E1', R`L^{H}`, 34], ['lg-E2', R`L^{H'}`, 34], ['lg-L', R`L`, 34],
  ['fu-p1', R`\mathrm{Gal}(L/E) \text{ has } [L : E] \text{ elements}`, 38],
  ['fu-p2', R`F = L^{\mathrm{Gal}(L/E)} \supseteq E, \quad [L : F] = |\mathrm{Gal}(L/E)| = [L : E] \;\Rightarrow\; F = E`, 38],
  ['fu-p3', R`F = L^H: \quad H \subseteq \mathrm{Gal}(L/F), \quad |H| = [L : F] = |\mathrm{Gal}(L/F)|`, 38],
  ['fu-p4', R`\Rightarrow\; H = \mathrm{Gal}(L/F)`, 38, C.gold2],
  ['fu-fin', R`\text{finitely many fields between } K \text{ and } L`, 44],
  ['fu-n', R`E/K \text{ a splitting field} \iff \mathrm{Gal}(L/E) \trianglelefteq G, \qquad \mathrm{Gal}(E/K) \cong G\,/\,\mathrm{Gal}(L/E)`, 38],
  ['fu-q1', R`\sigma(E) = E \;\Rightarrow\; \mathrm{res}: G \to \mathrm{Gal}(E/K), \ \ \sigma \mapsto \sigma|_E`, 38],
  ['fu-q2', R`\ker(\mathrm{res}) = \mathrm{Gal}(L/E) \trianglelefteq G, \qquad \mathrm{res} \text{ is onto (extension lemma)}`, 38],
  ['fu-q3', R`H \trianglelefteq G: \quad \sigma(E) = L^{\sigma H \sigma^{-1}} = L^H = E`, 38],
  ['fu-q4', R`\textstyle\prod_{\sigma \in G} \big(x - \sigma(\alpha)\big) \in K[x], \ \text{ with all its roots in } E`, 38],
  ['ch-K', R`K`, 34], ['ch-E1', R`E_1`, 34], ['ch-E2', R`E_2`, 34], ['ch-L', R`L`, 34],
  ['ch-G', R`G`, 34], ['ch-H1', R`H_1`, 34], ['ch-H2', R`H_2`, 34], ['ch-1', R`\{e\}`, 34],
  ['ch-q', R`H_i / H_{i+1} \cong \mathrm{Gal}(E_{i+1}/E_i)`, 40, C.gold2],
  ['lt-S3', R`S_3`, 32], ['lt-A3', R`A_3`, 32], ['lt-23', R`\langle(2\,3)\rangle`, 30], ['lt-13', R`\langle(1\,3)\rangle`, 30], ['lt-12', R`\langle(1\,2)\rangle`, 30], ['lt-e', R`\{e\}`, 32],
  ['lt-Q', R`\mathbb{Q}`, 32], ['lt-Qw', R`\mathbb{Q}(\omega)`, 30], ['lt-Q1', R`\mathbb{Q}(\sqrt[3]{2})`, 30], ['lt-Q2', R`\mathbb{Q}(\sqrt[3]{2}\omega)`, 30], ['lt-Q3', R`\mathbb{Q}(\sqrt[3]{2}\omega^2)`, 30], ['lt-L', R`L`, 32],
  ['fu-q', R`\mathrm{Gal}(\mathbb{Q}(\omega)/\mathbb{Q}) = \{\mathrm{id},\ z \mapsto \bar z\} \;\cong\; S_3/A_3`, 44, C.gold2],
  ['fu-c', R`(1\;2\;3)\,(2\;3)\,(1\;2\;3)^{-1} = (1\;3) \;\notin\; \{e, (2\;3)\}`, 44],
]);
SCENES.fundamental = {
  draw(ctx, S) {
    const ta = vis(S, 0, 3);
    if (ta > 0.002) {
      theorem(ctx, { x: 260, y: 250, w: 1400, h: 330, title: 'The fundamental theorem of Galois theory', zh: '伽罗瓦理论基本定理', kind: 'theorem' }, ta);
      text(ctx, 'subgroups of G  ⟷  fields between K and L', 960, 405, { size: 36, font: F.serif, italic: true, color: C.white, alpha: ta * vis(S, [0, 'subgroups'], null) });
      tex('fu-1', 960, 475, { alpha: ta * vis(S, 1, null) });
      tex('fu-2', 960, 540, { alpha: ta * vis(S, 2, null) });
    }
    // the two pictures, and one laid upside down onto the other
    const pa = vis(S, 3, 4);
    if (pa > 0.002) {
      const f = eio(prog(S, [3, 'upside'], 1.8)) * (S.t >= cue(S, [3, 'upside']) ? 1 : 0);
      const gy = [320, 540, 540, 760], gx = [560, 420, 700, 560];
      lattice(ctx, [['lg-G', gx[0], gy[0], 80], ['lg-H1', gx[1], gy[1], 80, C.cyan], ['lg-H2', gx[2], gy[2], 80, C.rose], ['lg-1', gx[3], gy[3], 90]], [[0, 1], [0, 2], [1, 3], [2, 3]], pa * vis(S, [3, 'subgroups'], null));
      const fy = y => lerp(y, 1080 - y, f);
      lattice(ctx, [['lg-L', 1360, fy(320), 80], ['lg-E1', 1220, fy(540), 90, C.cyan], ['lg-E2', 1500, fy(540), 90, C.rose], ['lg-K', 1360, fy(760), 80]], [[0, 1], [0, 2], [1, 3], [2, 3]], pa * vis(S, [3, 'fields'], null));
      const ma = pa * sstep(0.8, 1, f);
      ctx.save(); ctx.setLineDash([4, 10]);
      [[gx[0], 320], [gx[3], 760]].forEach(([x, y]) => glowStroke(ctx, c => { c.moveTo(x + 60, y); c.lineTo(1150, y); }, hexA(C.gold, 0.6), 1.4, 0, ma));
      ctx.restore();
      label(ctx, S, 'upside down  ·  上下颠倒', 960, 870 - 60, [3, 'upside'], 4, { size: 26, font: F.serif, italic: true, color: C.gold2 });
    }
    steps(ctx, S, [[4, 'fu-p1', 'galois'], [5, 'fu-p2'], [6, 'fu-p3'], [7, 'fu-p4']], 240, 330, { alpha: vis(S, 4, 8), dy: 100 });
    label(ctx, S, 'bigger groups fix less, so inclusions reverse', 960, 760, [7, 'bigger'], 8, { size: 30, font: F.serif, italic: true, color: C.gold2 });
    const ca = vis(S, 8, 9);
    if (ca > 0.002) { theorem(ctx, { x: 460, y: 360, w: 1000, h: 200, title: 'Finitely many', zh: '有限多个', kind: 'corollary' }, ca); tex('fu-fin', 960, 505, { alpha: ca }); }
    const na = vis(S, 9, 13);
    if (na > 0.002) {
      theorem(ctx, { x: 160, y: 250, w: 1600, h: 190, title: 'Normal subgroups ⟷ splitting fields', zh: '正规子群 ⟷ 分裂域', kind: 'theorem' }, na);
      tex('fu-n', 960, 395, { alpha: na });
    }
    steps(ctx, S, [[10, 'fu-q1', 'restricting'], [11, 'fu-q2'], [12, 'fu-q3'], [12, 'fu-q4', 'product']], 240, 520, { alpha: vis(S, 10, 13), dy: 84 });
    // a tower becomes a chain
    const ka = vis(S, 13, 14);
    if (ka > 0.002) {
      const ys = [760, 600, 440, 280];
      const L1 = ['ch-K', 'ch-E1', 'ch-E2', 'ch-L'], G1 = ['ch-G', 'ch-H1', 'ch-H2', 'ch-1'];
      for (let i = 0; i < 4; i++) {
        const a = ka * vis(S, [13, 'tower', 0, i * 0.3], null);
        lattice(ctx, [[L1[i], 520, ys[i], 80]], [], a);
        if (i) text(ctx, '∪', 520, ys[i] + 80, { size: 34, font: F.serif, color: C.dim, alpha: a });
        const b = ka * vis(S, [13, 'chain', 0, i * 0.3], null);
        lattice(ctx, [[G1[i], 1400, ys[3 - i], 80]], [], b);
        if (i) text(ctx, '⊵', 1400, ys[3 - i] - 80, { size: 34, font: F.serif, color: C.gold, alpha: b });
        if (i < 3) { ctx.save(); ctx.setLineDash([4, 10]); glowStroke(ctx, c => { c.moveTo(580, ys[i]); c.lineTo(1340, ys[i]); }, hexA(C.gold, 0.45), 1.2, 0, Math.min(a, ka * vis(S, [13, 'chain'], null))); ctx.restore(); }
      }
      show(S, 'ch-q', 960, 830 - 20, [13, 'quotients'], 14, { scale: 0.9 });
    }
    // the example: S3 and the fields of x^3 - 2
    const ea = vis(S, 14, null);
    if (ea > 0.002) {
      const gx = 520, fx = 1400, yt = 300, ym = 515, yb = 730, dx = [-330, -110, 110, 330];
      const nrm = vis(S, [14, 'normal'], null), lab = vis(S, 15, null);
      const glow = (i) => i === 0 && nrm > 0.5 ? C.gold : null;
      lattice(ctx, [['lt-S3', gx, yt, 80], ['lt-A3', gx + dx[0], ym, 80, glow(0)], ['lt-23', gx + dx[1], ym, 120], ['lt-13', gx + dx[2], ym, 120], ['lt-12', gx + dx[3], ym, 120], ['lt-e', gx, yb, 90]],
        [[0, 1, '2'], [0, 2, '3'], [0, 3, '3'], [0, 4, '3'], [1, 5, '3'], [2, 5, '2'], [3, 5, '2'], [4, 5, '2']], ea * vis(S, [14, 'subgroups'], null), { lab });
      lattice(ctx, [['lt-Q', fx, yt, 80], ['lt-Qw', fx + dx[0], ym, 110, glow(0)], ['lt-Q1', fx + dx[1], ym, 140], ['lt-Q2', fx + dx[2], ym, 140], ['lt-Q3', fx + dx[3], ym, 150], ['lt-L', fx, yb, 80]],
        [[0, 1, '2'], [0, 2, '3'], [0, 3, '3'], [0, 4, '3'], [1, 5, '3'], [2, 5, '2'], [3, 5, '2'], [4, 5, '2']], ea * vis(S, [14, 'fields'], null), { lab });
      label(ctx, S, 'subgroups of S₃', gx, 236, 14, null, { size: 24, font: F.serif, italic: true, color: C.dim });
      label(ctx, S, 'fields between ℚ and L  (upside down)', fx, 236, [14, 'fields'], null, { size: 24, font: F.serif, italic: true, color: C.dim });
      ctx.save(); ctx.setLineDash([4, 10]);
      glowStroke(ctx, c => { c.moveTo(gx + 410, ym); c.lineTo(fx - 460, ym); }, hexA(C.gold, 0.5), 1.2, 0, ea * vis(S, [14, 'matched'], null));
      ctx.restore();
      label(ctx, S, 'normal  ⟷  splitting field', 960, 585, [14, 'normal'], null, { size: 26, font: F.serif, italic: true, color: C.gold2 });
      show(S, 'fu-q', 960, 850 - 20, 16, 17, { scale: 0.85 });
      show(S, 'fu-c', 960, 850 - 20, [17, 'conjugating'], null, { scale: 0.85, wipe: true });
    }
  },
};
