/* Opening and chapters I–III: the history, the formulas that exist, groups, fields and degrees. */
'use strict';
const R = String.raw;

// ================================================================== opening
defs([
  ['i-gen', R`a_n x^n + a_{n-1}x^{n-1} + \cdots + a_1 x + a_0 = 0`, 54],
  ['i-n5', R`n \ge 5`, 46, C.gold2],
  ['i-x5', R`x^5 - x - 1 = 0`, 40, C.gold2],
  ['i-x52', R`x^5 = 2 \quad\Rightarrow\quad x = \sqrt[5]{2}`, 50],
  ['root', R`\sqrt[n]{\phantom{x}}`, 74, C.gold2],
]);
const QUINTIC = polyRoots([1, 0, 0, 0, -1, -1]);
// + − × ÷ ⁿ√ in a row, each arriving on its cue
function opsRow(ctx, S, y, cues, A, until) {
  ['+', '−', '×', '÷'].forEach((g, i) => text(ctx, g, 600 + i * 180, y, { size: 84, font: F.serif, weight: 500, color: C.gold2, alpha: A * vis(S, cues[i], until), glow: 16, glowColor: hexA(C.gold, 0.6) }));
  tex('root', 1320, y + 4, { alpha: A * vis(S, cues[4], until) });
}
const HIST = [
  // x, year, place/name, Chinese, cue
  [230, '≈ 1800 BC', 'Babylon', '巴比伦', [0, 'babylon'], 'degree 2'],
  [690, '1545', 'Italy', '意大利', [1, 'italy'], 'degrees 3, 4'],
  [1160, '1799', 'Ruffini', '鲁菲尼', [4, 'ruffini'], ''],
  [1400, '1824', 'Abel', '阿贝尔', [4, 'abel'], ''],
  [1640, '1832', 'Galois', '伽罗瓦', [4, 'galois'], ''],
];
SCENES.intro = {
  draw(ctx, S) {
    // title
    const ta = vis(S, 0, 2, 1.2);
    if (ta > 0.002) {
      text(ctx, 'Why There Is No Quintic Formula', 960, 372, { size: 92, font: F.serif, weight: 500, color: C.white, alpha: ta, ls: 1, glow: 18, glowColor: hexA(C.gold, 0.35) });
      text(ctx, '为什么没有五次方程求根公式', 960, 470, { size: 46, font: F.zhSerif, weight: 500, color: C.gold2, alpha: ta * 0.95, ls: 4 });
      text(ctx, 'A COMPLETE PROOF, STEP BY STEP  ·  完整证明，一步一步', 960, 538, { size: 18, font: F.sans, weight: 500, color: C.dim, alpha: ta, ls: 4 });
    }
    // history line
    const la = vis(S, [0, 'babylon', 0, -0.4], 6);
    if (la > 0.002) {
      const y = lerp(720, 520, S.io(S.s(2) - 0.6, S.s(2) + 1.2));
      const grow = eout(prog(S, [0, 'babylon', 0, -0.4], 3));
      ctx.save(); ctx.globalAlpha *= la;
      const g = ctx.createLinearGradient(140, 0, 1780, 0);
      g.addColorStop(0, hexA(C.gold, 0)); g.addColorStop(0.1, hexA(C.gold, 0.6)); g.addColorStop(0.9, hexA(C.gold, 0.6)); g.addColorStop(1, hexA(C.gold, 0));
      ctx.strokeStyle = g; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(140, y); ctx.lineTo(140 + 1640 * grow, y); ctx.stroke();
      ctx.restore();
      // three centuries of failure
      const fa = vis(S, [3, 'three'], 6) * la;
      if (fa > 0.002) {
        const p = eio(prog(S, [3, 'three'], 6));
        ctx.save(); ctx.globalAlpha *= fa; ctx.setLineDash([6, 9]);
        ctx.strokeStyle = hexA(C.red, 0.75); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(720, y); ctx.lineTo(lerp(720, 1130, p), y); ctx.stroke();
        ctx.restore();
        for (let k = 0; k < 5; k++) { const ca = sstep(k * 0.18 + 0.1, k * 0.18 + 0.2, p); if (ca > 0) cross(ctx, 770 + k * 80, y - 46, 9, fa * ca * 0.8); }
        text(ctx, 'degree 5:  almost 300 years of failure', 925, y + 52, { size: 24, font: F.serif, italic: true, color: hexA(C.red, 0.95), alpha: fa });
        text(ctx, '五次方程：近三百年的失败', 925, y + 86, { size: 19, font: F.zhSans, color: hexA(C.coral, 0.85), alpha: fa });
      }
      HIST.forEach(([x, yr, en, zh, c, deg], i) => {
        const a = vis(S, c, 6) * la; if (a <= 0.002) return;
        const pop = eback(prog(S, c, 0.6));
        const glow = i === 4 ? 1 + 0.6 * vis(S, 5, 6) : 1;
        jewel(ctx, x, y, 7 * pop * glow, i === 4 ? C.rose : C.gold2, a);
        if (i === 4) { const oa = vis(S, [5, 'symmetry'], 6) * a; for (let k = 0; k < 5; k++) { const t = S.t * 0.8 + k * TAU / 5; dot(ctx, x + 34 * Math.cos(t), y + 34 * Math.sin(t), 3.5, C.gold, 8, oa); } }
        text(ctx, yr, x, y - 40, { size: 22, font: F.sans, weight: 500, color: C.gold, alpha: a, ls: 1 });
        if (i !== 1) {
          text(ctx, en, x, y + 44, { size: 32, font: F.serif, weight: 600, color: C.white, alpha: a });
          text(ctx, zh, x, y + 78, { size: 19, font: F.zhSans, color: C.gold2, alpha: a * 0.9 });
        }
        if (deg) text(ctx, deg, x, y - 78, { size: 21, font: F.serif, italic: true, color: C.dim, alpha: a });
      });
      // the Italian contest
      [['del Ferro', [2, 'scipione']], ['Tartaglia', [2, 'tartaglia']], ['Cardano', [2, 'cardano']], ['Ferrari', [2, 'ferrari']]].forEach(([n, c], k) => {
        const a = vis(S, c, 6) * la;
        text(ctx, n, 690, y + 46 + k * 34, { size: 26, font: F.serif, weight: 600, color: k === 3 ? C.gold2 : C.white, alpha: a });
      });
      label(ctx, S, '1545: Ars Magna', 690, y - 118, [2, 'published', 0, 0.8], 6, { size: 22, font: F.serif, italic: true, color: C.gold2 });
    }
    // the statement
    const ca = vis(S, 6, 8);
    if (ca > 0.002) {
      theorem(ctx, { x: 260, y: 236, w: 1400, h: 300, title: 'No formula in radicals', zh: '没有根式解', kind: 'theorem' }, ca);
      tex('i-gen', 960, 410, { alpha: ca });
      text(ctx, 'For every degree', 700, 486, { size: 30, font: F.serif, italic: true, color: C.white, alpha: ca, align: 'right' });
      tex('i-n5', 770, 486, { alpha: ca });
      text(ctx, ', no formula built from the coefficients gives the roots.', 830, 486, { size: 30, font: F.serif, italic: true, color: C.white, alpha: ca, align: 'left' });
      opsRow(ctx, S, 690, [[7, 'addition'], [7, 'subtraction'], [7, 'multiplication'], [7, 'division'], [7, 'roots', 1]], ca, 8);
      label(ctx, S, 'and nothing else  ·  仅此而已', 960, 790, [7, 'roots', 1, 0.4], 8, { size: 24, font: F.serif, italic: true, color: C.dim });
    }
    // what it does not say
    const pa = vis(S, 8, 9);
    if (pa > 0.002) {
      const cx = 600, cy = 520, k = 175;
      cplane(ctx, cx, cy, 620, 460, pa);
      QUINTIC.forEach(([re, im], i) => { const a = vis(S, [8, 'five', 0, 0.25 * i], 9) * pa; jewel(ctx, cx + re * k, cy - im * k, 8, C.cyan, a); });
      tex('i-x5', cx, cy + 250, { alpha: pa * vis(S, [8, 'five'], 9) });
      label(ctx, S, 'five roots, found numerically', cx - 170, cy - 262, [8, 'computers'], 9, { size: 24, font: F.serif, italic: true, color: C.cyan });
      show(S, 'i-x52', 1340, 500, [8, 'some'], 9, { wipe: true });
      label(ctx, S, 'some quintics do have formulas  ·  有些五次方程有公式', 1340, 590, [8, 'perfectly'], 9, { size: 22, font: F.serif, italic: true, color: C.gold2 });
    }
    // two ideas and a bridge
    const ba = vis(S, [9, 'need'], null);
    if (ba > 0.002) {
      const ga = vis(S, [9, 'groups'], null) * ba, fa = vis(S, [9, 'fields'], null) * ba, bra = vis(S, [9, 'bridge'], null) * ba;
      const L = [640, 560], Rr = [1280, 560];
      glowFill(ctx, c => c.arc(L[0], L[1], 150, 0, TAU), 'rgba(14,12,34,0.6)', 0, ga);
      glowStroke(ctx, c => c.arc(L[0], L[1], 150, 0, TAU), C.cyan, 2, 14, ga);
      for (let i = 0; i < 5; i++) { const t = -PI / 2 + i * TAU / 5 + S.t * 0.25; jewel(ctx, L[0] + 70 * Math.cos(t), L[1] - 10 + 70 * Math.sin(t), 5, C.cyan, ga); }
      text(ctx, 'Groups', L[0], L[1] + 190, { size: 40, font: F.serif, weight: 600, alpha: ga });
      text(ctx, '群', L[0], L[1] + 232, { size: 24, font: F.zhSerif, color: C.gold2, alpha: ga });
      glowFill(ctx, c => c.arc(Rr[0], Rr[1], 150, 0, TAU), 'rgba(14,12,34,0.6)', 0, fa);
      glowStroke(ctx, c => c.arc(Rr[0], Rr[1], 150, 0, TAU), C.violet, 2, 14, fa);
      [110, 76, 42].forEach((r, i) => glowStroke(ctx, c => c.ellipse(Rr[0], Rr[1] + (110 - r) * 0.35, r, r * 0.8, 0, 0, TAU), hexA(C.violet, 0.5 + 0.15 * i), 1.4, 6, fa));
      text(ctx, 'Fields', Rr[0], Rr[1] + 190, { size: 40, font: F.serif, weight: 600, alpha: fa });
      text(ctx, '域', Rr[0], Rr[1] + 232, { size: 24, font: F.zhSerif, color: C.gold2, alpha: fa });
      const p = eio(prog(S, [9, 'bridge'], 1.6));
      glowStroke(ctx, c => { c.moveTo(L[0] + 150, L[1]); c.quadraticCurveTo(960, L[1] - 260 * p, L[0] + 150 + (Rr[0] - L[0] - 300) * p, L[1]); }, C.gold, 3, 20, bra);
      text(ctx, 'the Galois correspondence', 960, 380, { size: 30, font: F.serif, italic: true, color: C.gold2, alpha: bra * p });
    }
  },
};

