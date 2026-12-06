/* Scenes 2: calculus, euler, worlds */
'use strict';

// ============================================================================ CALCULUS
SCENES.calculus = (() => {
  const OX = 960, OY = 610, SC = 85;
  const X = x => OX + x * SC, Y = y => OY - y * SC;
  const NS = 360;
  const curves = [
    s => { const x = lerp(-4, 4, s); return [x, x * x / 4]; },
    s => { const x = lerp(-4.5, 4.5, s); return [x, x * x * x / 12 - x]; },
    s => { const a = PI - s * TAU; return [3 * Math.cos(a), 3 * Math.sin(a)]; },
    s => { const x = lerp(-6.5, 6.5, s); return [x, 2 * Math.sin(x)]; },
  ];
  const f = x => 1.7 + 1.1 * Math.sin(0.8 * x + 0.3) + 0.15 * x;
  const fp = x => 0.88 * Math.cos(0.8 * x + 0.3) + 0.15;
  const fCurve = s => { const x = lerp(-6.5, 6.5, s); return [x, f(x)]; };
  const sample = c => { const a = []; for (let i = 0; i < NS; i++) a.push(c(i / (NS - 1))); return a; };
  const CV = curves.map(sample), FV = sample(fCurve);
  // Newton's cannonball
  const EX = 960, EY = 650, ER = 190, R0 = ER + 26;
  const shots = [0.42, 0.62, 0.78, 0.9, 1.0].map(v => {
    const GM = 1, vc = Math.sqrt(GM / R0);
    let x = 0, y = -R0, vx = v * vc, vy = 0; const pts = [[x, y]]; const dt = 0.6;
    let ang = 0, last = Math.atan2(y, x);
    for (let i = 0; i < 20000; i++) {
      const r = Math.hypot(x, y), a = -GM / (r * r * r);
      vx += a * x * dt; vy += a * y * dt; x += vx * dt; y += vy * dt;
      const an = Math.atan2(y, x); let d = an - last; if (d < -PI) d += TAU; if (d > PI) d -= TAU; ang += d; last = an;
      if (i % 4 === 0) pts.push([x, y]);
      if (Math.hypot(x, y) < ER) { pts.push([x, y]); break; }
      if (ang > TAU + 0.02) break;
    }
    return { v, pts, orbit: v >= 0.999 };
  });
  return {
    draw(ctx, S) {
      const t = S.t, L = S.L;
      const outGraph = 1 - S.e(L[3].s - 0.6, L[3].s + 0.2);
      // ------------------------------------------------ axes and grid
      if (outGraph > 0) {
        ctx.save(); ctx.globalAlpha = outGraph;
        const ga = S.e(0.3, 1.5);
        ctx.strokeStyle = 'rgba(120,150,220,0.13)'; ctx.lineWidth = 1; ctx.globalAlpha = outGraph * ga;
        ctx.beginPath();
        for (let i = -9; i <= 9; i++) { ctx.moveTo(X(i), Y(5.4)); ctx.lineTo(X(i), Y(-3.6)); }
        for (let j = -3; j <= 5; j++) { ctx.moveTo(X(-9.5), Y(j)); ctx.lineTo(X(9.5), Y(j)); }
        ctx.stroke();
        ctx.globalAlpha = outGraph;
        const ax = S.e(0.1, 1.2);
        glowStroke(ctx, c => { partialLine(c, X(-9.5), OY, X(9.5), OY, ax); partialLine(c, OX, Y(-3.6), OX, Y(5.4), ax); }, '#c9d6ff', 1.6, 4, 0.8);
        for (let i = -8; i <= 8; i += 2) if (i) text(ctx, String(i), X(i), OY + 20, { size: 16, font: F.sans, color: 'rgba(200,215,255,0.5)', alpha: ga });
        ctx.restore();
      }
      // ------------------------------------------------ L0: points -> curve -> morphs
      const tF = S.w(0, 'fused'), tG = S.w(0, 'geometry'), tE = S.w(0, 'every');
      const morphT = [tE - 0.1, tE + 0.9, tE + 1.9];
      const toF = S.e(L[1].s - 0.2, L[1].s + 1.0);
      let pts = CV[0];
      if (t > morphT[0]) {
        let k = 0; while (k < 2 && t > morphT[k + 1]) k++;
        const p = S.e(morphT[k], morphT[k] + 0.75);
        pts = CV[k].map((q, i) => [lerp(q[0], CV[k + 1][i][0], p), lerp(q[1], CV[k + 1][i][1], p)]);
      }
      if (toF > 0) pts = pts.map((q, i) => [lerp(q[0], FV[i][0], toF), lerp(q[1], FV[i][1], toF)]);
      const drawP = S.e(tG - 0.3, tG + 1.0);
      if (outGraph > 0) {
        // plotted points
        const dA = S.fade(tF - 0.2, tG + 0.6, 0.4) * outGraph;
        if (dA > 0) for (let k = 0; k <= 8; k++) {
          const x = -4 + k, y = x * x / 4; const at = tF - 0.2 + k * 0.09; const p = S.o(at, at + 0.4);
          if (p <= 0) continue;
          ctx.save(); ctx.globalAlpha = dA * p * 0.5; ctx.setLineDash([3, 5]); ctx.strokeStyle = C.cyan; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(X(x), OY); ctx.lineTo(X(x), Y(y)); ctx.lineTo(OX, Y(y)); ctx.stroke(); ctx.restore();
          dot(ctx, X(x), Y(y) - 30 * (1 - p), 6, C.cyan, 12, dA * p);
        }
        if (drawP > 0) {
          const scr = pts.map(q => [X(q[0]), Y(q[1])]);
          glowStroke(ctx, c => polyPartial(c, scr, drawP), C.gold2, 3.2, 16, outGraph);
        }
        const labs = ['cx0', 'cx1', 'cx2', 'cx3'];
        labs.forEach((id, k) => {
          const a0 = k === 0 ? S.o(tF, tF + 0.6) : S.o(morphT[k - 1] + 0.2, morphT[k - 1] + 0.7);
          const a1 = k < 3 ? S.e(morphT[k] + 0.1, morphT[k] + 0.4) : S.e(L[1].s - 0.3, L[1].s + 0.2);
          tex(id, 1500, 250, { alpha: a0 * (1 - a1) * outGraph });
        });
      }
      // ------------------------------------------------ L1: Newton & Leibniz
      const tN = S.w(1, 'newton') - 0.2, tL = S.w(1, 'leibniz') - 0.2;
      const nlOut = 1 - S.e(L[2].s - 0.4, L[2].s + 0.2);
      const an = S.o(tN, tN + 0.6) * nlOut, al = S.o(tL, tL + 0.6) * nlOut;
      if (an > 0) {
        text(ctx, 'Isaac Newton', 420, 700, { size: 40, weight: 500, color: C.white, alpha: an });
        text(ctx, '1643 – 1727 · fluxions · 流数', 420, 742, { size: 20, font: F.sans, weight: 300, color: 'rgba(220,228,255,0.7)', alpha: an, ls: 1 });
        tex('newton', 420, 815, { alpha: an });
      }
      if (al > 0) {
        text(ctx, 'Gottfried Leibniz', 1500, 700, { size: 40, weight: 500, color: C.white, alpha: al });
        text(ctx, '1646 – 1716 · differentials · 微分', 1500, 742, { size: 20, font: F.sans, weight: 300, color: 'rgba(220,228,255,0.7)', alpha: al, ls: 1 });
        tex('leibniz', 1500, 825, { alpha: al });
      }
      // ------------------------------------------------ L2: derivative (tangent) then integral (Riemann sums)
      const tI = S.w(2, 'integral');
      const dA = S.fade(L[2].s - 0.2, tI - 0.4, 0.4) * outGraph;
      if (dA > 0) {
        const x0 = lerp(-4.5, 2.5, eio(S.p(L[2].s + 0.6, tI - 0.3)));
        const h = lerp(2.2, 0.0001, eio(S.p(L[2].s - 0.1, L[2].s + 0.9)));
        const y0 = f(x0), m = (f(x0 + h) - y0) / h;
        const len = 2.2;
        const dx = len / Math.sqrt(1 + m * m);
        glowStroke(ctx, c => line(c, X(x0 - dx), Y(y0 - m * dx), X(x0 + dx), Y(y0 + m * dx)), C.rose, 2.5, 12, dA);
        if (h > 0.05) dot(ctx, X(x0 + h), Y(f(x0 + h)), 6, C.rose, 10, dA);
        dot(ctx, X(x0), Y(y0), 8, '#ffffff', 18, dA);
        text(ctx, `slope = ${m.toFixed(2)}`, X(x0) + 20, Y(y0) - 46, { size: 26, font: F.sans, weight: 500, color: C.rose, align: 'left', alpha: dA });
        tex('deriv', 560, 790, { alpha: dA });
      }
      const iA = S.fade(tI - 0.3, 1e9, 0.4) * outGraph;
      if (iA > 0) {
        const a = -4.5, b = 4.5;
        const steps = [4, 8, 16, 32, 64, 128];
        const k = clamp(Math.floor((t - tI) / 0.32), 0, 5);
        const n = steps[k];
        const w = (b - a) / n;
        ctx.save(); ctx.globalAlpha = iA;
        const smooth = S.e(tI + 2.0, tI + 2.6);
        ctx.fillStyle = hexA(C.cyan, 0.22 + 0.1 * smooth); ctx.strokeStyle = hexA(C.cyan, 0.8 * (1 - smooth)); ctx.lineWidth = 1;
        for (let i = 0; i < n; i++) { const xm = a + (i + 0.5) * w; const yy = f(xm); ctx.fillRect(X(a + i * w), Y(yy), w * SC, yy * SC); if (n <= 64) ctx.strokeRect(X(a + i * w), Y(yy), w * SC, yy * SC); }
        ctx.restore();
        text(ctx, `n = ${n}`, X(0), OY + 50, { size: 28, font: F.sans, weight: 500, color: C.cyan, alpha: iA * (1 - smooth) });
        tex('int', 1500, 250, { alpha: iA });
      }
      // ------------------------------------------------ L3: Newton's cannonball
      const a3 = S.e(L[3].s - 0.4, L[3].s + 0.4);
      if (a3 > 0) {
        ctx.save(); ctx.globalAlpha = a3;
        // atmosphere + earth
        halo(ctx, EX, EY, ER * 1.6, '#4aa8ff', 0.35);
        const g = ctx.createRadialGradient(EX - 60, EY - 70, 20, EX, EY, ER);
        g.addColorStop(0, '#3f8ad8'); g.addColorStop(0.6, '#1d4f9a'); g.addColorStop(1, '#0b2350');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(EX, EY, ER, 0, TAU); ctx.fill();
        // continents (stylised blobs)
        ctx.save(); ctx.beginPath(); ctx.arc(EX, EY, ER, 0, TAU); ctx.clip();
        ctx.fillStyle = 'rgba(80,170,120,0.4)';
        [[-60, -40, 70, 45, 0.4], [50, 30, 60, 80, -0.3], [-20, 90, 50, 30, 0.2], [90, -90, 40, 30, 0.8]].forEach(b => { ctx.beginPath(); ctx.ellipse(EX + b[0], EY + b[1], b[2], b[3], b[4], 0, TAU); ctx.fill(); });
        ctx.restore();
        // mountain + cannon
        ctx.fillStyle = '#8a7b6a'; ctx.beginPath(); ctx.moveTo(EX - 40, EY - ER + 8); ctx.lineTo(EX, EY - R0 - 2); ctx.lineTo(EX + 40, EY - ER + 8); ctx.closePath(); ctx.fill();
        // trajectories
        const s0 = L[3].s + 0.3;
        shots.forEach((sh, k) => {
          const st = s0 + k * 0.55;
          const dur = sh.orbit ? 2.2 : 0.7;
          const p = S.p(st, st + dur); if (p <= 0) return;
          const scr = sh.pts.map(q => [EX + q[0], EY + q[1]]);
          const col = sh.orbit ? C.gold2 : mixHex('#9fc3ff', '#ffffff', k / 4);
          glowStroke(ctx, c => polyPartial(c, scr, p), col, sh.orbit ? 2.5 : 1.6, sh.orbit ? 14 : 6, sh.orbit ? 1 : 0.75);
          if (p < 1 || sh.orbit) {
            let idx = sh.orbit && p >= 1 ? Math.floor(((t - st - dur) / 2.2 % 1) * (scr.length - 1)) : Math.floor(p * (scr.length - 1));
            const q = scr[idx]; dot(ctx, q[0], q[1], 5, '#ffffff', 14, 1);
          } else { const q = scr[scr.length - 1]; halo(ctx, q[0], q[1], 30, '#ffb070', 0.5 * (1 - S.p(st + dur, st + dur + 0.6))); }
        });
        // apple
        const tA = S.w(3, 'apple') - 0.4;
        const aa = S.fade(tA, 1e9, 0.3);
        if (aa > 0) {
          const ang = -PI * 0.78, tr = [EX + (ER + 2) * Math.cos(ang), EY + (ER + 2) * Math.sin(ang)];
          ctx.save(); ctx.globalAlpha *= aa; ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(...tr);
          const top = [EX + (ER + 52) * Math.cos(ang), EY + (ER + 52) * Math.sin(ang)]; ctx.lineTo(...top); ctx.stroke();
          ctx.fillStyle = '#3f9d5a'; ctx.beginPath(); ctx.arc(top[0], top[1], 22, 0, TAU); ctx.fill(); ctx.restore();
          const fall = clamp((t - tA - 0.3) / 0.6);
          const hgt = 44 - 38 * fall * fall;
          const ap = [EX + (ER + hgt) * Math.cos(ang) + 10, EY + (ER + hgt) * Math.sin(ang)];
          dot(ctx, ap[0], ap[1], 7, '#ff4b4b', 10, aa);
          if (fall > 0) glowStroke(ctx, c => { line(c, ap[0] - 34 * Math.cos(ang) * 0, ap[1], ap[0] - 30 * Math.cos(ang), ap[1] - 30 * Math.sin(ang)); arrowHead(c, ap[0] - 30 * Math.cos(ang), ap[1] - 30 * Math.sin(ang), ang + PI, 8); }, C.gold2, 2, 6, aa * 0.9);
        }
        // moon
        const tM = S.w(3, 'moon') - 0.5;
        const am = S.fade(tM, 1e9, 0.5);
        if (am > 0) {
          ctx.save(); ctx.globalAlpha *= am * 0.35; ctx.setLineDash([2, 8]); ctx.strokeStyle = '#cfd8ff'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(EX, EY, 440, 0, TAU); ctx.stroke(); ctx.restore();
          const ma = -PI * 0.22 - (t - tM) * 0.12; const mp = [EX + 440 * Math.cos(ma), EY + 440 * Math.sin(ma)];
          halo(ctx, mp[0], mp[1], 60, '#dfe6ff', 0.4 * am);
          const mg = ctx.createRadialGradient(mp[0] - 8, mp[1] - 8, 2, mp[0], mp[1], 22); mg.addColorStop(0, '#ffffff'); mg.addColorStop(1, '#8d95ad');
          ctx.save(); ctx.globalAlpha *= am; ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mp[0], mp[1], 22, 0, TAU); ctx.fill(); ctx.restore();
          glowStroke(ctx, c => { const u = [-(mp[0] - EX) / 440, -(mp[1] - EY) / 440]; const s = [mp[0] + u[0] * 34, mp[1] + u[1] * 34], e = [mp[0] + u[0] * 80, mp[1] + u[1] * 80]; line(c, ...s, ...e); arrowHead(c, e[0], e[1], Math.atan2(u[1], u[0]), 9); }, C.gold2, 2, 6, am * 0.9);
        }
        ctx.restore();
        const tLaw = S.w(3, 'law') - 0.2;
        tex('grav', 960, 165, { alpha: S.o(tLaw, tLaw + 0.6) * a3 });
      }
    },
  };
})();

