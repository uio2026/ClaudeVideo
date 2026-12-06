/* Scenes: IV Isomorphism, V The Unsolvable, VI Rings & Fields. */
'use strict';

const Z4COL = [C.gold2, C.cyan, C.rose, C.lime];

// a small coloured operation table (cells coloured by element index)
function opTable(ctx, x0, y0, cs, n, val, labels, a, o = {}) {
  if (a <= 0.002) return;
  const cols = o.cols || Z4COL;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const v = val(i, j);
    const d = (i + j) / (2 * n - 2);
    const ca = a * clamp(((o.prog ?? 1) - d * 0.7) / 0.3);
    if (ca <= 0) continue;
    const x = x0 + j * cs, y = y0 + i * cs;
    ctx.save(); ctx.globalAlpha *= ca;
    const g = ctx.createLinearGradient(x, y, x + cs, y + cs);
    g.addColorStop(0, hexA(cols[v], 0.95)); g.addColorStop(1, hexA(cols[v], 0.62));
    ctx.fillStyle = g; ctx.beginPath(); roundRect(ctx, x + 2.5, y + 2.5, cs - 5, cs - 5, 7); ctx.fill();
    ctx.restore();
    if (labels && (o.labelAlpha ?? 1) > 0) text(ctx, labels[v], x + cs / 2, y + cs / 2 + 1, { size: o.size || cs * 0.42, font: o.font || F.math, italic: o.italic ?? true, color: '#140f2a', alpha: ca * (o.labelAlpha ?? 1) });
  }
}

