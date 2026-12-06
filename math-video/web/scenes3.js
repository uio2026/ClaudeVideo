/* Scenes 3: logic, frontiers, world, outro, end card */
'use strict';
const MONO = 'Consolas, "Cascadia Mono", monospace';

// ============================================================================ LOGIC (Gödel, Turing, Lorenz, Mandelbrot)
SCENES.logic = (() => {
  const rnd = mulberry(1931);
  const RAIN = '∀∃¬∧∨→↔⊢=+×0S()xyz';
  const cols = []; for (let x = 30; x < W; x += 58) cols.push({ x, sp: 30 + rnd() * 50, off: rnd() * 2000, seed: Math.floor(rnd() * 1000) });
  const theorems = []; for (let i = 0; i < 70; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * 165; theorems.push([900 + Math.cos(a) * r, 540 + Math.sin(a) * r, rnd()]); }
  // Turing machine: binary increment
  const tape0 = '0010110111000000000000000'.split('').map(Number);
  const steps = [];
  (function sim() {
    const tp = tape0.slice(); let head = 9, state = 'inc';
    const LSB = 9;
    steps.push({ tape: tp.slice(), head, state });
    for (let i = 0; i < 80; i++) {
      if (state === 'inc') { if (tp[head] === 1) { tp[head] = 0; head--; } else { tp[head] = 1; state = 'ret'; head++; } }
      else { if (head < LSB) head++; else { state = 'inc'; } }
      steps.push({ tape: tp.slice(), head, state });
    }
  })();
  // chip traces
  const traces = [];
  for (let i = 0; i < 28; i++) {
    const side = i % 4, k = Math.floor(i / 4);
    let x = 960, y = 520; const pts = [];
    const off = (k - 3) * 28;
    if (side === 0) { x = 960 + off; y = 410; } else if (side === 1) { x = 1070; y = 520 + off; } else if (side === 2) { x = 960 + off; y = 630; } else { x = 850; y = 520 + off; }
    pts.push([x, y]);
    const dir = [[0, -1], [1, 0], [0, 1], [-1, 0]][side];
    let len = 40 + rnd() * 80;
    for (let s = 0; s < 4; s++) {
      x += dir[0] * len; y += dir[1] * len; pts.push([x, y]);
      const turn = rnd() < 0.5 ? 1 : -1;
      const d2 = [dir[1] * turn, -dir[0] * turn];
      const l2 = 20 + rnd() * 60; x += d2[0] * l2; y += d2[1] * l2; pts.push([x, y]);
      len = 60 + rnd() * 160;
    }
    traces.push(pts);
  }
  // Lorenz
  function lorenz(x0) {
    const out = []; let [x, y, z] = x0; const s = 10, r = 28, b = 8 / 3, dt = 0.004;
    const fn = (x, y, z) => [s * (y - x), x * (r - z) - y, x * y - b * z];
    for (let i = 0; i < 6500; i++) {
      const k1 = fn(x, y, z), k2 = fn(x + k1[0] * dt / 2, y + k1[1] * dt / 2, z + k1[2] * dt / 2), k3 = fn(x + k2[0] * dt / 2, y + k2[1] * dt / 2, z + k2[2] * dt / 2), k4 = fn(x + k3[0] * dt, y + k3[1] * dt, z + k3[2] * dt);
      x += dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); y += dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); z += dt / 6 * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
      out.push([x, y, z]);
    }
    return out;
  }
  const LA = lorenz([1, 1, 1]), LB = lorenz([1.00001, 1, 1]);
  // Mandelbrot reference
  const TX = -0.743643887037158704752191506114774, TY = 0.131825904205311970493132056385139;
  let refBuilt = false;
  return {
    draw(ctx, S) {
      const t = S.t, L = S.L;
      // ------------------------------------------------ L0: Gödel
      const a0 = S.e(0.0, 0.8) * (1 - S.e(L[1].s - 0.6, L[1].s + 0.1));
      if (a0 > 0) {
        ctx.save(); ctx.globalAlpha = a0 * 0.16; ctx.fillStyle = '#9fc3ff'; ctx.font = `24px ${F.mathR}`; ctx.textAlign = 'center';
        cols.forEach(c => { const y0 = (c.off + t * c.sp) % 1200 - 100; for (let k = 0; k < 14; k++) { const y = y0 - k * 34; if (y < -30 || y > H) continue; ctx.globalAlpha = a0 * 0.16 * (1 - k / 14); ctx.fillText(RAIN[(c.seed + k * 7 + Math.floor(t * 2)) % RAIN.length], c.x, y); } });
        ctx.restore();
        const tSys = S.w(0, 'system') - 0.2, tAx = S.w(0, 'axioms'), tTr = S.w(0, 'truths') - 0.3, tCan = S.w(0, 'cannot') - 0.1;
        const pIn = S.e(tSys, tSys + 0.8), pOut = S.e(tTr - 0.6, tTr + 0.4);
        if (pOut > 0) {
          ctx.save(); ctx.globalAlpha = a0 * pOut * 0.12; ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(960, 520, 300, 0, TAU); ctx.fill(); ctx.restore();
          glowStroke(ctx, c => c.arc(960, 520, 300, -PI / 2, -PI / 2 + TAU * pOut), C.gold2, 2.2, 14, a0);
          text(ctx, 'TRUE  ·  真', 960, 190, { size: 26, font: F.sans, weight: 600, color: C.gold2, alpha: a0 * pOut, ls: 6 });
        }
        if (pIn > 0) {
          ctx.save(); ctx.globalAlpha = a0 * pIn * 0.14; ctx.fillStyle = C.cyan; ctx.beginPath(); ctx.arc(900, 540, 190, 0, TAU); ctx.fill(); ctx.restore();
          glowStroke(ctx, c => c.arc(900, 540, 190, -PI / 2, -PI / 2 + TAU * pIn), C.cyan, 2.2, 12, a0);
          text(ctx, 'PROVABLE · 可证', 900, 760, { size: 22, font: F.sans, weight: 600, color: C.cyan, alpha: a0 * pIn, ls: 4 });
          text(ctx, 'axioms', 900, 540, { size: 30, italic: true, color: C.white, alpha: a0 * S.o(tAx - 0.3, tAx + 0.3) });
          theorems.forEach((p, i) => { const at = tAx + p[2] * 2.2; const a = S.o(at, at + 0.3); if (a > 0) dot(ctx, p[0], p[1], 2.5, C.cyan, 6, a0 * a * 0.9); });
        }
        const pG = S.o(tCan - 0.2, tCan + 0.4);
        if (pG > 0) {
          const gx = 1160, gy = 400;
          halo(ctx, gx, gy, 90, '#ff7aa8', 0.6 * a0 * pG * (0.8 + 0.2 * Math.sin(t * 6)));
          dot(ctx, gx, gy, 9, C.rose, 20, a0 * pG);
          text(ctx, 'G', gx + 34, gy - 6, { size: 40, font: F.math, italic: true, color: C.rose, alpha: a0 * pG, glow: 12 });
        }
        const st = '“This statement cannot be proved.”';
        const nch = Math.floor(st.length * S.p(tTr, tTr + 1.6));
        if (nch > 0) {
          text(ctx, 'G :  ' + st.slice(0, nch), 1220, 880 - 40, { size: 32, italic: true, color: '#ffd3e2', alpha: a0, align: 'center' });
          text(ctx, '“本命题不可被证明。”', 1220, 880, { size: 22, font: F.zhSerif, color: 'rgba(255,211,226,0.75)', alpha: a0 * S.o(tTr + 1.2, tTr + 1.8), ls: 2 });
        }
      }
      // ------------------------------------------------ L1: Turing machine -> computer
      const a1 = S.e(L[1].s - 0.5, L[1].s + 0.3) * (1 - S.e(L[2].s - 0.6, L[2].s + 0.1));
      if (a1 > 0) {
        const tB = S.w(1, 'blueprint') - 0.4;
        const zoom = S.e(tB, tB + 1.4);
        const stepDur = 0.17;
        const st = clamp((t - L[1].s - 0.4) / stepDur, 0, steps.length - 1.001);
        const si = Math.floor(st), sf = st - si;
        const cur = steps[si], nxt = steps[Math.min(si + 1, steps.length - 1)];
        const cw = 84;
        ctx.save(); ctx.globalAlpha = a1;
        ctx.translate(960, 520); ctx.scale(lerp(1, 0.22, zoom), lerp(1, 0.22, zoom)); ctx.translate(-960, -520);
        const tapeX = i => 960 + (i - 9) * cw;
        // tape
        for (let i = 0; i < tape0.length; i++) {
          const x = tapeX(i) - cw / 2;
          ctx.strokeStyle = 'rgba(200,215,255,0.45)'; ctx.lineWidth = 1.5; ctx.fillStyle = 'rgba(20,30,60,0.6)';
          ctx.fillRect(x, 470, cw, 100); ctx.strokeRect(x, 470, cw, 100);
          const v = cur.tape[i];
          const changed = i === cur.head && nxt.tape[i] !== cur.tape[i] && sf > 0.5;
          text(ctx, String(changed ? nxt.tape[i] : v), tapeX(i), 522, { size: 52, font: MONO, color: changed ? C.gold2 : (v ? C.white : 'rgba(200,215,255,0.45)'), glow: changed ? 14 : 0 });
        }
        // head
        const hx = lerp(tapeX(cur.head), tapeX(nxt.head), eio(sf));
        ctx.fillStyle = C.gold; ctx.shadowColor = C.gold; ctx.shadowBlur = 16;
        ctx.beginPath(); ctx.moveTo(hx, 462); ctx.lineTo(hx - 16, 432); ctx.lineTo(hx + 16, 432); ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.strokeRect(hx - 70, 360, 140, 66);
        text(ctx, cur.state === 'inc' ? 'q₀ : add 1' : 'q₁ : return', hx, 393, { size: 24, font: F.sans, weight: 500, color: C.gold2 });
        ctx.restore();
        const ta = S.o(L[1].s + 0.6, L[1].s + 1.2) * a1 * (1 - zoom);
        if (ta > 0) {
          text(ctx, 'δ(q₀, 1) = (q₀, 0, ←)', 960, 680, { size: 30, font: F.mathR, color: '#dfe7ff', alpha: ta });
          text(ctx, 'δ(q₀, 0) = (q₁, 1, →)', 960, 724, { size: 30, font: F.mathR, color: '#dfe7ff', alpha: ta });
          text(ctx, 'a universal machine of symbols and rules  ·  符号与规则构成的通用机器', 960, 790, { size: 22, font: F.sans, weight: 300, color: 'rgba(220,228,255,0.65)', alpha: ta, ls: 1 });
        }
        if (zoom > 0) {
          ctx.save(); ctx.globalAlpha = a1 * zoom;
          ctx.beginPath(); ctx.rect(0, 160, W, 720); ctx.clip();
          traces.forEach((pts, i) => {
            const p = S.e(tB + 0.2 + (i % 7) * 0.05, tB + 1.4 + (i % 7) * 0.05);
            glowStroke(ctx, c => polyPartial(c, pts, p), i % 3 ? '#5fb8ff' : C.gold, 1.6, 8, 0.8);
            if (p >= 1) { const u = ((t * 0.5 + i * 0.137) % 1); const n = pts.length - 1; const k = Math.floor(u * n), f = u * n - k; const q = [lerp(pts[k][0], pts[k + 1][0], f), lerp(pts[k][1], pts[k + 1][1], f)]; dot(ctx, q[0], q[1], 3.5, '#ffffff', 12, 1); }
          });
          ctx.fillStyle = 'rgba(15,22,45,0.95)'; ctx.strokeStyle = C.gold; ctx.lineWidth = 2.5; ctx.shadowColor = C.gold; ctx.shadowBlur = 20;
          ctx.beginPath(); ctx.roundRect(850, 410, 220, 220, 14); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
          ctx.restore();
          // tiny tape inside chip
          text(ctx, 'CPU', 960, 600, { size: 22, font: F.sans, weight: 600, color: C.gold2, alpha: a1 * zoom, ls: 6 });
        }
      }
      // ------------------------------------------------ L2: Lorenz attractor
      const a2 = S.e(L[2].s - 0.6, L[2].s + 0.2) * (1 - S.e(L[3].s - 0.6, L[3].s + 0.3));
      if (a2 > 0) {
        const prog = clamp((t - (L[2].s - 0.4)) / (L[3].s - L[2].s + 0.2));
        const n = Math.floor(lerp(200, LA.length - 1, eio(prog * 0.85 + 0.15 * prog)));
        const yaw = 0.6 + t * 0.12;
        const P = q => { let p = [q[0] * 13, -(q[2] - 25) * 13, q[1] * 13]; p = rotY(p, yaw); return proj(p, 1160, 500, 1600); };
        const drawTrail = (arr, col, hw) => {
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = hw; ctx.lineJoin = 'round';
          const chunk = 250;
          for (let s = 0; s < n; s += chunk) {
            const e = Math.min(n, s + chunk + 1);
            const age = (n - e) / n;
            ctx.strokeStyle = col; ctx.globalAlpha = a2 * (0.15 + 0.75 * (1 - age) * (1 - age));
            ctx.beginPath(); for (let i = s; i < e; i++) { const p = P(arr[i]); i === s ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]); } ctx.stroke();
          }
          ctx.restore();
          const h = P(arr[n]); dot(ctx, h[0], h[1], 6, col, 20, a2);
          return h;
        };
        const hA = drawTrail(LA, C.cyan, 1.4), hB = drawTrail(LB, C.rose, 1.4);
        tex('lorenz', 380, 470, { alpha: S.o(L[2].s, L[2].s + 0.7) * a2 });
        const ab = S.o(S.w(2, 'butterfly') - 0.3, S.w(2, 'butterfly') + 0.4) * a2;
        if (ab > 0) {
          const d = Math.hypot(LA[n][0] - LB[n][0], LA[n][1] - LB[n][1], LA[n][2] - LB[n][2]);
          text(ctx, 'start apart by  0.00001', 380, 650, { size: 26, font: F.sans, weight: 300, color: '#dfe7ff', alpha: ab });
          text(ctx, `now apart by  ${d < 0.001 ? d.toExponential(1) : d.toFixed(2)}`, 380, 692, { size: 26, font: F.sans, weight: 500, color: d > 1 ? C.rose : '#dfe7ff', alpha: ab });
          text(ctx, '初始相差十万分之一', 380, 740, { size: 22, font: F.zhSans, color: C.gold2, alpha: ab, ls: 2 });
        }
      }
      // ------------------------------------------------ L3: Mandelbrot deep zoom
      const a3 = S.e(L[3].s - 0.6, L[3].s + 0.4);
      if (a3 > 0 && GL) {
        if (!refBuilt) { GL.buildRef(TX, TY, 6000); refBuilt = true; }
        const z0 = L[3].s - 0.6, z1 = S.dur;
        const u = clamp((t - z0) / (z1 - z0));
        const ue = u < 0.12 ? 0 : eio((u - 0.12) / 0.88) * 0.25 + ((u - 0.12) / 0.88) * 0.75;
        const w0 = 3.6, logZ = 5.2 * ue;
        const width = w0 * Math.pow(10, -logZ);
        const k = width / w0;
        const cx = TX + (-0.62 - TX) * k, cy = TY + (0 - TY) * k;
        const maxIter = Math.floor(300 + 520 * logZ);
        const cv = GL.mandel(cx - TX, cy - TY, width / W, maxIter, 0.12 + t * 0.03, 1);
        ctx.save(); ctx.globalAlpha = a3; ctx.drawImage(cv, 0, 0); ctx.restore();
        // legibility gradient at top
        const g = ctx.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save(); ctx.globalAlpha = a3; ctx.fillStyle = g; ctx.fillRect(0, 0, W, 260); ctx.restore();
        tex('mandel', 960, 160, { alpha: S.o(S.w(3, 'formula') - 0.3, S.w(3, 'formula') + 0.4) * a3 });
        const mag = Math.pow(10, logZ);
        text(ctx, `zoom ×${mag < 10 ? mag.toFixed(1) : Math.round(mag).toLocaleString('en-US')}`, 1830, 1000 - 40, { size: 22, font: F.sans, weight: 500, color: 'rgba(255,255,255,0.75)', align: 'right', alpha: a3 * S.o(L[3].s, L[3].s + 0.6), ls: 2 });
      }
    },
  };
})();

