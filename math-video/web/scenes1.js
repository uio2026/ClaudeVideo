/* Scenes 1: intro, counting, greek, east */
'use strict';
const SCENES = {};

// small helper: italic math letter with optional superscript, drawn on canvas
function mathLabel(ctx, base, sup, x, y, size, color, alpha = 1, glow = 0) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = color; ctx.textBaseline = 'alphabetic';
  if (glow) { ctx.shadowColor = color; ctx.shadowBlur = glow; }
  ctx.font = `italic 400 ${size}px ${F.math}`;
  const wb = ctx.measureText(base).width;
  ctx.font = `400 ${size * 0.62}px ${F.mathR}`;
  const ws = sup ? ctx.measureText(sup).width : 0;
  const x0 = x - (wb + ws + (sup ? size * 0.04 : 0)) / 2;
  ctx.font = `italic 400 ${size}px ${F.math}`;
  ctx.fillText(base, x0, y + size * 0.33);
  if (sup) { ctx.font = `400 ${size * 0.62}px ${F.mathR}`; ctx.fillText(sup, x0 + wb + size * 0.04, y - size * 0.05); }
  ctx.restore();
}

// ============================================================================ INTRO
SCENES.intro = (() => {
  const N = 1500;
  const rnd = mulberry(11);
  const P = [];
  // --- golden spiral from Fibonacci squares
  function fibTiling(n) {
    const fib = [1, 1]; while (fib.length < n) fib.push(fib[fib.length - 1] + fib[fib.length - 2]);
    const sq = [{ x: 0, y: 0, s: 1, dir: 3 }]; let B = [0, 0, 1, 1];
    for (let i = 1; i < n; i++) {
      const s = fib[i], d = (i - 1) % 4; let q;
      if (d === 0) q = { x: B[2], y: B[1], s }; else if (d === 1) q = { x: B[0], y: B[3], s };
      else if (d === 2) q = { x: B[0] - s, y: B[1], s }; else q = { x: B[0], y: B[1] - s, s };
      q.dir = d; sq.push(q);
      B = [Math.min(B[0], q.x), Math.min(B[1], q.y), Math.max(B[2], q.x + s), Math.max(B[3], q.y + s)];
    }
    return { sq, B };
  }
  const FT = fibTiling(10);
  const fs = 400 / (FT.B[3] - FT.B[1]);
  const fcx = 400, fcy = 530;
  const fbx = (FT.B[0] + FT.B[2]) / 2, fby = (FT.B[1] + FT.B[3]) / 2;
  const fmap = (x, y) => [fcx + (x - fbx) * fs, fcy + (y - fby) * fs];
  const spiral = [];
  for (const q of FT.sq) {
    const cx = q.dir === 0 ? q.x : q.dir === 1 ? q.x : q.x + q.s;
    const cy = q.dir === 0 ? q.y + q.s : q.dir === 1 ? q.y : q.dir === 2 ? q.y : q.y + q.s;
    const a0 = (q.dir - 1) * PI / 2;
    const n = 6 + Math.round(q.s * 1.2);
    for (let k = 0; k <= n; k++) { const a = a0 + (k / n) * PI / 2; spiral.push(fmap(cx + q.s * Math.cos(a), cy + q.s * Math.sin(a))); }
  }
  const spLen = [0]; for (let i = 1; i < spiral.length; i++) spLen.push(spLen[i - 1] + Math.hypot(spiral[i][0] - spiral[i - 1][0], spiral[i][1] - spiral[i - 1][1]));
  const spTotal = spLen[spLen.length - 1];
  function spiralAt(u) {
    const L = u * spTotal; let i = 1; while (i < spLen.length - 1 && spLen[i] < L) i++;
    const f = (L - spLen[i - 1]) / (spLen[i] - spLen[i - 1] || 1);
    return [lerp(spiral[i - 1][0], spiral[i][0], f), lerp(spiral[i - 1][1], spiral[i][1], f)];
  }
  // --- orbits
  const ocx = 960, ocy = 530;
  const orbits = [{ a: 62, e: 0.10, rot: 0.3 }, { a: 108, e: 0.14, rot: 1.4 }, { a: 160, e: 0.07, rot: 2.3 }, { a: 222, e: 0.16, rot: 0.9 }];
  const orbitPos = (k, th) => { const o = orbits[k]; const r = o.a * (1 - o.e * o.e) / (1 + o.e * Math.cos(th)); return [ocx + r * Math.cos(th + o.rot), ocy + r * Math.sin(th + o.rot) * 0.9]; };
  // --- river / tree
  const segs = [];
  (function grow(x, y, ang, len, d) {
    if (d > 8) return;
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    segs.push({ x1: x, y1: y, x2, y2, d, len });
    const sp = 0.30 + rnd() * 0.22;
    grow(x2, y2, ang - sp + (rnd() - 0.5) * 0.15, len * (0.68 + rnd() * 0.12), d + 1);
    grow(x2, y2, ang + sp + (rnd() - 0.5) * 0.15, len * (0.68 + rnd() * 0.12), d + 1);
  })(1520, 800, -PI / 2, 120, 0);
  const segLenTotal = segs.reduce((a, s) => a + s.len, 0);
  // --- math symbols ring
  const SYMS = ['π', '∑', '∫', '∞', '√', 'φ', '∂', '∇', 'ℵ', 'e', 'i', '≈', '∀', '∃', 'θ', 'Δ', '∮', 'λ'];
  // --- particles
  const counts = [0, 0, 0];
  for (let i = 0; i < N; i++) {
    const g = i % 3;
    const p = { g, rank: counts[g]++ };
    p.home = [rnd() * W, rnd() * H];
    const ang = i * 2.39996323, rad = 9.2 * Math.sqrt(i + 1);
    p.sun = [ang, rad];
    p.size = 1.3 + rnd() * 1.5;
    p.jit = [gauss(rnd) * 3, gauss(rnd) * 3];
    p.st = rnd();
    // sphere target (Fibonacci sphere)
    const yy = 1 - 2 * (i + 0.5) / N, rr = Math.sqrt(1 - yy * yy), th = i * 2.39996323;
    p.sph = [Math.cos(th) * rr * 300, yy * 300, Math.sin(th) * rr * 300];
    P.push(p);
  }
  P.forEach(p => {
    const u = p.rank / counts[p.g];
    if (p.g === 0) p.u = u;
    if (p.g === 1) { p.orb = Math.min(3, Math.floor(u * 4.4)); p.th0 = rnd() * TAU; }
    if (p.g === 2) { // choose segment weighted by length
      let L = rnd() * segLenTotal, k = 0; while (k < segs.length - 1 && L > segs[k].len) { L -= segs[k].len; k++; }
      p.seg = k; p.v = rnd();
    }
  });
  const COLS = [C.gold, '#cfe1ff', C.teal];

  return {
    draw(ctx, S) {
      const t = S.t;
      const L0 = S.L[0], L1 = S.L[1], L2 = S.L[2];
      const wg = [S.w(1, 'spirals'), S.w(1, 'orbits'), S.w(1, 'branching')];
      const TT = S.w(2, 'mathematics');
      const tSph = L2.s - 0.3;
      const tLang = S.w(2, 'language');
      const rotS = t * 0.18;
      const treeGrow = (t - wg[2] + 0.45) / 0.15; // depth revealed
      const sunRot = t * 0.04;

      // ---------- pattern line art
      const lineFade = 1 - sstep(tSph, tSph + 1.0, t);
      if (lineFade > 0) {
        // fibonacci squares + spiral
        const pa = S.e(wg[0] - 0.1, wg[0] + 1.6) * lineFade;
        if (pa > 0) {
          ctx.save(); ctx.globalAlpha = pa * 0.28; ctx.strokeStyle = C.gold; ctx.lineWidth = 1;
          FT.sq.forEach((q, k) => { const [x, y] = fmap(q.x, q.y); ctx.strokeRect(x, y, q.s * fs, q.s * fs); });
          ctx.restore();
          glowStroke(ctx, c => polyPartial(c, spiral, S.e(wg[0], wg[0] + 2.2)), C.gold2, 2.2, 12, pa);
        }
        const pb = S.e(wg[1] - 0.1, wg[1] + 1.2) * lineFade;
        if (pb > 0) {
          ctx.save(); ctx.globalAlpha = pb * 0.45; ctx.strokeStyle = '#9fc3ff'; ctx.lineWidth = 1;
          for (let k = 0; k < 4; k++) { ctx.beginPath(); for (let j = 0; j <= 120; j++) { const q = orbitPos(k, j / 120 * TAU); j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke(); }
          ctx.restore();
          halo(ctx, ocx, ocy, 90, '#ffd98a', pb * 0.9);
          dot(ctx, ocx, ocy, 11, '#fff3c4', 30, pb);
          for (let k = 0; k < 4; k++) { const om = 1.3 * Math.pow(100 / orbits[k].a, 1.5); const q = orbitPos(k, k * 1.7 + t * om); dot(ctx, q[0], q[1], 4 + k * 1.2, ['#9fd8ff', '#ffb38a', '#c9b8ff', '#8affd6'][k], 12, pb); }
        }
        if (treeGrow > 0) {
          ctx.save(); ctx.lineCap = 'round';
          for (const s of segs) {
            const g = clamp(treeGrow - s.d); if (g <= 0) continue;
            ctx.globalAlpha = lineFade * 0.75; ctx.strokeStyle = C.teal; ctx.lineWidth = Math.max(0.8, 5 - s.d * 0.55);
            ctx.shadowColor = C.teal; ctx.shadowBlur = 8;
            ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(lerp(s.x1, s.x2, g), lerp(s.y1, s.y2, g)); ctx.stroke();
          }
          ctx.restore();
        }
      }

      // ---------- particles
      const batches = [[], [], []];
      const pExp = S.p(TT - 0.15, TT + 1.8);
      for (const p of P) {
        // random -> sunflower
        const d = p.st * 1.2;
        const ps = eio(S.p(0.2 + d, 2.6 + d));
        const sa = p.sun[0] + sunRot, sr = p.sun[1];
        let x = lerp(p.home[0], 960 + Math.cos(sa) * sr, ps), y = lerp(p.home[1], 530 + Math.sin(sa) * sr, ps);
        // sunflower -> pattern
        const pg = eio(S.p(wg[p.g] - 0.25 + p.st * 0.5, wg[p.g] + 1.3 + p.st * 0.5));
        let tx, ty, vis = 1;
        if (p.g === 0) { [tx, ty] = spiralAt(p.u); }
        else if (p.g === 1) { const om = 1.3 * Math.pow(100 / orbits[p.orb].a, 1.5); [tx, ty] = orbitPos(p.orb, p.th0 + t * om); }
        else { const s = segs[p.seg]; const g = clamp(treeGrow - s.d - p.v); vis = 0.25 + 0.75 * g; tx = lerp(s.x1, s.x2, p.v); ty = lerp(s.y1, s.y2, p.v); }
        tx += p.jit[0]; ty += p.jit[1];
        if (pg > 0) { x = lerp(x, tx, pg); y = lerp(y, ty, pg); }
        // pattern -> rotating sphere
        const pS = eio(S.p(tSph + p.st * 0.8, tSph + 1.8 + p.st * 0.8));
        let k = 1;
        if (pS > 0) {
          let q = rotY(p.sph, rotS); q = rotX(q, 0.35);
          const pr = proj(q, 960, 520, 1000);
          x = lerp(x, pr[0], pS); y = lerp(y, pr[1], pS); k = lerp(1, pr[2], pS);
          vis = lerp(vis, 0.35 + 0.65 * clamp((pr[2] - 0.75) * 2.5), pS);
        }
        // explosion at title
        if (pExp > 0) {
          const dx = x - 960, dy = y - 520, dd = Math.hypot(dx, dy) || 1;
          const push = ein(pExp) * (900 + p.st * 900);
          x += dx / dd * push; y += dy / dd * push;
          vis *= 1 - pExp;
        }
        if (vis <= 0.01) continue;
        batches[p.g].push(x, y, p.size * k * (0.7 + 0.3 * vis));
      }
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      batches.forEach((b, g) => {
        ctx.fillStyle = COLS[g]; ctx.shadowColor = COLS[g]; ctx.shadowBlur = 6; ctx.globalAlpha = 0.85;
        ctx.beginPath();
        for (let i = 0; i < b.length; i += 3) { ctx.moveTo(b[i] + b[i + 2], b[i + 1]); ctx.arc(b[i], b[i + 1], b[i + 2], 0, TAU); }
        ctx.fill();
      });
      ctx.restore();

      // ---------- symbols orbiting the sphere ("a language")
      const symA = S.fade(tLang - 0.6, TT - 0.4, 0.8);
      if (symA > 0) {
        SYMS.forEach((s, i) => {
          const a0 = i / SYMS.length * TAU + t * 0.25;
          const ring = i % 2 ? 1 : -1;
          let q = [Math.cos(a0) * 430, Math.sin(a0) * 90 * ring, Math.sin(a0) * 430];
          q = rotZ(q, 0.25 * ring);
          const pr = proj(q, 960, 520, 1000);
          const ai = symA * sstep(tLang - 0.6 + i * 0.05, tLang + i * 0.05, t) * (0.35 + 0.65 * clamp((pr[2] - 0.7) * 2));
          text(ctx, s, pr[0], pr[1], { size: 46 * pr[2], font: F.serif, italic: true, color: i % 3 === 0 ? C.gold2 : '#dbe7ff', alpha: ai, glow: 10 });
        });
      }

      // ---------- title
      if (t > TT - 0.3) {
        const flash = Math.exp(-Math.max(0, t - TT) * 3) * sstep(TT - 0.2, TT, t);
        halo(ctx, 960, 470, 700, '#ffd58a', 0.35 * flash + 0.12 * sstep(TT, TT + 1, t));
        const word = 'MATHEMATICS';
        const size = 150, ls = 26;
        ctx.save();
        ctx.font = `500 ${size}px ${F.serif}`; ctx.letterSpacing = ls + 'px';
        const total = ctx.measureText(word).width - ls;
        let x = 960 - total / 2;
        const grd = ctx.createLinearGradient(0, 380, 0, 540);
        grd.addColorStop(0, '#fff6dc'); grd.addColorStop(0.55, '#f4c76b'); grd.addColorStop(1, '#c98a2e');
        ctx.restore();
        for (let i = 0; i < word.length; i++) {
          ctx.save();
          ctx.font = `500 ${size}px ${F.serif}`;
          const cw = ctx.measureText(word[i]).width;
          const lt = t - (TT - 0.1 + i * 0.055);
          const a = eout(lt / 0.7);
          const dy = (1 - eout(lt / 0.9)) * 40;
          ctx.globalAlpha = a; ctx.fillStyle = grd; ctx.shadowColor = 'rgba(255,200,110,0.55)'; ctx.shadowBlur = 30 * (0.5 + flash);
          ctx.textBaseline = 'alphabetic';
          ctx.fillText(word[i], x, 520 + dy);
          ctx.restore();
          x += cw + ls;
        }
        const la = S.o(TT + 0.5, TT + 1.6);
        ctx.save(); ctx.globalAlpha = la; ctx.strokeStyle = hexA(C.gold, 0.8); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(960 - 380 * la, 568); ctx.lineTo(960 + 380 * la, 568); ctx.stroke(); ctx.restore();
        text(ctx, 'The Language of the Universe', 960, 622, { size: 50, italic: true, weight: 400, color: '#e9eefc', alpha: S.o(TT + 0.8, TT + 2.0), ls: 2 });
        text(ctx, '数 学 · 宇 宙 的 语 言', 960, 700, { size: 38, font: F.zhSerif, weight: 500, color: C.gold2, alpha: S.o(TT + 1.2, TT + 2.4), ls: 6 });
      }
    },
  };
})();

// ============================================================================ COUNTING
SCENES.counting = (() => {
  const rnd = mulberry(23);
  const groups = [11, 13, 17, 19];
  const notches = [];
  const gap = 13, ggap = 56;
  let total = groups.reduce((a, b) => a + b, 0) * gap + (groups.length - 1) * ggap;
  let x = 960 - total / 2;
  const groupSpan = [];
  groups.forEach((n, gi) => {
    const x0 = x;
    for (let k = 0; k < n; k++) { notches.push({ x, gi, len: 40 + rnd() * 22, tilt: (rnd() - 0.5) * 6, dy: (rnd() - 0.5) * 6 }); x += gap; }
    groupSpan.push([x0, x - gap]);
    x += ggap - gap;
  });
  // bone outline
  const boneTop = [], boneBot = [];
  const bx0 = 360, bx1 = 1560, bcy = 560;
  for (let i = 0; i <= 120; i++) {
    const u = i / 120, xx = lerp(bx0, bx1, u);
    const knob = 26 * Math.exp(-Math.pow((u - 0.0) / 0.06, 2)) + 30 * Math.exp(-Math.pow((u - 1) / 0.07, 2));
    const h = 40 + 5 * Math.sin(u * 9) + 4 * Math.sin(u * 23 + 1) + knob - 6 * u;
    boneTop.push([xx, bcy - h - 3 * Math.sin(u * 5)]);
    boneBot.push([xx, bcy + h * 0.92 - 3 * Math.sin(u * 5)]);
  }
  const speck = []; for (let i = 0; i < 260; i++) speck.push([lerp(bx0 + 20, bx1 - 20, rnd()), bcy + (rnd() - 0.5) * 70, rnd() * 1.6 + 0.4, rnd()]);
  // tablet
  const TX = 640, TY = 600, TR = 245;
  const tSpeck = []; for (let i = 0; i < 500; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * TR * 0.97; tSpeck.push([TX + Math.cos(a) * r, TY + Math.sin(a) * r, rnd() * 1.8 + 0.3, rnd()]); }
  // cuneiform numerals
  function numeralMarks(n) { const tens = Math.floor(n / 10), ones = n % 10; const m = []; for (let i = 0; i < tens; i++) m.push(['T', i * 0.62, 0]); const o = tens * 0.62 + (tens ? 0.15 : 0); for (let i = 0; i < ones; i++) m.push(['V', o + Math.floor(i / 3) * 0.0 + (i % 3) * 0.42, Math.floor(i / 3) * 0.9]); return m; }
  const rows = [
    { nums: [1, 24, 51, 10], along: true, off: -22 },
    { nums: [42, 25, 35], along: true, off: 40 },
    { nums: [30], side: true },
  ];
  function wedgeV(ctx, x, y, s) {
    ctx.beginPath(); ctx.moveTo(x - s * 0.42, y - s * 0.5); ctx.lineTo(x + s * 0.42, y - s * 0.5); ctx.lineTo(x, y - s * 0.02); ctx.closePath(); ctx.fill();
    ctx.lineWidth = s * 0.13; ctx.beginPath(); ctx.moveTo(x, y - s * 0.1); ctx.lineTo(x, y + s * 0.75); ctx.stroke();
  }
  function wedgeT(ctx, x, y, s) {
    ctx.lineWidth = s * 0.13;
    ctx.beginPath(); ctx.moveTo(x + s * 0.32, y - s * 0.42); ctx.lineTo(x - s * 0.3, y); ctx.lineTo(x + s * 0.32, y + s * 0.42); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - s * 0.34, y); ctx.lineTo(x - s * 0.05, y - s * 0.16); ctx.lineTo(x - s * 0.05, y + s * 0.16); ctx.closePath(); ctx.fill();
  }
  return {
    draw(ctx, S) {
      const t = S.t, L0 = S.L[0], L1 = S.L[1];
      const tC = S.w(0, 'counting');
      const tCarve0 = tC - 0.1, tCarve1 = L0.e + 0.2;
      const boneOut = S.e(L1.s - 0.5, L1.s + 0.6);
      // ---------------- bone
      if (boneOut < 1) {
        const ba = S.e(0.1, 1.2) * (1 - boneOut);
        ctx.save();
        ctx.globalAlpha = ba;
        ctx.translate(960, 560); ctx.scale(1 - 0.3 * boneOut, 1 - 0.3 * boneOut); ctx.translate(-960, -560 + boneOut * -180);
        // shadow
        ctx.save(); ctx.shadowColor = 'rgba(255,220,160,0.25)'; ctx.shadowBlur = 40;
        const g = ctx.createLinearGradient(0, bcy - 70, 0, bcy + 70);
        g.addColorStop(0, '#f3e8cf'); g.addColorStop(0.45, '#d6c09a'); g.addColorStop(1, '#8b6f4a');
        ctx.fillStyle = g;
        ctx.beginPath(); boneTop.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
        for (let i = boneBot.length - 1; i >= 0; i--) ctx.lineTo(boneBot[i][0], boneBot[i][1]);
        ctx.closePath(); ctx.fill(); ctx.restore();
        // texture
        ctx.save(); ctx.globalAlpha *= 0.22; ctx.fillStyle = '#5a4128';
        speck.forEach(s => { ctx.beginPath(); ctx.arc(s[0], s[1], s[2], 0, TAU); ctx.fill(); });
        ctx.strokeStyle = '#6d5536'; ctx.lineWidth = 1;
        for (let k = 0; k < 5; k++) { ctx.beginPath(); for (let i = 0; i <= 60; i++) { const xx = lerp(bx0 + 60, bx1 - 60, i / 60); const yy = bcy - 22 + k * 11 + Math.sin(i * 0.4 + k) * 2; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
        ctx.restore();
        // notches
        const nShown = (t - tCarve0) / (tCarve1 - tCarve0) * notches.length;
        notches.forEach((n, i) => {
          const age = nShown - i; if (age <= 0) return;
          const a = clamp(age * 2);
          const y0 = bcy - n.len / 2 + n.dy, y1 = bcy + n.len / 2 + n.dy;
          ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round';
          ctx.strokeStyle = '#3a2714'; ctx.lineWidth = 3.2;
          ctx.beginPath(); ctx.moveTo(n.x - n.tilt * 0.5, y0); ctx.lineTo(n.x + n.tilt * 0.5, y1); ctx.stroke();
          ctx.strokeStyle = 'rgba(255,246,222,0.6)'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(n.x - n.tilt * 0.5 + 2.2, y0 + 1); ctx.lineTo(n.x + n.tilt * 0.5 + 2.2, y1 + 1); ctx.stroke();
          ctx.restore();
          if (age < 3) halo(ctx, n.x, y0, 40, '#ffd27a', (1 - age / 3) * 0.8 * ba);
        });
        // group counts
        let acc = 0;
        groups.forEach((g, gi) => {
          acc += g;
          const tDone = tCarve0 + acc / notches.length * (tCarve1 - tCarve0);
          const a = sstep(tDone, tDone + 0.4, t);
          if (a <= 0) return;
          const [x0, x1] = groupSpan[gi];
          ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = hexA(C.gold, 0.7); ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(x0, bcy - 88); ctx.lineTo(x0, bcy - 96); ctx.lineTo(x1, bcy - 96); ctx.lineTo(x1, bcy - 88); ctx.stroke(); ctx.restore();
          text(ctx, String(g), (x0 + x1) / 2, bcy - 132 - 10 * (1 - eout((t - tDone) / 0.5)), { size: 52, font: F.num, weight: 400, color: C.gold2, alpha: a * ba, glow: 16 });
        });
        ctx.restore();
      }
      // ---------------- tablet (Babylon)
      const ta = S.e(L1.s - 0.2, L1.s + 1.0);
      if (ta > 0) {
        ctx.save(); ctx.globalAlpha = ta;
        ctx.translate(0, (1 - ta) * 40);
        ctx.save(); ctx.shadowColor = 'rgba(255,170,90,0.25)'; ctx.shadowBlur = 50;
        const g = ctx.createRadialGradient(TX - 70, TY - 80, 20, TX, TY, TR);
        g.addColorStop(0, '#c99a6a'); g.addColorStop(0.7, '#8d5f3b'); g.addColorStop(1, '#5a3a22');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(TX, TY, TR, TR * 0.97, 0.1, 0, TAU); ctx.fill(); ctx.restore();
        ctx.save(); ctx.globalAlpha *= 0.25;
        tSpeck.forEach(s => { ctx.fillStyle = s[3] > 0.5 ? '#3d2514' : '#e2bb8c'; ctx.beginPath(); ctx.arc(s[0], s[1], s[2], 0, TAU); ctx.fill(); });
        ctx.restore();
        // square + diagonals (impressed lines)
        const rot = -0.06, hs = 125;
        const corners = [[-hs, -hs], [hs, -hs], [hs, hs], [-hs, hs]].map(([x, y]) => [TX + x * Math.cos(rot) - y * Math.sin(rot), TY + x * Math.sin(rot) + y * Math.cos(rot)]);
        const sqP = S.e(L1.s + 0.2, L1.s + 1.3), dgP = S.e(L1.s + 1.0, L1.s + 1.8);
        const groove = (draw, p) => {
          ctx.save(); ctx.lineCap = 'round';
          ctx.strokeStyle = '#3a2210'; ctx.lineWidth = 4; ctx.beginPath(); draw(0); ctx.stroke();
          ctx.strokeStyle = 'rgba(240,200,150,0.45)'; ctx.lineWidth = 1.4; ctx.beginPath(); draw(1.8); ctx.stroke(); ctx.restore();
        };
        if (sqP > 0) groove(o => { const pts = corners.map(c => [c[0] + o, c[1] + o]); polyPartial(ctx, pts, sqP, true); });
        if (dgP > 0) groove(o => { partialLine(ctx, corners[0][0] + o, corners[0][1] + o, corners[2][0] + o, corners[2][1] + o, dgP); partialLine(ctx, corners[1][0] + o, corners[1][1] + o, corners[3][0] + o, corners[3][1] + o, dgP); });
        // wedges along diagonal
        const tPress = S.w(1, 'pressed') - 0.1;
        let wi = 0;
        const dAng = Math.atan2(corners[2][1] - corners[0][1], corners[2][0] - corners[0][0]);
        const drawNums = (nums, baseX, baseY, ang, sz) => {
          let cx = 0;
          nums.forEach(n => {
            const marks = numeralMarks(n);
            marks.forEach(m => {
              const at = tPress + wi * 0.075; wi++;
              const a = sstep(at, at + 0.15, t); if (a <= 0) return;
              const sc = 1 + 0.6 * (1 - eout((t - at) / 0.25));
              const lx = (cx + m[1]) * sz, ly = m[2] * sz * 0.55;
              const X = baseX + lx * Math.cos(ang) - ly * Math.sin(ang), Y = baseY + lx * Math.sin(ang) + ly * Math.cos(ang);
              ctx.save(); ctx.translate(X, Y); ctx.rotate(ang); ctx.scale(sc, sc); ctx.globalAlpha *= a;
              ctx.fillStyle = '#2e1a0c'; ctx.strokeStyle = '#2e1a0c'; ctx.lineCap = 'round';
              (m[0] === 'V' ? wedgeV : wedgeT)(ctx, 0, 0, sz);
              ctx.restore();
            });
            cx += numeralMarks(n).reduce((mx, m) => Math.max(mx, m[1]), 0) + 0.95;
          });
        };
        const diagStart = [lerp(corners[0][0], corners[2][0], 0.2), lerp(corners[0][1], corners[2][1], 0.2)];
        drawNums([1, 24, 51, 10], diagStart[0] + 14, diagStart[1] - 24, dAng, 19);
        drawNums([42, 25, 35], diagStart[0] - 6, diagStart[1] + 30, dAng, 19);
        drawNums([30], corners[0][0] + 30, corners[0][1] - 26, rot, 19);
        ctx.restore();
        text(ctx, 'YBC 7289', TX, TY + TR + 34, { size: 18, font: F.sans, weight: 500, color: 'rgba(230,210,180,0.7)', alpha: ta, ls: 3 });
      }
      // ---------------- the computation
      const tComp = S.w(1, 'computed') - 0.2, tSq = S.w(1, 'square'), tMil = S.w(1, 'million');
      const a1 = S.e(tComp, tComp + 0.9);
      if (a1 > 0) tex('babylon', 1330, 380, { alpha: a1, reveal: a1 });
      const a2 = S.o(tComp + 0.7, tComp + 1.4), a3 = S.o(tSq - 0.1, tSq + 0.6), a4 = S.o(tMil - 0.6, tMil + 0.2);
      const rowY = [480, 560];
      const drawRow = (label, val, match, y, a, labFont) => {
        if (a <= 0) return;
        text(ctx, label, 1190, y, { size: 50, font: labFont || F.serif, color: C.white, align: 'right', alpha: a });
        text(ctx, '=', 1220, y, { size: 50, color: C.white, alpha: a });
        const m = val.slice(0, match), rest = val.slice(match);
        text(ctx, m, 1252, y, { size: 50, font: F.num, color: C.gold2, align: 'left', alpha: a, glow: 10 });
        const w = measure(ctx, m, { size: 50, font: F.num });
        text(ctx, rest, 1252 + w, y, { size: 50, font: F.num, color: 'rgba(220,228,255,0.6)', align: 'left', alpha: a });
      };
      drawRow('tablet', '1.41421296…', 7, rowY[0], a2, F.serif);
      drawRow('√2', '1.41421356…', 7, rowY[1], a3, F.mathR);
      if (a3 > 0) {
        ctx.save(); ctx.globalAlpha = a3 * 0.8; ctx.strokeStyle = C.gold; ctx.lineWidth = 1.5;
        const w = measure(ctx, '1.41421', { size: 50, font: F.num });
        ctx.beginPath(); ctx.moveTo(1252, 598); ctx.lineTo(1252 + w * S.o(tSq + 0.2, tSq + 1.0), 598); ctx.stroke(); ctx.restore();
      }
      if (a4 > 0) {
        text(ctx, 'error  <  1 / 1,000,000', 1330, 670, { size: 34, font: F.sans, weight: 300, color: C.white, alpha: a4, ls: 1 });
        text(ctx, '误差不到百万分之一', 1330, 716, { size: 24, font: F.zhSans, color: C.gold2, alpha: a4 * 0.9, ls: 2 });
      }
    },
  };
})();

// ============================================================================ GREEK
SCENES.greek = (() => {
  const O = [960, 500], R0 = 140;
  const circles = [[0, 0]]; for (let k = 0; k < 6; k++) circles.push([R0 * Math.cos(k * PI / 3), R0 * Math.sin(k * PI / 3)]);
  // Pythagoras geometry
  const u = 52, P0 = [800, 650], P1 = [800 + 4 * u, 650], P2 = [800, 650 - 3 * u];
  const dv = [4 / 5, 3 / 5], nv = [3 / 5, -4 / 5];
  const cAng = Math.atan2(3, 4);
  const cellsA = [], cellsB = [], cellsC = [];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) cellsA.push([P0[0] - 3 * u + (i + 0.5) * u, P2[1] + (j + 0.5) * u]);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) cellsB.push([P0[0] + (i + 0.5) * u, P0[1] + (j + 0.5) * u]);
  for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) cellsC.push([P2[0] + dv[0] * (i + 0.5) * u + nv[0] * (j + 0.5) * u, P2[1] + dv[1] * (i + 0.5) * u + nv[1] * (j + 0.5) * u]);
  const sources = [...cellsA.map(c => [c, C.cyan]), ...cellsB.map(c => [c, C.rose])];
  // order target cells so a² fills an L-shaped corner, b² the rest
  const order = cellsC.map((c, k) => k).sort((p, q) => {
    const ip = p % 5, jp = Math.floor(p / 5), iq = q % 5, jq = Math.floor(q / 5);
    return (Math.max(ip, jp) - Math.max(iq, jq)) || (ip - iq) || (jp - jq);
  });
  function cell(ctx, x, y, ang, s, fill, stroke, a) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha *= a;
    ctx.fillStyle = fill; ctx.fillRect(-s / 2, -s / 2, s, s);
    ctx.strokeStyle = stroke; ctx.lineWidth = 1.2; ctx.strokeRect(-s / 2, -s / 2, s, s);
    ctx.restore();
  }
  const posts = [
    ['I', 'A straight line can join any two points.', '两点之间可以连一条直线'],
    ['II', 'A line segment can be extended indefinitely.', '线段可以无限延长'],
    ['III', 'A circle can be drawn with any centre and radius.', '以任意点为心、任意长为半径可以作圆'],
    ['IV', 'All right angles are equal.', '所有直角都相等'],
    ['V', 'Through a point off a line, exactly one parallel.', '过直线外一点，有且仅有一条平行线'],
  ];
  const A = [1250, 640], B = [1490, 640], Cc = [1370, 640 - 240 * Math.sin(PI / 3)];
  return {
    draw(ctx, S) {
      const t = S.t, L = S.L;
      // ------------------------------------------------ L0: constructions + How much? -> Why?
      const out0 = 1 - S.e(L[1].s - 0.6, L[1].s + 0.2);
      if (out0 > 0) {
        const ca = (0.55 - 0.3 * S.e(S.w(0, 'how') - 0.4, S.w(0, 'how') + 0.3) - 0.1 * S.e(S.w(0, 'why') - 0.3, S.w(0, 'why') + 0.5)) * out0;
        circles.forEach((c, k) => {
          const p = S.e(0.2 + k * 0.45, 1.3 + k * 0.45);
          if (p > 0) glowStroke(ctx, cx => cx.arc(O[0] + c[0], O[1] + c[1], R0, -PI / 2, -PI / 2 + p * TAU), C.gold, 1.4, 6, ca);
          if (p > 0) dot(ctx, O[0] + c[0], O[1] + c[1], 3, C.gold2, 6, ca);
        });
        const hp = S.e(3.2, 4.4);
        if (hp > 0) {
          const hex = []; for (let k = 0; k < 6; k++) hex.push([O[0] + R0 * Math.sqrt(3) * Math.cos(k * PI / 3 + PI / 6), O[1] + R0 * Math.sqrt(3) * Math.sin(k * PI / 3 + PI / 6)]);
          glowStroke(ctx, cx => { polyPartial(cx, [hex[0], hex[2], hex[4]], hp, true); polyPartial(cx, [hex[1], hex[3], hex[5]], hp, true); }, '#9fc3ff', 1.2, 6, ca * 0.9);
        }
        const tHow = S.w(0, 'how'), tWhy = S.w(0, 'why');
        const ah = S.fade(tHow - 0.2, 1e9, 0.5) * out0;
        const mv = S.e(tWhy - 0.2, tWhy + 0.5);
        if (ah > 0) text(ctx, 'How much?', 960, lerp(500, 330, mv), { size: lerp(78, 46, mv), italic: true, color: '#dfe7ff', alpha: ah * (1 - 0.55 * mv) });
        const aw = S.o(tWhy - 0.1, tWhy + 0.6) * out0;
        if (aw > 0) {
          text(ctx, 'Why?', 960, 520 + 20 * (1 - aw), { size: 168, italic: true, weight: 500, color: C.gold2, alpha: aw, glow: 30 });
          text(ctx, '为什么？', 960, 650, { size: 44, font: F.zhSerif, weight: 500, color: C.white, alpha: aw * 0.9, ls: 8 });
        }
      }
      // ------------------------------------------------ L1: Pythagoras
      const in1 = S.e(L[1].s - 0.3, L[1].s + 0.4), out1 = 1 - S.e(L[2].s - 0.5, L[2].s + 0.2);
      const a1 = in1 * out1;
      if (a1 > 0) {
        ctx.save(); ctx.globalAlpha = a1;
        const tA = S.w(1, 'squared', 0) - 0.5, tB = S.w(1, 'squared', 1) - 0.5, tC = S.w(1, 'squared', 2) - 0.5, tT = S.w(1, 'true') - 0.3;
        const pa = S.e(tA, tA + 0.8), pb = S.e(tB, tB + 0.8), pc = S.e(tC, tC + 0.8);
        // squares
        if (pa > 0) { ctx.save(); ctx.beginPath(); ctx.rect(P0[0] - 3 * u * pa, P2[1], 3 * u * pa, 3 * u); ctx.clip(); cellsA.forEach((c, k) => { const moved = S.e(tT + order.indexOf(k) * 0.05, tT + order.indexOf(k) * 0.05 + 0.9); cell(ctx, c[0], c[1], 0, u - 4, hexA(C.cyan, 0.42 * (1 - moved)), hexA(C.cyan, 0.9), 1); }); ctx.restore(); }
        if (pb > 0) { ctx.save(); ctx.beginPath(); ctx.rect(P0[0], P0[1], 4 * u, 4 * u * pb); ctx.clip(); cellsB.forEach((c, k) => { const kk = order.indexOf(9 + k); const moved = S.e(tT + kk * 0.05, tT + kk * 0.05 + 0.9); cell(ctx, c[0], c[1], 0, u - 4, hexA(C.rose, 0.42 * (1 - moved)), hexA(C.rose, 0.9), 1); }); ctx.restore(); }
        if (pc > 0) {
          ctx.save(); ctx.beginPath();
          ctx.moveTo(P2[0], P2[1]); ctx.lineTo(P1[0], P1[1]); ctx.lineTo(P1[0] + nv[0] * 5 * u * pc, P1[1] + nv[1] * 5 * u * pc); ctx.lineTo(P2[0] + nv[0] * 5 * u * pc, P2[1] + nv[1] * 5 * u * pc); ctx.closePath(); ctx.clip();
          cellsC.forEach(c => cell(ctx, c[0], c[1], -cAng, u - 4, 'rgba(244,199,107,0.06)', hexA(C.gold, 0.75), 1));
          ctx.restore();
        }
        // flying cells
        if (t > tT) {
          order.forEach((target, k) => {
            const src = sources[k]; const d = k * 0.05;
            const p = S.e(tT + d, tT + d + 0.9); if (p <= 0) return;
            const c = cellsC[target];
            const x = lerp(src[0][0], c[0], p), y = lerp(src[0][1], c[1], p) - Math.sin(p * PI) * 60;
            cell(ctx, x, y, -cAng * p, u - 4, hexA(src[1], 0.55), src[1], 1);
            if (p > 0.98) halo(ctx, c[0], c[1], 40, src[1], 0.25 * (1 - S.p(tT + d + 0.9, tT + d + 1.4)));
          });
        }
        // triangle
        const tp = S.e(L[1].s, L[1].s + 1.0);
        glowStroke(ctx, cx => polyPartial(cx, [P0, P1, P2], tp, true), C.white, 3, 10, 1);
        ctx.save(); ctx.globalAlpha *= tp; ctx.strokeStyle = C.white; ctx.lineWidth = 1.5; ctx.strokeRect(P0[0], P0[1] - 18, 18, 18); ctx.restore();
        const la = S.o(L[1].s + 0.6, L[1].s + 1.2);
        mathLabel(ctx, 'a', '', P0[0] + 22, (P0[1] + P2[1]) / 2, 40, C.cyan, la * (1 - pa));
        mathLabel(ctx, 'b', '', (P0[0] + P1[0]) / 2, P0[1] - 26, 40, C.rose, la * (1 - pb));
        mathLabel(ctx, 'c', '', (P1[0] + P2[0]) / 2 - 26, (P1[1] + P2[1]) / 2 + 30, 40, C.gold2, la * (1 - pc));
        if (pa > 0.6) mathLabel(ctx, 'a', '2', P0[0] - 1.5 * u, P2[1] + 1.5 * u, 54, C.cyan, S.o(tA + 0.5, tA + 1.0) * (1 - S.e(tT, tT + 0.4)), 12);
        if (pb > 0.6) mathLabel(ctx, 'b', '2', P0[0] + 2 * u, P0[1] + 2 * u, 54, C.rose, S.o(tB + 0.5, tB + 1.0) * (1 - S.e(tT, tT + 0.4)), 12);
        if (pc > 0.6) { const cc = cellsC[12]; mathLabel(ctx, 'c', '2', cc[0], cc[1], 60, C.gold2, S.o(tC + 0.5, tC + 1.0), 14); }
        ctx.restore();
        const fe = S.w(1, 'equals') - 0.2;
        tex('pyth', 1470, 400, { alpha: S.o(fe, fe + 0.6) * a1, scale: 1 });
        const tf = S.w(1, 'forever');
        const af = S.o(tf - 0.2, tf + 0.5) * a1;
        if (af > 0) {
          text(ctx, 'true forever, everywhere', 1470, 500, { size: 32, italic: true, color: '#dfe7ff', alpha: af, ls: 1 });
          text(ctx, '永远成立 · 处处成立', 1470, 548, { size: 24, font: F.zhSerif, color: C.gold2, alpha: af * 0.9, ls: 3 });
        }
      }
      // ------------------------------------------------ L2: Euclid
      const a2 = S.e(L[2].s - 0.3, L[2].s + 0.4) * (1 - S.e(L[3].s - 0.5, L[3].s + 0.2));
      if (a2 > 0) {
        ctx.save(); ctx.globalAlpha = a2;
        text(ctx, 'ΣΤΟΙΧΕΙΑ', 150, 300, { size: 30, weight: 600, color: C.gold, align: 'left', ls: 10 });
        text(ctx, 'Euclid’s Elements · 欧几里得《几何原本》', 150, 340, { size: 22, font: F.sans, weight: 300, color: 'rgba(220,228,255,0.7)', align: 'left', ls: 1 });
        posts.forEach((p, k) => {
          const at = L[2].s + 0.3 + k * 0.62;
          const a = S.o(at, at + 0.5), dx = 20 * (1 - a);
          const y = 410 + k * 88;
          text(ctx, p[0], 150 + dx, y, { size: 30, weight: 600, color: C.gold2, align: 'left', alpha: a });
          text(ctx, p[1], 215 + dx, y, { size: 31, weight: 500, color: C.white, align: 'left', alpha: a });
          text(ctx, p[2], 215 + dx, y + 34, { size: 20, font: F.zhSans, weight: 400, color: 'rgba(242,220,166,0.8)', align: 'left', alpha: a, ls: 1 });
        });
        const s = L[2].s;
        const pAB = S.e(s + 0.2, s + 0.8), pCA = S.e(s + 0.8, s + 1.9), pCB = S.e(s + 1.5, s + 2.6), pTr = S.e(s + 2.7, s + 3.6), pF = S.e(s + 3.5, s + 4.2);
        glowStroke(ctx, cx => cx.arc(A[0], A[1], 240, PI, PI + pCA * TAU), '#9fc3ff', 1.4, 6, 0.8);
        glowStroke(ctx, cx => cx.arc(B[0], B[1], 240, 0, -pCB * TAU, true), '#9fc3ff', 1.4, 6, 0.8);
        if (pF > 0) { ctx.save(); ctx.globalAlpha *= pF * 0.22; ctx.fillStyle = C.gold; ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...B); ctx.lineTo(...Cc); ctx.closePath(); ctx.fill(); ctx.restore(); }
        glowStroke(ctx, cx => partialLine(cx, A[0], A[1], B[0], B[1], pAB), C.white, 2.5, 8, 1);
        glowStroke(ctx, cx => { partialLine(cx, A[0], A[1], Cc[0], Cc[1], pTr); partialLine(cx, B[0], B[1], Cc[0], Cc[1], pTr); }, C.gold2, 2.5, 10, 1);
        dot(ctx, A[0], A[1], 5, C.white, 8, pAB); dot(ctx, B[0], B[1], 5, C.white, 8, pAB);
        dot(ctx, Cc[0], Cc[1], 6, C.gold2, 14, S.o(s + 2.4, s + 2.7));
        mathLabel(ctx, 'A', '', A[0] - 26, A[1] + 22, 34, C.white, pAB);
        mathLabel(ctx, 'B', '', B[0] + 26, B[1] + 22, 34, C.white, pAB);
        mathLabel(ctx, 'C', '', Cc[0], Cc[1] - 30, 34, C.gold2, S.o(s + 2.4, s + 2.8));
        const tp = S.w(2, 'proof') - 0.1;
        const aq = S.o(tp, tp + 0.5);
        if (aq > 0) {
          text(ctx, 'Q.E.D.  ∎', 1370, 335, { size: 40, weight: 600, color: C.gold2, alpha: aq, glow: 18, ls: 6 });
        }
        ctx.restore();
      }
      // ------------------------------------------------ L3: Archimedes
      const a3 = S.e(L[3].s - 0.3, L[3].s + 0.4);
      if (a3 > 0) {
        ctx.save(); ctx.globalAlpha = a3;
        const cx = 1250, cy = 540, r = 250;
        const ns = [6, 12, 24, 48, 96];
        const s = L[3].s + 0.4, step = 0.72;
        const idx = clamp(Math.floor((t - s) / step), 0, 4);
        const n = ns[idx];
        const fl = Math.exp(-Math.max(0, t - (s + idx * step)) * 5);
        const poly = (rad) => { const pts = []; for (let k = 0; k < n; k++) { const a = -PI / 2 + k * TAU / n; pts.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]); } return pts; };
        const inner = poly(r), outer = poly(r / Math.cos(PI / n));
        // gap shading
        ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.beginPath(); outer.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath();
        inner.slice().reverse().forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.fill('evenodd'); ctx.restore();
        glowStroke(ctx, c => c.arc(cx, cy, r, 0, TAU), C.gold2, 2.5, 14, 1);
        glowStroke(ctx, c => polyPartial(c, inner, 1, true), C.cyan, 1.8, 8 + fl * 20, 1);
        glowStroke(ctx, c => polyPartial(c, outer, 1, true), C.rose, 1.8, 8 + fl * 20, 1);
        text(ctx, 'π', cx, cy, { size: 120, font: F.math, italic: true, color: C.gold2, alpha: 0.9, glow: 24 });
        // readout
        const lo = n * Math.sin(PI / n), hi = n * Math.tan(PI / n);
        text(ctx, `n = ${n}`, 560, 420, { size: 76, font: F.num, color: C.white, alpha: 1, glow: fl * 20 });
        text(ctx, 'sides  ·  边数', 560, 485, { size: 22, font: F.sans, weight: 300, color: 'rgba(220,228,255,0.6)', ls: 3 });
        ctx.save(); ctx.font = `400 42px ${F.num}`; ctx.textBaseline = 'middle';
        const s1 = lo.toFixed(5), s2 = hi.toFixed(5);
        const wl = ctx.measureText(s1 + '  <  ').width, wp = ctx.measureText('π').width;
        const x0 = 560 - (ctx.measureText(s1 + '  <  π  <  ' + s2).width) / 2;
        ctx.fillStyle = C.cyan; ctx.fillText(s1, x0, 580);
        ctx.fillStyle = C.white; ctx.fillText('  <  ', x0 + ctx.measureText(s1).width, 580);
        ctx.fillStyle = C.gold2; ctx.font = `italic 42px ${F.math}`; ctx.fillText('π', x0 + wl, 580);
        ctx.font = `400 42px ${F.num}`; ctx.fillStyle = C.white; ctx.fillText('  <  ', x0 + wl + wp, 580);
        ctx.fillStyle = C.rose; ctx.fillText(s2, x0 + wl + wp + ctx.measureText('  <  ').width, 580);
        ctx.restore();
        ctx.restore();
        const tn = S.w(3, 'ninety') + 0.3;
        tex('arch', 560, 700, { alpha: S.o(tn, tn + 0.7) * a3 });
      }
    },
  };
})();