// ================================================================== IV ISOMORPHISM
SCENES.iso = {
  draw(ctx, S) {
    const t = S.t, L = (i, w, k) => S.w(i, w, k);
    const tQ = L(1, 'quarter'), tP = L(1, 'powers'), tC = L(1, 'clock');
    const tTab = L(2, 'tables'), tMatch = L(2, 'perfectly'), tIso = L(2, 'isomorphic'), tClothes = L(2, 'clothes');
    const tLog = L(3, 'logarithms'), tMul = L(3, 'multiplication'), tAdd = L(3, 'addition'), tSlide = L(3, 'slide');
    const panOut = 1 - S.p(tLog - 0.5, tLog + 0.4);
    // lock-step: once all three are visible, they step together
    const step0 = tC + 0.7, period = 0.8;
    const stepAt = tt => tt < step0 ? 0 : Math.floor((tt - step0) / period) + 1;
    const k = stepAt(t), frac = t < step0 ? 0 : eio(clamp(((t - step0) % period) / 0.45));
    const cur = mod(k, 4), prev = mod(k - 1, 4), u = k === 0 ? 1 : frac;
    const merge = S.io(tIso - 0.3, tIso + 1.2);
    const xs = [400, 960, 1520], py = 420;
    if (panOut > 0) {
      const frameA = S.o(0.4, 1.6) * panOut;
      xs.forEach((x, i) => {
        const ap = S.o([tQ, tP, tC][i] - 0.2, [tQ, tP, tC][i] + 0.5);
        card(ctx, x - 220, py - 190, 440, 360, Z4COL[[1, 2, 3][i]], frameA * (0.35 + 0.65 * ap) * (1 - merge * 0.6));
        if (ap <= 0) return;
        const A = ap * panOut * (1 - 0.6 * merge);
        const angle = (k === 0 ? 0 : (prev + u) * PI / 2);
        const col = k === 0 ? Z4COL[0] : mixHex(Z4COL[prev], Z4COL[cur], u);
        if (i === 0) {
          // quarter turns of a square
          ctx.save(); ctx.translate(x, py - 20); ctx.rotate(angle); ctx.translate(-x, -(py - 20));
          D4.square(ctx, x, py - 20, 92, [], { alpha: A, fill: col, fill2: col, stroke: col, lw: 2.6, glow: 14, inner: true, fillA: 0.4 });
          jewel(ctx, x - 92, py - 20 - 92, 8, C.gold, A);
          ctx.restore();
          tex('iso1', x, py + 140, { alpha: A });
        } else if (i === 1) {
          // powers of i in the complex plane
          const cx = x, cy = py - 20, r = 100;
          glowStroke(ctx, c => { c.moveTo(cx - 150, cy); c.lineTo(cx + 150, cy); c.moveTo(cx, cy - 135); c.lineTo(cx, cy + 135); }, 'rgba(220,215,255,0.3)', 1, 0, A);
          glowStroke(ctx, c => c.arc(cx, cy, r, 0, TAU), hexA(C.gold, 0.5), 1.5, 0, A);
          ['1', 'i', '−1', '−i'].forEach((s, j) => { const a2 = -j * PI / 2; text(ctx, s, cx + (r + 26) * Math.cos(a2) + (j % 2 ? 18 : 0), cy + (r + 26) * Math.sin(a2), { size: 28, font: F.math, italic: true, color: Z4COL[j], alpha: A }); });
          const a2 = -angle;
          if (k > 0) glowStroke(ctx, c => c.arc(cx, cy, r, -prev * PI / 2, a2, true), col, 3, 12, A * (1 - Math.abs(u - 0.5) * 1.6 + 0.2));
          jewel(ctx, cx + r * Math.cos(a2), cy + r * Math.sin(a2), 10, col, A);
          tex('iso2', x, py + 140, { alpha: A });
        } else {
          // a four-hour clock
          const cx = x, cy = py - 20, r = 100;
          glowStroke(ctx, c => c.arc(cx, cy, r, 0, TAU), hexA(C.gold, 0.7), 2, 10, A);
          for (let j = 0; j < 4; j++) { const a2 = -PI / 2 + j * PI / 2; text(ctx, String(j), cx + (r + 28) * Math.cos(a2), cy + (r + 28) * Math.sin(a2), { size: 30, font: F.serif, weight: 600, color: Z4COL[j], alpha: A }); dot(ctx, cx + r * Math.cos(a2), cy + r * Math.sin(a2), 4, Z4COL[j], 6, A); }
          const a2 = -PI / 2 + angle;
          glowStroke(ctx, c => { c.moveTo(cx, cy); c.lineTo(cx + (r - 18) * Math.cos(a2), cy + (r - 18) * Math.sin(a2)); }, col, 4, 12, A);
          dot(ctx, cx, cy, 6, col, 8, A);
          tex('iso3', x, py + 140, { alpha: A });
        }
      });
      // tables under each panel, then merging into one
      const tabA = S.o(tTab - 0.3, tTab + 0.5) * panOut;
      if (tabA > 0) {
        const cs = 40, n = 4;
        const labs = [['e', 'r', 'r²', 'r³'], ['1', 'i', '−1', '−i'], ['0', '1', '2', '3']];
        xs.forEach((x, i) => {
          const mx = lerp(x, 960, merge), my = lerp(745, 735, merge), cz = lerp(cs, 50, merge);
          const lab = 1 - S.p(tIso + 0.6, tIso + 1.3);
          opTable(ctx, mx - n * cz / 2, my - n * cz / 2, cz, n, (a, b) => (a + b) % 4, labs[i], tabA * (i === 1 ? 1 : 1 - 0.65 * merge), { prog: S.p(tTab - 0.2, tTab + 1.2), labelAlpha: lab, font: i === 2 ? F.serif : F.math, italic: i !== 2, size: 17 });
        });
        const ma = S.o(tMatch - 0.2, tMatch + 0.4) * (1 - merge);
        if (ma > 0) for (const x of [680, 1240]) text(ctx, '=', x, 745, { size: 60, font: F.mathR, color: C.gold2, alpha: ma, glow: 12 });
        if (merge > 0) {
          halo(ctx, 960, 735, 300, C.gold, 0.4 * merge * panOut);
          tex('isoZ4', 1095, 735, { alpha: S.o(tIso + 0.5, tIso + 1.2) * panOut, anchor: 'left' });
          const cl = S.o(tClothes - 0.4, tClothes + 0.3) * panOut;
          if (cl > 0) text(ctx, 'one structure · three costumes', 960, 872, { size: 30, font: F.serif, italic: true, color: C.gold2, alpha: cl });
        }
      }
    }
    // ---- slide rule: logarithms turn multiplication into addition
    const srA = S.o(tLog - 0.2, tLog + 0.7);
    if (srA > 0) {
      const x0 = 330, Lw = 1080, y1 = 440, y2 = 530;
      const slide = Lw * Math.log10(2) * S.io(tMul - 0.1, tMul + 1.2);
      const X = (v, off = 0) => x0 + off + Lw * Math.log10(v);
      const ruler = (y, off, col, flip) => {
        ctx.save(); ctx.globalAlpha *= srA;
        const g = ctx.createLinearGradient(0, y - 34, 0, y + 34);
        g.addColorStop(0, 'rgba(70,50,130,0.8)'); g.addColorStop(1, 'rgba(30,20,70,0.8)');
        ctx.fillStyle = g; ctx.beginPath(); roundRect(ctx, x0 + off - 30, y - 36, Lw + 60, 72, 10); ctx.fill();
        ctx.strokeStyle = hexA(col, 0.9); ctx.lineWidth = 2; ctx.shadowColor = col; ctx.shadowBlur = 14; ctx.stroke();
        ctx.restore();
        for (let v = 1; v <= 10.0001; v += 0.1) {
          const vv = Math.round(v * 10) / 10, major = Math.abs(vv - Math.round(vv)) < 1e-6, half = Math.abs(vv * 2 - Math.round(vv * 2)) < 1e-6;
          const x = X(vv, off), len = major ? 26 : half ? 16 : 9;
          const ya = flip ? y + 36 - len : y - 36, yb = flip ? y + 36 : y - 36 + len;
          glowStroke(ctx, c => { c.moveTo(x, ya); c.lineTo(x, yb); }, major ? col : hexA(col, 0.6), major ? 2 : 1, 0, srA);
          if (major) text(ctx, String(Math.round(vv)), x, flip ? y - 6 : y + 8, { size: 24, font: F.serif, weight: 600, color: '#fff3dc', alpha: srA });
        }
      };
      ruler(y1, 0, C.gold, false);
      ruler(y2, slide, C.cyan, true);
      // alignment: 1 of the slider under 2, and the answer 6 above 3 of the slider
      const al = S.o(tAdd - 0.4, tAdd + 0.4);
      if (al > 0) {
        const xa = X(2), xb = X(6);
        glowStroke(ctx, c => { c.moveTo(xa, y1 - 60); c.lineTo(xa, y2 + 60); }, C.rose, 2.5, 14, al * srA);
        glowStroke(ctx, c => { c.moveTo(xb, y1 - 60); c.lineTo(xb, y2 + 60); }, C.lime, 2.5, 14, al * srA);
        jewel(ctx, xb, y1 + 8, 8, C.lime, al * srA);
        // lengths add
        glowStroke(ctx, c => { c.moveTo(x0, y2 + 84); c.lineTo(xa, y2 + 84); }, C.rose, 4, 10, al * srA);
        glowStroke(ctx, c => { c.moveTo(xa, y2 + 84); c.lineTo(xb, y2 + 84); }, C.cyan, 4, 10, al * srA);
        text(ctx, 'log 2', (x0 + xa) / 2, y2 + 116, { size: 32, font: F.serif, italic: true, color: C.rose, alpha: al * srA });
        text(ctx, 'log 3', (xa + xb) / 2, y2 + 116, { size: 32, font: F.serif, italic: true, color: C.cyan, alpha: al * srA });
        text(ctx, '= log 6', xb + 30, y2 + 116, { size: 32, font: F.serif, italic: true, color: C.lime, alpha: al * srA, align: 'left' });
      }
      tex('logiso', 960, 250, { alpha: S.o(tMul - 0.2, tMul + 0.6) * srA });
      tex('twothree', 960, 780, { alpha: S.o(tSlide - 0.3, tSlide + 0.4) * srA });
      tex('logmap', 1500, 250, { alpha: 0 });
    }
  },
};
defTex('iso1', String.raw`\{e,\; r,\; r^2,\; r^3\}`, 34, '#f4f2fb');
defTex('iso2', String.raw`\{1,\; i,\; -1,\; -i\}`, 34, '#f4f2fb');
defTex('iso3', String.raw`\{0, 1, 2, 3\} \bmod 4`, 34, '#f4f2fb');
defTex('isoZ4', String.raw`\cong\; \mathbb{Z}_4`, 66, '#ffffff', 14);
defTex('logiso', String.raw`\log(x\,y) \;=\; \log x \;+\; \log y`, 52, '#ffe7b0', 10);
defTex('twothree', String.raw`2 \times 3 = 6`, 50, '#d9ffc0', 10);
defTex('logmap', String.raw`(\mathbb{R}_{>0},\,\times) \xrightarrow{\;\log\;} (\mathbb{R},\,+)`, 36, '#f4f2fb');