// ============================================================================ FRONTIERS (Fermat, Poincaré, Riemann)
SCENES.frontiers = (() => {
  // zeta on the critical line via Euler-Maclaurin
  const B2k = [1 / 6, -1 / 30, 1 / 42, -1 / 30, 5 / 66, -691 / 2730, 7 / 6, -3617 / 510];
  const fact = n => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };
  const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const cdiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const cpowN = (n, s) => { const l = Math.log(n), m = Math.exp(-s[0] * l); return [m * Math.cos(-s[1] * l), m * Math.sin(-s[1] * l)]; }; // n^{-s}
  function zeta(s) {
    const N = 30; let z = [0, 0];
    for (let n = 1; n < N; n++) { const p = cpowN(n, s); z[0] += p[0]; z[1] += p[1]; }
    const Ns = cpowN(N, s); // N^{-s}
    const N1s = [Ns[0] * N, Ns[1] * N]; // N^{1-s}
    const t1 = cdiv(N1s, [s[0] - 1, s[1]]);
    z[0] += t1[0] + Ns[0] / 2; z[1] += t1[1] + Ns[1] / 2;
    let prod = [s[0], s[1]]; // s
    let Npow = [Ns[0] / N, Ns[1] / N]; // N^{-s-1}
    for (let k = 1; k <= 8; k++) {
      const c = B2k[k - 1] / fact(2 * k);
      const term = cmul(prod, Npow);
      z[0] += c * term[0]; z[1] += c * term[1];
      prod = cmul(prod, [s[0] + 2 * k - 1, s[1]]); prod = cmul(prod, [s[0] + 2 * k, s[1]]);
      Npow = [Npow[0] / (N * N), Npow[1] / (N * N)];
    }
    return z;
  }
  const ZT = 42, zcurve = [];
  for (let i = 0; i <= 2100; i++) { const tt = i / 2100 * ZT; zcurve.push([tt, ...zeta([0.5, tt])]); }
  const zeros = [14.1347, 21.0220, 25.0109, 30.4249, 32.9351, 37.5862, 40.9187];
  // Ulam spiral primes
  const isPrime = n => { if (n < 2) return false; if (n % 2 === 0) return n === 2; for (let d = 3; d * d <= n; d += 2) if (n % d === 0) return false; return true; };
  const ulam = []; {
    let x = 0, y = 0, dx = 1, dy = 0, seg = 1, k = 0, turns = 0;
    for (let n = 1; n <= 22000; n++) {
      if (isPrime(n)) ulam.push([x, y, n]);
      x += dx; y += dy; k++;
      if (k === seg) { k = 0; [dx, dy] = [-dy, dx]; turns++; if (turns % 2 === 0) seg++; }
    }
  }
  // Fermat milestones
  const miles = [[1637, 'Fermat'], [1770, 'Euler · n = 3'], [1847, 'Kummer'], [1955, 'Taniyama–Shimura'], [1986, 'Ribet'], [1994, 'Wiles']];
  return {
    draw(ctx, S) {
      const t = S.t, L = S.L;
      // ------------------------------------------------ L0: Fermat
      const a0 = S.e(0, 0.8) * (1 - S.e(L[1].s - 0.6, L[1].s + 0.1));
      if (a0 > 0) {
        const tF = S.w(0, 'fermat') - 0.3, tWa = S.w(0, 'waited'), tUn = S.w(0, 'until'), tW = S.w(0, 'wiles') - 0.3;
        const cx = 760;
        tex('fermat', cx, 270, { alpha: S.o(tF, tF + 0.6) * a0 });
        const an = S.o(tF + 0.5, tF + 1.1) * a0;
        if (an > 0) {
          text(ctx, 'has no positive whole-number solutions for  n > 2', cx, 360, { size: 28, italic: true, color: '#dfe7ff', alpha: an });
          text(ctx, '当 n > 2 时，没有正整数解', cx, 400, { size: 22, font: F.zhSerif, color: C.gold2, alpha: an, ls: 2 });
        }
        const aq = S.o(S.w(0, 'centuries') - 0.6, S.w(0, 'centuries')) * a0;
        if (aq > 0) {
          text(ctx, 'Cuius rei demonstrationem mirabilem sane detexi.', cx, 470, { size: 30, italic: true, color: '#e8dcc0', alpha: aq * 0.85 });
          text(ctx, 'Hanc marginis exiguitas non caperet.', cx, 508, { size: 30, italic: true, color: '#e8dcc0', alpha: aq * 0.85 });
          text(ctx, '“I have a truly marvellous proof, which this margin is too narrow to contain.” — Fermat, 1637', cx, 550, { size: 19, font: F.sans, weight: 300, color: 'rgba(220,228,255,0.65)', alpha: aq });
        }
        // counter
        const pc = eio(S.p(tWa - 0.2, tUn + 0.4));
        const ac = S.o(tWa - 0.6, tWa) * a0;
        if (ac > 0) {
          const yr = Math.round(lerp(1637, 1994, pc));
          const done = S.o(tW, tW + 0.4);
          text(ctx, String(yr), cx, 655, { size: 92, font: F.num, color: done > 0 ? mixHex('#ffffff', '#ffdf9e', done) : C.white, alpha: ac, glow: 10 + 20 * done });
          const x0 = cx - 400, x1 = cx + 400, y = 740;
          ctx.save(); ctx.globalAlpha = ac;
          ctx.strokeStyle = 'rgba(200,215,255,0.3)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
          ctx.strokeStyle = C.gold; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(lerp(x0, x1, pc), y); ctx.stroke();
          ctx.restore();
          miles.forEach(([y2, lab], i) => {
            const u = (y2 - 1637) / (1994 - 1637); if (u > pc + 0.001) return;
            const x = lerp(x0, x1, u);
            dot(ctx, x, y, 4.5, i === miles.length - 1 ? C.gold2 : '#cfe1ff', 8, ac);
            text(ctx, lab, x, y + (i % 2 ? 26 : -22), { size: 15, font: F.sans, color: 'rgba(220,228,255,0.7)', alpha: ac });
          });
        }
        // Wiles: elliptic curve
        const aw = S.o(tW, tW + 0.8) * a0;
        if (aw > 0) {
          const ex = 1500, ey = 520, es = 120;
          const curve = (sgn) => { const pts = []; for (let i = 0; i <= 300; i++) { const x = lerp(-1, 2.2, i / 300); const v = x * x * x - x; if (v < 0) continue; pts.push([ex + x * es, ey - sgn * Math.sqrt(v) * es]); } return pts; };
          ctx.save(); ctx.globalAlpha = aw * 0.3; ctx.strokeStyle = 'rgba(200,215,255,0.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ex - 220, ey); ctx.lineTo(ex + 300, ey); ctx.moveTo(ex, ey - 280); ctx.lineTo(ex, ey + 280); ctx.stroke(); ctx.restore();
          // oval part (-1..0) and branch (1..)
          const oval = []; for (let i = 0; i <= 200; i++) { const x = lerp(-1, 0, i / 200); const v = Math.max(0, x * x * x - x); oval.push([ex + x * es, ey - Math.sqrt(v) * es]); }
          for (let i = 200; i >= 0; i--) { const x = lerp(-1, 0, i / 200); const v = Math.max(0, x * x * x - x); oval.push([ex + x * es, ey + Math.sqrt(v) * es]); }
          const br = []; for (let i = 300; i >= 0; i--) { const x = lerp(1, 2.25, i / 300); br.push([ex + x * es, ey - Math.sqrt(x * x * x - x) * es]); }
          for (let i = 1; i <= 300; i++) { const x = lerp(1, 2.25, i / 300); br.push([ex + x * es, ey + Math.sqrt(x * x * x - x) * es]); }
          const pp = S.e(tW, tW + 1.4);
          glowStroke(ctx, c => polyPartial(c, oval, pp), C.cyan, 2.5, 14, aw);
          glowStroke(ctx, c => polyPartial(c, br, pp), C.cyan, 2.5, 14, aw);
          tex('ell', ex, ey + 330 - 60, { alpha: aw });
          text(ctx, 'elliptic curves  ×  modular forms', ex, 205, { size: 26, italic: true, color: '#dfe7ff', alpha: aw });
          text(ctx, '椭圆曲线 × 模形式', ex, 245, { size: 22, font: F.zhSerif, color: C.gold2, alpha: aw, ls: 3 });
          text(ctx, 'Q.E.D.  1994', cx, 820 - 10, { size: 36, weight: 600, color: C.gold2, alpha: S.o(tW + 0.5, tW + 1.0) * a0, glow: 16, ls: 6 });
        }
      }
      // ------------------------------------------------ L1: Poincaré / Ricci flow
      const a1 = S.e(L[1].s - 0.5, L[1].s + 0.3) * (1 - S.e(L[2].s - 0.6, L[2].s + 0.1));
      if (a1 > 0) {
        const cx = 800, cy = 520, R = 230;
        const smooth = eio(S.p(L[1].s + 0.8, L[1].e + 0.2));
        const A = 1 - smooth;
        const rf = (th, ph) => R * (1 + A * (0.22 * Math.sin(3 * th) * Math.cos(2 * ph + t * 0.6) + 0.16 * Math.sin(5 * ph) * Math.sin(2 * th) + 0.12 * Math.cos(4 * th + 3 * ph)));
        const yaw = t * 0.35, tilt = 0.35;
        const P = (th, ph) => { const r = rf(th, ph); let q = [r * Math.sin(th) * Math.cos(ph), -r * Math.cos(th), r * Math.sin(th) * Math.sin(ph)]; q = rotY(q, yaw); q = rotX(q, tilt); return proj(q, cx, cy, 1400); };
        ctx.save(); ctx.lineWidth = 1.2;
        const drawLine = (pts) => { for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; const front = clamp(((a[2] + b[2]) / 2 - 0.86) * 4.5); ctx.strokeStyle = `rgba(${Math.round(lerp(90, 160, front))},${Math.round(lerp(120, 220, front))},255,${(0.1 + 0.6 * front) * a1})`; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } };
        for (let i = 1; i < 18; i++) { const th = i / 18 * PI; const pts = []; for (let j = 0; j <= 64; j++) pts.push(P(th, j / 64 * TAU)); drawLine(pts); }
        for (let i = 0; i < 24; i++) { const ph = i / 24 * TAU; const pts = []; for (let j = 0; j <= 40; j++) pts.push(P(j / 40 * PI, ph)); drawLine(pts); }
        ctx.restore();
        halo(ctx, cx, cy, 300, '#5f7dff', 0.18 * a1);
        // shrinking loop on the surface
        const tC = S.w(1, 'conjecture') - 0.4;
        const pl = S.p(tC, L[1].e + 0.3);
        if (pl > 0 && pl < 1) {
          const rho = 0.95 * (1 - eio(pl));
          const pts = [];
          for (let j = 0; j <= 90; j++) { const al = j / 90 * TAU; const th = 1.25 + rho * Math.cos(al) * 0.9, ph = yaw - 1.57 + rho * Math.sin(al); pts.push(P(th, ph)); }
          glowStroke(ctx, c => polyPartial(c, pts.map(p => [p[0], p[1]]), 1), C.rose, 3, 14, a1 * (pl < 0.97 ? 1 : (1 - pl) / 0.03));
        }
        if (pl >= 0.92) { const p = P(1.25, yaw - 1.57); halo(ctx, p[0], p[1], 50, '#ff7aa8', a1 * Math.exp(-(t - (tC + 0.92 * (L[1].e + 0.3 - tC))) * 2)); }
        const ar = S.o(L[1].s + 0.3, L[1].s + 1.0) * a1;
        if (ar > 0) {
          text(ctx, 'Ricci flow', 1460, 380, { size: 46, italic: true, color: C.white, alpha: ar });
          text(ctx, '里奇流 · 抹平空间的褶皱', 1460, 430, { size: 24, font: F.zhSerif, color: C.gold2, alpha: ar, ls: 2 });
          const a2 = S.o(tC + 0.5, tC + 1.1) * a1;
          text(ctx, 'every loop shrinks to a point', 1460, 520, { size: 30, italic: true, color: '#ffd3e2', alpha: a2 });
          text(ctx, '⟹  it is a sphere', 1460, 562, { size: 30, italic: true, color: '#ffd3e2', alpha: a2 });
          text(ctx, '任意环路皆可收缩为一点 ⟹ 它就是球面', 1460, 610, { size: 22, font: F.zhSerif, color: C.gold2, alpha: a2, ls: 1 });
        }
      }
      // ------------------------------------------------ L2: primes and the Riemann hypothesis · L3: the 2026 proof
      const a2 = S.e(L[2].s - 0.5, L[2].s + 0.3);
      if (a2 > 0) {
        const tR = S.w(2, 'riemann') - 0.3;
        const zp = S.e(tR, tR + 0.6);
        const tQ = S.w(2, 'hypothesis') + 0.1;
        const tThen = S.w(3, 'then') - 0.2, tYr = S.w(3, 'twentysix'), tLev = S.w(3, 'levent') - 0.2;
        const tProof = S.w(3, 'proof') - 0.1, tChk = S.w(3, 'checked') - 0.2, tMac = S.w(3, 'machine');
        const dimC = 1 - 0.8 * S.e(tLev - 0.3, tLev + 0.5);   // the zeta plot recedes behind the verdict
        const nShow = lerp(0, ulam.length, eout(S.p(L[2].s - 0.3, L[2].s + 2.2)));
        const cell = 7.6;
        ctx.save(); ctx.globalAlpha = a2 * (1 - 0.72 * zp); ctx.fillStyle = C.gold2; ctx.shadowColor = C.gold; ctx.shadowBlur = 4;
        ctx.beginPath();
        for (let i = 0; i < nShow; i++) { const [x, y] = ulam[i]; ctx.rect(960 + x * cell - 1.8, 520 - y * cell - 1.8, 3.6, 3.6); }
        ctx.fill(); ctx.restore();
        const ap = S.o(L[2].s + 0.3, L[2].s + 0.9) * a2 * (1 - zp);
        if (ap > 0) { text(ctx, '2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31 …', 960, 180, { size: 34, color: C.gold2, alpha: ap, glow: 10, ls: 2 }); }
        if (zp > 0) {
          const zx = 1180, zy = 520, zs = 135;
          ctx.save(); ctx.globalAlpha = a2 * zp * 0.5 * dimC; ctx.strokeStyle = 'rgba(200,215,255,0.5)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(zx - 260, zy); ctx.lineTo(zx + 520, zy); ctx.moveTo(zx, zy - 340); ctx.lineTo(zx, zy + 340); ctx.stroke(); ctx.restore();
          const span = Math.max(1, tLev - tR);
          const prog = clamp((t - tR) / span);
          const n = Math.floor(prog * (zcurve.length - 1));
          const scr = zcurve.slice(0, n + 1).map(q => [zx + q[1] * zs, zy - q[2] * zs]);
          glowStroke(ctx, c => polyPartial(c, scr, 1), C.cyan, 2.2, 12, a2 * zp * dimC);
          if (n > 0 && prog < 1) dot(ctx, scr[n][0], scr[n][1], 6, '#fff', 14, a2 * zp);
          const curT = prog * ZT;
          zeros.forEach(z0 => { if (curT >= z0) { const age = (curT - z0) / ZT * span; halo(ctx, zx, zy, 70, '#ff7aa8', a2 * Math.exp(-age * 3) * 0.9 * dimC); } });
          text(ctx, 'ζ(½ + it)', zx + 380, zy + 280, { size: 30, italic: true, color: C.cyan, alpha: a2 * zp * dimC });
          // critical line on the left; after "proof" every zero lights up gold
          const lx = 380, ly0 = 850, ly1 = 340;
          ctx.save(); ctx.globalAlpha = a2 * zp; ctx.strokeStyle = 'rgba(255,122,168,0.7)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(lx, ly0); ctx.lineTo(lx, ly1); ctx.stroke(); ctx.restore();
          zeros.forEach((z0, i) => {
            if (curT < z0) return;
            const y = lerp(ly0, ly1, z0 / 45);
            const tg = tProof + 0.1 + i * 0.09, g = S.o(tg, tg + 0.3);
            if (t > tg) halo(ctx, lx, y, 44, '#ffd27a', a2 * 0.9 * Math.exp(-(t - tg) * 2.2));
            dot(ctx, lx, y, 6 + g, g > 0 ? mixHex(C.rose, C.gold2, g) : C.rose, 14, a2 * zp);
            text(ctx, z0.toFixed(2) + 'i', lx + 22, y, { size: 18, font: F.sans, color: 'rgba(255,211,226,0.8)', align: 'left', alpha: a2 * zp });
          });
          tex('rh', lx, 295, { alpha: a2 * zp });
          tex('zeta', 1290, 232, { alpha: S.o(tR + 0.3, tR + 0.9) * a2 * (1 - S.e(tThen - 0.3, tThen + 0.2)) });
          const au = S.o(tQ - 0.3, tQ + 0.3) * a2 * (1 - S.e(tProof, tProof + 0.4));
          if (au > 0) { text(ctx, 'are all the zeros on this line?', lx + 10, 888, { size: 24, italic: true, color: '#ffd3e2', alpha: au }); text(ctx, '所有零点都在这条线上吗？', lx + 10, 922, { size: 20, font: F.zhSerif, color: C.gold2, alpha: au }); }
          const aa = S.o(tProof + 0.2, tProof + 0.7) * a2;
          if (aa > 0) { text(ctx, '✓  the 2026 proof says: yes', lx + 10, 888, { size: 22, font: F.sans, weight: 500, color: '#ffe3a6', alpha: aa, glow: 10, ls: 0.5 }); text(ctx, '2026 年的证明：是', lx + 10, 922, { size: 20, font: F.zhSerif, color: C.gold2, alpha: aa, ls: 2 }); }
          // verdict: 1859 -> 2026, the name, and the machine check
          const ay = S.o(tThen - 0.1, tThen + 0.4) * a2;
          if (ay > 0) {
            const pc = eio(S.p(tThen + 0.1, tYr + 0.5));
            const done = S.o(tYr + 0.4, tYr + 0.8);
            text(ctx, String(Math.round(lerp(1859, 2026, pc))), zx, 228, { size: 96, font: F.num, color: done > 0 ? mixHex('#ffffff', '#ffdf9e', done) : C.white, alpha: ay, glow: 10 + 20 * done });
          }
          const an = S.o(tLev, tLev + 0.6) * a2;
          if (an > 0) {
            text(ctx, 'Levent Alpöge', zx, 425, { size: 66, color: C.white, alpha: an, glow: 10 });
            text(ctx, '莱文特 · 阿尔珀格', zx, 488, { size: 26, font: F.zhSerif, color: C.gold2, alpha: an, ls: 3 });
            text(ctx, 'working with AI   ·   借助人工智能', zx, 532, { size: 20, font: F.sans, weight: 300, color: 'rgba(220,228,255,0.78)', alpha: an * S.o(tLev + 0.5, tLev + 1.0), ls: 1 });
          }
          const ab = S.o(tChk - 0.3, tChk + 0.2) * a2;
          if (ab > 0) {
            const x0 = zx - 290, x1 = zx + 290, y = 650;
            const fp = eio(S.p(tChk, tMac + 0.5));
            text(ctx, 'formal proof in Lean', x0, y - 26, { size: 19, font: F.sans, weight: 500, color: '#dfe7ff', align: 'left', alpha: ab, ls: 1 });
            text(ctx, fp < 1 ? `${(17 * fp).toFixed(1)} M lines checked` : '≈ 17 million lines checked', x1, y - 26, { size: 19, font: F.sans, weight: 500, color: C.gold2, align: 'right', alpha: ab });
            ctx.save(); ctx.globalAlpha = ab; ctx.lineCap = 'round';
            ctx.strokeStyle = 'rgba(200,215,255,0.22)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
            ctx.shadowColor = C.gold; ctx.shadowBlur = 12; ctx.strokeStyle = C.gold2; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(lerp(x0, x1, fp), y); ctx.stroke();
            ctx.restore();
            const as = S.o(tMac + 0.5, tMac + 1.0) * a2;
            if (as > 0) {
              text(ctx, '✓  MACHINE-CHECKED', zx, 728, { size: 36, font: F.sans, weight: 600, color: C.gold2, alpha: as, glow: 16, ls: 6 });
              text(ctx, '机器逐行验证通过', zx, 774, { size: 22, font: F.zhSerif, color: 'rgba(242,220,166,0.9)', alpha: as, ls: 4 });
            }
          }
        }
      }
    },
  };
})();