// ================================================================== chapter I: formulas that exist
defs([
  ['f-eq', R`ax^2 + bx + c = 0`, 40, C.dim],
  ['f-quad', R`x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}`, 66],
  ['f-ex', R`x^2 - 5x + 6 = 0:\qquad x = \frac{5 \pm \sqrt{25 - 24}}{2} = \frac{5 \pm 1}{2} = 3,\ 2`, 42],
  ['f-cs1', R`x^2 + \tfrac{b}{a}x = -\tfrac{c}{a}`, 42],
  ['f-cs2', R`\left(x + \tfrac{b}{2a}\right)^2 = \frac{b^2 - 4ac}{4a^2}`, 42],
  ['f-cs3', R`x + \tfrac{b}{2a} = \pm\frac{\sqrt{b^2 - 4ac}}{2a}`, 42],
  ['f-pm', R`x_1 = \frac{-b + \sqrt{b^2-4ac}}{2a}, \qquad x_2 = \frac{-b - \sqrt{b^2-4ac}}{2a}`, 44],
  ['f-vieta', R`x_1 + x_2 = -\frac{b}{a}, \qquad x_1 x_2 = \frac{c}{a}`, 52, C.gold2],
  ['f-shift', R`ax^3 + bx^2 + cx + d = 0 \;\;\xrightarrow{\;x \,\mapsto\, x - \frac{b}{3a}\;}\;\; x^3 + px + q = 0`, 46],
  ['f-dep', R`x^3 + px + q = 0`, 38, C.dim],
  ['f-card', R`x = \sqrt[3]{-\frac{q}{2} + \sqrt{\frac{q^2}{4} + \frac{p^3}{27}}} \;+\; \sqrt[3]{-\frac{q}{2} - \sqrt{\frac{q^2}{4} + \frac{p^3}{27}}}`, 50],
  ['f-c1', R`x^3 - 6x - 9 = 0:\qquad p = -6,\ \ q = -9`, 40],
  ['f-c2', R`\frac{q^2}{4} + \frac{p^3}{27} = \frac{81}{4} - 8 = \frac{49}{4}, \qquad \sqrt{\tfrac{49}{4}} = \tfrac{7}{2}`, 40],
  ['f-c3', R`x = \sqrt[3]{\tfrac{9}{2} + \tfrac{7}{2}} + \sqrt[3]{\tfrac{9}{2} - \tfrac{7}{2}} = \sqrt[3]{8} + \sqrt[3]{1} = 2 + 1 = 3`, 40],
  ['f-c4', R`3^3 - 6\cdot 3 - 9 = 27 - 18 - 9 = 0\ \checkmark`, 40, C.teal],
  ['f-u1', R`x = u + v`, 40],
  ['f-u2', R`x^3 = u^3 + v^3 + 3uv\,(u + v)`, 40],
  ['f-u3', R`3uv = -p \;\;\Rightarrow\;\; u^3 + v^3 = -q, \quad u^3 v^3 = -\frac{p^3}{27}`, 40],
  ['f-u4', R`t^2 + qt - \frac{p^3}{27} = 0 \qquad (t = u^3,\ v^3)`, 40],
  ['f-u5', R`t^2 - 9t + 8 = 0 \;\Rightarrow\; t = 8,\ 1 \;\Rightarrow\; u = 2,\ v = 1`, 40, C.teal],
  ['f-quart', R`x^4 - 10x^2 + 1 = 0: \qquad x = \pm\sqrt{2} \pm \sqrt{3}`, 52],
  ['f-rad', R`\sqrt[3]{\,2 + \sqrt{5}\,} \;-\; \frac{\sqrt[5]{7}}{1 + \sqrt{3}}`, 60, C.gold2],
  ['f-tdef', R`K_0 \subset K_1 \subset \cdots \subset K_r, \qquad K_{i+1} = K_i(\alpha_i), \quad \alpha_i^{\,n_i} \in K_i`, 42],
  ['f-K0', R`K_0 = K`, 34], ['f-K1', R`K_1 = K_0(\alpha_1)`, 34], ['f-K2', R`K_2 = K_1(\alpha_2)`, 34], ['f-Kr', R`K_r`, 34],
  ['f-a1', R`\alpha_1^{\,n_1} \in K_0`, 28, C.gold2], ['f-a2', R`\alpha_2^{\,n_2} \in K_1`, 28, C.gold2],
  ['f-roots', R`x_1,\ x_2,\ x_3,\ x_4,\ x_5`, 36, C.rose],
]);
// nested radicals as boxes inside boxes: layers from outside in, e.g. [['√', 'square root', C.cyan], ...]
function nest(ctx, cx, cy, layers, a, p = 1) {
  const n = layers.length;
  layers.forEach(([g, en, col], i) => {
    const la = a * sstep(i / n, (i + 0.8) / n, p);
    const w = 820 - i * 220, h = 300 - i * 76;
    glowStroke(ctx, c => roundRect(c, cx - w / 2, cy - h / 2, w, h, 22), col, 2, 14, la);
    text(ctx, g, cx - w / 2 + 40, cy - h / 2 + 34, { size: 34, font: F.serif, weight: 600, color: col, alpha: la });
    text(ctx, en, cx + w / 2 - 22, cy - h / 2 + 30, { size: 19, font: F.sans, color: hexA(col, 0.9), alpha: la, align: 'right' });
  });
  text(ctx, 'coefficients', cx, cy + 4, { size: 26, font: F.serif, italic: true, color: C.white, alpha: a * sstep(0.85, 1, p) });
}
SCENES.formulas = {
  draw(ctx, S) {
    // the quadratic
    const qa = vis(S, 0, 5);
    if (qa > 0.002) {
      tex('f-eq', 960, 262, { alpha: qa });
      tex('f-quad', 960, 372, { alpha: qa, reveal: eout(prog(S, [0, 'roots'], 1.2)) });
    }
    show(S, 'f-ex', 960, 590, 1, 2, { wipe: true });
    steps(ctx, S, [[2, 'f-cs1', 'complete'], [2, 'f-cs2', 'becomes'], [2, 'f-cs3', 'take']], 640, 520, { alpha: vis(S, 2, 3), dy: 112 });
    show(S, 'f-pm', 960, 590, 3, 4, { wipe: true });
    label(ctx, S, 'one square root, two values, two roots  ·  一个平方根，两个值，两个根', 960, 720, [3, 'two'], 4, { size: 24, font: F.serif, italic: true, color: C.gold2 });
    show(S, 'f-vieta', 960, 590, [4, 'sum'], 5, { wipe: true });
    label(ctx, S, 'roots ↔ coefficients, in every degree', 960, 720, [4, 'relations'], 5, { size: 26, font: F.serif, italic: true, color: C.dim });
    // the cubic
    show(S, 'f-shift', 960, 440, 5, 6, { wipe: true });
    const ca = vis(S, 6, 11);
    if (ca > 0.002) {
      tex('f-dep', 960, 250, { alpha: ca });
      tex('f-card', 960, 358, { alpha: ca, reveal: eout(prog(S, [6, 'cube'], 2.4)) });
    }
    label(ctx, S, "Cardano's formula  ·  卡尔达诺公式", 960, 466, 6, 7, { size: 24, font: F.serif, italic: true, color: C.gold2 });
    steps(ctx, S, [[7, 'f-c1'], [7, 'f-c2', 'root'], [7, 'f-c3', 'cube'], [7, 'f-c4', 'twenty']], 420, 500, { alpha: vis(S, 7, 8), dy: 96 });
    steps(ctx, S, [[8, 'f-u1', 'write'], [8, 'f-u2', 'then'], [8, 'f-u3', 'three', 1], [9, 'f-u4'], [9, 'f-u5', 'example']], 470, 478, { alpha: vis(S, 8, 10), dy: 82 });
    nest(ctx, 960, 640, [['∛', 'cube root', C.gold], ['√', 'square root', C.cyan]], vis(S, 10, 11), prog(S, 10, 2.5));
    // reducing the degree
    const ra = vis(S, 11, 12);
    if (ra > 0.002) {
      const xs = [420, 800, 1180, 1540], names = [['quartic', '四次'], ['cubic', '三次'], ['quadratic', '二次'], ['roots', '根']];
      names.forEach(([en, zh], i) => {
        const a = ra * vis(S, [11, 'reduced', 0, i * 0.5], null);
        pill(ctx, xs[i], 420, en, zh, i === 3 ? C.teal : C.gold, a);
        if (i < 3) arrow(ctx, xs[i] + 100, 420, xs[i + 1] - 100, 420, C.gold, a, eout(prog(S, [11, 'reduced', 0, i * 0.5 + 0.3], 0.6)));
      });
      const fa = ra * vis(S, [11, 'five'], null);
      pill(ctx, 420, 620, 'quintic', '五次', C.red, fa);
      arrow(ctx, 520, 620, 700, 620, C.red, fa, eout(prog(S, [11, 'five'], 0.6)));
      text(ctx, '?', 790, 622, { size: 70, font: F.serif, weight: 500, color: C.red, alpha: fa, glow: 18 });
      label(ctx, S, 'each formula hands the problem down to a smaller degree', 1110, 520, [11, 'reduced', 0, 1.6], 12, { size: 24, font: F.serif, italic: true, color: C.dim });
    }
    nest(ctx, 960, 560, [['√', 'square root', C.cyan], ['∛', 'cube root', C.gold], ['√', 'square root', C.cyan]], vis(S, 12, 13), prog(S, [12, 'formula'], 2.5));
    label(ctx, S, "Ferrari's formula  ·  费拉里公式", 960, 360, 12, 13, { size: 28, font: F.serif, italic: true, color: C.gold2 });
    show(S, 'f-quart', 960, 520, 13, 14, { wipe: true });
    // expressions in radicals
    const ea = vis(S, 14, 15);
    if (ea > 0.002) {
      opsRow(ctx, S, 380, [[14, 'plus'], [14, 'minus'], [14, 'times'], [14, 'divide'], [14, 'roots']], ea, null);
      show(S, 'f-rad', 960, 600, [14, 'expression'], 15, { wipe: true });
      label(ctx, S, 'an expression in radicals  ·  根式表达式', 960, 720, [14, 'expression', 1], 15, { size: 26, font: F.serif, italic: true, color: C.dim });
    }
    // the radical tower
    const ta = vis(S, 15, null);
    if (ta > 0.002) {
      const x = 520, rows = [[760, 'f-K0', [15, 'let']], [610, 'f-K1', [15, 'adjoin']], [460, 'f-K2', [15, 'then']], [310, 'f-Kr', [16, 'up']]];
      rows.forEach(([y, id, c], i) => {
        const a = ta * vis(S, c, null);
        if (a <= 0.002) return;
        glowFill(ctx, cc => roundRect(cc, x - 170, y - 42, 340, 84, 16), 'rgba(14,12,34,0.72)', 0, a);
        glowStroke(ctx, cc => roundRect(cc, x - 170, y - 42, 340, 84, 16), i === 3 ? C.gold : C.violet, 1.6, 8, a);
        tex(id, x, y, { alpha: a });
        if (i > 0) arrow(ctx, x, rows[i - 1][0] - 46, x, y + 48, hexA(C.gold, 0.8), a, eout(prog(S, c, 0.6)));
      });
      tex('f-a1', x + 260, 685, { alpha: ta * vis(S, [15, 'adjoin'], null), anchor: 'left' });
      tex('f-a2', x + 260, 535, { alpha: ta * vis(S, [15, 'then'], null), anchor: 'left' });
      text(ctx, '⋮', x, 385 + 0, { size: 40, font: F.serif, color: C.dim, alpha: ta * vis(S, [15, 'so'], null) });
      show(S, 'f-tdef', 1270, 330, 16, null, { wipe: true });
      label(ctx, S, 'a radical tower  ·  根式塔', 1270, 410, [16, 'tower'], null, { size: 26, font: F.serif, italic: true, color: C.gold2 });
      const da = vis(S, 17, null);
      if (da > 0.002) {
        theorem(ctx, { x: 920, y: 480, w: 700, h: 170, title: 'Solvable by radicals', zh: '根式可解', kind: 'definition' }, da);
        text(ctx, 'all the roots lie in some Kᵣ of a radical tower', 950, 610, { size: 28, font: F.serif, italic: true, color: C.white, align: 'left', alpha: da });
      }
      const fa = vis(S, [17, 'five'], null);
      if (fa > 0.002) {
        tex('f-roots', x, 210, { alpha: fa });
        ctx.save(); ctx.setLineDash([5, 8]); glowStroke(ctx, c => { c.moveTo(x, 268); c.lineTo(x, 238); }, C.red, 2, 6, fa); ctx.restore();
        cross(ctx, x + 120, 254, 10, fa);
        text(ctx, 'degree five: no tower ever reaches the roots', 1270, 730, { size: 28, font: F.serif, italic: true, color: C.rose, alpha: fa });
      }
    }
  },
};