// ================================================================== V THE UNSOLVABLE
SCENES.galois = {
  draw(ctx, S) {
    const t = S.t, L = (i, w, k) => S.w(i, w, k);
    const tQuad = L(0, 'quadratic'), tCub = L(0, 'cubic'), tQrt = L(0, 'quartic');
    const tQuin = L(1, 'quintic'), tFail = L(1, 'failed');
    const t1832 = L(2, 'eighteen'), tNight = L(2, 'night'), tDuel = L(2, 'duel'), tWhy = L(2, 'why');
    const tHides = L(3, 'hides'), tShuf = L(3, 'shuffled'), tBreak = L(3, 'breaking');
    const tMove = L(4, 'move'), tLoop = L(4, 'loop'), tBraid = L(4, 'braid'), tPlaces = L(4, 'places');
    const tSolv = L(5, 'solvable'), tLayers = L(5, 'layers'), tComm = L(5, 'commutative');
    const tSixty = L(6, 'sixty'), tIco = L(6, 'icosahedron'), tRefuse = L(6, 'refuse');
    const tNo = L(7, 'no'), tForbid = L(7, 'forbids');
    // ---- formulas through history
    const fOut = 1 - S.p(t1832 - 0.6, t1832 + 0.3);
    if (fOut > 0) {
      const up = S.io(tQuin - 0.4, tQuin + 0.6);
      const dim = 1 - 0.65 * up;
      const fa = (tt) => S.o(tt - 0.2, tt + 0.6) * fOut;
      tex('quad', 900, lerp(300, 250, up), { alpha: fa(tQuad) * dim });
      text(ctx, 'degree 2', 1800, lerp(300, 250, up), { size: 22, font: F.sans, weight: 500, color: C.gold, ls: 3, alpha: fa(tQuad) * dim, align: 'right' });
      tex('cubic', 900, lerp(470, 390, up), { alpha: fa(tCub) * dim });
      text(ctx, 'degree 3', 1800, lerp(470, 390, up), { size: 22, font: F.sans, weight: 500, color: C.gold, ls: 3, alpha: fa(tCub) * dim, align: 'right' });
      tex('quartic', 900, lerp(640, 530, up), { alpha: fa(tQrt) * dim * 0.9, scale: 0.92 });
      text(ctx, 'degree 4', 1800, lerp(640, 530, up), { size: 22, font: F.sans, weight: 500, color: C.gold, ls: 3, alpha: fa(tQrt) * dim, align: 'right' });
      const qa = S.o(tQuin - 0.1, tQuin + 0.6) * fOut;
      if (qa > 0) {
        text(ctx, 'degree 5', 1800, 700, { size: 22, font: F.sans, weight: 500, color: C.rose, ls: 3, alpha: qa, align: 'right' });
        tex('quintic', 820, 700, { alpha: qa, scale: 1 });
        const fl = S.t > tFail ? 0.5 + 0.5 * Math.sin((t - tFail) * 9) * Math.exp(-(t - tFail) * 1.2) : 1;
        text(ctx, 'x = ?', 1250, 700, { size: 70, font: F.math, italic: true, color: C.rose, alpha: qa * S.o(tQuin + 0.4, tQuin + 1.0) * fl, glow: 18 });
      }
    }
    // ---- the night before the duel: the letter
    const lA = S.fade(t1832 - 0.4, tHides - 0.6, 0.5);
    if (lA > 0) {
      const px = 960, py = 480;
      halo(ctx, px - 330, py + 180, 260, C.amber, 0.5 * lA * (0.85 + 0.15 * Math.sin(t * 7.3) * Math.sin(t * 3.1)));
      ctx.save(); ctx.globalAlpha *= lA;
      ctx.translate(px, py); ctx.rotate(-0.035);
      const g = ctx.createLinearGradient(-330, -250, 330, 250);
      g.addColorStop(0, '#efe0bd'); g.addColorStop(1, '#cdb68a');
      ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40;
      ctx.fillStyle = g; ctx.fillRect(-330, -250, 660, 500);
      ctx.shadowBlur = 0;
      ctx.restore();
      const lines = ['Mon cher ami,', '', "J'ai fait en analyse", 'plusieurs choses nouvelles.', '', 'Les unes concernent', 'la théorie des équations…'];
      const wp = S.p(tNight - 0.3, tWhy + 0.5);
      let chars = Math.floor(wp * lines.join('').length);
      ctx.save(); ctx.translate(px, py); ctx.rotate(-0.035); ctx.translate(-px, -py);
      lines.forEach((ln, i) => {
        const n = Math.min(ln.length, chars); chars -= ln.length;
        if (n <= 0) return;
        text(ctx, ln.slice(0, n), px - 270, py - 180 + i * 52, { size: 40, font: F.serif, italic: true, weight: 500, color: '#3a2412', alpha: lA, align: 'left' });
      });
      const mg = S.o(tDuel, tDuel + 0.8) * lA;
      if (mg > 0) {
        text(ctx, 'Je n’ai pas le temps.', px + 90, py + 205, { size: 34, font: F.serif, italic: true, weight: 600, color: '#8a1c1c', alpha: mg, align: 'left' });
        glowStroke(ctx, c => { c.moveTo(px + 90, py + 228); c.lineTo(px + 410, py + 222); }, '#8a1c1c', 1.5, 0, mg * 0.8);
      }
      ctx.restore();
      text(ctx, '“I have no time.”', 960, 800, { size: 32, font: F.serif, italic: true, color: 'rgba(255,230,200,0.85)', alpha: mg });
      text(ctx, 'É. Galois · letter to Auguste Chevalier, 29 May 1832', 960, 838, { size: 20, font: F.sans, weight: 300, color: 'rgba(230,225,255,0.6)', alpha: S.o(tDuel + 0.4, tDuel + 1.2) * lA, ls: 1 });
    }
    // ---- roots in the complex plane, and the braid
    const rA = S.o(tHides - 0.3, tHides + 0.6) * (1 - S.p(tSolv - 0.5, tSolv + 0.3));
    const RC = [C.gold, C.cyan, C.rose, C.lime, C.violet];
    if (rA > 0) {
      const ox = 1180, oy = 480, sc = 225;
      const B = DATA.braid;
      // which frame of the braid
      const u1 = S.io(tMove + 0.2, tBraid - 0.1), u2 = S.io(tBraid, tPlaces + 1.6);
      const n1 = B.r1.length - 1, n2 = B.r2.length - 1;
      const f1 = Math.round(u1 * n1), f2 = Math.round(u2 * n2);
      const rootsAt = (u1 < 1 || u2 <= 0) ? B.r1[f1] : B.r2[f2];
      // axes
      glowStroke(ctx, c => { c.moveTo(ox - 360, oy); c.lineTo(ox + 360, oy); c.moveTo(ox, oy - 330); c.lineTo(ox, oy + 330); }, 'rgba(220,215,255,0.22)', 1, 0, rA);
      glowStroke(ctx, c => c.arc(ox, oy, sc, 0, TAU), 'rgba(220,215,255,0.12)', 1, 0, rA);
      text(ctx, 'Re', ox + 380, oy, { size: 22, font: F.serif, italic: true, color: 'rgba(220,215,255,0.5)', alpha: rA });
      text(ctx, 'Im', ox, oy - 350, { size: 22, font: F.serif, italic: true, color: 'rgba(220,215,255,0.5)', alpha: rA });
      // trails
      const trail = (arr, upto, j, col, al) => {
        const from = Math.max(0, upto - 220);
        glowStroke(ctx, c => { for (let f = from; f <= upto; f++) { const z = arr[f][j]; const X = ox + z[0] * sc, Y = oy - z[1] * sc; if (f === from) c.moveTo(X, Y); else c.lineTo(X, Y); } }, col, 3, 12, al);
      };
      for (let j = 0; j < 5; j++) {
        if (u1 > 0 && (u1 < 1 || u2 <= 0)) trail(B.r1, f1, j, RC[j], rA * 0.8);
        if (u2 > 0) trail(B.r2, f2, j, RC[j], rA * 0.8);
      }
      rootsAt.forEach((z, j) => {
        const X = ox + z[0] * sc, Y = oy - z[1] * sc;
        jewel(ctx, X, Y, 11, RC[j], rA);
        text(ctx, `x${'₁₂₃₄₅'[j]}`, X + 26, Y - 22, { size: 26, font: F.math, italic: true, color: RC[j], alpha: rA * (1 - S.p(tMove, tMove + 0.4)) });
      });
      tex('quintic2', ox, oy + 370, { alpha: rA * 0.9 });
      // left: shuffles, then the coefficient plane
      const shA = S.fade(tHides, tMove - 0.4, 0.4) * rA;
      if (shA > 0) {
        const perms = [[0, 1, 2, 3, 4], [1, 0, 2, 3, 4], [1, 2, 0, 3, 4], [4, 2, 0, 1, 3], [2, 4, 3, 0, 1]];
        const pk = Math.min(perms.length - 1, Math.floor(S.p(tShuf - 0.4, tBreak + 0.6) * perms.length));
        const pp = perms[pk], pq = perms[Math.max(0, pk - 1)], uu = eio(clamp((S.p(tShuf - 0.4, tBreak + 0.6) * perms.length) % 1 / 0.6));
        for (let j = 0; j < 5; j++) {
          const xA = 220 + pq.indexOf(j) * 100, xB = 220 + pp.indexOf(j) * 100;
          const x = lerp(xA, xB, uu), y = 480 - Math.sin(PI * uu) * (xB - xA) * 0.25;
          jewel(ctx, x, y, 14, RC[j], shA);
        }
        tex('gal', 420, 620, { alpha: S.o(tShuf, tShuf + 0.6) * shA });
      }
      const cA = S.o(tMove - 0.3, tMove + 0.4) * rA;
      if (cA > 0) {
        const cx = 430, cy = 530, cs = 190;
        card(ctx, cx - 240, cy - 235, 480, 470, C.violet, cA * 0.9);
        text(ctx, 'coefficient  c', cx, cy - 205, { size: 24, font: F.serif, italic: true, color: 'rgba(230,225,255,0.8)', alpha: cA });
        tex('xc', cx, cy + 195, { alpha: cA });
        glowStroke(ctx, c => { c.moveTo(cx - 230, cy); c.lineTo(cx + 230, cy); c.moveTo(cx, cy - 180); c.lineTo(cx, cy + 165); }, 'rgba(220,215,255,0.22)', 1, 0, cA);
        for (let q = 0; q < 4; q++) { const a = q * PI / 2; dot(ctx, cx + B.bp * cs * Math.cos(a), cy - B.bp * cs * Math.sin(a), 5, C.red, 10, cA); }
        const path = (arr, upto, col) => glowStroke(ctx, c => { for (let f = 0; f <= upto; f++) { const z = arr[f]; const X = cx + z[0] * cs, Y = cy - z[1] * cs; if (!f) c.moveTo(X, Y); else c.lineTo(X, Y); } }, col, 2.4, 10, cA);
        const c1n = B.c1.length - 1, c2n = B.c2.length - 1;
        const g1 = Math.round(u1 * c1n), g2 = Math.round(u2 * c2n);
        if (u1 > 0) path(B.c1, g1, C.gold);
        if (u2 > 0) path(B.c2, g2, C.cyan);
        const z = u2 > 0 ? B.c2[g2] : B.c1[g1];
        jewel(ctx, cx + z[0] * cs, cy - z[1] * cs, 9, '#ffffff', cA);
        text(ctx, 'c = −1', cx - cs - 6, cy + 30, { size: 20, font: F.serif, italic: true, color: 'rgba(240,235,255,0.75)', alpha: cA });
        const swapA = pulse(tBraid - 0.4, tBraid + 1.6, t, 0.3);
        if (swapA > 0) text(ctx, 'two roots swap', 1180, 135, { size: 30, font: F.serif, italic: true, color: C.gold2, alpha: swapA * rA });
        const cycA = pulse(tPlaces, tSolv - 0.3, t, 0.3);
        if (cycA > 0) text(ctx, 'all five rotate', 1180, 135, { size: 30, font: F.serif, italic: true, color: C.cyan, alpha: cycA * rA });
      }
    }
    // ---- solvable tower (quartic) versus the unbreakable A5 (quintic)
    const tw = S.o(tSolv - 0.3, tSolv + 0.6) * (1 - S.p(tNo - 0.5, tNo + 0.3));
    if (tw > 0) {
      const layers = [['S₄ / A₄', 'ℤ₂'], ['A₄ / V₄', 'ℤ₃'], ['V₄ / ℤ₂', 'ℤ₂'], ['ℤ₂ / 1', 'ℤ₂']];
      const lx = 470, ly0 = 345;
      text(ctx, 'quartic:  S₄', lx, ly0 - 60, { size: 34, font: F.serif, italic: true, color: C.gold2, alpha: tw });
      layers.forEach(([q, z], i) => {
        const a = S.o(tSolv + 0.5 + i * 0.4, tSolv + 1.0 + i * 0.4) * tw;
        const y = ly0 + i * 96;
        ctx.save(); ctx.globalAlpha *= a;
        const g = ctx.createLinearGradient(lx - 190, y, lx + 190, y);
        const col = [C.cyan, C.teal, C.azure, C.violet][i];
        g.addColorStop(0, hexA(col, 0.15)); g.addColorStop(0.5, hexA(col, 0.55)); g.addColorStop(1, hexA(col, 0.15));
        ctx.fillStyle = g; ctx.beginPath(); roundRect(ctx, lx - 190, y - 34, 380, 68, 12); ctx.fill();
        ctx.restore();
        glowStroke(ctx, c => roundRect(c, lx - 190, y - 34, 380, 68, 12), col, 1.6, 10, a);
        text(ctx, z, lx, y + 2, { size: 38, font: F.serif, weight: 600, color: '#ffffff', alpha: a, glow: 8 });
        text(ctx, q, lx - 170, y + 2, { size: 18, font: F.sans, color: 'rgba(240,235,255,0.6)', alpha: a, align: 'left' });
        const ck = S.o(tComm - 0.2 + i * 0.12, tComm + 0.3 + i * 0.12) * a;
        if (ck > 0) glowStroke(ctx, c => { c.moveTo(lx + 140, y + 2); c.lineTo(lx + 152, y + 14); c.lineTo(lx + 172, y - 12); }, C.teal, 3.5, 10, ck);
      });
      text(ctx, 'solvable · 可解', lx, ly0 + 4 * 96 + 10, { size: 30, font: F.serif, italic: true, color: C.teal, alpha: S.o(tComm, tComm + 0.6) * tw });
    }
    // icosahedron: A5, the 60 rotations
    const icA = S.o(tSixty - 0.6, tSixty + 0.5);
    if (icA > 0) {
      const fin = S.io(tNo - 0.4, tNo + 1.2);
      const cx = lerp(1290, 960, fin), cy = lerp(480, 450, fin), R = lerp(230, 250, fin);
      const ax = 0.5 + t * 0.21, ay = t * 0.33;
      const axes = { five: pulse(tIco - 0.3, tRefuse + 0.4, t, 0.4) * 0.8, three: pulse(tIco + 0.3, tRefuse + 0.4, t, 0.4) * 0.6, two: pulse(tIco + 0.8, tRefuse + 0.4, t, 0.4) * 0.5 };
      ICOSA.draw(ctx, cx, cy, R, { ax, ay, alpha: icA, axes, c1: '#3a1060', c2: '#ff4f8b' });
      text(ctx, 'quintic:  S₅  ⊳  A₅', cx, cy - R - 82, { size: 34, font: F.serif, italic: true, color: C.rose, alpha: icA * (1 - fin) });
      tex('sixty', cx, cy + R + 70, { alpha: S.o(tIco, tIco + 0.7) * (1 - S.p(tNo - 1.1, tNo - 0.4)) });
      // a crack that cannot propagate
      const cr = pulse(tRefuse - 0.1, tRefuse + 1.3, t, 0.25);
      if (cr > 0) {
        const pts = [[cx - R * 1.2, cy - R * 0.9], [cx - R * 0.75, cy - R * 0.55], [cx - R * 0.7, cy - R * 0.38], [cx - R * 0.5, cy - R * 0.3]];
        glowStroke(ctx, c => polyPartial(c, pts, S.p(tRefuse - 0.1, tRefuse + 0.35)), '#ffffff', 2.5, 14, cr);
        const bounce = S.p(tRefuse + 0.35, tRefuse + 0.9);
        if (bounce > 0) halo(ctx, cx - R * 0.5, cy - R * 0.3, 160 * (0.5 + bounce), C.gold, (1 - bounce) * 0.9);
        text(ctx, 'A₅ is simple · 单群', cx, cy + R + 130, { size: 30, font: F.serif, italic: true, color: C.gold2, alpha: cr });
      }
      const fa = S.o(tNo + 0.3, tNo + 1.0);
      if (fa > 0) {
        tex('quintic3', 960, 790, { alpha: fa });
        const fb = S.o(tForbid - 0.2, tForbid + 0.6);
        text(ctx, 'no formula in radicals', 960, 848, { size: 28, font: F.serif, italic: true, color: C.rose, alpha: fb });
        if (fb > 0) halo(ctx, cx, cy, 420, C.rose, 0.35 * fb);
      }
    }
  },
};
defTex('quad', String.raw`x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}`, 46, '#f4f2fb', 4);
defTex('cubic', String.raw`x = \sqrt[3]{-\frac{q}{2} + \sqrt{\frac{q^2}{4} + \frac{p^3}{27}}} \;+\; \sqrt[3]{-\frac{q}{2} - \sqrt{\frac{q^2}{4} + \frac{p^3}{27}}}`, 40, '#f4f2fb', 4);
defTex('quartic', String.raw`x = -\frac{b}{4a} \pm_{s} \frac{1}{2}\sqrt{\frac{b^2}{4a^2} - \frac{2c}{3a} + \frac{\sqrt[3]{\Delta_1 + \sqrt{\Delta_1^2 - 4\Delta_0^3}}}{3a\sqrt[3]{2}} + \cdots} \;\pm_{t}\; \frac{1}{2}\sqrt{\cdots}`, 34, '#d8d2f0', 2);
defTex('quintic', String.raw`x^5 - x - 1 = 0`, 64, '#ffd6e6', 14);
defTex('quintic2', String.raw`x^5 - x + c = 0`, 36, '#f4f2fb', 4);
defTex('quintic3', String.raw`x^5 - x - 1 = 0`, 44, '#ffd6e6', 10);
defTex('gal', String.raw`\operatorname{Gal} \;\cong\; S_5, \quad |S_5| = 120`, 36, '#ffe7b0', 6);
defTex('xc', String.raw`c = -1 \;\to\; \text{loop} \;\to\; -1`, 26, '#e6e2ff');
defTex('sixty', String.raw`1 + 6\cdot 4 + 10\cdot 2 + 15\cdot 1 = 60`, 36, '#ffe7b0', 6);