// ============================================================================ WORLD (applications)
SCENES.world = (() => {
  const rnd = mulberry(2026);
  // globe dots
  const GN = 2400, gpts = [];
  for (let i = 0; i < GN; i++) {
    const y = 1 - 2 * (i + 0.5) / GN, r = Math.sqrt(1 - y * y), th = i * 2.39996323;
    const lat = Math.asin(y), lon = th % TAU;
    const land = Math.sin(3 * lon) * Math.cos(2 * lat) + 0.6 * Math.sin(5 * lon + 1) * Math.sin(3 * lat + 0.5) + 0.4 * Math.cos(7 * lon - 2 * lat) > 0.45;
    gpts.push([Math.cos(th) * r, y, Math.sin(th) * r, land]);
  }
  const cities = []; for (let i = 0; i < 18; i++) { const lat = (rnd() - 0.5) * 2.2, lon = rnd() * TAU; cities.push([Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)]); }
  const arcs = []; for (let i = 0; i < 18; i++) for (let j = i + 1; j < 18; j++) { const d = Math.acos(clamp(cities[i][0] * cities[j][0] + cities[i][1] * cities[j][1] + cities[i][2] * cities[j][2], -1, 1)); if (d > 0.35 && d < 1.3 && arcs.length < 22) arcs.push([cities[i], cities[j], rnd()]); }
  const slerp = (a, b, u) => { const d = Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)); if (d < 1e-6) return a; const s = Math.sin(d); const wa = Math.sin((1 - u) * d) / s, wb = Math.sin(u * d) / s; return [a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb, a[2] * wa + b[2] * wb]; };
  // RSA primes (BigInt Miller-Rabin)
  const modpow = (b, e, m) => { let r = 1n; b %= m; while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; };
  const isP = n => { if (n % 2n === 0n) return false; let d = n - 1n, s = 0; while (d % 2n === 0n) { d /= 2n; s++; } for (const a of [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n, 41n]) { let x = modpow(a, d, n); if (x === 1n || x === n - 1n) continue; let ok = false; for (let i = 1; i < s; i++) { x = x * x % n; if (x === n - 1n) { ok = true; break; } } if (!ok) return false; } return true; };
  const nextP = n => { if (n % 2n === 0n) n++; while (!isP(n)) n += 2n; return n; };
  const p = nextP(31415926535897932384626433832795n), q = nextP(27182818284590452353602874713527n);
  const nn = p * q;
  const PS = p.toString(), QS = q.toString(), NS = nn.toString();
  // DCT basis tiles
  const dct = document.createElement('canvas'); dct.width = 320; dct.height = 320;
  { const d = dct.getContext('2d'); const img = d.createImageData(320, 320);
    for (let v = 0; v < 8; v++) for (let u = 0; u < 8; u++) for (let y = 0; y < 38; y++) for (let x = 0; x < 38; x++) {
      const val = Math.cos((2 * (x / 38 * 8) + 1) * u * PI / 16) * Math.cos((2 * (y / 38 * 8) + 1) * v * PI / 16);
      const g = Math.round(128 + 118 * val); const px = u * 40 + 1 + x, py = v * 40 + 1 + y; const k = (py * 320 + px) * 4;
      img.data[k] = g * 0.75; img.data[k + 1] = g * 0.88; img.data[k + 2] = g; img.data[k + 3] = 255;
    }
    d.putImageData(img, 0, 0); }
  // Shepp-Logan phantom + FFT
  const NF = 128;
  const ells = [[1, .69, .92, 0, 0, 0], [-.8, .6624, .874, 0, -.0184, 0], [-.2, .11, .31, .22, 0, -18], [-.2, .16, .41, -.22, 0, 18], [.1, .21, .25, 0, .35, 0], [.1, .046, .046, 0, .1, 0], [.1, .046, .046, 0, -.1, 0], [.1, .046, .023, -.08, -.605, 0], [.1, .023, .023, 0, -.606, 0], [.1, .023, .046, .06, -.605, 0]];
  const ph = new Float64Array(NF * NF);
  for (let j = 0; j < NF; j++) for (let i = 0; i < NF; i++) {
    const x = (i - NF / 2 + 0.5) / (NF / 2), y = -(j - NF / 2 + 0.5) / (NF / 2); let v = 0;
    for (const [A, a, b, x0, y0, phd] of ells) { const t = phd * PI / 180; const xr = (x - x0) * Math.cos(t) + (y - y0) * Math.sin(t), yr = -(x - x0) * Math.sin(t) + (y - y0) * Math.cos(t); if ((xr * xr) / (a * a) + (yr * yr) / (b * b) <= 1) v += A; }
    ph[j * NF + i] = v;
  }
  function fft(re, im, inv) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let len = 2; len <= n; len <<= 1) { const a = (inv ? 2 : -2) * PI / len; const wr = Math.cos(a), wi = Math.sin(a);
      for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const ur = re[i + k], ui = im[i + k]; const vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr; re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi; const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } } }
  }
  function fft2(re, im, inv) {
    const r = new Float64Array(NF), i2 = new Float64Array(NF);
    for (let y = 0; y < NF; y++) { for (let x = 0; x < NF; x++) { r[x] = re[y * NF + x]; i2[x] = im[y * NF + x]; } fft(r, i2, inv); for (let x = 0; x < NF; x++) { re[y * NF + x] = r[x]; im[y * NF + x] = i2[x]; } }
    for (let x = 0; x < NF; x++) { for (let y = 0; y < NF; y++) { r[y] = re[y * NF + x]; i2[y] = im[y * NF + x]; } fft(r, i2, inv); for (let y = 0; y < NF; y++) { re[y * NF + x] = r[y]; im[y * NF + x] = i2[y]; } }
  }
  const KR = Float64Array.from(ph), KI = new Float64Array(NF * NF); fft2(KR, KI, false);
  const mri = document.createElement('canvas'); mri.width = NF; mri.height = NF; const mctx = mri.getContext('2d'); const mimg = mctx.createImageData(NF, NF);
  let lastRad = -1;
  function recon(rad) {
    if (Math.abs(rad - lastRad) < 0.05) return; lastRad = rad;
    const re = new Float64Array(NF * NF), im = new Float64Array(NF * NF);
    for (let y = 0; y < NF; y++) for (let x = 0; x < NF; x++) { const fx = x < NF / 2 ? x : x - NF, fy = y < NF / 2 ? y : y - NF; if (fx * fx + fy * fy <= rad * rad) { re[y * NF + x] = KR[y * NF + x]; im[y * NF + x] = KI[y * NF + x]; } }
    fft2(re, im, true);
    for (let k = 0; k < NF * NF; k++) { const v = clamp((re[k] / (NF * NF) - 0.0) / 0.45) * 255; mimg.data[4 * k] = v * 0.92; mimg.data[4 * k + 1] = v * 0.97; mimg.data[4 * k + 2] = v; mimg.data[4 * k + 3] = 255; }
    mctx.putImageData(mimg, 0, 0);
  }
  // loss surface + gradient descent
  const Lf = (x, y) => 1.6 - 1.25 * Math.exp(-((x - 1.2) ** 2 + (y + 0.8) ** 2) / 1.2) - 0.8 * Math.exp(-((x + 1.5) ** 2 + (y - 1.2) ** 2) / 0.8) + 0.06 * (x * x + y * y) + 0.12 * Math.sin(1.5 * x) * Math.cos(1.3 * y);
  const gd = []; { let x = -2.6, y = -2.4, vx = 0, vy = 0; for (let i = 0; i < 160; i++) { gd.push([x, y]); const h = 1e-4; const gx = (Lf(x + h, y) - Lf(x - h, y)) / (2 * h), gy = (Lf(x, y + h) - Lf(x, y - h)) / (2 * h); vx = 0.8 * vx - 0.05 * gx; vy = 0.8 * vy - 0.05 * gy; x += vx; y += vy; } }
  const layers = [4, 6, 6, 3];
  const scramble = (s, u, seed) => s.split('').map((ch, i) => (i / s.length < u ? ch : String(Math.floor(mulberry(seed + i * 31 + Math.floor(u * 40))() * 10)))).join('');
  return {
    draw(ctx, S) {
      const t = S.t, L = S.L;
      // ------------------------------------------------ globe (L0 + L1)
      const gA = S.e(0, 0.9) * (1 - S.e(L[2].s - 0.5, L[2].s + 0.2));
      if (gA > 0) {
        const mv = S.e(L[1].s - 0.4, L[1].s + 0.8);
        const gx = lerp(960, 700, mv), gy = lerp(520, 540, mv), gr = lerp(310, 240, mv);
        const yaw = t * 0.2, tilt = 0.32;
        ctx.save(); ctx.globalAlpha = gA;
        halo(ctx, gx, gy, gr * 1.5, '#3f7dff', 0.25);
        ctx.fillStyle = 'rgba(8,16,40,0.85)'; ctx.beginPath(); ctx.arc(gx, gy, gr, 0, TAU); ctx.fill();
        const B1 = [], B2 = [];
        for (const g of gpts) { let q = rotY([g[0], g[1], g[2]], yaw); q = rotX(q, tilt); if (q[2] > 0.05) continue; const depth = clamp(-q[2]); (g[3] ? B1 : B2).push(gx + q[0] * gr, gy - q[1] * gr, depth); }
        ctx.fillStyle = '#7fd6ff'; ctx.beginPath(); for (let i = 0; i < B1.length; i += 3) ctx.rect(B1[i] - 1.6, B1[i + 1] - 1.6, 3.2 * (0.5 + 0.5 * B1[i + 2]), 3.2 * (0.5 + 0.5 * B1[i + 2])); ctx.fill();
        ctx.fillStyle = 'rgba(110,140,220,0.35)'; ctx.beginPath(); for (let i = 0; i < B2.length; i += 3) ctx.rect(B2[i] - 1, B2[i + 1] - 1, 2, 2); ctx.fill();
        glowStroke(ctx, c => c.arc(gx, gy, gr, 0, TAU), '#7fb8ff', 1.5, 16, 0.7);
        // arcs between cities
        const arcA = S.fade(0.4, L[1].s - 0.2, 0.6);
        if (arcA > 0) arcs.forEach(([a, b, ph], i) => {
          const pts = []; let vis = true;
          for (let k = 0; k <= 30; k++) { const u = k / 30; let v = slerp(a, b, u); const lift = 1 + 0.12 * Math.sin(u * PI); v = [v[0] * lift, v[1] * lift, v[2] * lift]; let qq = rotY(v, yaw); qq = rotX(qq, tilt); if (qq[2] > -0.05) vis = false; pts.push([gx + qq[0] * gr, gy - qq[1] * gr]); }
          if (!vis) return;
          glowStroke(ctx, c => polyPartial(c, pts, 1), C.gold, 1.4, 8, arcA * 0.8);
          const u = (t * 0.5 + ph) % 1; const k = Math.floor(u * 30); dot(ctx, pts[k][0], pts[k][1], 3, '#fff', 10, arcA);
        });
        ctx.restore();
        // ---- GPS
        const gpsA = S.e(L[1].s - 0.2, L[1].s + 0.6) * (1 - S.e(L[2].s - 0.5, L[2].s + 0.2));
        if (gpsA > 0) {
          const rx = gx + 70, ry = gy - 110;
          const sats = [0, 1, 2, 3].map(k => { const a = t * 0.25 + k * 1.57 + 0.5; const inc = [0.3, -0.5, 0.8, -0.2][k]; let q = [Math.cos(a) * 400, Math.sin(a) * 400 * Math.sin(inc), Math.sin(a) * 400 * Math.cos(inc)]; return [gx + q[0], gy + q[1] * 0.9 - 40, q[2]]; });
          ctx.save(); ctx.globalAlpha = gpsA * 0.25; ctx.strokeStyle = '#cfe1ff'; ctx.setLineDash([2, 6]);
          [0.3, -0.5, 0.8, -0.2].forEach(inc => { ctx.beginPath(); for (let j = 0; j <= 100; j++) { const a = j / 100 * TAU; const x = gx + Math.cos(a) * 400, y = gy + Math.sin(a) * 400 * Math.sin(inc) * 0.9 - 40; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); });
          ctx.restore();
          const tG = S.w(1, 'geometry') - 0.6;
          sats.forEach((s, k) => {
            const behind = s[2] > 150 && Math.hypot(s[0] - gx, s[1] - gy) < gr;
            const a = gpsA * (behind ? 0.2 : 1);
            ctx.save(); ctx.globalAlpha = a; ctx.translate(s[0], s[1]);
            ctx.fillStyle = '#6aa8ff'; ctx.fillRect(-26, -5, 18, 10); ctx.fillRect(8, -5, 18, 10);
            ctx.fillStyle = '#e8eefc'; ctx.fillRect(-7, -7, 14, 14); ctx.restore();
            if (k < 3) {
              const d = Math.hypot(s[0] - rx, s[1] - ry);
              const pr = S.e(tG + k * 0.25, tG + k * 0.25 + 1.4);
              if (pr > 0) { glowStroke(ctx, c => c.arc(s[0], s[1], d * pr, 0, TAU), [C.cyan, C.mint, C.violet][k], 1.6, 10, gpsA * 0.75); }
            }
          });
          const pin = S.o(tG + 1.8, tG + 2.2) * gpsA;
          if (pin > 0) {
            const rip = ((t - tG - 1.8) % 1.2) / 1.2;
            glowStroke(ctx, c => c.arc(rx, ry, 10 + rip * 40, 0, TAU), C.red, 2, 10, pin * (1 - rip));
            ctx.save(); ctx.globalAlpha = pin; ctx.fillStyle = C.red; ctx.shadowColor = C.red; ctx.shadowBlur = 16;
            ctx.beginPath(); ctx.moveTo(rx, ry); ctx.arc(rx, ry - 26, 13, PI * 0.8, PI * 0.2); ctx.closePath(); ctx.fill(); ctx.restore();
            dot(ctx, rx, ry - 26, 5, '#fff', 0, pin);
            text(ctx, 'you are here · 你在这里', rx + 26, ry - 54, { size: 20, font: F.sans, weight: 500, color: '#ffd0d0', align: 'left', alpha: pin });
          }
          const tRl = S.w(1, 'relativity') - 0.4;
          const ar = S.o(tRl - 0.8, tRl) * gpsA;
          tex('gps', 1450, 380, { alpha: ar });
          if (ar > 0) {
            text(ctx, 'satellite clocks gain about 38 μs per day', 1450, 470, { size: 26, italic: true, color: '#dfe7ff', alpha: ar });
            text(ctx, 'uncorrected: ~10 km of error every day', 1450, 512, { size: 26, italic: true, color: '#ffd3e2', alpha: ar });
            text(ctx, '卫星时钟每天快约38微秒 · 若不修正，每天误差约10公里', 1450, 560, { size: 20, font: F.zhSans, color: C.gold2, alpha: ar, ls: 1 });
          }
        }
      }
      // ------------------------------------------------ L2: RSA
      const a2 = S.e(L[2].s - 0.4, L[2].s + 0.3) * (1 - S.e(L[3].s - 0.5, L[3].s + 0.2));
      if (a2 > 0) {
        const tF = S.w(2, 'factor') - 0.3;
        const lockC = S.e(tF, tF + 0.5);
        const lx = 380, ly = 540;
        ctx.save(); ctx.globalAlpha = a2;
        halo(ctx, lx, ly, 200, '#f4c76b', 0.25 + 0.3 * lockC);
        ctx.strokeStyle = C.gold2; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.shadowColor = C.gold; ctx.shadowBlur = 14;
        const sh = lerp(-40, 0, lockC);
        ctx.beginPath(); ctx.moveTo(lx - 50, ly - 20); ctx.lineTo(lx - 50, ly - 70 + sh); ctx.arc(lx, ly - 70 + sh, 50, PI, 0); ctx.lineTo(lx + 50, ly - 20 + sh * (1 - lockC)); ctx.stroke();
        ctx.fillStyle = '#e9b85c'; ctx.beginPath(); ctx.roundRect(lx - 85, ly - 25, 170, 140, 16); ctx.fill();
        ctx.shadowBlur = 0; ctx.fillStyle = '#5a3d10'; ctx.beginPath(); ctx.arc(lx, ly + 30, 14, 0, TAU); ctx.fill(); ctx.fillRect(lx - 5, ly + 30, 10, 40);
        ctx.restore();
        const s = L[2].s;
        const rowsA = [['p', PS, s + 0.1, C.cyan], ['q', QS, s + 0.4, C.mint]];
        rowsA.forEach(([lab, str, at, col], i) => {
          const u = S.p(at, at + 1.0); const a = S.o(at - 0.1, at + 0.3) * a2; if (a <= 0) return;
          text(ctx, lab + ' =', 720, 380 + i * 64, { size: 36, font: F.math, italic: true, color: col, align: 'right', alpha: a });
          text(ctx, scramble(str, u, 7 + i * 1000), 745, 380 + i * 64, { size: 34, font: MONO, color: col, align: 'left', alpha: a, glow: 6 });
        });
        const tn = s + 1.2;
        const an = S.o(tn - 0.1, tn + 0.3) * a2;
        if (an > 0) {
          ctx.save(); ctx.globalAlpha = an; ctx.strokeStyle = 'rgba(200,215,255,0.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(745, 485); ctx.lineTo(1700, 485); ctx.stroke(); ctx.restore();
          const u = S.p(tn, tn + 1.4);
          text(ctx, 'n =', 720, 530, { size: 36, font: F.math, italic: true, color: C.gold2, align: 'right', alpha: an });
          text(ctx, scramble(NS.slice(0, 32), u, 77), 745, 530, { size: 34, font: MONO, color: C.gold2, align: 'left', alpha: an, glow: 8 });
          text(ctx, scramble(NS.slice(32), u, 99), 745, 578, { size: 34, font: MONO, color: C.gold2, align: 'left', alpha: an, glow: 8 });
        }
        const ae = S.o(S.w(2, 'prime') - 0.2, S.w(2, 'prime') + 0.4) * a2;
        if (ae > 0) {
          text(ctx, 'p × q  →  n   :  a split second', 745, 668, { size: 28, font: F.sans, weight: 400, color: '#cfe1ff', align: 'left', alpha: ae });
          text(ctx, 'n  →  p, q   :  longer than the age of the universe', 745, 712, { size: 28, font: F.sans, weight: 500, color: '#ffd3e2', align: 'left', alpha: S.o(tF - 0.2, tF + 0.4) * a2 });
          text(ctx, '相乘只需一瞬 · 分解却需亿万年', 745, 760, { size: 22, font: F.zhSans, color: C.gold2, align: 'left', alpha: S.o(tF, tF + 0.6) * a2, ls: 2 });
        }
      }
      // ------------------------------------------------ L3: Fourier everywhere (MP3, JPEG, MRI)
      const a3 = S.e(L[3].s - 0.4, L[3].s + 0.3) * (1 - S.e(L[4].s - 0.5, L[4].s + 0.2));
      if (a3 > 0) {
        const panels = [[400, S.w(3, 'music') - 0.4, 'MP3 · 音乐'], [960, S.w(3, 'photos') - 0.4, 'JPEG · 照片'], [1520, S.w(3, 'doctors') - 0.4, 'MRI · 核磁共振']];
        panels.forEach(([cx, at, title], k) => {
          const a = S.o(at, at + 0.5) * a3; if (a <= 0) return;
          const y0 = 330, w = 470, h = 420;
          ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - a) * 30);
          ctx.fillStyle = 'rgba(12,18,40,0.75)'; ctx.strokeStyle = 'rgba(160,190,255,0.35)'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.roundRect(cx - w / 2, y0, w, h, 16); ctx.fill(); ctx.stroke();
          text(ctx, title, cx, y0 - 30, { size: 26, font: F.sans, weight: 600, color: C.gold2, ls: 3 });
          const lt = t - at;
          if (k === 0) {
            // waveform -> spectrum
            ctx.strokeStyle = C.cyan; ctx.lineWidth = 2; ctx.shadowColor = C.cyan; ctx.shadowBlur = 8; ctx.beginPath();
            for (let i = 0; i <= 200; i++) { const x = i / 200; const v = 0.5 * Math.sin(x * 22 + lt * 6) + 0.3 * Math.sin(x * 57 - lt * 9) + 0.2 * Math.sin(x * 113 + lt * 4); const px = cx - w / 2 + 25 + x * (w - 50), py = y0 + 110 - v * 60; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
            ctx.stroke(); ctx.shadowBlur = 0;
            const bars = 28;
            for (let i = 0; i < bars; i++) { const f = i / bars; const v = Math.exp(-((f - 0.12) ** 2) / 0.003) * 0.9 + Math.exp(-((f - 0.32) ** 2) / 0.004) * 0.6 + Math.exp(-((f - 0.62) ** 2) / 0.006) * 0.4 + 0.05 + 0.08 * Math.abs(Math.sin(lt * 3 + i)); const bh = clamp(v) * 170 * eout(lt / 0.8); ctx.fillStyle = mixHex('#62d9ff', '#f4c76b', f); ctx.fillRect(cx - w / 2 + 30 + i * ((w - 60) / bars), y0 + h - 30 - bh, (w - 60) / bars - 4, bh); }
            text(ctx, 'time  →  frequency', cx, y0 + 200, { size: 18, font: F.sans, color: 'rgba(220,228,255,0.6)', ls: 2 });
          } else if (k === 1) {
            ctx.drawImage(dct, cx - 160, y0 + 50);
            const hi = Math.floor((lt * 20) % 64); const zz = [];
            for (let sIdx = 0; sIdx < 15; sIdx++) for (let i = 0; i <= sIdx; i++) { const u = sIdx % 2 ? i : sIdx - i, v = sIdx % 2 ? sIdx - i : i; if (u < 8 && v < 8) zz.push([u, v]); }
            const [hu, hv] = zz[hi];
            ctx.strokeStyle = C.gold2; ctx.lineWidth = 2.5; ctx.shadowColor = C.gold; ctx.shadowBlur = 12; ctx.strokeRect(cx - 160 + hu * 40, y0 + 50 + hv * 40, 40, 40);
            text(ctx, '64 cosine patterns build every 8×8 block', cx, y0 + h - 22, { size: 17, font: F.sans, color: 'rgba(220,228,255,0.6)' });
          } else {
            const rad = lerp(1.5, 64, eio(clamp(lt / 3.2)));
            recon(rad);
            ctx.imageSmoothingEnabled = true; ctx.drawImage(mri, cx - 165, y0 + 35, 330, 330);
            text(ctx, `k-space radius ${Math.round(rad)}`, cx, y0 + h - 22, { size: 17, font: F.sans, color: 'rgba(220,228,255,0.6)' });
          }
          ctx.restore();
        });
        tex('dft', 960, 880 - 40, { alpha: S.o(L[3].s + 0.3, L[3].s + 0.9) * a3 * 0.95 });
      }
      // ------------------------------------------------ L4: Maxwell + EM wave
      const a4 = S.e(L[4].s - 0.4, L[4].s + 0.3) * (1 - S.e(L[5].s - 0.5, L[5].s + 0.2));
      if (a4 > 0) {
        tex('maxwell', 470, 480, { alpha: a4 * S.o(L[4].s - 0.2, L[4].s + 0.5) });
        const yaw = -0.55, tilt = 0.32;
        const P = (x, y, z) => { let q = [x, y, z]; q = rotY(q, yaw); q = rotX(q, tilt); return proj(q, 1330, 520, 1500); };
        const k = 0.018, om = 6, amp = 120;
        const grow = S.e(L[4].s, L[4].s + 1.2);
        const xs = -520, xe = lerp(-520, 520, grow);
        ctx.save(); ctx.globalAlpha = a4;
        const ax0 = P(-560, 0, 0), ax1 = P(580, 0, 0);
        ctx.strokeStyle = 'rgba(200,215,255,0.4)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(ax0[0], ax0[1]); ctx.lineTo(ax1[0], ax1[1]); ctx.stroke();
        const E = [], B = [];
        for (let x = xs; x <= xe; x += 6) { const ph = k * x - om * t; E.push(P(x, -amp * Math.sin(ph), 0)); B.push(P(x, 0, amp * Math.sin(ph))); }
        ctx.lineWidth = 1;
        for (let x = xs; x <= xe; x += 24) { const ph = k * x - om * t; const o = P(x, 0, 0), e = P(x, -amp * Math.sin(ph), 0), b = P(x, 0, amp * Math.sin(ph)); ctx.strokeStyle = hexA(C.cyan, 0.45); ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(e[0], e[1]); ctx.stroke(); ctx.strokeStyle = hexA(C.gold, 0.45); ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
        ctx.restore();
        glowStroke(ctx, c => E.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])), C.cyan, 3, 14, a4);
        glowStroke(ctx, c => B.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])), C.gold2, 3, 14, a4);
        const le = P(-430, -160, 0), lb = P(-380, 0, 175);
        text(ctx, 'E', le[0], le[1], { size: 40, font: F.math, italic: true, color: C.cyan, alpha: a4, glow: 10 });
        text(ctx, 'B', lb[0], lb[1] + 14, { size: 40, font: F.math, italic: true, color: C.gold2, alpha: a4, glow: 10 });
        const tw = S.w(4, 'radio') - 0.2;
        tex('light', 1300, 820 - 20, { alpha: S.o(tw, tw + 0.6) * a4 });
        const al = S.o(tw + 0.3, tw + 0.9) * a4;
        if (al > 0) text(ctx, 'light itself is an electromagnetic wave  ·  光就是电磁波', 1300, 880 - 18, { size: 20, font: F.sans, weight: 300, color: 'rgba(220,228,255,0.7)', alpha: al });
      }
      // ------------------------------------------------ L5: AI — network + gradient descent
      const a5 = S.e(L[5].s - 0.4, L[5].s + 0.3);
      if (a5 > 0) {
        // network
        const nx = 380, ny = 520;
        const pos = layers.map((n, li) => Array.from({ length: n }, (_, i) => [nx - 210 + li * 140, ny + (i - (n - 1) / 2) * 62]));
        ctx.save(); ctx.globalAlpha = a5;
        for (let li = 0; li < layers.length - 1; li++) pos[li].forEach((a, i) => pos[li + 1].forEach((b, j) => {
          const w = Math.sin(i * 3.1 + j * 1.7 + li); ctx.strokeStyle = w > 0 ? `rgba(98,217,255,${0.12 + 0.25 * w})` : `rgba(255,122,168,${0.12 - 0.25 * w})`; ctx.lineWidth = 1 + Math.abs(w);
          ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
          const ph = ((t * 1.2 - li * 0.33 + (i * 7 + j * 3) * 0.071) % 1 + 1) % 1;
          if ((i + j + li) % 3 === 0) dot(ctx, lerp(a[0], b[0], ph), lerp(a[1], b[1], ph), 2.5, '#ffffff', 8, 0.8);
        }));
        pos.forEach((L2, li) => L2.forEach(([x, y], i) => { const act = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.3 + li * 2); dot(ctx, x, y, 13, '#0d1734', 0, 1); glowStroke(ctx, c => c.arc(x, y, 13, 0, TAU), mixHex('#62d9ff', '#f4c76b', act), 2, 12, 1); }));
        ctx.restore();
        // loss surface
        const sx = 1230, sy = 600, su = 105, sh = 125;
        const yaw = 0.7 + t * 0.12, tilt = 0.62;
        const P = (x, y) => { let q = [x * su, -Lf(x, y) * sh + 120, y * su]; q = rotY(q, yaw); q = rotX(q, tilt); return proj(q, sx, sy, 1500); };
        ctx.save(); ctx.globalAlpha = a5; ctx.lineWidth = 1;
        for (let i = 0; i <= 24; i++) { const v = lerp(-3, 3, i / 24); ctx.beginPath(); for (let j = 0; j <= 48; j++) { const u = lerp(-3, 3, j / 48); const p = P(u, v); j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.strokeStyle = 'rgba(140,150,255,0.35)'; ctx.stroke(); ctx.beginPath(); for (let j = 0; j <= 48; j++) { const u = lerp(-3, 3, j / 48); const p = P(v, u); j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); }
        ctx.restore();
        const pg = eio(S.p(L[5].s + 0.3, S.dur - 0.6));
        const n = Math.floor(pg * (gd.length - 1));
        const trail = gd.slice(0, n + 1).map(q => P(q[0], q[1]));
        glowStroke(ctx, c => trail.forEach((p, i) => i ? c.lineTo(p[0], p[1] - 6) : c.moveTo(p[0], p[1] - 6)), C.gold2, 3, 14, a5);
        const b = trail[trail.length - 1]; dot(ctx, b[0], b[1] - 8, 11, '#ffffff', 24, a5);
        tex('gd', 1230, 210, { alpha: S.o(L[5].s + 0.2, L[5].s + 0.8) * a5 });
        const ab = S.o(S.w(5, 'billions') - 0.3, S.w(5, 'billions') + 0.4) * a5;
        if (ab > 0) text(ctx, 'loss landscape · 损失曲面', 1230, 870 - 30, { size: 22, font: F.sans, weight: 300, color: 'rgba(220,228,255,0.7)', alpha: ab, ls: 2 });
      }
    },
  };
})();

