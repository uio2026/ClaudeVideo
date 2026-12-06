/* Scenes: X Keeping Secrets, outro, end card. */
'use strict';

// elliptic curve y^2 = x^3 - x + 1 over the reals and over F_97
const EC = (() => {
  const f = x => x * x * x - x + 1;
  const p = 97;
  const pw = (b, e) => { let r = 1; b %= p; while (e) { if (e & 1) r = r * b % p; b = b * b % p; e >>= 1; } return r; };
  const inv = a => pw(mod(a, p), p - 2);
  const add = (P, Q) => {
    if (!P) return Q; if (!Q) return P;
    if (P[0] === Q[0] && mod(P[1] + Q[1], p) === 0) return null;
    const m = (P[0] === Q[0] && P[1] === Q[1]) ? mod((3 * P[0] * P[0] - 1) * inv(2 * P[1]), p) : mod((Q[1] - P[1]) * inv(Q[0] - P[0]), p);
    const x3 = mod(m * m - P[0] - Q[0], p);
    return [x3, mod(m * (P[0] - x3) - P[1], p)];
  };
  const pts = [];
  for (let x = 0; x < p; x++) for (let y = 0; y < p; y++) if (mod(y * y - (x * x * x - x + 1), p) === 0) pts.push([x, y]);
  const order = P => { let Q = P, n = 1; while (Q) { Q = add(Q, P); n++; if (n > 200) break; } return n; };
  let G = pts.find(P => order(P) === pts.length + 1) || pts.reduce((a, b) => order(b) > order(a) ? b : a);
  const mult = []; let Q = G; for (let k = 1; k <= 60 && Q; k++) { mult.push(Q); Q = add(Q, G); }
  // real-curve construction
  const P1 = [-1.05, -Math.sqrt(f(-1.05))], Q1 = [0.65, Math.sqrt(f(0.65))];
  const m = (Q1[1] - P1[1]) / (Q1[0] - P1[0]), x3 = m * m - P1[0] - Q1[0], y3 = P1[1] + m * (x3 - P1[0]);
  return { f, p, pts, G, mult, P1, Q1, T: [x3, y3], R: [x3, -y3], m, order: order(G) };
})();

function padlock(ctx, x, y, s, col, a) {
  if (a <= 0.002) return;
  glowStroke(ctx, c => { c.moveTo(x - s * 0.45, y - s * 0.1); c.lineTo(x - s * 0.45, y - s * 0.45); c.arc(x, y - s * 0.45, s * 0.45, PI, 0); c.lineTo(x + s * 0.45, y - s * 0.1); }, col, s * 0.11, 16, a);
  ctx.save(); ctx.globalAlpha *= a;
  const g = ctx.createLinearGradient(x, y - s * 0.1, x, y + s * 0.75);
  g.addColorStop(0, hexA(col, 0.95)); g.addColorStop(1, hexA(col, 0.55));
  ctx.shadowColor = col; ctx.shadowBlur = 24;
  ctx.fillStyle = g; ctx.beginPath(); roundRect(ctx, x - s * 0.62, y - s * 0.12, s * 1.24, s * 0.9, s * 0.12); ctx.fill();
  ctx.restore();
  dot(ctx, x, y + s * 0.25, s * 0.1, '#0a0816', 0, a);
  glowStroke(ctx, c => { c.moveTo(x, y + s * 0.3); c.lineTo(x, y + s * 0.5); }, '#0a0816', s * 0.07, 0, a);
}

