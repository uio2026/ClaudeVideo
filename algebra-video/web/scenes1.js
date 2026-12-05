/* Scenes: intro, I Symmetry, II The Group, III Clockwork. */
'use strict';

// shared title lockup (intro and outro)
function drawTitle(ctx, cx, cy, a, t, sweep = 1) {
  if (a <= 0.002) return;
  ctx.save();
  const dark = ctx.createRadialGradient(cx, cy, 0, cx, cy, 760);
  dark.addColorStop(0, `rgba(4,3,12,${0.62 * a})`); dark.addColorStop(0.6, `rgba(4,3,12,${0.35 * a})`); dark.addColorStop(1, 'rgba(4,3,12,0)');
  ctx.fillStyle = dark; ctx.fillRect(0, 0, W, H);
  ctx.restore();
  const k = eout(a);
  text(ctx, 'THE  BEAUTY  OF', cx, cy - 118 - 10 * (1 - k), { size: 26, font: F.sans, weight: 500, color: C.gold, ls: 12, alpha: a });
  // gradient title with light sweep
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.font = `500 148px ${F.serif}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '2px';
  const w = ctx.measureText('Abstract Algebra').width;
  const g = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
  g.addColorStop(0, '#ffd27a'); g.addColorStop(0.35, '#fff1d0'); g.addColorStop(0.65, '#ff9ec0'); g.addColorStop(1, '#b9a2ff');
  ctx.shadowColor = 'rgba(255,190,120,0.55)'; ctx.shadowBlur = 30;
  ctx.fillStyle = g; ctx.fillText('Abstract Algebra', cx, cy - 18 + 14 * (1 - k));
  ctx.shadowBlur = 0;
  const sx = cx - w / 2 + (w + 400) * sweep - 200;
  const sg = ctx.createLinearGradient(sx - 120, 0, sx + 120, 0);
  sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.75)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = sg; ctx.fillText('Abstract Algebra', cx, cy - 18 + 14 * (1 - k));
  ctx.restore();
  // ornament: lines with a hexagon
  const lw = 330 * eout(a);
  ctx.save(); ctx.globalAlpha *= a;
  for (const s of [-1, 1]) {
    const gr = ctx.createLinearGradient(cx + s * 40, 0, cx + s * (40 + lw), 0);
    gr.addColorStop(0, hexA(C.gold, 0.9)); gr.addColorStop(1, hexA(C.gold, 0));
    ctx.strokeStyle = gr; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx + s * 40, cy + 78); ctx.lineTo(cx + s * (40 + lw), cy + 78); ctx.stroke();
  }
  const hx = []; for (let i = 0; i < 6; i++) hx.push([cx + 13 * Math.cos(i * PI / 3 + t * 0.4), cy + 78 + 13 * Math.sin(i * PI / 3 + t * 0.4)]);
  glowStroke(ctx, c => polyPath(c, hx), C.gold2, 1.6, 10, 1);
  ctx.restore();
  text(ctx, '抽象代数之美', cx, cy + 150, { size: 62, font: F.zhSerif, weight: 500, color: '#ffe3b0', ls: 14, alpha: a, glow: 14, glowColor: 'rgba(255,170,90,0.6)' });
}

// round "medallion" frame
function medallion(ctx, cx, cy, R, a, color, inner) {
  if (a <= 0.002) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = 'rgba(8,6,22,0.72)'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R - 2, 0, TAU); ctx.clip(); inner(); ctx.restore();
  ctx.restore();
  glowStroke(ctx, c => c.arc(cx, cy, R, 0, TAU), color, 2.2, 18, a);
  glowStroke(ctx, c => c.arc(cx, cy, R + 9, 0, TAU), hexA(color, 0.35), 1, 0, a);
}

function kaleido(ctx, S, o) {
  const cv = GL.kaleido(o);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(cv, 0, 0); ctx.restore();
}

// ================================================================== INTRO
SCENES.intro = {
  dust: 0.9,
  draw(ctx, S) {
    const t = S.t;
    const cx = 960, cy = 470;
    // ---- snowflake turns by a sixth of a circle
    const tSixth = S.w(0, 'sixth'), tChange = S.w(0, 'change');
    const grow = eout(S.p(0.4, 3.4));
    const rotU = S.io(tSixth + 0.15, tSixth + 1.7);
    const snowOut = 1 - S.p(S.w(1, 'twist') - 0.4, S.w(1, 'twist') + 0.6);
    const sy = cy - 40 * S.io(S.w(1, 'twist') - 0.4, S.w(1, 'twist') + 0.6);
    if (snowOut > 0) {
      const ghost = S.fade(tSixth - 0.2, tChange + 0.6, 0.4);
      if (ghost > 0) SNOW(ctx, cx, sy, 290, -PI / 2, ghost * 0.28 * snowOut, 1, '#7aa8ff');
      SNOW(ctx, cx, sy, 290, -PI / 2 + rotU * PI / 3, snowOut, grow);
      // the turn: arc and label
      const arcA = S.fade(tSixth, tChange + 0.4, 0.4) * snowOut;
      if (arcA > 0) {
        arcArrow(ctx, cx, sy, 345, -PI / 2, -PI / 2 + Math.max(0.02, rotU) * PI / 3, C.gold, 2.5, arcA, 14);
        const am = -PI / 2 + PI / 6;
        text(ctx, '60°', cx + 395 * Math.cos(am), sy + 395 * Math.sin(am), { size: 40, font: F.serif, weight: 500, color: C.gold2, alpha: arcA, glow: 10 });
      }
      // coincidence flash
      const fl = Math.exp(-Math.max(0, t - (tSixth + 1.7)) * 2.5) * (t > tSixth + 1.6 ? 1 : 0);
      if (fl > 0.01) halo(ctx, cx, sy, 420, '#9fdcff', fl * 0.6 * snowOut);
    }
    // ---- three medallions: cube, wall, roots
    const tc = S.w(1, 'twist'), tw = S.w(1, 'tile'), tr = S.w(1, 'swap');
    const tSym = S.w(2, 'symmetry');
    const medOut = 1 - S.p(tSym - 0.6, tSym + 0.4);
    const meds = [
      [560, tc, C.coral, (x, y, R, lt) => {
        const seq = [{ m: 'R', t0: 0.25, d: 0.75 }, { m: 'U', t0: 1.15, d: 0.75 }, { m: "R'", t0: 2.05, d: 0.75 }, { m: "U'", t0: 2.95, d: 0.75 }, { m: 'F', t0: 3.85, d: 0.75 }];
        CUBE.draw(ctx, x, y, R * 0.92, CUBE.stateAt(seq, lt), { yaw: -0.62 + lt * 0.18, pitch: -0.52, haloCol: C.coral });
      }],
      [960, tw, C.gold, (x, y, R, lt) => {
        starCross(ctx, x, y, 96, { rot: 0.12 + lt * 0.035, x0: x - R, y0: y - R, x1: x + R, y1: y + R, bg: '#dcc89c' });
        const v = ctx.createRadialGradient(x, y, R * 0.4, x, y, R);
        v.addColorStop(0, 'rgba(8,6,22,0)'); v.addColorStop(1, 'rgba(8,6,22,0.55)');
        ctx.fillStyle = v; ctx.fillRect(x - R, y - R, 2 * R, 2 * R);
      }],
      [1360, tr, C.cyan, (x, y, R, lt) => {
        // the two roots of x^2 = 2 trade places by a half turn about the origin
        glowStroke(ctx, c => { c.moveTo(x - R, y + 20); c.lineTo(x + R, y + 20); }, 'rgba(200,210,255,0.25)', 1, 0, 1);
        const u = eio((lt - 0.6) / 1.8);
        const r0 = 92, ang = PI * u;
        for (const [k, col] of [[0, C.cyan], [1, C.rose]]) {
          const a0 = k ? PI : 0;
          const tr2 = [];
          for (let j = 0; j <= 24; j++) { const aa = a0 + ang * j / 24; tr2.push([x + r0 * Math.cos(aa), y + 20 - r0 * Math.sin(aa)]); }
          if (u > 0.01) glowStroke(ctx, c => polyPath(c, tr2, false), col, 2, 10, 0.7);
          const p = tr2[tr2.length - 1];
          jewel(ctx, p[0], p[1], 9, col, 1);
        }
        text(ctx, '√2', x + r0, y + 66, { size: 30, font: F.mathR, color: C.cyan, alpha: 1 - u });
        text(ctx, '−√2', x - r0, y + 66, { size: 30, font: F.mathR, color: C.rose, alpha: 1 - u });
        text(ctx, '√2', x - r0, y + 66, { size: 30, font: F.mathR, color: C.cyan, alpha: u });
        text(ctx, '−√2', x + r0, y + 66, { size: 30, font: F.mathR, color: C.rose, alpha: u });
        tex('x2', x, y - 78, { alpha: 1 });
      }],
    ];
    for (const [mx, t0, col, inner] of meds) {
      const a = S.o(t0 - 0.2, t0 + 0.5) * medOut;
      if (a <= 0) continue;
      const R = 175 * (0.85 + 0.15 * eback(S.p(t0 - 0.2, t0 + 0.6)));
      medallion(ctx, mx, 470, R, a, col, () => inner(mx, 470, R, t - t0));
    }
    // ---- kaleidoscope bloom and title
    const kA = S.o(tSym - 0.3, tSym + 2.2);
    if (kA > 0) {
      const tA = S.w(2, 'algebra');
      const dim = 1 - 0.45 * S.io(tA - 0.6, tA + 0.8);
      kaleido(ctx, S, { cx: 960, cy: 470, R: lerp(140, 1250, eout(S.p(tSym - 0.3, tSym + 3.5))), N: 6, zoom: 2.0, mode: 1, hue: 0.3 + t * 0.01,
        kc: [0.62 + 0.035 * Math.sin(t * 0.21), 0.62 + 0.035 * Math.cos(t * 0.17)], twist: t * 0.025, bright: 1.1 * kA * dim, sat: 1.0, alpha: 1 });
      const ta = S.o(tA - 0.15, tA + 1.0);
      drawTitle(ctx, 960, 470, ta, t, S.p(tA + 0.2, tA + 2.4));
    }
  },
};
defTex('x2', String.raw`x^2 = 2`, 40, '#dff6ff', 6);

// ================================================================== I SYMMETRY
SCENES.symmetry = {
  draw(ctx, S) {
    const t = S.t, cx = 960, cy = 500, h = 180;
    // ---- one big square: a 30-degree turn fails, a quarter turn succeeds
    const tMo = S.w(0, 'motion'), tLook = S.w(0, 'looking'), tEx = S.w(0, 'exactly');
    const bigOut = 1 - S.p(S.w(1, 'eight') - 0.3, S.w(1, 'eight') + 0.5);
    if (bigOut > 0) {
      const appear = S.o(0.1, 1.3);
      const a30 = S.io(tMo, tMo + 0.8) * PI / 6;
      const a90 = S.io(tLook - 0.1, tLook + 0.9) * PI / 3;
      const ang = a30 + a90;
      const ghostA = S.fade(tMo - 0.2, S.e(0), 0.3) * bigOut;
      // ghost outline of the original position
      if (ghostA > 0) {
        const gp = D4.CORNERS.map(p => [cx + p[0] * h, cy + p[1] * h]);
        ctx.save(); ctx.setLineDash([8, 8]);
        glowStroke(ctx, c => polyPath(c, gp), 'rgba(220,215,255,0.8)', 1.5, 0, ghostA * 0.7);
        ctx.restore();
      }
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang); ctx.translate(-cx, -cy);
      D4.square(ctx, cx, cy, h * (0.92 + 0.08 * appear), [], { alpha: appear * bigOut, lw: 3.2 });
      ctx.restore();
      // verdicts
      const bad = S.fade(tMo + 0.75, tLook - 0.1, 0.25) * bigOut;
      if (bad > 0) {
        text(ctx, '30°', cx + 300, cy - 210, { size: 40, font: F.serif, color: C.red, alpha: bad, glow: 10 });
        glowStroke(ctx, c => { c.moveTo(cx + 268, cy - 150); c.lineTo(cx + 308, cy - 110); c.moveTo(cx + 308, cy - 150); c.lineTo(cx + 268, cy - 110); }, C.red, 4, 12, bad);
      }
      const good = S.fade(tLook + 0.8, 1e9, 0.3) * bigOut;
      if (good > 0) {
        text(ctx, '90°', cx + 300, cy - 210, { size: 40, font: F.serif, color: C.teal, alpha: good, glow: 10 });
        glowStroke(ctx, c => { c.moveTo(cx + 262, cy - 128); c.lineTo(cx + 282, cy - 108); c.lineTo(cx + 318, cy - 152); }, C.teal, 4, 12, good);
        const fl = Math.exp(-Math.max(0, t - tLook - 0.85) * 2.2);
        halo(ctx, cx, cy, 380, C.gold, fl * 0.5 * bigOut);
      }
      if (S.t > tEx) halo(ctx, cx, cy, 300, C.gold2, 0.25 * pulse(tEx, tEx + 1.2, t, 0.4) * bigOut);
    }
    // ---- the eight symmetries
    const t8 = S.w(1, 'eight'), tRot = S.w(1, 'rotations'), tNot = S.w(1, 'nothing'), tRef = S.w(1, 'reflections');
    const tNum = S.w(2, 'number'), tTrack = S.w(2, 'track'), tCount = S.w(2, 'count'), tComb = S.w(2, 'combine');
    const xs = [565, 855, 1145, 1435], ys = [372, 648], ih = 78;
    const gridA = S.o(t8 - 0.1, t8 + 0.6);
    if (gridA > 0) {
      const big8 = S.fade(t8 - 0.1, tRot - 0.3, 0.35);
      if (big8 > 0) text(ctx, '8', cx, cy, { size: 300, font: F.serif, weight: 500, color: C.gold2, alpha: big8 * 0.9, glow: 40 });
      const rowA = [S.o(tRot - 0.1, tRot + 0.5), S.o(tRef - 0.1, tRef + 0.5)];
      text(ctx, '4 rotations', 410, ys[0] - 14, { size: 36, font: F.serif, italic: true, color: C.cyan, align: 'right', alpha: rowA[0], glow: 8 });
      text(ctx, '旋转', 410, ys[0] + 24, { size: 28, font: F.zhSerif, color: hexA(C.cyan, 0.85), align: 'right', alpha: rowA[0] });
      text(ctx, '4 reflections', 410, ys[1] - 14, { size: 36, font: F.serif, italic: true, color: C.rose, align: 'right', alpha: rowA[1], glow: 8 });
      text(ctx, '翻折', 410, ys[1] + 24, { size: 28, font: F.zhSerif, color: hexA(C.rose, 0.85), align: 'right', alpha: rowA[1] });
      for (let e = 0; e < 8; e++) {
        const row = e < 4 ? 0 : 1, col = e % 4;
        const t0 = (row ? tRef : tRot) + col * 0.28;
        const a = S.o(t0 - 0.1, t0 + 0.4) * (1 - 0.0 * gridA);
        if (a <= 0) continue;
        const u = S.io(t0 + 0.1, t0 + 1.0);
        const x = xs[col], y = ys[row];
        const el = D4.els[e];
        halo(ctx, x, y, ih * 2.4, el.col, 0.22 * a);
        D4.square(ctx, x, y, ih, [[e, u]], { labels: t > tNum - 0.2, labelAlpha: S.o(tNum - 0.2, tNum + 0.5), numbers: t > tNum - 0.2, alpha: a, fill: el.col, fill2: el.col, stroke: el.col, lw: 2.6, glow: 14, dotR: 7, inner: true, fillA: 0.42 });
        if (el.kind === 'ref') D4.axisLine(ctx, x, y, ih * 0.9, e, a * 0.9 * u, '#ffffff');
        else if (e) D4.rotArc(ctx, x, y, ih, e, a * 0.9, u);
        text(ctx, el.name, x, y + ih + 42, { size: 34, font: F.math, italic: true, color: el.col, alpha: a, glow: 6 });
        // cycle notation of the corner shuffle
        const ca = S.o(tTrack - 0.3 + col * 0.12 + row * 0.25, tTrack + 0.4 + col * 0.12 + row * 0.25);
        if (ca > 0) text(ctx, D4.cycles(e), x - 0, y + ih + 80, { size: 26, font: F.mathR, color: 'rgba(240,236,255,0.88)', alpha: ca * a });
      }
      // identity spotlight
      const idA = pulse(tNot - 0.1, tRef, t, 0.3);
      if (idA > 0) {
        glowStroke(ctx, c => c.arc(xs[0], ys[0], ih * 1.75, 0, TAU), C.gold2, 2, 14, idA);
        text(ctx, 'do nothing', xs[0], ys[0] - ih - 46, { size: 26, font: F.serif, italic: true, color: C.gold2, alpha: idA });
      }
      // corner legend
      const la = S.o(tNum - 0.2, tNum + 0.6);
      if (la > 0) {
        D4.square(ctx, 1730, 520, 56, [], { labels: true, numbers: true, alpha: la, lw: 2, glow: 10, dotR: 6, inner: false });
        text(ctx, 'corners', 1730, 640, { size: 24, font: F.serif, italic: true, color: 'rgba(235,230,255,0.75)', alpha: la });
      }
      // count and combine
      const cA = S.fade(tCount - 0.1, 1e9, 0.4);
      if (cA > 0) text(ctx, '|D₄| = 8', 1730, 372, { size: 40, font: F.mathR, color: C.gold2, alpha: cA, glow: 10 });
      const cb = S.o(tComb - 0.1, tComb + 0.7);
      if (cb > 0) {
        const p0 = [xs[1], ys[0] + ih + 4], p1 = [xs[0], ys[1] - ih - 4];
        glowStroke(ctx, c => { c.moveTo(p0[0], p0[1] + 6); c.bezierCurveTo(p0[0] - 20, 520, p1[0] + 60, 520, lerp(p0[0], p1[0], 1), lerp(p0[1] + 6, p1[1], cb)); }, C.gold, 2.2, 12, cb);
        text(ctx, '∘', 760, 520, { size: 44, font: F.mathR, color: C.gold2, alpha: cb, glow: 10 });
      }
    }
  },
};

// ================================================================== II THE GROUP
SCENES.group = {
  draw(ctx, S) {
    const t = S.t;
    const L = (i, w, k) => S.w(i, w, k);
    // ---- composition demo
    const tOne = L(0, 'one'), tAnother = L(0, 'another'), tAgain = L(0, 'again');
    const tFlip2 = L(1, 'flip', 1), tQuarter = L(1, 'quarter');
    const tRec = L(2, 'record');
    const demoOut = 1 - S.p(tRec - 0.4, tRec + 0.4);
    if (demoOut > 0) {
      const A = S.o(0.1, 1.2) * demoOut;
      const u1 = S.io(tOne + 0.1, tOne + 1.0), u2 = S.io(tAnother + 0.05, tAnother + 0.95);
      const lx = 600, ly = 450, h = 150;
      D4.square(ctx, lx, ly, h, [[1, u1], [4, u2]], { labels: true, alpha: A, dotR: 9 });
      if (u1 > 0 && u1 < 1) D4.rotArc(ctx, lx, ly, h, 1, 0.9 * A, u1);
      if (t > tAnother - 0.2) D4.axisLine(ctx, lx, ly, h, 4, S.fade(tAnother - 0.2, tAnother + 1.3, 0.3) * A, C.rose);
      // step icons
      const s1 = S.o(tOne, tOne + 0.5) * A, s2 = S.o(tAnother, tAnother + 0.5) * A;
      D4.icon(ctx, 470, 760, 34, 1, s1, { labelSize: 30, labelGap: 1.9 });
      text(ctx, 'then', 600, 760, { size: 28, font: F.serif, italic: true, color: 'rgba(235,230,255,0.8)', alpha: s2 });
      D4.icon(ctx, 730, 760, 34, 4, s2, { labelSize: 30, labelGap: 1.9 });
      const ok = S.o(tAgain - 0.2, tAgain + 0.5) * A;
      if (ok > 0) { halo(ctx, lx, ly, 330, C.gold, ok * 0.45 * Math.exp(-Math.max(0, t - tAgain) * 1.2)); text(ctx, '= a symmetry', 600, 250, { size: 36, font: F.serif, italic: true, color: C.gold2, alpha: ok * (1 - S.p(tQuarter, tQuarter + 0.5)) }); }
      // right: the single diagonal flip lands in the same place
      const B = S.o(tQuarter, tQuarter + 0.6) * demoOut;
      if (B > 0) {
        const rx = 1320, uS = S.io(tFlip2 - 0.6, tFlip2 + 0.3);
        D4.square(ctx, rx, ly, h, [[5, uS]], { labels: true, alpha: B, dotR: 9, fill: C.amber, fill2: C.rose });
        D4.axisLine(ctx, rx, ly, h, 5, B * 0.9, C.amber);
        text(ctx, '=', 960, ly, { size: 90, font: F.mathR, color: C.gold2, alpha: S.o(tFlip2 + 0.2, tFlip2 + 0.8) * demoOut, glow: 16 });
        const eqA = S.o(tFlip2 + 0.1, tFlip2 + 0.7) * demoOut;
        text(ctx, '=', 860, 760, { size: 44, font: F.mathR, color: C.gold2, alpha: eqA });
        D4.icon(ctx, 990, 760, 34, 5, eqA, { labelSize: 30, labelGap: 1.9 });
        text(ctx, 'another flip', 1320, 250, { size: 36, font: F.serif, italic: true, color: C.amber, alpha: eqA });
      }
    }
    // ---- the Cayley table
    const tMos = L(2, 'mosaic'), tOnce = L(2, 'once'), tRow = L(2, 'row'), tCol = L(2, 'column');
    const tForget = L(3, 'forget'), tFour = L(3, 'four');
    const tabA = S.o(tRec - 0.2, tRec + 0.6) * (1 - S.p(tForget - 0.1, tForget + 0.9));
    if (tabA > 0) {
      const cs = 64, n = 8, x0 = 960 - (n + 1) * cs / 2 + cs, y0 = 488 - (n + 1) * cs / 2 + cs;
      const blur = S.p(tForget - 0.1, tForget + 0.9);
      ctx.save();
      if (blur > 0.01) ctx.filter = `blur(${(blur * 8).toFixed(1)}px)`;
      const fillP = S.p(tRec + 0.3, tMos + 1.0);
      for (let i = 0; i < 8; i++) {
        const ha = S.o(tRec - 0.1 + i * 0.05, tRec + 0.4 + i * 0.05) * tabA;
        D4.icon(ctx, x0 - cs * 0.62, y0 + i * cs + cs / 2, 15, i, ha, { label: false, labels: false });
        D4.icon(ctx, x0 + i * cs + cs / 2, y0 - cs * 0.62, 15, i, ha, { label: false, labels: false });
      }
      text(ctx, 'first ↓   then →', x0 - cs * 0.62, y0 - cs * 1.25, { size: 18, font: F.sans, color: 'rgba(230,225,255,0.6)', alpha: tabA });
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
        const d = (i + j) / 14;
        const ca = clamp((fillP - d * 0.75) / 0.25) * tabA;
        if (ca <= 0) continue;
        const v = D4.table[i][j], el = D4.els[v];
        const x = x0 + j * cs, y = y0 + i * cs;
        const pop = eback(clamp((fillP - d * 0.75) / 0.25));
        const sz = (cs - 6) * (0.7 + 0.3 * pop);
        ctx.save(); ctx.globalAlpha *= ca;
        const g = ctx.createLinearGradient(x, y, x + cs, y + cs);
        g.addColorStop(0, hexA(el.col, 0.95)); g.addColorStop(1, hexA(el.col, 0.6));
        ctx.fillStyle = g; ctx.beginPath(); roundRect(ctx, x + (cs - sz) / 2, y + (cs - sz) / 2, sz, sz, 9); ctx.fill();
        ctx.restore();
        text(ctx, el.name, x + cs / 2, y + cs / 2 + 1, { size: 24, font: F.math, italic: true, color: '#140f2a', alpha: ca * 0.9 });
      }
      // every symmetry exactly once per row and column
      const ra = pulse(tOnce - 0.2, tCol + 1.6, t, 0.3) * tabA, ri = 1, ci = 5;
      if (ra > 0) {
        glowStroke(ctx, c => roundRect(c, x0 - 3, y0 + ri * cs - 3, n * cs + 6, cs + 6, 12), '#ffffff', 3, 18, ra * S.o(tOnce - 0.2, tOnce + 0.3));
        glowStroke(ctx, c => roundRect(c, x0 + ci * cs - 3, y0 - 3, cs + 6, n * cs + 6, 12), '#ffffff', 3, 18, ra * S.o(tCol - 0.3, tCol + 0.2));
      }
      ctx.restore();
      text(ctx, 'Cayley table · 凯莱表', 960, y0 + n * cs + 40, { size: 26, font: F.serif, italic: true, color: 'rgba(240,235,255,0.75)', alpha: tabA * S.o(tMos, tMos + 0.8) });
    }
    // ---- four rules
    const tComb = L(4, 'combining'), tGrp = L(4, 'grouping'), tOneN = L(4, 'one'), tEvery = L(4, 'every');
    const tGroup = L(5, 'group'), tGal = L(5, 'galwah');
    const cardOut = 1 - S.p(tGroup - 0.6, tGroup + 0.4);
    const cards = [
      ['Closure', '封闭性', 'ax1', tComb, C.cyan],
      ['Associativity', '结合律', 'ax2', tGrp, C.violet],
      ['Identity', '单位元', 'ax3', tOneN, C.gold],
      ['Inverses', '逆元', 'ax4', tEvery, C.rose],
    ];
    cards.forEach(([en, zh, id, tc, col], k) => {
      const appear = S.o(tFour - 0.2 + k * 0.15, tFour + 0.5 + k * 0.15) * cardOut;
      if (appear <= 0) return;
      const x = k % 2 ? 1000 : 300, y = k < 2 ? 270 : 530, w = 620, h = 200;
      const act = S.o(tc - 0.15, tc + 0.4);
      const dy = 20 * (1 - appear);
      card(ctx, x, y + dy, w, h, col, appear * (0.55 + 0.45 * act));
      if (act > 0) halo(ctx, x + w / 2, y + h / 2 + dy, 360, col, 0.18 * act * cardOut);
      text(ctx, en, x + 36, y + 48 + dy, { size: 36, font: F.serif, weight: 600, color: col, align: 'left', alpha: appear * (0.6 + 0.4 * act) });
      const ew = measure(ctx, en, { size: 36, font: F.serif, weight: 600 });
      text(ctx, zh, x + 52 + ew, y + 50 + dy, { size: 26, font: F.zhSerif, color: hexA(col, 0.85), align: 'left', alpha: appear * (0.6 + 0.4 * act) });
      text(ctx, String(k + 1), x + w - 40, y + 48 + dy, { size: 30, font: F.serif, italic: true, color: hexA(col, 0.6), alpha: appear });
      tex(id, x + w / 2, y + 132 + dy, { alpha: appear * (0.45 + 0.55 * act) });
    });
    // ---- "group" and Galois
    const gA = S.o(tGroup - 0.3, tGroup + 0.6) * (1 - S.p(S.dur - 0.8, S.dur));
    if (gA > 0) {
      const gx = 960, gy = 430 - 70 * S.io(tGal - 2.4, tGal - 1.2);
      halo(ctx, gx, gy, 420, C.violet, 0.4 * gA);
      text(ctx, 'group', gx - 70, gy, { size: 170, font: F.serif, italic: true, weight: 500, color: '#fff0d8', alpha: gA, glow: 30, glowColor: 'rgba(255,170,220,0.55)' });
      text(ctx, '群', gx + 190, gy + 6, { size: 120, font: F.zhSerif, weight: 500, color: C.gold2, alpha: gA, glow: 24, glowColor: 'rgba(255,190,110,0.6)' });
      const fr = S.o(tGal - 2.4, tGal - 1.0);
      if (fr > 0) {
        text(ctx, '« groupe »', 960, 590, { size: 56, font: F.serif, italic: true, color: C.gold2, alpha: fr });
        const sig = S.p(tGal - 0.3, tGal + 1.2);
        if (sig > 0) {
          ctx.save();
          ctx.beginPath(); ctx.rect(560, 620, 800 * sig, 140); ctx.clip();
          text(ctx, 'Évariste Galois', 960, 690, { size: 78, font: F.serif, italic: true, weight: 400, color: '#ffe9c8', alpha: fr, glow: 14, glowColor: 'rgba(255,170,90,0.5)' });
          ctx.restore();
          glowStroke(ctx, c => { c.moveTo(700, 742); c.bezierCurveTo(820, 760, 1050, 730, lerp(700, 1230, sig), 744); }, C.gold, 1.6, 8, fr * 0.8);
          text(ctx, '1811 – 1832', 960, 784, { size: 26, font: F.sans, weight: 300, color: 'rgba(240,235,255,0.7)', ls: 3, alpha: S.o(tGal + 0.6, tGal + 1.4) });
        }
      }
    }
  },
};
defTex('ax1', String.raw`a \circ b \in G`, 46, '#e9fbff');
defTex('ax2', String.raw`(a \circ b) \circ c = a \circ (b \circ c)`, 44, '#efe9ff');
defTex('ax3', String.raw`e \circ a = a \circ e = a`, 46, '#fff3dc');
defTex('ax4', String.raw`a \circ a^{-1} = a^{-1} \circ a = e`, 44, '#ffe6ef');

// ================================================================== III CLOCKWORK
SCENES.cyclic = {
  draw(ctx, S) {
    const t = S.t;
    const L = (i, w, k) => S.w(i, w, k);
    const tMul = L(4, 'multiply');
    const dialOut = 1 - S.p(tMul - 0.4, tMul + 0.5);
    const tLag = L(3, 'lagrange');
    const shift = S.io(tLag - 0.3, tLag + 0.9);
    const cx = lerp(770, 620, shift), cy = 515, R = lerp(255, 240, shift);
    const ang = k => -PI / 2 + k * TAU / 12;
    const P = k => [cx + R * Math.cos(ang(k)), cy + R * Math.sin(ang(k))];
    const tTen = L(0, 'ten'), tSeven = L(0, 'seven');
    const tFive = L(1, 'five'), tHome = L(1, 'home'), tTwelve = L(1, 'twelve');
    const tFour = L(2, 'four'), tTri = L(2, 'triangle'), tSmall = L(2, 'smaller');
    if (dialOut > 0) {
      const A = S.o(0.1, 1.4) * dialOut;
      // dial
      ctx.save(); ctx.globalAlpha *= A;
      const ringP = eout(S.p(0.1, 1.6));
      glowStroke(ctx, c => c.arc(cx, cy, R, -PI / 2, -PI / 2 + TAU * ringP), C.gold, 2.2, 14, 1);
      glowStroke(ctx, c => c.arc(cx, cy, R + 70, 0, TAU), hexA(C.gold, 0.18), 1, 0, ringP);
      for (let k = 0; k < 60; k++) {
        const a = -PI / 2 + k * TAU / 60, big = k % 5 === 0;
        const r1 = R + (big ? 10 : 6), r2 = R + (big ? 24 : 14);
        glowStroke(ctx, c => { c.moveTo(cx + r1 * Math.cos(a), cy + r1 * Math.sin(a)); c.lineTo(cx + r2 * Math.cos(a), cy + r2 * Math.sin(a)); }, big ? C.gold2 : 'rgba(255,220,160,0.4)', big ? 2 : 1, 0, clamp(ringP * 60 - k));
      }
      ctx.restore();
      const zeroA = S.o(tTwelve - 0.2, tTwelve + 0.6);
      for (let k = 0; k < 12; k++) {
        const a = ang(k), x = cx + (R + 48) * Math.cos(a), y = cy + (R + 48) * Math.sin(a);
        const lab = k === 0 ? '12' : String(k);
        text(ctx, lab, x, y, { size: 34, font: F.serif, weight: 500, color: 'rgba(255,240,215,0.92)', alpha: A * (k === 0 ? 1 - zeroA : 1) });
        if (k === 0) text(ctx, '0', x, y, { size: 36, font: F.serif, weight: 600, color: C.gold2, alpha: A * zeroA });
        dot(ctx, P(k)[0], P(k)[1], 4, 'rgba(255,240,215,0.85)', 0, A);
      }
      // 10 + 9 = 7: the sweep
      const hand = S.fade(tTen - 0.2, tFive - 0.4, 0.3) * A;
      if (hand > 0) {
        const u = S.io(tTen + 0.35, tSeven);
        const a0 = ang(10), a1 = ang(10) + u * 9 * TAU / 12;
        if (u > 0) glowStroke(ctx, c => c.arc(cx, cy, R - 34, a0, a1), C.amber, 6, 18, hand);
        const hx = cx + (R - 34) * Math.cos(a1), hy = cy + (R - 34) * Math.sin(a1);
        glowStroke(ctx, c => { c.moveTo(cx, cy); c.lineTo(cx + (R - 60) * Math.cos(a1), cy + (R - 60) * Math.sin(a1)); }, C.gold2, 4, 12, hand);
        dot(ctx, cx, cy, 8, C.gold2, 10, hand);
        jewel(ctx, hx, hy, 9, C.amber, hand);
        jewel(ctx, P(10)[0], P(10)[1], 8, C.cyan, hand * S.o(tTen - 0.1, tTen + 0.3));
        if (u >= 1) halo(ctx, P(7)[0], P(7)[1], 140, C.amber, hand * Math.exp(-(t - tSeven) * 1.5));
        tex('mod12', 1430, 470, { alpha: S.o(tSeven - 0.1, tSeven + 0.6) * (1 - S.p(tFive - 0.6, tFive - 0.1)) });
      }
      // star polygon {12/5} and triangle
      const drawWalk = (step, tA, tB, col, alpha, width) => {
        if (alpha <= 0.002) return 0;
        const pts = []; let k = 0;
        for (let i = 0; i <= 12 / gcd(step, 12); i++) { pts.push(P(k)); k = (k + step) % 12; }
        const prog = S.p(tA, tB);
        if (prog <= 0) return 0;
        const n = pts.length - 1, m = prog * n;
        for (let i = 0; i < Math.min(n, Math.ceil(m)); i++) {
          const fr = clamp(m - i);
          const a = pts[i], b = pts[i + 1];
          const c2 = col === 'hue' ? hsl(30 + i * 26, 95, 64) : col;
          glowStroke(ctx, c => { c.moveTo(a[0], a[1]); c.lineTo(lerp(a[0], b[0], fr), lerp(a[1], b[1], fr)); }, c2, width, 14, alpha);
        }
        const head = Math.min(n, Math.floor(m)), fr = m - head;
        const hp = head < n ? [lerp(pts[head][0], pts[head + 1][0], fr), lerp(pts[head][1], pts[head + 1][1], fr)] : pts[n];
        if (prog < 1) jewel(ctx, hp[0], hp[1], 8, '#ffffff', alpha);
        return Math.floor(m);
      };
      const starDim = 1 - 0.72 * S.io(tFour - 0.3, tFour + 0.5);
      const visited5 = drawWalk(5, tFive + 0.1, tHome + 0.1, 'hue', A * starDim, 2.6);
      const visited4 = drawWalk(4, tFour + 0.2, tTri + 0.3, C.cyan, A, 4.5);
      if (t > tTri) {
        const tp = [0, 4, 8].map(P);
        glowFill(ctx, c => polyPath(c, tp), hexA(C.cyan, 0.14), 0, A * S.o(tTri, tTri + 0.6));
        [0, 4, 8].forEach(k => jewel(ctx, P(k)[0], P(k)[1], 9, C.cyan, A * S.o(tTri, tTri + 0.5)));
      }
      // visited slots
      const slots = (y, step, tA, tB, col, label, texId, alpha) => {
        if (alpha <= 0.002) return;
        const seen = new Set(); let k = 0;
        const n = Math.floor(S.p(tA, tB) * (12 / gcd(step, 12)) + 1e-6);
        if (t >= tA) for (let i = 0; i <= n; i++) { seen.add(k); k = (k + step) % 12; }
        text(ctx, label, 1110, y, { size: 36, font: F.mathR, color: col, alpha, align: 'right' });
        for (let j = 0; j < 12; j++) {
          const x = 1160 + j * 56, on = seen.has(j);
          if (on) jewel(ctx, x, y, 9, col, alpha);
          else glowStroke(ctx, c => c.arc(x, y, 9, 0, TAU), 'rgba(220,215,255,0.35)', 1.2, 0, alpha);
          text(ctx, String(j), x, y + 32, { size: 20, font: F.sans, color: on ? col : 'rgba(220,215,255,0.45)', alpha });
        }
        tex(texId, 1470, y + 86, { alpha: alpha * S.o(tB - 0.2, tB + 0.5) });
      };
      const rowsOut = 1 - S.p(tLag - 0.4, tLag + 0.3);
      slots(300, 5, tFive + 0.1, tHome + 0.1, C.gold, '+5', 'gen5', A * S.o(tFive - 0.2, tFive + 0.4) * rowsOut);
      slots(530, 4, tFour + 0.2, tTri + 0.3, C.cyan, '+4', 'gen4', A * S.o(tFour - 0.2, tFour + 0.4) * rowsOut);
      if (t > tSmall - 0.2) halo(ctx, cx, cy, 300, C.cyan, 0.22 * pulse(tSmall - 0.2, tLag, t, 0.4) * A);
      // Lagrange: the six subgroups of Z12
      const subs = [1, 2, 3, 4, 6, 12];
      const tDiv = L(3, 'divides');
      subs.forEach((ord, i) => {
        const a = S.o(tLag + 0.2 + i * 0.25, tLag + 0.8 + i * 0.25) * A;
        if (a <= 0) return;
        const mx = 1150 + (i % 3) * 250, my = i < 3 ? 330 : 610, r = 78;
        glowStroke(ctx, c => c.arc(mx, my, r, 0, TAU), hexA(C.gold, 0.45), 1.2, 0, a);
        const step = 12 / ord, col = hsl(40 + i * 48, 90, 64);
        const pts = []; for (let k = 0; k < ord; k++) pts.push([mx + r * Math.cos(ang(k * step)), my + r * Math.sin(ang(k * step))]);
        for (let k = 0; k < 12; k++) dot(ctx, mx + r * Math.cos(ang(k)), my + r * Math.sin(ang(k)), 2.2, 'rgba(230,225,255,0.5)', 0, a);
        if (ord > 1) glowStroke(ctx, c => polyPath(c, pts, ord > 2), col, 2.4, 12, a);
        pts.forEach(p => jewel(ctx, p[0], p[1], 5, col, a));
        const da = S.o(tDiv - 0.2 + i * 0.08, tDiv + 0.4 + i * 0.08);
        text(ctx, `${ord}`, mx, my + r + 34, { size: 30, font: F.serif, weight: 600, color: col, alpha: a });
        text(ctx, ` divides 12`, mx + 12, my + r + 34, { size: 22, font: F.serif, italic: true, color: 'rgba(240,235,255,0.75)', align: 'left', alpha: a * da });
      });
      tex('lagrange', 1400, 815, { alpha: S.o(tDiv - 0.2, tDiv + 0.5) * A });
    }
    // ---- times table: a cardioid made of straight lines
    const tJoin = L(4, 'join'), tCard = L(4, 'cardioid'), tLines = L(4, 'lines');
    const ttA = S.o(tMul - 0.1, tMul + 0.8);
    if (ttA > 0) {
      const N = 240, Rc = 370, ox = 960, oy = 478;
      const k = 2 + 0.75 * S.io(tLines + 0.4, S.dur + 1.5);
      const drawP = S.p(tJoin - 0.2, tCard - 0.2);
      halo(ctx, ox - Rc * 0.35, oy, 520, C.rose, 0.18 * ttA);
      glowStroke(ctx, c => c.arc(ox, oy, Rc, 0, TAU), hexA(C.gold, 0.6), 1.4, 10, ttA);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const n = Math.floor(N * drawP);
      const PT = x => { const a = PI + x * TAU / N; return [ox + Rc * Math.cos(a), oy + Rc * Math.sin(a)]; };
      for (const [lw, al] of [[4, 0.07], [1.3, 0.5]]) {
        ctx.lineWidth = lw;
        for (let i = 0; i < n; i++) {
          const a = PT(i), b = PT(mod(i * k, N));
          ctx.strokeStyle = hsl(320 + i * 300 / N, 95, 62, al * ttA);
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        }
      }
      ctx.restore();
      for (let i = 0; i < N; i += 2) { const p = PT(i); dot(ctx, p[0], p[1], 1.6, '#fff2d8', 0, ttA * 0.8); }
      const lab = S.o(tCard - 0.1, tCard + 0.6) * ttA;
      if (lab > 0) {
        halo(ctx, ox - Rc * 0.45, oy, 300, C.gold, 0.35 * lab * Math.exp(-Math.max(0, t - tCard) * 0.8));
        text(ctx, 'cardioid', 1560, 420, { size: 54, font: F.serif, italic: true, color: C.gold2, alpha: lab, glow: 14 });
        text(ctx, '心脏线', 1560, 478, { size: 32, font: F.zhSerif, color: hexA(C.gold2, 0.85), alpha: lab, ls: 6 });
      }
      tex('double', 360, 470, { alpha: S.o(tJoin - 0.2, tJoin + 0.5) * ttA });
    }
  },
};
defTex('mod12', String.raw`10 + 9 \equiv 7 \pmod{12}`, 52, '#ffe9c4', 10);
defTex('gen5', String.raw`\langle 5 \rangle = \mathbb{Z}_{12}`, 40, '#ffe7b0', 6);
defTex('gen4', String.raw`\langle 4 \rangle = \{0,\,4,\,8\} \;\cong\; \mathbb{Z}_3`, 40, '#c9fbff', 6);
defTex('lagrange', String.raw`|H| \;\text{divides}\; |G|`, 44, '#ffe7b0', 8);
defTex('double', String.raw`k \;\longmapsto\; 2k`, 50, '#ffd6e6', 10);