// ================================================================== VI RINGS & FIELDS
const F7COL = n => hslHex(20 + n * 47, 0.85, 0.6);
SCENES.fields = {
  draw(ctx, S) {
    const t = S.t, L = (i, w, k) => S.w(i, w, k);
    const tAdd = L(0, 'addition'), tMult = L(0, 'multiplication'), tWoven = L(0, 'woven');
    const tPrime = L(1, 'prime'), tDivide = L(1, 'divide'), tZero = L(1, 'zero'), tField = L(1, 'field');
    const tI = L(2, 'add'), tChar = L(2, 'character'), tFive = L(2, 'five'), tTimes = L(2, 'times');
    const tExact = L(3, 'exactly'), tFour = L(3, 'four'), tFermat = L(3, 'fermats'), tReborn = L(3, 'reborn');
    const tEight = L(4, 'eighteen'), tSym = L(4, 'symmetries'), tSeven = L(4, 'seventeengon'), tCompass = L(4, 'compass'), tFirst = L(4, 'first'), tThousand = L(4, 'thousand');
    // ---- F7: addition and multiplication tables
    const tabOut = 1 - S.p(tI - 0.5, tI + 0.3);
    if (tabOut > 0) {
      const cs = 52, n = 7;
      const shift = S.io(tPrime - 0.4, tPrime + 0.6);
      const ax = lerp(520, 380, shift), mx = lerp(1400, 1000, shift), y0 = 470;
      const aA = S.o(tAdd - 0.3, tAdd + 0.4) * tabOut * (1 - 0.75 * shift), mA = S.o(tMult - 0.3, tMult + 0.4) * tabOut;
      const draw = (x, A, op, sym, prog) => {
        if (A <= 0) return;
        const x0 = x - n * cs / 2, yy = y0 - n * cs / 2;
        for (let j = 0; j < n; j++) {
          text(ctx, String(j), x0 + j * cs + cs / 2, yy - 24, { size: 22, font: F.serif, weight: 600, color: 'rgba(240,235,255,0.7)', alpha: A });
          text(ctx, String(j), x0 - 24, yy + j * cs + cs / 2, { size: 22, font: F.serif, weight: 600, color: 'rgba(240,235,255,0.7)', alpha: A });
        }
        text(ctx, sym, x0 - 24, yy - 24, { size: 30, font: F.mathR, color: C.gold2, alpha: A });
        opTable(ctx, x0, yy, cs, n, op, ['0', '1', '2', '3', '4', '5', '6'], A, { cols: [0, 1, 2, 3, 4, 5, 6].map(F7COL), prog, font: F.serif, italic: false, size: 22 });
      };
      draw(ax, aA, (a, b) => (a + b) % 7, '+', S.p(tAdd - 0.2, tAdd + 1.2));
      draw(mx, mA, (a, b) => (a * b) % 7, '×', S.p(tMult - 0.2, tMult + 1.2));
      tex('distrib', 960, 160 + 0 * shift, { alpha: S.o(tWoven - 0.3, tWoven + 0.5) * tabOut * (1 - shift) });
      // division: every non-zero row of × contains a 1 exactly once
      const dv = S.o(tDivide - 0.2, tDivide + 0.5) * tabOut;
      if (dv > 0) {
        const x0 = mx - n * cs / 2, yy = y0 - n * cs / 2;
        for (let i = 1; i < 7; i++) {
          let j = 1; while ((i * j) % 7 !== 1) j++;
          const d = S.o(tDivide - 0.2 + i * 0.12, tDivide + 0.3 + i * 0.12);
          glowStroke(ctx, c => roundRect(c, x0 + j * cs + 1, yy + i * cs + 1, cs - 2, cs - 2, 8), '#ffffff', 3, 16, d * dv);
        }
        const z = S.o(tZero - 0.2, tZero + 0.4) * dv;
        if (z > 0) { ctx.save(); ctx.globalAlpha *= z * 0.65; ctx.fillStyle = '#05040d'; ctx.fillRect(x0, yy, n * cs, cs); ctx.fillRect(x0, yy, cs, n * cs); ctx.restore(); }
        // inverse pairs on a 7-hour clock
        const rx = 1560, ry = 470, rr = 150;
        const ring = S.o(tDivide, tDivide + 0.8) * tabOut;
        glowStroke(ctx, c => c.arc(rx, ry, rr, 0, TAU), hexA(C.gold, 0.6), 1.6, 10, ring);
        const P = k => [rx + rr * Math.cos(-PI / 2 + k * TAU / 7), ry + rr * Math.sin(-PI / 2 + k * TAU / 7)];
        for (const [a, b] of [[2, 4], [3, 5]]) glowStroke(ctx, c => { c.moveTo(...P(a)); c.lineTo(...P(b)); }, C.gold2, 2.2, 10, ring);
        for (const a of [1, 6]) glowStroke(ctx, c => c.arc(P(a)[0] + (P(a)[0] - rx) * 0.12, P(a)[1] + (P(a)[1] - ry) * 0.12, 16, 0, TAU), C.gold2, 1.6, 8, ring);
        for (let k = 0; k < 7; k++) { jewel(ctx, ...P(k), 6, F7COL(k), ring * (k ? 1 : 0.35)); text(ctx, String(k), rx + (rr + 34) * Math.cos(-PI / 2 + k * TAU / 7), ry + (rr + 34) * Math.sin(-PI / 2 + k * TAU / 7), { size: 26, font: F.serif, weight: 600, color: F7COL(k), alpha: ring }); }
        text(ctx, 'a × a⁻¹ = 1', rx, ry + rr + 80, { size: 28, font: F.mathR, color: C.gold2, alpha: ring });
        const fA = S.o(tField - 0.3, tField + 0.5) * tabOut;
        tex('f7', 960, 150, { alpha: fA });
      }
    }
    // ---- Gaussian integers
    const gA = S.o(tI - 0.2, tI + 0.8) * (1 - S.p(tEight - 0.5, tEight + 0.4));
    if (gA > 0) {
      const ox = 850, oy = 478, sp = 31;
      const isP = n => { if (n < 2) return false; for (let k = 2; k * k <= n; k++) if (n % k === 0) return false; return true; };
      const gp = (a, b) => (a && b) ? isP(a * a + b * b) : (isP(Math.abs(a + b)) && Math.abs(a + b) % 4 === 3);
      const zoomA = S.o(tChar - 0.3, tChar + 1.0);
      glowStroke(ctx, c => { c.moveTo(ox - 490, oy); c.lineTo(ox + 490, oy); c.moveTo(ox, oy - 330); c.lineTo(ox, oy + 330); }, 'rgba(220,215,255,0.25)', 1, 0, gA);
      for (let a = -15; a <= 15; a++) for (let b = -10; b <= 10; b++) {
        const x = ox + a * sp, y = oy - b * sp;
        const prime = gp(a, b);
        const rr = Math.hypot(a, b);
        const reveal = clamp((zoomA * 20 - rr) / 3);
        if (prime && reveal > 0) {
          const col = hsl(200 + Math.atan2(b, a) * 180 / PI * 0.5 + rr * 6, 90, 66);
          dot(ctx, x, y, 5.2, col, 10, gA * reveal);
        } else dot(ctx, x, y, 1.6, 'rgba(230,225,255,0.45)', 0, gA);
      }
      text(ctx, 'ℤ[i]', 1640, 210, { size: 40, font: F.serif, italic: true, color: C.gold2, alpha: gA });
      text(ctx, 'Gaussian primes · 高斯素数', 1640, 252, { size: 22, font: F.serif, italic: true, color: 'rgba(240,235,255,0.7)', alpha: gA });
      // five splits
      const sA = S.o(tFive - 0.2, tFive + 0.3) * gA;
      if (sA > 0) {
        const u = S.io(tFive + 0.2, tTimes + 0.6);
        const p5 = [ox + 5 * sp, oy];
        const pa = [ox + 2 * sp, oy - sp], pb = [ox + 2 * sp, oy + sp];
        jewel(ctx, lerp(p5[0], pa[0], u), lerp(p5[1], pa[1], u), 10, C.gold, sA);
        jewel(ctx, lerp(p5[0], pb[0], u), lerp(p5[1], pb[1], u), 10, C.rose, sA);
        text(ctx, '5', p5[0], p5[1] + 30, { size: 30, font: F.serif, weight: 600, color: '#ffffff', alpha: sA * (1 - u) });
        text(ctx, '2 + i', pa[0] - 50, pa[1] - 22, { size: 26, font: F.math, italic: true, color: C.gold, alpha: sA * u });
        text(ctx, '2 − i', pb[0] - 50, pb[1] + 24, { size: 26, font: F.math, italic: true, color: C.rose, alpha: sA * u });
        tex('five', 1640, 340, { alpha: S.o(tTimes - 0.2, tTimes + 0.5) * gA });
      }
      // circles through the lattice for 5, 13, 17, 29 and the prime ledger
      const cA = S.o(tExact - 0.3, tExact + 0.6) * gA;
      if (cA > 0) {
        [5, 13, 17, 29].forEach((p, i) => {
          const a = S.o(tExact + i * 0.4, tExact + 0.6 + i * 0.4) * cA;
          glowStroke(ctx, c => c.arc(ox, oy, Math.sqrt(p) * sp, 0, TAU), hsl(40 + i * 40, 90, 66), 1.6, 10, a * 0.85);
          for (let x = -6; x <= 6; x++) for (let y = -6; y <= 6; y++) if (x * x + y * y === p) jewel(ctx, ox + x * sp, oy - y * sp, 5, hsl(40 + i * 40, 90, 70), a);
        });
        const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41];
        primes.forEach((p, i) => {
          const a = S.o(tFour - 0.4 + i * 0.07, tFour + 0.1 + i * 0.07) * cA;
          const x = 406 + i * 74, y = 846;
          const col = p === 2 ? '#e6e2ff' : p % 4 === 1 ? C.gold : C.azure;
          card(ctx, x - 30, y - 26, 60, 52, col, a * 0.9, 10);
          text(ctx, String(p), x, y + 1, { size: 26, font: F.serif, weight: 600, color: col, alpha: a });
        });
        tex('fermat', 1640, 440, { alpha: S.o(tFermat - 0.3, tFermat + 0.5) * cA });
        const ex = S.o(tReborn - 0.3, tReborn + 0.5) * cA;
        ['5 = 1² + 2²', '13 = 2² + 3²', '17 = 1² + 4²', '29 = 2² + 5²'].forEach((s, i) => text(ctx, s, 1640, 520 + i * 46, { size: 28, font: F.mathR, color: hsl(40 + i * 40, 90, 70), alpha: ex * S.o(tReborn - 0.3 + i * 0.15, tReborn + 0.3 + i * 0.15) }));
      }
    }
    // ---- Gauss and the regular 17-gon (Richmond's construction)
    const kA = S.o(tEight - 0.2, tEight + 0.6);
    if (kA > 0) {
      const ox = 680, oy = 525, R = 265;
      const P = (x, y) => [ox + x * R, oy - y * R];
      const th = Math.atan(4) / 4;
      const J = [0, 0.25], E = [0.25 * Math.tan(th), 0], Fp = [-0.25 * Math.tan(PI / 4 - th), 0];
      const K = [0, Math.sqrt(-Fp[0])], EK = Math.hypot(E[0], K[1]);
      const N3 = [E[0] + EK, 0], N5 = [E[0] - EK, 0];
      const P3 = [N3[0], Math.sqrt(1 - N3[0] ** 2)], P5 = [N5[0], Math.sqrt(1 - N5[0] ** 2)];
      const s0 = tEight + 0.2, st = (tFirst - 0.8 - s0) / 9;
      const at = i => S.o(s0 + i * st, s0 + i * st + st * 1.2);
      const ln = (a, b, i, col = 'rgba(220,215,255,0.8)', w = 1.6) => glowStroke(ctx, c => { const A = P(...a), B = P(...b); c.moveTo(A[0], A[1]); c.lineTo(lerp(A[0], B[0], at(i)), lerp(A[1], B[1], at(i))); }, col, w, 6, kA * (1 - 0.6 * S.p(tFirst, tFirst + 1)));
      const circ = (c0, r, i, col = 'rgba(220,215,255,0.6)', w = 1.4) => glowStroke(ctx, c => { const C0 = P(...c0); c.arc(C0[0], C0[1], r * R, 0, TAU * at(i)); }, col, w, 6, kA * (1 - 0.6 * S.p(tFirst, tFirst + 1)));
      const pt = (p, i, col, lab) => { const a = at(i) * kA; const Q = P(...p); jewel(ctx, Q[0], Q[1], 6, col, a); if (lab) text(ctx, lab, Q[0] + 16, Q[1] - 16, { size: 22, font: F.serif, italic: true, color: col, alpha: a * (1 - S.p(tFirst, tFirst + 1)) }); };
      circ([0, 0], 1, 0, C.gold2, 2.2);
      ln([-1.12, 0], [1.12, 0], 0); ln([0, -1.12], [0, 1.12], 0);
      pt(J, 1, C.cyan, 'J'); ln(J, [1, 0], 1, C.cyan);
      pt(E, 2, C.rose, 'E'); ln(J, E, 2, C.rose);
      pt(Fp, 3, C.amber, 'F'); ln(J, Fp, 3, C.amber);
      circ([(Fp[0] + 1) / 2, 0], (1 - Fp[0]) / 2, 4, C.violet);
      pt(K, 5, C.violet, 'K');
      circ(E, EK, 6, C.teal);
      pt(N3, 7, C.teal); pt(N5, 7, C.teal);
      ln(N3, P3, 8, C.lime); ln(N5, P5, 8, C.lime);
      pt(P3, 8, C.lime, 'P₃'); pt(P5, 8, C.lime, 'P₅');
      // the polygon
      const pg = S.p(tFirst - 0.6, tThousand + 0.2);
      if (pg > 0) {
        const V = []; for (let k = 0; k <= 17; k++) V.push(P(Math.cos(TAU * k / 17), Math.sin(TAU * k / 17)));
        halo(ctx, ox, oy, R * 1.4, C.gold, 0.3 * pg * kA);
        glowFill(ctx, c => polyPath(c, V.slice(0, 17)), hexA(C.gold, 0.1), 0, kA * pg);
        glowStroke(ctx, c => polyPartial(c, V, pg), C.gold2, 3.2, 18, kA);
        for (let k = 0; k < 17; k++) jewel(ctx, V[k][0], V[k][1], 6, hsl(30 + k * 21, 95, 68), kA * clamp(pg * 17 - k));
      }
      // the symmetry of 17
      tex('seventeen', 1380, 250, { alpha: S.o(tSym - 0.2, tSym + 0.6) * kA });
      tex('gauss17', 1380, 540, { alpha: S.o(tSeven + 0.3, tSeven + 1.2) * kA, scale: 0.84 });
      text(ctx, 'regular 17-gon · 正十七边形', 1380, 720, { size: 30, font: F.serif, italic: true, color: C.gold2, alpha: S.o(tFirst - 0.4, tFirst + 0.4) * kA });
      text(ctx, 'Richmond’s construction (1893) of Gauss’s polygon', 1380, 770, { size: 20, font: F.sans, weight: 300, color: 'rgba(230,225,255,0.55)', alpha: S.o(tCompass, tCompass + 0.8) * kA, ls: 0.5 });
    }
  },
};
defTex('distrib', String.raw`a \times (b + c) \;=\; a \times b \;+\; a \times c`, 46, '#ffe7b0', 8);
defTex('f7', String.raw`\mathbb{F}_7 \;=\; \mathbb{Z}/7 \quad \text{is a field}`, 46, '#ffe7b0', 8);
defTex('five', String.raw`5 = (2 + i)(2 - i)`, 52, '#ffe7b0', 10);
defTex('fermat', String.raw`p = a^2 + b^2 \iff p \equiv 1 \!\!\pmod 4`, 38, '#ffe7b0', 8);
defTex('seventeen', String.raw`(\mathbb{Z}/17)^{\times} \cong \mathbb{Z}_{16}, \quad 16 = 2^4`, 40, '#ffe7b0', 8);
defTex('gauss17', String.raw`\begin{aligned} \cos\frac{2\pi}{17} = \tfrac{1}{16}\Big(&-1 + \sqrt{17} + \sqrt{34 - 2\sqrt{17}} \\ &+ 2\sqrt{17 + 3\sqrt{17} - \sqrt{34 - 2\sqrt{17}} - 2\sqrt{34 + 2\sqrt{17}}}\;\Big) \end{aligned}`, 34, '#f4f2fb', 4);