// ============================================================================ EULER
SCENES.euler = (() => {
  const consts = [
    { g: 'e', v: '2.71828…', l: 'growth · 增长', f: F.math, it: true },
    { g: 'i', v: '√−1', l: 'rotation · 旋转', f: F.math, it: true },
    { g: 'π', v: '3.14159…', l: 'the circle · 圆', f: F.math, it: true },
    { g: '1', v: 'unity', l: 'one · 单位', f: F.mathR, it: false },
    { g: '0', v: 'nothing', l: 'zero · 零', f: F.mathR, it: false },
  ];
  // Galton board
  const rnd = mulberry(99);
  const ROWS = 12, DX = 34, DY = 29, GX = 960, GY = 230, BIN_BOTTOM = 880, BR = 3.4, BD = 7.4;
  const balls = [];
  // Fourier: pi outline
  const piPoly = [[8, 30], [14, 20], [92, 20], [92, 32], [72, 32], [72, 76], [75, 83], [82, 82], [86, 88], [76, 94], [66, 91], [62, 82], [61, 32], [42, 32], [40, 58], [35, 78], [27, 92], [17, 93], [14, 87], [22, 80], [28, 62], [30, 32], [18, 32], [12, 37]];
  function resample(poly, n) {
    const segs = []; let tot = 0;
    for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); segs.push([a, b, l]); tot += l; }
    const out = [];
    for (let k = 0; k < n; k++) {
      let d = k / n * tot, i = 0; while (d > segs[i][2]) { d -= segs[i][2]; i++; }
      const [a, b, l] = segs[i]; out.push([lerp(a[0], b[0], d / l), lerp(a[1], b[1], d / l)]);
    }
    return out;
  }
  const NP = 512;
  const piPts = resample(piPoly, NP);
  let cxm = 0, cym = 0; piPts.forEach(p => { cxm += p[0] / NP; cym += p[1] / NP; });
  const PSC = 5.4;
  const zs = piPts.map(p => [(p[0] - cxm) * PSC, (p[1] - cym) * PSC]);
  const coeffs = [];
  for (let k = -80; k <= 80; k++) {
    let re = 0, im = 0;
    for (let n = 0; n < NP; n++) { const a = -TAU * k * n / NP; re += zs[n][0] * Math.cos(a) - zs[n][1] * Math.sin(a); im += zs[n][0] * Math.sin(a) + zs[n][1] * Math.cos(a); }
    coeffs.push({ k, re: re / NP, im: im / NP, amp: Math.hypot(re, im) / NP });
  }
  coeffs.sort((a, b) => b.amp - a.amp);
  const terms = coeffs.filter(c => c.k !== 0).slice(0, 90);
  const z0 = coeffs.find(c => c.k === 0);
  function epi(tau) {
    let x = z0.re, y = z0.im; const chain = [[x, y, 0]];
    for (const c of terms) { const a = TAU * c.k * tau; x += c.re * Math.cos(a) - c.im * Math.sin(a); y += c.re * Math.sin(a) + c.im * Math.cos(a); chain.push([x, y, c.amp]); }
    return chain;
  }
  const trace = []; for (let i = 0; i <= 600; i++) { const ch = epi(i / 600); trace.push(ch[ch.length - 1]); }
  let ready = false;
  function initBalls(S) {
    const t0 = S.L[2].s - 0.4, t1 = S.L[2].e + 0.7;
    const N = 440;
    for (let i = 0; i < N; i++) {
      const st = t0 + (t1 - t0) * Math.pow(i / N, 0.9);
      const ks = [0]; for (let r = 0; r < ROWS; r++) ks.push(ks[r] + (rnd() < 0.5 ? 0 : 1));
      balls.push({ st, ks, bin: ks[ROWS] });
    }
    const rowT = 0.065;
    balls.forEach(b => b.land = b.st + 0.18 + ROWS * rowT + 0.22);
    const sorted = balls.slice().sort((a, b) => a.land - b.land);
    const cnt = new Array(ROWS + 1).fill(0);
    sorted.forEach(b => { b.slot = cnt[b.bin]++; });
    ready = true;
  }
  const binX = k => GX + (k - ROWS / 2) * DX;
  return {
    draw(ctx, S) {
      if (!ready) initBalls(S);
      const t = S.t, L = S.L;
      // ------------------------------------------------ L0 + L1: constants and Euler's identity
      const out01 = 1 - S.e(L[2].s - 0.6, L[2].s + 0.1);
      if (out01 > 0) {
        const tFive = S.w(0, 'five') - 0.3;
        const merge = S.e(L[1].s - 0.4, L[1].s + 0.6);
        // unit circle + rotating e^{iθ}
        const cA = merge * out01;
        if (cA > 0) {
          const cx = 560, cy = 520, r = 230;
          ctx.save(); ctx.globalAlpha = cA * 0.55;
          ctx.strokeStyle = 'rgba(200,215,255,0.35)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(cx - 320, cy); ctx.lineTo(cx + 320, cy); ctx.moveTo(cx, cy - 290); ctx.lineTo(cx, cy + 290); ctx.stroke();
          ctx.restore();
          glowStroke(ctx, c => c.arc(cx, cy, r, 0, TAU), '#9fc3ff', 1.2, 4, cA * 0.45);
          const th = PI * eio(S.p(S.w(1, 'i') - 0.1, S.w(1, 'plus') + 0.2));
          glowStroke(ctx, c => c.arc(cx, cy, r, 0, -th, true), C.gold2, 3, 16, cA * 0.8);
          const px = cx + r * Math.cos(th), py = cy - r * Math.sin(th);
          glowStroke(ctx, c => line(c, cx, cy, px, py), C.white, 1.5, 6, cA * 0.6);
          dot(ctx, px, py, 7, C.gold2, 20, cA);
          text(ctx, '−1', cx - r - 34, cy + 30, { size: 30, color: C.white, alpha: cA * 0.8 });
          text(ctx, '1', cx + r + 22, cy + 30, { size: 30, color: C.white, alpha: cA * 0.8 });
          text(ctx, 'Re', cx + 305, cy - 18, { size: 22, italic: true, color: C.dim, alpha: cA });
          text(ctx, 'Im', cx + 22, cy - 275, { size: 22, italic: true, color: C.dim, alpha: cA });
          tex('eitheta', cx, cy + 320, { alpha: cA * 0.85 * S.o(L[1].s, L[1].s + 0.6) });
        }
        consts.forEach((c, k) => {
          const at = tFive + 0.25 + k * 0.42;
          const a = S.o(at, at + 0.6) * out01;
          if (a <= 0) return;
          const x0 = 560 + k * 200, y0 = 470;
          const x = lerp(x0, 1240, merge), y = lerp(y0, 500, merge);
          const sc = lerp(1, 0.4, merge);
          const aa = a * (1 - merge);
          halo(ctx, x, y, 110 * sc, k === 2 ? '#ffd58a' : '#8fb4ff', 0.35 * aa);
          glowStroke(ctx, cx => cx.arc(x, y, 70 * sc, 0, TAU), C.gold, 1.2, 8, aa * 0.6);
          text(ctx, c.g, x, y - 4, { size: 92 * sc, font: c.f, italic: c.it, color: C.white, alpha: aa, glow: 18 });
          text(ctx, c.v, x, y + 112, { size: 26, font: F.num, color: C.gold2, alpha: aa });
          text(ctx, c.l, x, y + 150, { size: 20, font: F.zhSans, color: 'rgba(220,228,255,0.7)', alpha: aa, ls: 1 });
        });
        // the identity, revealed word by word
        const wr = [[S.w(1, 'e') - 0.1, 0.2], [S.w(1, 'pie') - 0.1, 0.36], [S.w(1, 'one') - 0.15, 0.66], [S.w(1, 'zero') - 0.15, 1.0]];
        let rv = 0; wr.forEach(([at, f], i) => { const prev = i ? wr[i - 1][1] : 0; rv = Math.max(rv, lerp(prev, f, S.o(at, at + 0.35))); });
        const ea = S.o(L[1].s - 0.2, L[1].s + 0.2) * out01;
        const pulse = 1 + 0.03 * Math.sin(Math.max(0, t - L[1].e) * 5) * sstep(L[1].e, L[1].e + 0.3, t);
        tex('euler', 1240, 500, { alpha: ea, reveal: rv, scale: pulse });
        if (t > L[1].e - 0.3) halo(ctx, 1240, 500, 480, '#ffd58a', 0.22 * S.fade(L[1].e - 0.3, L[2].s - 0.7, 0.5) * out01);
      }
      // ------------------------------------------------ L2: Galton board
      const a2 = S.e(L[2].s - 0.5, L[2].s + 0.2) * (1 - S.e(L[3].s - 0.4, L[3].s + 0.3));
      if (a2 > 0) {
        ctx.save(); ctx.globalAlpha = a2;
        // pegs
        ctx.fillStyle = 'rgba(200,215,255,0.55)';
        for (let r = 0; r < ROWS; r++) for (let k = 0; k <= r; k++) { ctx.beginPath(); ctx.arc(GX + (k - r / 2) * DX, GY + r * DY, 2.6, 0, TAU); ctx.fill(); }
        // bins
        ctx.strokeStyle = 'rgba(200,215,255,0.25)'; ctx.lineWidth = 1; ctx.beginPath();
        for (let k = 0; k <= ROWS + 1; k++) { const x = binX(k) - DX / 2; ctx.moveTo(x, GY + ROWS * DY + 10); ctx.lineTo(x, BIN_BOTTOM); }
        ctx.moveTo(binX(0) - DX / 2, BIN_BOTTOM); ctx.lineTo(binX(ROWS) + DX / 2, BIN_BOTTOM); ctx.stroke();
        // balls
        const rowT = 0.065;
        ctx.fillStyle = C.gold2; ctx.shadowColor = C.gold; ctx.shadowBlur = 6;
        ctx.beginPath();
        for (const b of balls) {
          const lt = t - b.st; if (lt < 0) continue;
          let x, y;
          if (t >= b.land) {
            const col = b.slot % 4, row = Math.floor(b.slot / 4);
            x = binX(b.bin) + (col - 1.5) * BD; y = BIN_BOTTOM - BR - 1 - row * BD;
          } else if (lt < 0.18) { x = GX; y = GY - 60 + (lt / 0.18) * 52; }
          else {
            const u = (lt - 0.18) / rowT;
            if (u < ROWS) {
              const r = Math.floor(u), f = u - r;
              const xa = GX + (b.ks[r] - r / 2) * DX, xb = GX + (b.ks[r + 1] - (r + 1) / 2) * DX;
              x = lerp(xa, xb, f); y = GY + r * DY - 8 + f * DY - Math.sin(f * PI) * 8;
            } else {
              const col = b.slot % 4, row = Math.floor(b.slot / 4);
              const f = clamp((lt - 0.18 - ROWS * rowT) / 0.22);
              x = lerp(binX(b.bin), binX(b.bin) + (col - 1.5) * BD, f); y = lerp(GY + ROWS * DY - 8, BIN_BOTTOM - BR - 1 - row * BD, f * f);
            }
          }
          ctx.moveTo(x + BR, y); ctx.arc(x, y, BR, 0, TAU);
        }
        ctx.fill();
        ctx.shadowBlur = 0;
        // bell curve
        const tB = S.w(2, 'bell') - 0.2;
        const pb = S.e(tB, tB + 1.4);
        if (pb > 0) {
          const N = balls.length, sig = Math.sqrt(ROWS / 4);
          const pts = [];
          for (let i = 0; i <= 200; i++) {
            const kk = lerp(-1, ROWS + 1, i / 200);
            const cnt = N * Math.exp(-((kk - ROWS / 2) ** 2) / (2 * sig * sig)) / (sig * Math.sqrt(TAU));
            pts.push([binX(kk), BIN_BOTTOM - cnt / 4 * BD]);
          }
          glowStroke(ctx, c => polyPartial(c, pts, pb), C.cyan, 3, 16, 1);
        }
        ctx.restore();
        tex('gauss', 1520, 470, { alpha: S.o(tB + 0.2, tB + 0.9) * a2 });
        const tR = S.w(2, 'randomness') - 0.3;
        const ar = S.o(tR, tR + 0.5) * a2;
        if (ar > 0) { text(ctx, 'order from chance', 400, 470, { size: 36, italic: true, color: '#dfe7ff', alpha: ar }); text(ctx, '随机中的秩序', 400, 520, { size: 26, font: F.zhSerif, color: C.gold2, alpha: ar, ls: 4 }); }
      }
      // ------------------------------------------------ L3: Fourier
      const a3 = S.e(L[3].s - 0.4, L[3].s + 0.3);
      if (a3 > 0) {
        const tEv = S.w(3, 'even') - 0.3;
        const wA = a3 * (1 - S.e(tEv - 0.3, tEv + 0.3));
        if (wA > 0) {
          const ks = [1, 3, 5, 7, 9];
          const cols = [C.cyan, C.mint, C.violet, C.rose, C.amber];
          const x0 = 300, x1 = 1620, ph = t * 1.6;
          let shown = 0;
          ks.forEach((k, i) => {
            const at = L[3].s + 0.2 + i * 0.45; const a = S.o(at, at + 0.5); if (a <= 0) return; shown = i + a;
            const y = 300 + i * 62;
            const pts = []; for (let j = 0; j <= 300; j++) { const x = j / 300; pts.push([lerp(x0, x1, x), y - 26 / k * 1.6 * Math.sin(k * (x * TAU * 2 - ph))]); }
            glowStroke(ctx, c => polyPartial(c, pts, a), cols[i], 1.8, 8, wA);
            text(ctx, `sin ${k === 1 ? '' : k}x / ${k}`.replace('/ 1', ''), x0 - 30, y, { size: 22, font: F.serif, italic: true, color: cols[i], align: 'right', alpha: wA * a });
          });
          // the sum
          const ys = 720;
          const pts = []; for (let j = 0; j <= 600; j++) { const x = j / 600; let s = 0; ks.forEach((k, i) => { const w = clamp(shown - i); s += w * Math.sin(k * (x * TAU * 2 - ph)) / k; }); pts.push([lerp(x0, x1, x), ys - s * 70]); }
          glowStroke(ctx, c => polyPartial(c, pts, 1), C.gold2, 3, 16, wA * S.o(L[3].s + 0.4, L[3].s + 1.0));
          text(ctx, 'Σ', x0 - 40, ys, { size: 44, font: F.mathR, color: C.gold2, align: 'right', alpha: wA });
          ctx.save(); ctx.globalAlpha = wA * 0.4; ctx.strokeStyle = 'rgba(200,215,255,0.4)'; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(x0, ys - 36 * PI / 4 * 1.0 * 0 + 0); ctx.restore();
          tex('fourier', 960, 150, { alpha: wA });
        }
        const eA = a3 * S.e(tEv - 0.2, tEv + 0.4);
        if (eA > 0) {
          const cx = 960, cy = 470;
          const tau = clamp((t - tEv) / (S.dur - (tEv) - 0.9));
          const ch = epi(tau);
          ctx.save(); ctx.globalAlpha = eA;
          ctx.strokeStyle = 'rgba(160,190,255,0.28)'; ctx.lineWidth = 1;
          ctx.beginPath();
          for (let i = 1; i < ch.length; i++) { const r = ch[i][2]; if (r < 0.6) continue; ctx.moveTo(cx + ch[i - 1][0] + r, cy + ch[i - 1][1]); ctx.arc(cx + ch[i - 1][0], cy + ch[i - 1][1], r, 0, TAU); }
          ctx.stroke();
          ctx.strokeStyle = 'rgba(220,230,255,0.55)'; ctx.beginPath();
          ch.forEach((p, i) => i ? ctx.lineTo(cx + p[0], cy + p[1]) : ctx.moveTo(cx + p[0], cy + p[1])); ctx.stroke();
          ctx.restore();
          const scr = trace.map(p => [cx + p[0], cy + p[1]]);
          glowStroke(ctx, c => polyPartial(c, scr, tau), C.gold2, 3.5, 18, eA);
          const tip = ch[ch.length - 1]; dot(ctx, cx + tip[0], cy + tip[1], 5, '#fff', 14, eA);
          text(ctx, `${terms.length} rotating circles  ·  ${terms.length} 个旋转的圆`, 960, 860, { size: 22, font: F.sans, weight: 300, color: 'rgba(220,228,255,0.7)', alpha: eA * S.o(tEv + 0.5, tEv + 1.2), ls: 1 });
        }
      }
    },
  };
})();