function drawQR(ctx, x0, y0, ms, a, damage, heal, t) {
  if (a <= 0.002) return;
  const M = DATA.qr, n = M.length;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = '#f6f2ff'; ctx.shadowColor = 'rgba(160,140,255,0.6)'; ctx.shadowBlur = 40;
  ctx.fillRect(x0 - ms * 2, y0 - ms * 2, (n + 4) * ms, (n + 4) * ms);
  ctx.restore();
  const r = mulberry(1960);
  const bandA = (i, j) => { const d = (i - j * 0.55 - 6); return Math.abs(d) < 3.2 + 1.5 * Math.sin(j * 0.9); };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    let v = M[i][j];
    const rr = r();
    const hit = bandA(i, j) && j > 3 && j < n - 2;
    const healed = clamp((heal * (n + 8) - j) / 4);
    if (hit && damage > 0 && rr < 0.75 * damage && healed < 1) v = rr < 0.3 ? 1 - v : (rr < 0.55 ? 0 : 1);
    if (!v) continue;
    const x = x0 + j * ms, y = y0 + i * ms;
    ctx.save(); ctx.globalAlpha *= a;
    const glow = hit && healed > 0 && healed < 1 ? 1 : 0;
    ctx.fillStyle = glow ? '#5b3cff' : '#120e2a';
    if (glow) { ctx.shadowColor = '#8f7bff'; ctx.shadowBlur = 16; }
    ctx.fillRect(x, y, ms + 0.5, ms + 0.5);
    ctx.restore();
  }
  // the scratch itself
  const sa = damage * (1 - heal);
  if (sa > 0.01) {
    ctx.save(); ctx.globalAlpha *= a * sa;
    ctx.strokeStyle = 'rgba(70,40,30,0.55)'; ctx.lineWidth = ms * 2.2; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let j = 2; j <= n - 1; j++) { const i = 6 + j * 0.55 + Math.sin(j * 1.7) * 0.8; const X = x0 + j * ms, Y = y0 + i * ms; if (j === 2) ctx.moveTo(X, Y); else ctx.lineTo(X, Y); }
    ctx.stroke(); ctx.restore();
  }
  // healing sweep
  if (heal > 0 && heal < 1) {
    const sx = x0 + heal * (n + 8) * ms - 4 * ms;
    const g = ctx.createLinearGradient(sx - 80, 0, sx + 20, 0);
    g.addColorStop(0, 'rgba(120,100,255,0)'); g.addColorStop(1, 'rgba(160,140,255,0.55)');
    ctx.save(); ctx.globalAlpha *= a; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(sx - 80, y0 - ms * 2, 100, (n + 4) * ms); ctx.restore();
  }
}