// ================================================================== chapter II: groups
defs([
  ['g-c123', R`(1\;2\;3)`, 64, C.gold2], ['g-c123b', R`1 \mapsto 2 \mapsto 3 \mapsto 1`, 44],
  ['g-c12', R`(1\;2)`, 60, C.gold2], ['g-c12345', R`(1\;2\;3\;4\;5)`, 60, C.gold2], ['g-split', R`\text{e.g. }\ (1\;3)(2\;5\;4)`, 46],
  ['g-gh', R`gh \;=\; \text{first } h, \text{ then } g`, 50],
  ['g-ex1', R`(2\;3)(1\;2)`, 60], ['g-ex2', R`=\ (1\;3\;2)`, 60, C.gold2],
  ['g-sn', R`S_n: \quad |S_n| = n!, \qquad |S_5| = 120`, 50],
  ['g-fact', R`n! = n\,(n-1)(n-2)\cdots 1`, 46], ['g-f5', R`5! = 5\cdot4\cdot3\cdot2\cdot1 = 120`, 46, C.gold2],
  ['g-ax1', R`(ab)c = a(bc)`, 42], ['g-ax2', R`eg = ge = g`, 42], ['g-ax3', R`gg^{-1} = g^{-1}g = e`, 42],
  ['g-ab', R`gh = hg`, 60, C.gold2],
  ['g-nc', R`(2\;3)(1\;2) = (1\;3\;2) \;\neq\; (1\;2\;3) = (1\;2)(2\;3)`, 46],
  ['g-comm', R`[g, h] = g\,h\,g^{-1}h^{-1}`, 64, C.gold2], ['g-comm2', R`[g,h] = e \iff gh = hg`, 46],
  ['g-cex', R`[(1\;2),(2\;3)] = (1\;2)(2\;3)(1\;2)(2\;3) = (1\;3\;2)`, 46],
  ['g-an', R`A_n = \{\text{even permutations}\}, \qquad |A_n| = \tfrac{1}{2}\, n!`, 46],
  ['g-par', R`\text{even} \circ \text{even} = \text{even}`, 44], ['g-a3', R`A_3 = \{\, e,\ (1\;2\;3),\ (1\;3\;2) \,\}`, 48, C.gold2],
  ['g-hom', R`f(gh) = f(g)\,f(h)`, 56], ['g-ker', R`\ker f = \{\, g : f(g) = e \,\}`, 46],
  ['g-norm', R`g N g^{-1} = N \quad \text{for every } g`, 52, C.gold2], ['g-kn', R`f(gkg^{-1}) = f(g)\,e\,f(g)^{-1} = e`, 42],
  ['g-a3n', R`A_3 \trianglelefteq S_3`, 52, C.gold2], ['g-conj', R`(1\;3)(1\;2)(1\;3)^{-1} = (2\;3) \;\notin\; \{e, (1\;2)\}`, 44],
  ['g-coset', R`gN \cdot hN = ghN`, 56, C.gold2], ['g-quot', R`G/N`, 60],
  ['g-tab', R`\begin{array}{c|cc} \cdot & \text{rot} & \text{swap} \\ \hline \text{rot} & \text{rot} & \text{swap} \\ \text{swap} & \text{swap} & \text{rot} \end{array}`, 42],
  ['g-lag', R`|H| \text{ divides } |G|, \qquad |G/N| = \frac{|G|}{|N|}`, 48],
  ['g-key', R`G/N \text{ is abelian} \iff N \text{ contains every } [g, h]`, 46],
  ['g-p1', R`gN \cdot hN = hN \cdot gN \iff ghN = hgN`, 42], ['g-p2', R`\iff gh\,(hg)^{-1} \in N`, 42], ['g-p3', R`\iff g\,h\,g^{-1}h^{-1} \in N`, 42, C.gold2],
]);
const ID5 = [0, 1, 2, 3, 4], P12 = [1, 0, 2, 3, 4], P23 = [0, 2, 1, 3, 4];
SCENES.groups = {
  draw(ctx, S) {
    // five dots and the shuffles acting on them: [from cue, to cue, perm, token positions before]
    const moves = [
      [[0, 'permutation'], 1, [2, 4, 1, 0, 3], null],
      [[1, 'means'], 2, [1, 2, 0, 3, 4], null],
      [[2, 'swaps'], [2, 'one', 1], P12, null],
      [[2, 'one', 1], 3, [1, 2, 3, 4, 0], null],
      [[4, 'first'], [4, 'then'], P12, null],
      [[4, 'then'], 5, P23, P12],
      [[10, 'works'], 11, [2, 0, 1, 3, 4], null],
    ];
    const da = vis(S, [0, 'five'], 11);
    if (da > 0.002) {
      let cur = null;
      for (const m of moves) if (S.t >= cue(S, m[0]) - 0.05 && S.t < cue(S, m[1])) cur = m;
      const sub = cur ? vis(S, cur[0], cur[1], 0.3) : 0;
      permDots(ctx, 560, 545, 200, 5, cur ? cur[2] : ID5, cur ? prog(S, cur[0], 1.4) : 0, da, { from: cur && cur[3] ? cur[3] : null, arrows: sub > 0.5 });
    }
    // right column
    const X = 1320;
    show(S, 'g-c123', X, 420, [1, 'one'], 2); show(S, 'g-c123b', X, 530, [1, 'means'], 2, { wipe: true });
    label(ctx, S, 'everything else stays put', X, 620, [1, 'everything'], 2, { size: 26, font: F.serif, italic: true, color: C.dim });
    show(S, 'g-c12', X, 360, [2, 'one'], 3); show(S, 'g-c12345', X, 480, [2, 'one', 1], 3); show(S, 'g-split', X, 620, [2, 'every'], 3, { wipe: true });
    show(S, 'g-gh', X, 420, 3, 4, { wipe: true });
    label(ctx, S, 'right to left, like functions', X, 530, [3, 'right'], 4, { size: 32, font: F.serif, italic: true, color: C.gold2 });
    label(ctx, S, '从右往左，如同函数复合', X, 580, [3, 'right'], 4, { size: 24, font: F.zhSans, color: C.gold2 });
    show(S, 'g-ex1', X - 10, 420, [4, 'example'], 5, { anchor: 'right' }); show(S, 'g-ex2', X, 420, [4, 'together'], 5, { anchor: 'left' });
    label(ctx, S, 'first (1 2), then (2 3)', X, 530, [4, 'first'], 5, { size: 28, font: F.serif, italic: true, color: C.dim });
    show(S, 'g-sn', X, 420, 5, 7, { wipe: true });
    label(ctx, S, 'the symmetric group  ·  对称群', X, 500, [5, 'symmetric'], 7, { size: 26, font: F.serif, italic: true, color: C.gold2 });
    show(S, 'g-fact', X, 600, 6, 7, { wipe: true }); show(S, 'g-f5', X, 690, [6, 'down'], 7, { wipe: true });
    // the group axioms
    const ga = vis(S, 7, 8);
    if (ga > 0.002) {
      theorem(ctx, { x: 960, y: 250, w: 760, h: 440, title: 'Group', zh: '群', kind: 'definition' }, ga);
      [['g-ax1', 'associative', '结合律'], ['g-ax2', 'identity', '单位元'], ['g-ax3', 'inverse', '逆元']].forEach(([id, w, zh], i) => {
        const a = ga * vis(S, [7, w], null);
        tex(id, 1010, 420 + i * 92, { alpha: a, anchor: 'left' });
        text(ctx, w + '  ' + zh, 1680, 420 + i * 92, { size: 22, font: F.serif, italic: true, color: C.dim, align: 'right', alpha: a });
      });
    }
    show(S, 'g-ab', X, 400, 8, 9); label(ctx, S, 'abelian  ·  交换群', X, 480, 8, 9, { size: 26, font: F.serif, italic: true, color: C.gold2 });
    show(S, 'g-nc', X, 620, [8, 'swapping'], 9, { wipe: true, scale: 0.82 });
    show(S, 'g-comm', X, 400, 9, 11); show(S, 'g-comm2', X, 520, [9, 'identity'], 10, { wipe: true });
    label(ctx, S, 'the commutator  ·  换位子', X, 300, 9, 11, { size: 26, font: F.serif, italic: true, color: C.gold2 });
    show(S, 'g-cex', X, 540, [10, 'example'], 11, { wipe: true, scale: 0.8 });
    label(ctx, S, 'overlapping swaps → a 3-cycle', X, 640, [10, 'commutator', 1], 11, { size: 30, font: F.serif, italic: true, color: C.rose });
    label(ctx, S, '3-cycles will return at the very end', X, 700, [10, 'three', 2], 11, { size: 24, font: F.serif, italic: true, color: C.dim });
    // subgroups, the alternating group, and S3 on a triangle
    show(S, 'g-an', 960, 420, [11, 'even'], 12, { wipe: true });
    label(ctx, S, 'the alternating group  ·  交错群', 960, 520, [11, 'alternating'], 12, { size: 28, font: F.serif, italic: true, color: C.gold2 });
    const t3 = vis(S, 12, 13) + vis(S, 15, 18);
    if (t3 > 0.002) {
      const rot = S.t >= cue(S, [12, 'rotations']) && S.t < S.s(13);
      const sw = S.t >= cue(S, [15, 'single']) && S.t < S.s(16);
      permDots(ctx, 520, 560, 170, 3, rot ? [1, 2, 0] : sw ? [1, 0, 2] : [0, 1, 2], rot ? prog(S, [12, 'rotations'], 1.4) : sw ? prog(S, [15, 'single'], 1.2) : 0, Math.min(1, t3), { arrows: rot || sw });
    }
    show(S, 'g-par', X, 380, 12, 13); show(S, 'g-a3', X, 500, [12, 'identity'], 13, { wipe: true });
    show(S, 'g-hom', 960, 400, [13, 'respects'], 14, { wipe: true });
    label(ctx, S, 'homomorphism  ·  同态', 960, 490, [13, 'homomorphism'], 14, { size: 28, font: F.serif, italic: true, color: C.gold2 });
    show(S, 'g-ker', 960, 600, [13, 'kernel'], 14, { wipe: true });
    show(S, 'g-norm', 960, 400, [14, 'conjugating'], 15, { wipe: true });
    label(ctx, S, 'a normal subgroup  ·  正规子群', 960, 490, 14, 15, { size: 28, font: F.serif, italic: true, color: C.gold2 });
    show(S, 'g-kn', 960, 610, [14, 'kernel'], 15, { wipe: true });
    show(S, 'g-a3n', X, 380, 15, 16); show(S, 'g-conj', X, 520, [15, 'conjugating'], 16, { wipe: true, scale: 0.82 });
    // cosets and the quotient
    show(S, 'g-coset', X, 380, [16, 'multiplied'], 17, { wipe: true }); show(S, 'g-quot', X, 500, [16, 'quotient'], 17);
    label(ctx, S, 'the quotient group  ·  商群', X, 580, [16, 'quotient'], 17, { size: 28, font: F.serif, italic: true, color: C.gold2 });
    const ka = vis(S, 17, 18);
    if (ka > 0.002) {
      pill(ctx, 1130, 340, 'rotations', 'e, (1 2 3), (1 3 2)', C.cyan, ka, { w: 300 });
      pill(ctx, 1500, 340, 'swaps', '(1 2), (1 3), (2 3)', C.rose, ka, { w: 300 });
      tex('g-tab', X, 560, { alpha: ka * vis(S, [17, 'rotation', 1], null) });
    }
    // Lagrange: a group cut into equal cosets
    const la = vis(S, 18, 19);
    if (la > 0.002) {
      const cols = [C.cyan, C.rose, C.lime, C.violet];
      for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) {
        const a = la * vis(S, [18, 'cosets', 0, k * 0.4], null);
        const x = 560 + k * 270 + j * 70;
        glowFill(ctx, c => c.arc(x, 420, 22, 0, TAU), hexA(cols[k], 0.75), 10, a);
        if (j === 0) glowStroke(ctx, c => roundRect(c, x - 44, 378, 228, 84, 18), hexA(cols[k], 0.8), 1.5, 6, a);
      }
      show(S, 'g-lag', 960, 600, [18, 'divides'], 19, { wipe: true });
      label(ctx, S, "Lagrange's theorem  ·  拉格朗日定理", 960, 700, [18, 'lagrange'], 19, { size: 26, font: F.serif, italic: true, color: C.gold2 });
    }
    // the key fact and its proof
    const fa = vis(S, 19, null);
    if (fa > 0.002) {
      theorem(ctx, { x: 360, y: 250, w: 1200, h: 210, title: 'Abelian quotients', zh: '交换商群', kind: 'fact' }, fa);
      tex('g-key', 960, 400, { alpha: fa * vis(S, [19, 'quotient'], null) });
    }
    steps(ctx, S, [[20, 'g-p1', 'commute'], [20, 'g-p2', 'that'], [20, 'g-p3', 'inverse']], 600, 540, { alpha: vis(S, 20, null), dy: 82 });
  },
};