// ============================================================================ WORLDS (non-Euclidean, Riemann/Einstein, Galois, Cantor)
SCENES.worlds = (() => {
  // quintic roots of x^5 - x - 1
  const roots = [[1.1673, 0], [0.1812, 1.0840], [-0.7649, 0.3525], [-0.7649, -0.3525], [0.1812, -1.0840]];
  const rnd = mulberry(5);
  const grid = []; for (let r = 0; r < 9; r++) { const row = []; for (let c = 0; c < 13; c++) row.push(rnd() < 0.5 ? 0 : 1); grid.push(row); }
  return {
    draw(ctx, S) {
      const t = S.t, L = S.L;
      // ------------------------------------------------ L0: hyperbolic tiling
      const a0 = S.e(0.0, 1.0) * (1 - S.e(L[1].s - 0.6, L[1].s + 0.1));
      if (a0 > 0 && GL) {
        const m = 0.32 * Math.min(1, t / 3);
        const cv = GL.hyper(960, 525, 400, m * Math.cos(t * 0.35), m * Math.sin(t * 0.27), t * 0.06, 7, 3, 1, t);
        ctx.save(); ctx.globalAlpha = a0; ctx.drawImage(cv, 0, 0); ctx.restore();
        halo(ctx, 960, 525, 470, '#6a7dff', 0.18 * a0);
        glowStroke(ctx, c => c.arc(960, 525, 401, 0, TAU), C.gold, 2, 18, a0 * 0.8);
        const tB = S.w(0, 'break') - 0.2;
        const ap = S.o(0.6, 1.4) * a0;
        if (ap > 0) {
          text(ctx, 'Postulate V', 300, 470, { size: 40, italic: true, color: C.white, alpha: ap });
          text(ctx, '第五公设', 300, 520, { size: 26, font: F.zhSerif, color: C.gold2, alpha: ap, ls: 4 });
          const st = S.e(tB, tB + 0.5);
          glowStroke(ctx, c => partialLine(c, 190, 490, 410, 470, st), C.red, 3, 10, ap);
        }
        tex('hyp', 1620, 470, { alpha: S.o(S.w(0, 'curved') - 0.3, S.w(0, 'curved') + 0.4) * a0 });
        const ac = S.o(S.w(0, 'curved'), S.w(0, 'curved') + 0.6) * a0;
        if (ac > 0) { text(ctx, 'hyperbolic plane', 1620, 545, { size: 26, italic: true, color: '#dfe7ff', alpha: ac }); text(ctx, '双曲平面', 1620, 585, { size: 22, font: F.zhSerif, color: C.gold2, alpha: ac, ls: 4 }); }
      }
      // ------------------------------------------------ L1: curved spacetime
      const a1 = S.e(L[1].s - 0.5, L[1].s + 0.3) * (1 - S.e(L[2].s - 0.6, L[2].s + 0.1));
      if (a1 > 0) {
        const depth = 3.6 * eio(S.p(L[1].s + 0.1, L[1].s + 1.8));
        const well = r => -depth * 2.2 / Math.sqrt(r * r + 1.6);
        const yaw = t * 0.08, tilt = 0.52;
        const P = (x, z) => { let q = [x * 62, -well(Math.hypot(x, z)) * 62 * 0.9, z * 62]; q = rotY(q, yaw); q = rotX(q, tilt); return proj(q, 960, 470, 1300); };
        ctx.save(); ctx.globalAlpha = a1; ctx.strokeStyle = 'rgba(98,217,255,0.55)'; ctx.lineWidth = 1.1; ctx.shadowColor = C.cyan; ctx.shadowBlur = 4;
        const N = 11;
        for (let i = -N; i <= N; i++) {
          ctx.beginPath(); for (let j = 0; j <= 80; j++) { const z = lerp(-N, N, j / 80); const p = P(i, z); j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
          ctx.beginPath(); for (let j = 0; j <= 80; j++) { const x = lerp(-N, N, j / 80); const p = P(x, i); j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
        }
        ctx.restore();
        const c0 = P(0, 0);
        const sunY = c0[1] - 34 * c0[2];
        halo(ctx, c0[0], sunY, 200, '#ffcf6e', 0.6 * a1);
        const g = ctx.createRadialGradient(c0[0] - 10, sunY - 12, 4, c0[0], sunY, 40);
        g.addColorStop(0, '#fffbe8'); g.addColorStop(0.5, '#ffcf6e'); g.addColorStop(1, '#d9822b');
        ctx.save(); ctx.globalAlpha = a1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c0[0], sunY, 40 * c0[2], 0, TAU); ctx.fill(); ctx.restore();
        const ang = t * 1.3, orr = 4.2;
        const pp = P(orr * Math.cos(ang), orr * Math.sin(ang));
        dot(ctx, pp[0], pp[1] - 12 * pp[2], 9 * pp[2], '#8fd3ff', 16, a1);
        const tE = S.w(1, 'einstein') - 0.3;
        tex('efe', 960, 165, { alpha: S.o(tE, tE + 0.7) * a1 });
      }
      // ------------------------------------------------ L2: Galois — symmetries of the quintic
      const a2 = S.e(L[2].s - 0.5, L[2].s + 0.3) * (1 - S.e(L[3].s - 0.6, L[3].s + 0.1));
      if (a2 > 0) {
        const cx = 700, cy = 520, sc = 210;
        ctx.save(); ctx.globalAlpha = a2;
        // rosette
        ctx.strokeStyle = 'rgba(169,139,255,0.35)'; ctx.lineWidth = 1.2;
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          for (let j = 0; j <= 400; j++) { const a = j / 400 * TAU; const r = sc * (1.25 + 0.22 * Math.cos(5 * a + t * 0.6 + k * 0.7) + 0.05 * k); const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(200,215,255,0.25)'; ctx.beginPath(); ctx.moveTo(cx - 330, cy); ctx.lineTo(cx + 330, cy); ctx.moveTo(cx, cy - 330); ctx.lineTo(cx, cy + 330); ctx.stroke();
        ctx.restore();
        // permutations: 5-cycle, then complex conjugation
        const s = L[2].s;
        const pc = S.e(s + 0.5, s + 1.6), pj = S.e(s + 2.0, s + 2.9);
        const pos = roots.map((r, i) => {
          const a = roots[i], b = roots[(i + 1) % 5];
          let x = lerp(a[0], b[0], pc), y = lerp(a[1], b[1], pc);
          const bend = Math.sin(pc * PI) * 0.35; x += -(b[1] - a[1]) * bend; y += (b[0] - a[0]) * bend;
          y = lerp(y, -y, pj);
          return [cx + x * sc, cy - y * sc];
        });
        if (pc > 0 && pc < 1) roots.forEach((a, i) => { const b = roots[(i + 1) % 5]; glowStroke(ctx, c => { c.setLineDash([4, 6]); line(c, cx + a[0] * sc, cy - a[1] * sc, cx + b[0] * sc, cy - b[1] * sc); }, C.violet, 1.2, 0, a2 * 0.5 * Math.sin(pc * PI)); });
        const cols = [C.gold2, C.cyan, C.rose, C.mint, C.violet];
        pos.forEach((p, i) => { halo(ctx, p[0], p[1], 50, cols[i], 0.4 * a2); dot(ctx, p[0], p[1], 9, cols[i], 18, a2); });
        tex('quintic', 1420, 400, { alpha: S.o(s - 0.2, s + 0.5) * a2 });
        const ag = S.o(s + 0.8, s + 1.5) * a2;
        if (ag > 0) {
          text(ctx, 'its 5 roots can be permuted — but never', 1420, 500, { size: 28, italic: true, color: '#dfe7ff', alpha: ag });
          text(ctx, 'unscrambled by any formula of radicals', 1420, 538, { size: 28, italic: true, color: '#dfe7ff', alpha: ag });
          text(ctx, '五个根可以置换，却无法用根式公式求出', 1420, 590, { size: 22, font: F.zhSerif, color: C.gold2, alpha: ag, ls: 2 });
          text(ctx, 'Galois group  S₅', 1420, 655, { size: 34, weight: 600, color: C.violet, alpha: ag, glow: 10 });
        }
      }
      // ------------------------------------------------ L3: Cantor's diagonal
      const a3 = S.e(L[3].s - 0.5, L[3].s + 0.3);
      if (a3 > 0) {
        const cw = 56, rh = 48, gx = 330, gy = 330;
        const s = L[3].s;
        const tD = S.w(3, 'proved') - 0.2, tNew = S.w(3, 'larger') - 0.9;
        ctx.save(); ctx.globalAlpha = a3;
        grid.forEach((row, r) => {
          if (r >= 8) return;
          const ra = S.o(s - 0.4 + r * 0.06, s + r * 0.06);
          text(ctx, `${r + 1}  ↔`, gx - 30, gy + r * rh, { size: 26, font: F.sans, weight: 300, color: 'rgba(200,215,255,0.6)', align: 'right', alpha: ra });
          row.forEach((v, c) => {
            const isD = r === c && r < 9;
            const hl = isD ? S.o(tD + r * 0.12, tD + r * 0.12 + 0.3) : 0;
            if (hl > 0) { ctx.save(); ctx.globalAlpha *= hl * 0.35; ctx.fillStyle = C.gold; ctx.fillRect(gx + c * cw - cw / 2 + 4, gy + r * rh - rh / 2 + 4, cw - 8, rh - 8); ctx.restore(); }
            text(ctx, String(v), gx + c * cw, gy + r * rh, { size: 30, font: F.mathR, color: hl > 0.5 ? C.gold2 : '#dfe7ff', alpha: ra * (0.85 + 0.15 * hl) });
          });
          text(ctx, '…', gx + 13 * cw, gy + r * rh, { size: 30, color: '#dfe7ff', alpha: ra * 0.6 });
        });
        text(ctx, '⋮', gx + 4 * cw, gy + 8 * rh - 14, { size: 30, color: '#dfe7ff', alpha: 0.6 });
        // new number
        const pn = S.o(tNew, tNew + 0.5);
        if (pn > 0) {
          const y = gy + 9 * rh + 6;
          text(ctx, 'new  →', gx - 30, y, { size: 26, font: F.sans, weight: 500, color: C.rose, align: 'right', alpha: pn });
          for (let c = 0; c < 8; c++) {
            const a = S.o(tNew + c * 0.07, tNew + c * 0.07 + 0.3);
            text(ctx, String(1 - grid[c][c]), gx + c * cw, y, { size: 32, font: F.mathR, color: C.rose, alpha: a, glow: 10 });
          }
          text(ctx, '…', gx + 8 * cw, y, { size: 30, color: C.rose, alpha: pn * 0.7 });
          text(ctx, 'differs from every row — so it was never on the list', gx - 60, y + 50, { size: 22, font: F.sans, weight: 300, color: 'rgba(255,190,210,0.85)', align: 'left', alpha: S.o(tNew + 0.7, tNew + 1.2) });
        }
        ctx.restore();
        const tc = S.w(3, 'infinities') - 0.2;
        tex('cantor', 1500, 430, { alpha: S.o(tc, tc + 0.6) * a3 });
        const al = S.o(tc + 0.4, tc + 1.0) * a3;
        if (al > 0) { text(ctx, 'some infinities are larger', 1500, 530, { size: 32, italic: true, color: '#dfe7ff', alpha: al }); text(ctx, '有些无穷比另一些更大', 1500, 575, { size: 24, font: F.zhSerif, color: C.gold2, alpha: al, ls: 3 }); }
      }
    },
  };
})();