// ================================================================== X KEEPING SECRETS
SCENES.secrets = {
  draw(ctx, S) {
    const t = S.t, L = (i, w, k) => S.w(i, w, k);
    const tAdded = L(0, 'added'), tLine = L(0, 'line'), tThird = L(0, 'third'), tRefl = L(0, 'reflect'), tSum = L(0, 'sum');
    const tFin = L(1, 'finite'), tShat = L(1, 'shatters'), tEasy = L(1, 'easy'), tUndo = L(1, 'undoing'), tImp = L(1, 'impossible');
    const tMsg = L(2, 'messages'), tPay = L(2, 'payments'), tNet = L(2, 'internet');
    const tQR = L(3, 'qr'), tScr = L(3, 'scratched'), tPoly = L(3, 'polynomials'), tReb = L(3, 'rebuild'), tLost = L(3, 'lost');
    // ---- the chord-and-tangent law on the real curve
    const rA = S.o(0.3, 1.4) * (1 - S.p(tFin - 0.3, tShat + 0.2));
    if (rA > 0) {
      const ox = 760, oy = 500, sc = 122;
      const X = x => ox + x * sc, Y = y => oy - y * sc;
      glowStroke(ctx, c => { c.moveTo(X(-1.8), oy); c.lineTo(X(2.4), oy); c.moveTo(ox, Y(2.55)); c.lineTo(ox, Y(-2.55)); }, 'rgba(220,215,255,0.22)', 1, 0, rA);
      const x0 = -1.32472, up = [], dn = [];
      for (let k = 0; k <= 260; k++) { const x = x0 + (1.99 - x0) * Math.pow(k / 260, 1.6); const y = Math.sqrt(Math.max(0, EC.f(x))); up.push([X(x), Y(y)]); dn.push([X(x), Y(-y)]); }
      const cur = dn.slice().reverse().concat(up);
      glowStroke(ctx, c => polyPartial(c, cur, S.p(0.4, 2.0)), C.teal, 3.5, 18, rA);
      tex('ecr', 1460, 230, { alpha: S.o(1.2, 2.0) * rA });
      const P = EC.P1, Q = EC.Q1, T3 = EC.T, R = EC.R;
      const pa = S.o(tAdded - 0.2, tAdded + 0.4) * rA;
      jewel(ctx, X(P[0]), Y(P[1]), 10, C.gold, pa); text(ctx, 'P', X(P[0]) - 28, Y(P[1]) + 6, { size: 34, font: F.math, italic: true, color: C.gold, alpha: pa });
      jewel(ctx, X(Q[0]), Y(Q[1]), 10, C.cyan, pa); text(ctx, 'Q', X(Q[0]) - 10, Y(Q[1]) - 32, { size: 34, font: F.math, italic: true, color: C.cyan, alpha: pa });
      const lp = S.p(tLine - 0.1, tThird + 0.1);
      if (lp > 0) {
        const xa = P[0] - 0.35, xb = T3[0] + 0.3;
        glowStroke(ctx, c => { c.moveTo(X(xa), Y(P[1] + EC.m * (xa - P[0]))); const xe = lerp(xa, xb, eio(lp)); c.lineTo(X(xe), Y(P[1] + EC.m * (xe - P[0]))); }, '#ffffff', 2, 12, rA * 0.9);
      }
      const ta = S.o(tThird - 0.1, tThird + 0.4) * rA;
      jewel(ctx, X(T3[0]), Y(T3[1]), 9, '#ffffff', ta);
      const rp = S.p(tRefl - 0.1, tRefl + 0.8);
      if (rp > 0) {
        ctx.save(); ctx.setLineDash([9, 8]);
        glowStroke(ctx, c => { c.moveTo(X(T3[0]), Y(T3[1])); c.lineTo(X(T3[0]), Y(lerp(T3[1], R[1], eio(rp)))); }, C.rose, 2, 10, rA);
        ctx.restore();
        const ra = S.o(tRefl + 0.5, tRefl + 1.0) * rA;
        jewel(ctx, X(R[0]), Y(R[1]), 13, C.rose, ra);
        text(ctx, 'P + Q', X(R[0]) + 70, Y(R[1]) + 4, { size: 38, font: F.math, italic: true, color: C.rose, alpha: S.o(tSum - 0.3, tSum + 0.3) * rA, glow: 10 });
      }
      const ga = S.o(tSum, tSum + 0.6) * rA;
      text(ctx, 'the points form a group', 1460, 300, { size: 36, font: F.serif, italic: true, color: C.gold2, alpha: ga });
      text(ctx, '椭圆曲线上的点构成一个群', 1460, 348, { size: 26, font: F.zhSerif, color: hexA(C.gold2, 0.8), alpha: ga });
    }
    // ---- over F_97: scattered points, and the one-way street
    const fA = S.o(tFin - 0.2, tShat + 0.4) * (1 - S.p(tQR - 0.6, tQR + 0.1));
    if (fA > 0) {
      const gs = 6.4, x0 = 620, y0 = 505 + 48 * gs;
      const X = x => x0 + x * gs, Y = y => y0 - y * gs;
      const dim = 1 - 0.85 * S.io(tMsg - 0.5, tMsg + 0.3);
      ctx.save(); ctx.globalAlpha *= fA * dim;
      ctx.strokeStyle = 'rgba(200,195,255,0.12)'; ctx.lineWidth = 1; ctx.strokeRect(X(0) - 4, Y(96) - 4, 97 * gs + 8, 97 * gs + 8);
      ctx.setLineDash([6, 8]); ctx.strokeStyle = 'rgba(255,79,139,0.35)'; ctx.beginPath(); ctx.moveTo(X(0), Y(48.5)); ctx.lineTo(X(96), Y(48.5)); ctx.stroke();
      ctx.restore();
      const sh = S.p(tShat - 0.4, tShat + 1.2);
      EC.pts.forEach(([x, y], i) => {
        const d = clamp((sh * 1.3 - (i % 13) / 13 * 0.3));
        if (d <= 0) return;
        dot(ctx, X(x), Y(y), 3.4, hsl(160 + y * 2.2, 90, 64), 8, fA * dim * d);
      });
      text(ctx, '𝔽₉₇', X(96) + 50, Y(92), { size: 44, font: F.serif, italic: true, color: C.teal, alpha: fA * dim, align: 'left' });
      text(ctx, `${EC.pts.length + 1} points`, X(96) + 50, Y(84), { size: 24, font: F.serif, italic: true, color: 'rgba(230,255,245,0.7)', alpha: fA * dim, align: 'left' });
      // repeated addition hops
      const hp = S.p(tEasy - 0.6, tUndo + 0.2);
      const K = Math.min(EC.mult.length, Math.floor(hp * 22) + 1);
      if (hp > 0) {
        glowStroke(ctx, c => { for (let k = 0; k < K; k++) { const [x, y] = EC.mult[k]; if (!k) c.moveTo(X(x), Y(y)); else c.lineTo(X(x), Y(y)); } }, hexA(C.gold, 0.45), 1.3, 6, fA * dim);
        for (let k = 0; k < K; k++) { const [x, y] = EC.mult[k]; dot(ctx, X(x), Y(y), k === K - 1 ? 7 : 4.5, k === 0 ? C.cyan : C.gold, 10, fA * dim); }
        const [gx, gy] = EC.mult[0]; text(ctx, 'G', X(gx) + 14, Y(gy) - 14, { size: 28, font: F.math, italic: true, color: C.cyan, alpha: fA * dim });
        const [lx, ly] = EC.mult[K - 1];
        text(ctx, `${K}·G`, X(lx) + 16, Y(ly) + 22, { size: 26, font: F.math, italic: true, color: C.gold2, alpha: fA * dim * (1 - S.p(tUndo, tUndo + 0.4)) });
      }
      const ea = S.o(tEasy - 0.3, tEasy + 0.3) * fA * dim;
      text(ctx, 'easy:  G → k·G', 1500, 380, { size: 34, font: F.serif, italic: true, color: C.gold2, alpha: ea, align: 'left' });
      const ua = S.o(tUndo - 0.2, tUndo + 0.4) * fA * dim;
      text(ctx, 'hard:  k·G → k = ?', 1500, 450, { size: 34, font: F.serif, italic: true, color: C.rose, alpha: ua, align: 'left' });
      if (ua > 0) { const [lx, ly] = EC.mult[K - 1]; halo(ctx, X(lx), Y(ly), 120, C.rose, ua * 0.6); }
      text(ctx, 'with 256-bit keys, reversing it would take', 1500, 510, { size: 21, font: F.sans, weight: 300, color: 'rgba(240,235,255,0.7)', alpha: S.o(tImp - 0.2, tImp + 0.5) * fA * dim, align: 'left' });
      text(ctx, 'longer than the age of the universe', 1500, 540, { size: 21, font: F.sans, weight: 300, color: 'rgba(240,235,255,0.7)', alpha: S.o(tImp - 0.2, tImp + 0.5) * fA * dim, align: 'left' });
      // guardians
      const gA = S.o(tMsg - 0.4, tMsg + 0.3) * fA;
      if (gA > 0) {
        padlock(ctx, 960, 400, 190, C.teal, gA);
        text(ctx, 'https', 960, 600, { size: 40, font: F.sans, weight: 600, color: C.teal, alpha: gA, ls: 6 });
        const icons = [[560, 520, tMsg, 'messages · 信息'], [960, 760, tPay, 'payments · 支付'], [1360, 520, tNet, 'the internet · 互联网']];
        icons.forEach(([x, y, tt, lab], k) => {
          const a = S.o(tt - 0.2, tt + 0.4) * gA;
          if (a <= 0) return;
          card(ctx, x - 110, y - 70, 220, 140, [C.cyan, C.gold, C.violet][k], a);
          if (k === 0) glowStroke(ctx, c => { c.rect(x - 46, y - 40, 92, 58); c.moveTo(x - 46, y - 40); c.lineTo(x, y - 6); c.lineTo(x + 46, y - 40); }, C.cyan, 2.4, 10, a);
          if (k === 1) { glowStroke(ctx, c => roundRect(c, x - 50, y - 40, 100, 62, 8), C.gold, 2.4, 10, a); glowStroke(ctx, c => { c.moveTo(x - 50, y - 24); c.lineTo(x + 50, y - 24); }, C.gold, 6, 0, a); }
          if (k === 2) { glowStroke(ctx, c => { c.arc(x, y - 10, 34, 0, TAU); c.ellipse(x, y - 10, 15, 34, 0, 0, TAU); c.moveTo(x - 34, y - 10); c.lineTo(x + 34, y - 10); }, C.violet, 2.2, 10, a); }
          text(ctx, lab, x, y + 46, { size: 22, font: F.serif, italic: true, color: 'rgba(245,240,255,0.9)', alpha: a });
        });
        text(ctx, 'secp256k1:  y² = x³ + 7   ·   Curve25519', 960, 852, { size: 20, font: F.sans, weight: 300, color: 'rgba(230,225,255,0.55)', alpha: S.o(tNet, tNet + 0.6) * gA, ls: 1 });
      }
    }
    // ---- QR code and Reed-Solomon repair
    const qA = S.o(tQR - 0.3, tQR + 0.5);
    if (qA > 0) {
      const ms = 17, n = DATA.qr.length, x0 = 780 - n * ms / 2, y0 = 500 - n * ms / 2;
      drawQR(ctx, x0, y0, ms, qA, S.o(tScr - 0.2, tScr + 0.4), S.p(tReb - 0.3, tLost + 0.4), t);
      text(ctx, 'Reed–Solomon codes', 1450, 360, { size: 46, font: F.serif, italic: true, weight: 500, color: '#e6ddff', alpha: S.o(tPoly - 0.4, tPoly + 0.3) * qA, glow: 12, glowColor: C.violet });
      text(ctx, '里德–所罗门码', 1450, 415, { size: 30, font: F.zhSerif, color: hexA(C.gold2, 0.9), alpha: S.o(tPoly - 0.2, tPoly + 0.5) * qA, ls: 4 });
      tex('rs', 1450, 500, { alpha: S.o(tPoly, tPoly + 0.6) * qA });
      text(ctx, 'level H: up to 30% damage repaired', 1450, 580, { size: 24, font: F.sans, weight: 300, color: 'rgba(240,235,255,0.75)', alpha: S.o(tReb, tReb + 0.6) * qA, ls: 0.5 });
      text(ctx, 'this code really scans: “THE BEAUTY OF ABSTRACT ALGEBRA”', 780, 820, { size: 20, font: F.sans, weight: 300, color: 'rgba(230,225,255,0.55)', alpha: S.o(tLost, tLost + 0.6) * qA, ls: 0.5 });
    }
  },
};
defTex('ecr', String.raw`y^2 = x^3 - x + 1`, 40, '#c9fff0', 8);
defTex('rs', String.raw`\text{polynomials over } \mathrm{GF}(2^8)`, 32, '#f4f2fb', 4);