// ============================================================================ OUTRO
SCENES.outro = (() => {
  const M = [
    [-20000, 'Ishango bone', '伊尚戈骨'], [-1800, 'Babylon √2', '巴比伦'], [-500, 'Pythagoras', '毕达哥拉斯'], [-300, 'Euclid', '欧几里得'], [-250, 'Archimedes', '阿基米德'],
    [480, 'Zu Chongzhi', '祖冲之'], [628, 'Zero', '零'], [820, 'Algebra', '代数'], [1637, 'Descartes', '笛卡尔'], [1687, 'Newton', '牛顿'], [1748, 'Euler', '欧拉'],
    [1809, 'Gauss', '高斯'], [1822, 'Fourier', '傅里叶'], [1854, 'Riemann', '黎曼'], [1874, 'Cantor', '康托尔'], [1931, 'Gödel', '哥德尔'], [1936, 'Turing', '图灵'],
    [1963, 'Lorenz', '洛伦兹'], [1980, 'Mandelbrot', '曼德博'], [1994, 'Wiles', '怀尔斯'], [2003, 'Perelman', '佩雷尔曼'], [2026, 'Riemann · AI', '黎曼猜想 · AI'],
  ];
  const n = M.length, r0 = 62, r1 = 400, b = 0.15, a = r0;
  const nodes = M.map((m, k) => { const r = lerp(r0, r1, k / (n - 1)); const th = Math.log(r / a) / b; return { m, r, th }; });
  const thMax = nodes[n - 1].th;
  const spiral = th => { const r = a * Math.exp(b * th); return [r * Math.cos(th), r * Math.sin(th)]; };
  const SF = 900;
  return {
    draw(ctx, S) {
      const t = S.t, L = S.L;
      const cx = 960, cy = 500;
      const rot = -thMax - 0.15 + t * 0.025;
      const tEnd = L[2].e + 0.9;
      const gather = S.e(L[2].s - 0.2, L[2].e + 0.6);
      const zoom = lerp(1, 0.92, S.e(L[1].s, L[1].e));
      const P = th => { const p = spiral(th); const c = Math.cos(rot), s = Math.sin(rot); return [cx + (p[0] * c - p[1] * s) * zoom, cy + (p[0] * s + p[1] * c) * zoom * 0.86]; };
      const lit = (t - (L[0].s - 0.3)) / (L[0].e - L[0].s + 0.2) * n;
      const sa = 1 - gather;
      if (sa > 0) {
        // spiral path
        const thNow = lerp(-0.5, thMax, clamp(lit / n));
        const pts = []; for (let th = -1.2; th <= thNow; th += 0.04) pts.push(P(th));
        glowStroke(ctx, c => polyPartial(c, pts, 1), C.gold, 1.6, 10, 0.75 * sa);
        // continuation into the unknown
        const pc = S.e(L[1].s + 0.3, L[1].e + 0.3);
        if (pc > 0) {
          const ext = []; for (let th = thMax; th <= thMax + 1.6 * pc; th += 0.03) ext.push(P(th));
          ctx.save(); ctx.setLineDash([6, 9]); glowStroke(ctx, c => polyPartial(c, ext, 1), C.cyan, 1.8, 12, sa); ctx.restore();
          if (ext.length) { const e = ext[ext.length - 1]; halo(ctx, e[0], e[1], 50, '#9fe6ff', 0.8 * sa); dot(ctx, e[0], e[1], 5, '#fff', 16, sa); text(ctx, '?', e[0] + 30, e[1] - 10, { size: 48, italic: true, color: C.cyan, alpha: sa * S.o(L[1].s + 1.2, L[1].s + 1.8), glow: 14 }); }
        }
        nodes.forEach((nd, k) => {
          const la = clamp(lit - k); if (la <= 0) return;
          const p = P(nd.th);
          const flash = Math.exp(-Math.max(0, lit - k) * 1.2);
          halo(ctx, p[0], p[1], 40 + 30 * flash, '#ffd27a', (0.3 + 0.6 * flash) * sa);
          dot(ctx, p[0], p[1], 5 + 3 * flash, k === n - 1 ? C.cyan : C.gold2, 14, la * sa);
          const dirx = p[0] - cx, diry = p[1] - cy, dl = Math.hypot(dirx, diry) || 1;
          const ux = dirx / dl, uy = diry / dl;
          let al = ux > 0.45 ? 'left' : ux < -0.45 ? 'right' : 'center';
          let ox = ux * 22, oy = uy * 20 + (al === 'center' ? (uy > 0 ? 24 : -40) : -16);
          // the innermost milestone sits one loop inside 'Zero': label it in the open eye of the spiral
          if (k === 0) { al = 'center'; ox = cx - p[0]; oy = cy - p[1] - 26; }
          const yr = nd.m[0] < 0 ? `${-nd.m[0]} BCE` : String(nd.m[0]);
          const ta = la * sa * (k < n - 3 ? 1 - 0.4 * clamp(lit - k - 4) : 1);
          text(ctx, yr, p[0] + ox, p[1] + oy, { size: 14, font: F.sans, weight: 600, color: C.gold, align: al, alpha: ta, ls: 1 });
          text(ctx, nd.m[1], p[0] + ox, p[1] + oy + 19, { size: 17, font: F.sans, weight: 500, color: '#e6ecfb', align: al, alpha: ta });
          text(ctx, nd.m[2], p[0] + ox, p[1] + oy + 39, { size: 15, font: F.zhSans, weight: 400, color: 'rgba(242,220,166,0.85)', align: al, alpha: ta });
        });
      }
      // gather into sunflower, then title
      if (gather > 0) {
        const fade = 1 - S.e(tEnd - 0.4, tEnd + 1.2) * 0.62;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const cols = [C.gold, '#cfe1ff', C.teal];
        for (let g = 0; g < 3; g++) {
          ctx.fillStyle = cols[g]; ctx.shadowColor = cols[g]; ctx.shadowBlur = 6; ctx.globalAlpha = 0.85 * fade; ctx.beginPath();
          for (let i = g; i < SF; i += 3) {
            const k = Math.floor(i / SF * n); const src = P(nodes[k].th + (i % 7) * 0.05);
            const ang = i * 2.39996323 + t * 0.05, rr = 9.4 * Math.sqrt(i + 1) * lerp(1, 1.25, S.e(tEnd, S.dur));
            const tx = cx + Math.cos(ang) * rr, ty = 510 + Math.sin(ang) * rr;
            const d = (i % 13) / 13 * 0.4;
            const u = eio(clamp((gather - d) / (1 - d)));
            const x = lerp(src[0], tx, u), y = lerp(src[1], ty, u);
            const sz = 1.4 + (i % 5) * 0.35;
            ctx.moveTo(x + sz, y); ctx.arc(x, y, sz, 0, TAU);
          }
          ctx.fill();
        }
        ctx.restore();
      }
      if (t > tEnd - 0.4) {
        const TT = tEnd;
        const dim = S.e(TT - 0.3, TT + 0.6);
        ctx.save(); ctx.globalAlpha = 0.55 * dim; ctx.fillStyle = '#02040a'; ctx.beginPath(); ctx.ellipse(960, 520, 820, 260, 0, 0, TAU); ctx.filter = 'blur(40px)'; ctx.fill(); ctx.restore();
        const flash = Math.exp(-Math.max(0, t - TT) * 2.5) * sstep(TT - 0.2, TT, t);
        halo(ctx, 960, 480, 800, '#ffd58a', 0.4 * flash + 0.12 * dim);
        const word = 'MATHEMATICS', size = 150, ls = 26;
        ctx.save(); ctx.font = `500 ${size}px ${F.serif}`; ctx.letterSpacing = ls + 'px';
        const total = ctx.measureText(word).width - ls; ctx.restore();
        let x = 960 - total / 2;
        const grd = ctx.createLinearGradient(0, 380, 0, 540);
        grd.addColorStop(0, '#fff6dc'); grd.addColorStop(0.55, '#f4c76b'); grd.addColorStop(1, '#c98a2e');
        for (let i = 0; i < word.length; i++) {
          ctx.save(); ctx.font = `500 ${size}px ${F.serif}`;
          const cw = ctx.measureText(word[i]).width;
          const lt = t - (TT - 0.15 + i * 0.05);
          ctx.globalAlpha = eout(lt / 0.7); ctx.fillStyle = grd; ctx.shadowColor = 'rgba(255,200,110,0.6)'; ctx.shadowBlur = 30 * (0.5 + flash);
          ctx.textBaseline = 'alphabetic'; ctx.fillText(word[i], x, 520 + (1 - eout(lt / 0.9)) * 40);
          ctx.restore(); x += cw + ls;
        }
        const la = S.o(TT + 0.5, TT + 1.6);
        ctx.save(); ctx.globalAlpha = la; ctx.strokeStyle = hexA(C.gold, 0.8); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(960 - 380 * la, 568); ctx.lineTo(960 + 380 * la, 568); ctx.stroke(); ctx.restore();
        text(ctx, 'The Language of the Universe', 960, 622, { size: 50, italic: true, color: '#e9eefc', alpha: S.o(TT + 0.7, TT + 1.8), ls: 2 });
        text(ctx, '数 学 · 宇 宙 的 语 言', 960, 700, { size: 38, font: F.zhSerif, weight: 500, color: C.gold2, alpha: S.o(TT + 1.0, TT + 2.1), ls: 6 });
      }
    },
  };
})();