// ============================================================================ EAST
SCENES.east = (() => {
  const digits = [3, 1, 4, 1, 5, 9, 2, 6];
  const rodsLayout = [];
  const cellW = 74, x0 = 1312 - (digits.length * cellW) / 2 + cellW / 2, y0 = 430;
  digits.forEach((d, k) => {
    const cx = x0 + k * cellW; const zong = k % 2 === 0; const rods = [];
    const five = d >= 6, n = five ? d - 5 : d;
    if (zong) {
      if (five) { rods.push([cx, y0 - 34, 50, 9]); for (let i = 0; i < n; i++) rods.push([cx + (i - (n - 1) / 2) * 13, y0 + 12, 9, 56]); }
      else for (let i = 0; i < n; i++) rods.push([cx + (i - (n - 1) / 2) * 13, y0, 9, 76]);
    } else {
      if (five) { rods.push([cx, y0 - 26, 9, 44]); for (let i = 0; i < n; i++) rods.push([cx, y0 + 12 + i * 14, 54, 9]); }
      else for (let i = 0; i < n; i++) rods.push([cx, y0 - (n - 1) * 7 + i * 14, 58, 9]);
    }
    rodsLayout.push(rods);
  });
  const ring = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  return {
    draw(ctx, S) {
      const t = S.t, L = S.L;
      // ------------------------------------------------ L0: Zu Chongzhi
      const a0 = S.e(0.0, 0.8) * (1 - S.e(L[1].s - 0.5, L[1].s + 0.2));
      if (a0 > 0) {
        ctx.save(); ctx.globalAlpha = a0;
        const cx = 520, cy = 540, r = 230;
        const prog = S.p(L[0].s + 0.2, L[0].e - 0.5);
        const k = Math.min(12, Math.floor(prog * 13));
        const n = 6 * Math.pow(2, k);
        const nDraw = Math.min(n, 768);
        glowStroke(ctx, c => c.arc(cx, cy, r, 0, TAU), C.gold2, 2, 12, 0.9);
        const pts = []; for (let i = 0; i < nDraw; i++) { const a = -PI / 2 + i * TAU / nDraw; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
        ctx.save(); ctx.globalAlpha *= 0.12; ctx.fillStyle = C.cyan; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.fill(); ctx.restore();
        if (n <= 96) { ctx.save(); ctx.globalAlpha *= 0.4; ctx.strokeStyle = C.cyan; ctx.lineWidth = 1; ctx.beginPath(); pts.forEach(p => { ctx.moveTo(cx, cy); ctx.lineTo(...p); }); ctx.stroke(); ctx.restore(); }
        glowStroke(ctx, c => polyPartial(c, pts, 1, true), C.cyan, 1.6, 8, 1);
        text(ctx, `n = ${n.toLocaleString('en-US')}`, cx, cy + r + 70, { size: 42, font: F.num, color: C.white });
        text(ctx, '割圆术 · cutting the circle', cx, cy + r + 116, { size: 22, font: F.zhSans, color: 'rgba(242,220,166,0.85)', ls: 2 });
        ctx.restore();
        // rods
        const tR = S.w(0, 'pinned') - 0.4;
        let ri = 0;
        ctx.save(); ctx.globalAlpha = a0;
        rodsLayout.forEach((rods, k) => {
          rods.forEach(rd => {
            const at = tR + ri * 0.055; ri++;
            const p = S.o(at, at + 0.35); if (p <= 0) return;
            ctx.save(); ctx.globalAlpha *= p; ctx.translate(rd[0], rd[1] - 30 * (1 - p));
            const g = ctx.createLinearGradient(-rd[2] / 2, 0, rd[2] / 2, 0);
            g.addColorStop(0, '#f6ead0'); g.addColorStop(1, '#c4a676');
            ctx.fillStyle = g; ctx.shadowColor = 'rgba(255,220,150,0.5)'; ctx.shadowBlur = 10;
            ctx.beginPath(); ctx.roundRect(-rd[2] / 2, -rd[3] / 2, rd[2], rd[3], 4); ctx.fill();
            ctx.restore();
          });
          if (k === 0) dot(ctx, x0 + cellW / 2, y0 + 46, 4, C.gold2, 8, S.o(tR + 0.3, tR + 0.6));
        });
        ctx.restore();
        const tS = S.w(0, 'seven') - 0.2;
        const ab = S.o(tS, tS + 0.6) * a0;
        if (ab > 0) {
          ctx.save(); ctx.globalAlpha = ab; ctx.font = `500 50px ${F.serif}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
          const parts = [['3.1415926', C.gold2, F.num, ''], ['  <  ', C.white, F.num, ''], ['π', C.gold2, F.math, 'italic '], ['  <  ', C.white, F.num, ''], ['3.1415927', C.gold2, F.num, '']];
          let wsum = 0; parts.forEach(p => { ctx.font = `${p[3]}400 46px ${p[2]}`; wsum += ctx.measureText(p[0]).width; });
          let x = 1312 - wsum / 2;
          parts.forEach(p => { ctx.font = `${p[3]}400 46px ${p[2]}`; ctx.fillStyle = p[1]; ctx.shadowColor = p[1]; ctx.shadowBlur = p[1] === C.gold2 ? 10 : 0; ctx.fillText(p[0], x, 590); x += ctx.measureText(p[0]).width; });
          ctx.restore();
        }
        const tRec = S.w(0, 'record') - 0.2;
        const ar = S.o(tRec, tRec + 0.6) * a0;
        tex('zu', 1312, 720, { alpha: ar });
        if (ar > 0) text(ctx, '密率  Milü', 1312, 650, { size: 26, font: F.zhSerif, weight: 500, color: C.gold, alpha: ar, ls: 4 });
      }
      // ------------------------------------------------ L1: zero
      const a1 = S.e(L[1].s - 0.3, L[1].s + 0.4) * (1 - S.e(L[2].s - 0.5, L[2].s + 0.2));
      if (a1 > 0) {
        ctx.save(); ctx.globalAlpha = a1;
        const tN = S.w(1, 'nothing'), tZ = S.w(1, 'zero');
        const cx = 820, cy = 520;
        ring.forEach((d, k) => {
          const a = -PI / 2 + (k + 1) / 10 * TAU + t * 0.05;
          const at = L[1].s + 0.1 + k * 0.12;
          const p = S.o(at, at + 0.5);
          const push = S.e(tZ + 0.2, tZ + 1.4);
          const rr = 300 + 30 * (1 - p) + 60 * push;
          text(ctx, String(d), cx + rr * Math.cos(a), cy + rr * Math.sin(a), { size: 60, font: F.num, color: '#dfe7ff', alpha: p * (1 - 0.6 * push), glow: 8 });
        });
        // the empty slot
        const slotA = -PI / 2 + t * 0.05;
        const ps = S.fade(tN - 0.3, tZ - 0.2, 0.4);
        if (ps > 0) { ctx.save(); ctx.globalAlpha *= ps * (0.6 + 0.4 * Math.sin(t * 8)); ctx.setLineDash([4, 6]); ctx.strokeStyle = C.gold; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx + 300 * Math.cos(slotA), cy + 300 * Math.sin(slotA), 30, 0, TAU); ctx.stroke(); ctx.restore(); }
        // dot -> zero
        const pd = S.o(tN - 0.2, tN + 0.3);
        const pz = S.e(tZ - 0.25, tZ + 0.6);
        if (pd > 0) {
          const burst = Math.exp(-Math.max(0, t - tZ) * 2.5) * sstep(tZ - 0.25, tZ, t);
          halo(ctx, cx, cy, 260 + 200 * burst, '#ffd27a', 0.25 + 0.6 * burst);
          if (pz <= 0) dot(ctx, cx, cy, 7, C.gold2, 20, pd);
          else {
            glowStroke(ctx, c => c.ellipse(cx, cy, lerp(6, 78, eout(pz)), lerp(6, 104, eout(pz)), 0, -PI / 2, -PI / 2 + TAU * clamp(pz * 1.2)), C.gold2, lerp(4, 15, pz), 30, 1);
            // rays
            if (burst > 0.01) { ctx.save(); ctx.globalAlpha *= burst; ctx.strokeStyle = C.gold2; ctx.lineWidth = 2; ctx.beginPath(); for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; const r1 = 130 + (1 - burst) * 200, r2 = r1 + 60 + 80 * burst; ctx.moveTo(cx + r1 * Math.cos(a), cy + r1 * Math.sin(a)); ctx.lineTo(cx + r2 * Math.cos(a), cy + r2 * Math.sin(a)); } ctx.stroke(); ctx.restore(); }
          }
        }
        ctx.restore();
        const tI = S.w(1, 'idea') - 0.1;
        const ai = S.o(tI, tI + 0.6) * a1;
        tex('brahma', 1490, 500, { alpha: ai });
        if (ai > 0) {
          text(ctx, 'Brahmagupta · Brāhmasphuṭasiddhānta', 1490, 590, { size: 22, font: F.sans, weight: 300, color: 'rgba(220,228,255,0.7)', alpha: ai, ls: 1 });
          text(ctx, '婆罗摩笈多 ·《婆罗摩修正体系》', 1490, 628, { size: 20, font: F.zhSans, color: 'rgba(242,220,166,0.8)', alpha: ai, ls: 1 });
        }
        const az = S.o(tZ + 0.2, tZ + 0.8) * a1;
        if (az > 0) text(ctx, 'ZERO  ·  零', cx, cy + 190, { size: 30, font: F.sans, weight: 600, color: C.gold2, alpha: az, ls: 10 });
      }
      // ------------------------------------------------ L2: al-Khwarizmi, completing the square
      const a2 = S.e(L[2].s - 0.3, L[2].s + 0.4);
      if (a2 > 0) {
        ctx.save(); ctx.globalAlpha = a2;
        text(ctx, 'الجبر', 1330, 236, { size: 110, font: '"Segoe UI", "Arial", serif', color: C.gold, alpha: 0.28 });
        const U = 50, ox = 400, oy = 300, X = 3 * U, F5 = 5 * U;
        const s = L[2].s;
        const tW = S.w(2, 'wrote'), tJ = S.w(2, 'aljabr'), tG = S.w(2, 'giving'), tA = S.w(2, 'algebra'), tAl = S.w(2, 'algorithm');
        const pSq = S.e(s, s + 0.6), pR = S.e(tW - 0.2, tW + 0.6), pC = S.e(tJ - 0.2, tJ + 0.5), pF = S.e(tG - 0.1, tG + 0.6);
        const box = (x, y, w, h, fill, stroke, p, dash) => {
          if (p <= 0) return;
          ctx.save(); ctx.globalAlpha *= p; ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
          if (dash) ctx.setLineDash([8, 6]);
          ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.shadowColor = stroke; ctx.shadowBlur = 8; ctx.strokeRect(x, y, w, h); ctx.restore();
        };
        box(ox, oy, X, X, hexA(C.cyan, 0.22), C.cyan, pSq);
        box(ox + X, oy, F5 * pR, X, hexA(C.rose, 0.2), C.rose, pR);
        box(ox, oy + X, X, F5 * pR, hexA(C.rose, 0.2), C.rose, pR);
        box(ox + X, oy + X, F5, F5, hexA(C.gold, 0.28 * pF), C.gold, pC, pF < 0.5);
        mathLabel(ctx, 'x', '2', ox + X / 2, oy + X / 2, 44, C.cyan, pSq);
        mathLabel(ctx, '5x', '', ox + X + F5 / 2, oy + X / 2, 40, C.rose, pR);
        mathLabel(ctx, '5x', '', ox + X / 2, oy + X + F5 / 2, 40, C.rose, pR);
        text(ctx, '25', ox + X + F5 / 2, oy + X + F5 / 2, { size: 44, font: F.num, color: C.gold2, alpha: pC, glow: 10 * pF });
        mathLabel(ctx, 'x', '', ox + X / 2, oy - 24, 32, '#dfe7ff', pSq);
        mathLabel(ctx, 'x', '', ox - 22, oy + X / 2, 32, '#dfe7ff', pSq);
        text(ctx, '5', ox + X + F5 / 2, oy - 24, { size: 30, font: F.num, color: '#dfe7ff', alpha: pR });
        text(ctx, '5', ox - 22, oy + X + F5 / 2, { size: 30, font: F.num, color: '#dfe7ff', alpha: pR });
        if (pF > 0) { glowStroke(ctx, c => c.rect(ox - 6, oy - 6, X + F5 + 12, X + F5 + 12), C.gold2, 1.5, 14, pF * 0.8); text(ctx, 'x + 5 = 8', ox + (X + F5) / 2, oy + X + F5 + 52, { size: 32, font: F.mathR, italic: true, color: C.gold2, alpha: pF }); }
        ctx.restore();
        const eqs = [['khw1', s - 0.1], ['khw2', tJ - 0.1], ['khw3', tG], ['khw4', tA - 0.1]];
        eqs.forEach(([id, at], k) => {
          const a = S.o(at, at + 0.5);
          const next = eqs[k + 1] ? S.e(eqs[k + 1][1], eqs[k + 1][1] + 0.5) : 0;
          tex(id, 1330, 380 + k * 92, { alpha: a * a2 * (1 - 0.55 * next), reveal: a });
        });
        const aAl = S.o(tAl - 0.4, tAl + 0.3) * a2;
        if (aAl > 0) {
          text(ctx, 'al-Khwārizmī  →  Algoritmi  →  algorithm', 1330, 790, { size: 34, italic: true, color: '#e9eefc', alpha: aAl, ls: 1 });
          text(ctx, '花拉子米  →  算法', 1330, 836, { size: 24, font: F.zhSerif, color: C.gold2, alpha: aAl, ls: 4 });
        }
      }
    },
  };
})();