// ================================================================== OUTRO
SCENES.outro = {
  draw(ctx, S) {
    const t = S.t, L = (i, w, k) => S.w(i, w, k);
    const tHow = L(0, 'combine');
    const tCr = L(1, 'crystals'), tUns = L(1, 'unsolvable'), tPart = L(1, 'particles'), tSec = L(1, 'secrets');
    const tLook = L(2, 'look'), tBeau = L(2, 'beautiful'), tGrp = L(2, 'group'), tIn = L(2, 'inside');
    // ---- the Cayley graph of D4: how the symmetries combine
    const cgA = S.o(0.2, 1.4) * (1 - S.p(tLook - 0.4, tLook + 0.6));
    if (cgA > 0) {
      const cx = 960, cy = 480, R1 = 250, R2 = 125, spin = t * 0.12;
      const pos = e => { const outer = e < 4, k = e % 4, ang = -PI / 2 + spin + k * PI / 2; const r = outer ? R1 : R2; return [cx + r * Math.cos(ang), cy + r * Math.sin(ang)]; };
      // r-edges and s-edges, with travelling sparks
      for (let e = 0; e < 8; e++) {
        const a = pos(e), b = pos(D4.then(e, 1)), c = pos(D4.then(e, 4));
        glowStroke(ctx, g => { g.moveTo(...a); g.lineTo(...b); }, hexA(C.cyan, 0.75), 2.4, 12, cgA);
        const u = mod(t * 0.6 + e * 0.13, 1);
        dot(ctx, lerp(a[0], b[0], u), lerp(a[1], b[1], u), 4, '#ffffff', 10, cgA * Math.sin(PI * u));
        if (e < 4) {
          glowStroke(ctx, g => { g.moveTo(...a); g.lineTo(...c); }, hexA(C.rose, 0.75), 2.4, 12, cgA);
          const v = mod(t * 0.5 + e * 0.21, 1);
          dot(ctx, lerp(a[0], c[0], v), lerp(a[1], c[1], v), 4, '#ffffff', 10, cgA * Math.sin(PI * v));
        }
      }
      for (let e = 0; e < 8; e++) {
        const [x, y] = pos(e);
        jewel(ctx, x, y, 13, D4.els[e].col, cgA);
        const out = [x - cx, y - cy], l = Math.hypot(...out) || 1;
        text(ctx, D4.els[e].name, x + out[0] / l * 40, y + out[1] / l * 40, { size: 30, font: F.math, italic: true, color: D4.els[e].col, alpha: cgA });
      }
      const la = S.o(tHow - 0.4, tHow + 0.4) * cgA;
      text(ctx, 'Cayley graph of D₄ · 凯莱图', 960, 812, { size: 24, font: F.serif, italic: true, color: 'rgba(240,235,255,0.7)', alpha: la });
      text(ctx, '— combine with r', 900, 848, { size: 22, font: F.serif, italic: true, color: C.cyan, alpha: la, align: 'right' });
      text(ctx, '— combine with s', 1020, 848, { size: 22, font: F.serif, italic: true, color: C.rose, alpha: la, align: 'left' });
      // four medallions: the story so far
      const meds = [
        [420, 300, tCr, C.teal, (x, y, r) => drawCrystal(ctx, x, y, 34, -0.4 + t * 0.05, 0.6 + t * 0.3, 1, 1)],
        [1500, 300, tUns, C.rose, (x, y, r) => ICOSA.draw(ctx, x, y, r * 0.62, { ax: 0.5 + t * 0.3, ay: t * 0.4 })],
        [420, 680, tPart, C.violet, (x, y, r) => { const ps = [[0, -60], [-35, -20], [35, -20], [-17, 20], [17, 20], [0, 58]]; ps.forEach(([dx, dy], i) => jewel(ctx, x + dx * 1.2 - 0, y + dy * 1.1 - 4, 9, [C.cyan, C.violet, C.violet, C.rose, C.rose, C.gold][i], 1)); }],
        [1500, 680, tSec, C.gold, (x, y, r) => padlock(ctx, x, y - 10, 86, C.gold, 1)],
      ];
      for (const [x, y, tt, col, inner] of meds) {
        const a = S.o(tt - 0.3, tt + 0.4) * cgA;
        if (a <= 0) continue;
        medallion(ctx, x, y, 118, a, col, () => inner(x, y, 118));
      }
    }
    // ---- kaleidoscope, the hidden group, and the title
    const kA = S.o(tLook - 0.4, tLook + 1.8);
    if (kA > 0) {
      const tEnd = S.e(2) + 1.0;
      kaleido(ctx, S, { cx: 960, cy: 480, R: lerp(200, 1250, eout(S.p(tLook - 0.4, tLook + 3.2))), N: 12, zoom: 1.8, mode: 1, hue: 0.45 + t * 0.008,
        kc: [0.7 + 0.03 * Math.sin(t * 0.2), 0.75 + 0.03 * Math.cos(t * 0.16)], twist: t * 0.02, bright: 1.1 * kA * (1 - 0.45 * S.io(tEnd - 0.5, tEnd + 1.0)), alpha: 1 });
      // its mirror lines: the dihedral group D12
      const ml = pulse(tGrp - 0.3, tEnd + 0.2, t, 0.5);
      if (ml > 0) {
        for (let k = 0; k < 12; k++) {
          const a = t * 0.02 + k * PI / 12;
          glowStroke(ctx, c => { c.moveTo(960 - 560 * Math.cos(a), 480 - 560 * Math.sin(a)); c.lineTo(960 + 560 * Math.cos(a), 480 + 560 * Math.sin(a)); }, '#ffffff', 1.4, 12, ml * 0.55);
        }
        text(ctx, 'D₁₂', 960, 480, { size: 90, font: F.serif, italic: true, weight: 600, color: '#ffffff', alpha: ml, glow: 30, glowColor: C.gold });
      }
      const ta = S.o(tEnd + 0.4, tEnd + 1.6);
      drawTitle(ctx, 960, 460, ta, t, S.p(tEnd + 0.8, tEnd + 3.0));
      const cr = S.o(tEnd + 2.2, tEnd + 3.0);
      if (cr > 0) {
        text(ctx, 'Narration: neural text-to-speech  ·  Music: an original score generated in code  ·  Visuals: generated in code', 960, 900, { size: 20, font: F.sans, weight: 300, color: 'rgba(240,235,255,0.7)', alpha: cr, ls: 0.6 });
        text(ctx, '旁白：神经网络语音合成  ·  音乐：代码生成的原创配乐  ·  画面：代码生成', 960, 936, { size: 18, font: F.zhSans, color: 'rgba(255,217,143,0.65)', alpha: cr, ls: 1 });
      }
    }
  },
};