// ================================================================== END CARD
// "This video was created by Uio and Claude. If you enjoyed it, please consider subscribing."
// A faint golden spiral keeps turning behind the credit and a subscribe button.
SCENES.end = {
  draw(ctx, S) {
    const t = S.t, L = (i, w) => S.w(i, w);
    const tUio = L(0, 'uio'), tClaude = L(0, 'claude');
    const tEnj = L(1, 'enjoyed'), tSub = L(1, 'subscribing');
    const out = 1 - S.p(S.dur - 1.6, S.dur);                         // everything dims in the last moments
    // the golden spiral, as a trail of glowing points
    const rot = t * 0.05, sa = S.o(0, 1.2) * out;
    for (let k = 0; k < 150; k++) {
      const th = -1.2 + k * 0.105, r = 46 * Math.exp(0.15 * th);
      const x = 960 + r * Math.cos(th + rot), y = 470 + r * Math.sin(th + rot) * 0.86;
      const tw = 0.55 + 0.45 * Math.sin(t * 1.6 + k * 0.7);
      ctx.save(); ctx.globalAlpha = sa * 0.28 * tw; ctx.fillStyle = k % 9 === 0 ? C.cyan : C.gold;
      ctx.beginPath(); ctx.arc(x, y, 1.6 + k / 90, 0, TAU); ctx.fill(); ctx.restore();
    }
    halo(ctx, 960, 440, 620, '#ffd58a', 0.16 * sa);
    // created by Uio & Claude
    text(ctx, 'CREATED BY · 创作', 960, 330, { size: 20, font: F.sans, weight: 600, color: C.gold, alpha: S.o(0.1, 0.9) * out, ls: 6 });
    const nf = { size: 92, font: F.serif, weight: 500 }, af = { size: 62, font: F.serif, italic: true };
    const w1 = measure(ctx, 'Uio', nf), w2 = measure(ctx, ' & ', af), w3 = measure(ctx, 'Claude', nf);
    const x0 = 960 - (w1 + w2 + w3) / 2;
    text(ctx, 'Uio', x0, 420, { ...nf, align: 'left', color: '#fff6dc', alpha: S.o(tUio - 0.3, tUio + 0.4) * out, glow: 22, glowColor: C.gold });
    text(ctx, '&', x0 + w1 + w2 / 2, 424, { ...af, color: C.gold2, alpha: S.o(tUio, tClaude) * out });
    text(ctx, 'Claude', x0 + w1 + w2, 420, { ...nf, align: 'left', color: '#fff6dc', alpha: S.o(tClaude - 0.3, tClaude + 0.4) * out, glow: 22, glowColor: C.gold });
    text(ctx, '由 Uio 与 Claude 创作', 960, 500, { size: 26, font: F.zhSerif, color: C.gold2, alpha: S.o(tClaude, tClaude + 0.6) * out });
    // subscribe button, pressed on "subscribing"
    const sA = S.o(tEnj - 0.3, tEnj + 0.4) * out;
    if (sA > 0) {
      const bw = 470, bh = 84, bx = 960 - bw / 2, by = 620;
      const press = S.p(tSub - 0.1, tSub + 0.15) * (1 - S.p(tSub + 0.15, tSub + 0.45));
      const on = S.o(tSub, tSub + 0.3);
      ctx.save(); ctx.globalAlpha = sA;
      ctx.translate(960, by + bh / 2); ctx.scale(1 - 0.05 * press, 1 - 0.05 * press); ctx.translate(-960, -(by + bh / 2));
      ctx.shadowColor = C.gold; ctx.shadowBlur = 30 + 30 * on;
      const g = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
      g.addColorStop(0, mixHex('#1c2550', '#f4c76b', on)); g.addColorStop(1, mixHex('#141b3d', '#e89a3c', on));
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, bh / 2); ctx.fill();
      ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,223,158,0.75)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, bh / 2); ctx.stroke();
      ctx.restore();
      // a little bell that rings when the button is pressed
      const bxl = bx + 58, byl = by + bh / 2, ring = Math.sin(t * 18) * 0.25 * on * Math.exp(-Math.max(0, t - tSub) * 1.5);
      ctx.save(); ctx.globalAlpha = sA; ctx.translate(bxl, byl - 4); ctx.rotate(ring);
      ctx.fillStyle = '#fff6dc'; ctx.beginPath(); ctx.moveTo(-14, 10); ctx.quadraticCurveTo(-14, -16, 0, -16); ctx.quadraticCurveTo(14, -16, 14, 10); ctx.lineTo(18, 14); ctx.lineTo(-18, 14); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 18, 4, 0, TAU); ctx.fill(); ctx.restore();
      text(ctx, on > 0.5 ? 'Subscribed · 已订阅' : 'Subscribe · 订阅', 960 + 28, by + bh / 2 + 1, { size: 32, font: F.sans, weight: 600, color: on > 0.5 ? '#1a1206' : '#fff6dc', alpha: sA });
      text(ctx, 'Thank you for watching · 感谢观看', 960, 790, { size: 22, font: F.sans, weight: 300, color: 'rgba(230,236,255,0.75)', alpha: S.o(tSub + 0.4, tSub + 1.2) * out, ls: 1 });
    }
  },
};