// ================================================================== chapter III: fields and degrees
defs([
  ['h-ops', R`a + b, \quad a - b, \quad ab, \quad a / b \ \ (b \neq 0)`, 50],
  ['h-half', R`1 / 2 \notin \mathbb{Z}`, 44, C.rose],
  ['h-fact', R`f(x) = a\,(x - r_1)(x - r_2)\cdots(x - r_n)`, 46],
  ['h-q2', R`\mathbb{Q}(\sqrt{2}) = \{\, a + b\sqrt{2} \;:\; a, b \in \mathbb{Q} \,\}`, 50, C.gold2],
  ['h-div', R`\frac{1}{a + b\sqrt{2}} = \frac{a - b\sqrt{2}}{a^2 - 2b^2}`, 48],
  ['h-ex', R`\frac{1}{1 + \sqrt{2}} = \frac{1 - \sqrt{2}}{1 - 2} = \sqrt{2} - 1`, 50],
  ['h-ext', R`K \subseteq L`, 56, C.gold2],
  ['h-deg', R`[L : K] = \dim_K L`, 54, C.gold2], ['h-degq2', R`[\mathbb{Q}(\sqrt{2}) : \mathbb{Q}] = 2 \qquad \text{basis } 1,\ \sqrt{2}`, 44],
  ['h-cr', R`[\mathbb{C} : \mathbb{R}] = 2 \qquad \text{basis } 1,\ i`, 46], ['h-rq', R`[\mathbb{R} : \mathbb{Q}] = \infty`, 46, C.rose],
  ['h-tower', R`[M : K] = [M : L]\,[L : K]`, 60, C.gold2],
  ['h-p1', R`\alpha_1, \dots, \alpha_m \text{ basis of } L/K, \qquad \beta_1, \dots, \beta_n \text{ basis of } M/L`, 38],
  ['h-p2', R`x = \sum_j c_j \beta_j, \quad c_j = \sum_i a_{ij}\alpha_i \;\;\Rightarrow\;\; x = \sum_{i,j} a_{ij}\,\alpha_i\beta_j`, 38],
  ['h-p3', R`\sum_{i,j} a_{ij}\,\alpha_i\beta_j = 0 \;\Rightarrow\; \sum_i a_{ij}\alpha_i = 0 \;\Rightarrow\; a_{ij} = 0`, 38],
  ['h-t1', R`\mathbb{Q}`, 40], ['h-t2', R`\mathbb{Q}(\sqrt{2})`, 40], ['h-t3', R`\mathbb{Q}(\sqrt{2}, \sqrt{3})`, 40],
  ['h-four', R`[\mathbb{Q}(\sqrt2,\sqrt3) : \mathbb{Q}] = 2 \times 2 = 4`, 46, C.gold2],
  ['h-alg', R`f(\alpha) = 0, \qquad f \in K[x]`, 48], ['h-min', R`m(x): \text{ monic, of smallest degree, irreducible}`, 42],
  ['h-d1', R`f = q\,m + r, \qquad \deg r < \deg m`, 44], ['h-d2', R`0 = f(\alpha) = q(\alpha)\,m(\alpha) + r(\alpha) = r(\alpha)`, 44], ['h-d3', R`\Rightarrow\ r = 0, \quad m \mid f`, 44, C.gold2],
  ['h-kad', R`[K(\alpha) : K] = d, \qquad \text{basis } 1, \alpha, \alpha^2, \dots, \alpha^{d-1}`, 46],
  ['h-red', R`\alpha^d = -\left(c_{d-1}\alpha^{d-1} + \cdots + c_1\alpha + c_0\right)`, 44],
  ['h-ind', R`b_0 + b_1\alpha + \cdots + b_{d-1}\alpha^{d-1} = 0 \;\Rightarrow\; \text{all } b_k = 0`, 42],
  ['h-bez', R`a\,g + b\,m = 1 \;\;\Rightarrow\;\; a(\alpha)\,g(\alpha) = 1`, 48, C.gold2],
  ['h-min23', R`(\sqrt2 + \sqrt3)^4 - 10(\sqrt2 + \sqrt3)^2 + 1 = 0`, 46], ['h-eq', R`\mathbb{Q}(\sqrt2 + \sqrt3) = \mathbb{Q}(\sqrt2, \sqrt3)`, 48, C.gold2],
]);
// a grid of basis products: rows (betas), cols (alphas)
function basisGrid(ctx, x, y, cols, rows, a, p, o = {}) {
  const cw = o.cw || 150, rh = o.rh || 74;
  cols.forEach((c, i) => text(ctx, c, x + (i + 1) * cw, y, { size: 30, font: F.serif, weight: 600, color: C.cyan, alpha: a }));
  rows.forEach((r, j) => {
    text(ctx, r, x, y + (j + 1) * rh, { size: 30, font: F.serif, weight: 600, color: C.violet, alpha: a });
    cols.forEach((c, i) => {
      const k = j * cols.length + i, ca = a * sstep(k / (cols.length * rows.length), (k + 1) / (cols.length * rows.length), p);
      const s = o.cell ? o.cell(i, j) : c + r;
      glowStroke(ctx, cc => roundRect(cc, x + (i + 1) * cw - cw / 2 + 8, y + (j + 1) * rh - rh / 2 + 6, cw - 16, rh - 12, 10), hexA(C.gold, 0.6), 1.2, 0, ca);
      text(ctx, s, x + (i + 1) * cw, y + (j + 1) * rh, { size: 28, font: F.serif, weight: 500, color: C.gold2, alpha: ca });
    });
  });
}
SCENES.fields = {
  draw(ctx, S) {
    show(S, 'h-ops', 960, 420, [0, 'add'], 1, { wipe: true, wipeDur: 2.6 });
    label(ctx, S, 'a field  ·  域', 960, 540, 0, 1, { size: 34, font: F.serif, italic: true, color: C.gold2 });
    // Q inside R inside C
    const na = vis(S, 1, 2);
    if (na > 0.002) {
      const sets = [['ℂ', 420, 270, C.violet, [1, 'complex']], ['ℝ', 300, 200, C.azure, [1, 'real']], ['ℚ', 180, 130, C.gold, [1, 'rational']]];
      sets.forEach(([s, rx, ry, col, c], i) => {
        const a = na * vis(S, c, null);
        glowStroke(ctx, cc => cc.ellipse(960 - i * 70, 540, rx, ry, 0, 0, TAU), col, 2, 12, a);
        text(ctx, s, 960 - i * 70 + rx - 50, 540 - ry * 0.55, { size: 44, font: F.serif, weight: 600, color: col, alpha: a });
      });
      const za = na * vis(S, [1, 'integers'], null);
      glowStroke(ctx, cc => cc.ellipse(820, 540, 70, 50, 0, 0, TAU), 'rgba(215,210,255,0.6)', 1.5, 0, za);
      text(ctx, 'ℤ', 820, 540, { size: 36, font: F.serif, weight: 600, color: C.dim, alpha: za });
      tex('h-half', 1530, 540, { alpha: za * vis(S, [1, 'one'], null) });
    }
    // every polynomial splits in C
    const pa = vis(S, 2, 3);
    if (pa > 0.002) {
      cplane(ctx, 600, 540, 560, 440, pa);
      const r3 = Math.cbrt(2);
      [0, 1, 2].forEach(k => jewel(ctx, 600 + 150 * r3 * Math.cos(k * TAU / 3), 540 - 150 * r3 * Math.sin(k * TAU / 3), 8, C.cyan, pa * vis(S, [2, 'factors', 0, 0.3 * k], null)));
      tex('h-fact', 1330, 480, { alpha: pa * vis(S, [2, 'factors'], null) });
      label(ctx, S, 'all roots live in ℂ  ·  所有的根都在 ℂ 中', 1330, 590, [2, 'roots'], 3, { size: 26, font: F.serif, italic: true, color: C.gold2 });
    }
    show(S, 'h-q2', 960, 400, [3, 'every'], 5, { wipe: true });
    show(S, 'h-div', 960, 590, [3, 'divide'], 4, { wipe: true });
    show(S, 'h-ex', 960, 590, 4, 5, { wipe: true });
    // a vector space: the lattice a + b√2 with basis arrows
    const va = vis(S, 5, 8);
    if (va > 0.002) {
      const ox = 560, oy = 640, u = 150, s2 = [70, -130];
      for (let a = -1; a <= 2; a++) for (let b = -1; b <= 2; b++) dot(ctx, ox + a * u + b * s2[0], oy + b * s2[1], 4, 'rgba(215,210,255,0.55)', 0, va);
      arrow(ctx, ox, oy, ox + u, oy, C.cyan, va, eout(prog(S, [5, 'vector'], 0.8)), 3);
      arrow(ctx, ox, oy, ox + s2[0], oy + s2[1], C.rose, va, eout(prog(S, [5, 'vector', 0, 0.4], 0.8)), 3);
      text(ctx, '1', ox + u + 18, oy + 26, { size: 32, font: F.serif, weight: 600, color: C.cyan, alpha: va });
      text(ctx, '√2', ox + s2[0] - 30, oy + s2[1] - 20, { size: 32, font: F.serif, weight: 600, color: C.rose, alpha: va });
      text(ctx, 'a · 1 + b · √2', ox + 120, oy + 110, { size: 30, font: F.serif, italic: true, color: C.white, alpha: va });
      show(S, 'h-ext', 1320, 360, 5, 6);
      label(ctx, S, 'an extension: a vector space over K', 1320, 450, [5, 'vector'], 6, { size: 28, font: F.serif, italic: true, color: C.gold2 });
      show(S, 'h-deg', 1320, 360, 6, 8); show(S, 'h-degq2', 1320, 470, [6, 'basis'], 7, { wipe: true });
      label(ctx, S, 'the degree  ·  次数', 1320, 270, 6, 8, { size: 26, font: F.serif, italic: true, color: C.gold2 });
      show(S, 'h-cr', 1320, 480, 7, 8, { wipe: true }); show(S, 'h-rq', 1320, 590, [7, 'reals', 1], 8);
    }
    // the tower law
    const ta = vis(S, 8, 13);
    if (ta > 0.002) {
      theorem(ctx, { x: 560, y: 236, w: 800, h: 190, title: 'Tower law', zh: '塔定律', kind: 'theorem' }, ta * vis(S, 8, 9));
      tex('h-tower', 960, 376, { alpha: ta * vis(S, 8, 9) });
      const lx = 330;
      [['K', 760], ['L', 600], ['M', 440]].forEach(([s, y], i) => {
        const a = ta * vis(S, 8, 12);
        pill(ctx, lx, y, s, null, [C.cyan, C.violet, C.gold][i], a, { w: 90, size: 32 });
        if (i) arrow(ctx, lx, y + 128, lx, y + 32, hexA(C.gold, 0.7), a, 1, 1.6);
      });
    }
    steps(ctx, S, [[9, 'h-p1'], [10, 'h-p2'], [11, 'h-p3']], 560, 300, { alpha: vis(S, 9, 12), dy: 96 });
    basisGrid(ctx, 700, 560, ['α₁', 'α₂', 'α₃'], ['β₁', 'β₂'], vis(S, [9, 'products'], 12), prog(S, [9, 'products'], 2), { cw: 170, rh: 80 });
    const ea = vis(S, 12, 13);
    if (ea > 0.002) {
      [['h-t1', 760], ['h-t2', 600], ['h-t3', 440]].forEach(([id, y], i) => {
        const a = ea * vis(S, [12, ['q', 'inside', 'inside'][i], i === 2 ? 1 : 0], null);
        tex(id, 430, y, { alpha: a });
        if (i) { arrow(ctx, 430, y + 120, 430, y + 36, hexA(C.gold, 0.7), a, 1, 1.6); text(ctx, '2', 470, y + 80, { size: 30, font: F.serif, weight: 600, color: C.gold, alpha: a * vis(S, [12, 'degree'], null) }); }
      });
      basisGrid(ctx, 820, 330, ['1', '√2'], ['1', '√3'], ea * vis(S, [12, 'basis'], null), prog(S, [12, 'basis'], 1.6), { cw: 170, rh: 90, cell: (i, j) => [['1', '√2'], ['√3', '√6']][j][i] });
      show(S, 'h-four', 1330, 700, [12, 'times'], 13, { wipe: true });
    }
    // minimal polynomials
    const ma = vis(S, 13, 15);
    if (ma > 0.002) {
      theorem(ctx, { x: 460, y: 236, w: 1000, h: 250, title: 'Minimal polynomial', zh: '极小多项式', kind: 'definition' }, ma);
      tex('h-alg', 960, 380, { alpha: ma * vis(S, 13, null) });
      tex('h-min', 960, 448, { alpha: ma * vis(S, [13, 'minimal'], null) });
    }
    steps(ctx, S, [[14, 'h-d1', 'divide'], [14, 'h-d2', 'then'], [14, 'h-d3', 'must']], 560, 560, { alpha: vis(S, 14, 15), dy: 82 });
    const ka = vis(S, 15, 18);
    if (ka > 0.002) {
      theorem(ctx, { x: 410, y: 236, w: 1100, h: 200, title: 'Adjoining a root', zh: '添加一个根', kind: 'theorem' }, ka);
      tex('h-kad', 960, 380, { alpha: ka * vis(S, [15, 'degree'], null) });
    }
    steps(ctx, S, [[16, 'h-red', 'reduced'], [16, 'h-ind', 'independent'], [17, 'h-bez', 'plus']], 480, 540, { alpha: vis(S, 16, 18), dy: 96 });
    label(ctx, S, 'so 1/g(α) is again a polynomial in α', 960, 800, [17, 'inverse'], 18, { size: 26, font: F.serif, italic: true, color: C.dim });
    show(S, 'h-min23', 960, 420, 18, null, { wipe: true });
    show(S, 'h-eq', 960, 560, [18, 'equals'], null, { wipe: true });
    label(ctx, S, 'degree 4  ·  次数为 4', 960, 660, [18, 'four', 1], null, { size: 28, font: F.serif, italic: true, color: C.gold2 });
  },
};