// ================================================================== END CARD
// "This video was created by Uio and Claude. If you enjoyed it, please consider subscribing."
// The closing kaleidoscope keeps turning, dimmed, behind the credit and a subscribe button.
SCENES.end = {
  draw(ctx, S) {
    const t = S.t, L = (i, w, k) => S.w(i, w, k);
    const tUio = L(0, 'uio'), tClaude = L(0, 'claude');
    const tEnj = L(1, 'enjoyed'), tSub = L(1, 'subscribing');
    const outro = TIMELINE.scenes.find(sc => sc.id === 'outro');
    const tt = t + S.start - (outro ? outro.start : S.start);       // the outro's clock, so the pattern keeps turning
    kaleido(ctx, S, { cx: 960, cy: 480, R: 1250, N: 12, zoom: 1.8, mode: 1, hue: 0.45 + tt * 0.008,
      kc: [0.7 + 0.03 * Math.sin(tt * 0.2), 0.75 + 0.03 * Math.cos(tt * 0.16)], twist: tt * 0.02,
      bright: lerp(0.6, 0.3, S.io(0, 1.4)) * (1 - 0.6 * S.p(S.dur - 1.6, S.dur)), alpha: 1 });
    ctx.save(); ctx.fillStyle = 'rgba(8,5,22,0.45)'; ctx.fillRect(0, 0, 1920, 1080); ctx.restore();
    // created by Uio & Claude
    text(ctx, 'CREATED BY · 创作', 960, 330, { size: 20, font: F.sans, weight: 600, color: C.cyan, alpha: S.o(0.1, 0.9), ls: 6 });
    const nf = { size: 92, font: F.serif, weight: 500 }, af = { size: 62, font: F.serif, italic: true };
    const w1 = measure(ctx, 'Uio', nf), w2 = measure(ctx, ' & ', af), w3 = measure(ctx, 'Claude', nf);
    const x0 = 960 - (w1 + w2 + w3) / 2;
    text(ctx, 'Uio', x0, 420, { ...nf, align: 'left', color: '#fbf7ff', alpha: S.o(tUio - 0.3, tUio + 0.4), glow: 24, glowColor: C.violet });
    text(ctx, '&', x0 + w1 + w2 / 2, 424, { ...af, color: C.gold2, alpha: S.o(tUio, tClaude) });
    text(ctx, 'Claude', x0 + w1 + w2, 420, { ...nf, align: 'left', color: '#fbf7ff', alpha: S.o(tClaude - 0.3, tClaude + 0.4), glow: 24, glowColor: C.violet });
    text(ctx, '由 Uio 与 Claude 创作', 960, 500, { size: 26, font: F.zhSerif, color: C.gold2, alpha: S.o(tClaude, tClaude + 0.6) });
    // subscribe button, pressed on "subscribing"
    const sA = S.o(tEnj - 0.3, tEnj + 0.4);
    if (sA > 0) {
      const bw = 470, bh = 84, bx = 960 - bw / 2, by = 620;
      const press = S.p(tSub - 0.1, tSub + 0.15) * (1 - S.p(tSub + 0.15, tSub + 0.45));
      const on = S.o(tSub, tSub + 0.3);
      ctx.save(); ctx.globalAlpha = sA;
      ctx.translate(960, by + bh / 2); ctx.scale(1 - 0.05 * press, 1 - 0.05 * press); ctx.translate(-960, -(by + bh / 2));
      ctx.shadowColor = mixHex(C.violet, C.cyan, on); ctx.shadowBlur = 30 + 30 * on;
      const g = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
      g.addColorStop(0, mixHex('#2c2458', '#9a7bff', on)); g.addColorStop(1, mixHex('#1c1a44', '#2ec5f0', on));
      ctx.fillStyle = g; ctx.beginPath(); roundRect(ctx, bx, by, bw, bh, bh / 2); ctx.fill();
      ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(200,235,255,0.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); roundRect(ctx, bx, by, bw, bh, bh / 2); ctx.stroke();
      ctx.restore();
      // a little bell that rings when the button is pressed
      const bxl = bx + 58, byl = by + bh / 2, ring = Math.sin(t * 18) * 0.25 * on * Math.exp(-Math.max(0, t - tSub) * 1.5);
      ctx.save(); ctx.globalAlpha = sA; ctx.translate(bxl, byl - 4); ctx.rotate(ring);
      ctx.fillStyle = '#f4f0ff'; ctx.beginPath(); ctx.moveTo(-14, 10); ctx.quadraticCurveTo(-14, -16, 0, -16); ctx.quadraticCurveTo(14, -16, 14, 10); ctx.lineTo(18, 14); ctx.lineTo(-18, 14); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 18, 4, 0, TAU); ctx.fill(); ctx.restore();
      text(ctx, on > 0.5 ? 'Subscribed · 已订阅' : 'Subscribe · 订阅', 960 + 28, by + bh / 2 + 1, { size: 32, font: F.sans, weight: 600, color: '#ffffff', alpha: sA });
      text(ctx, 'Thank you for watching · 感谢观看', 960, 790, { size: 22, font: F.sans, weight: 300, color: 'rgba(240,235,255,0.75)', alpha: S.o(tSub + 0.4, tSub + 1.2), ls: 1 });
    }
  },
};
