/* Mathematical furniture: theorem cards, proof steps revealed line by line, and the proof map. */
'use strict';
window.SETUP = window.SETUP || [];

// ------------------------------------------------------------------ theorem / lemma / definition cards
const KIND = {
  theorem: { en: 'THEOREM', zh: '定理', color: C.gold },
  lemma: { en: 'LEMMA', zh: '引理', color: C.cyan },
  definition: { en: 'DEFINITION', zh: '定义', color: C.violet },
  example: { en: 'EXAMPLE', zh: '例子', color: C.teal },
  proof: { en: 'PROOF', zh: '证明', color: C.rose },
  fact: { en: 'KEY FACT', zh: '关键事实', color: C.amber },
  corollary: { en: 'COROLLARY', zh: '推论', color: C.teal },
};
// o: {x, y, w, h, title, zh, kind}; draws the card and its header, returns the y where content may start
function theorem(ctx, o, a = 1) {
  const k = KIND[o.kind || 'theorem'];
  const h = o.h || 220;
  if (a <= 0.002) return o.y + 96;
  card(ctx, o.x, o.y, o.w, h, k.color, a);
  ctx.save(); ctx.globalAlpha *= a;
  const g = ctx.createLinearGradient(o.x, 0, o.x + o.w, 0);
  g.addColorStop(0, hexA(k.color, 0.9)); g.addColorStop(1, hexA(k.color, 0));
  ctx.fillStyle = g; ctx.fillRect(o.x + 1, o.y + 1, 5, h - 2);
  ctx.restore();
  const lx = o.x + 30;
  text(ctx, k.en, lx, o.y + 32, { size: 15, font: F.sans, weight: 600, color: k.color, align: 'left', ls: 4, alpha: a });
  const kw = measure(ctx, k.en, { size: 15, font: F.sans, weight: 600, ls: 4 });
  text(ctx, k.zh, lx + kw + 12, o.y + 33, { size: 16, font: F.zhSans, weight: 500, color: hexA(k.color, 0.85), align: 'left', ls: 2, alpha: a });
  if (o.title) {
    text(ctx, o.title, lx, o.y + 72, { size: 34, font: F.serif, weight: 600, color: C.white, align: 'left', alpha: a });
    if (o.zh) {
      const tw = measure(ctx, o.title, { size: 34, font: F.serif, weight: 600 });
      text(ctx, o.zh, lx + tw + 16, o.y + 74, { size: 24, font: F.zhSerif, weight: 500, color: C.gold2, align: 'left', alpha: a * 0.9 });
    }
    return o.y + 112;
  }
  return o.y + 64;
}

// ------------------------------------------------------------------ proof steps, one per narrated line
// items: [[lineIdx, texId, cueWord?, k?], ...]; each step is wiped in when its line (or k-th cue word) is spoken,
// numbered, and dimmed once the next one arrives. o: {dy, alpha, num}
function steps(ctx, S, items, x, y, o = {}) {
  const dy = o.dy || 76, A = o.alpha ?? 1;
  const at = it => it[2] ? S.w(it[0], it[2], it[3] || 0) : S.s(it[0]);
  items.forEach(([li, id, word, kk], k) => {
    const t0 = at(items[k]);
    const a = sstep(t0 - 0.2, t0 + 0.5, S.t) * A;
    if (a <= 0.002) return;
    const next = items[k + 1];
    const t1 = next ? at(next) : 1e9;
    const dim = 1 - 0.38 * sstep(t1 - 0.2, t1 + 0.6, S.t);
    const yy = y + k * dy;
    if (o.num !== false) {
      dot(ctx, x + 10, yy, 13, hexA(C.gold, 0.16), 0, a);
      text(ctx, String(k + 1), x + 10, yy + 1, { size: 17, font: F.sans, weight: 600, color: C.gold, alpha: a * dim });
    }
    tex(id, x + (o.num === false ? 0 : 44), yy, { anchor: 'left', alpha: a * dim, reveal: eout((S.t - t0 + 0.2) / 0.9) });
  });
}

// ------------------------------------------------------------------ the proof map
// Fifteen results; each lights when the narration finishes the line that completes its proof.
const PROOF_MAP = (() => {
  const N = [
    // id, u, v, English, Chinese, owning scene, a phrase of the owning line (its end lights the node)
    ['tower', 0.00, 0.04, 'Tower law', '塔定律', 'fields', 'They are independent: if a combination'],
    ['distinct', 0.00, 0.26, 'Distinct roots', '无重根', 'splitting', 'Proof: a repeated root of f'],
    ['extend', 0.19, 0.15, 'Extension lemma', '延拓引理', 'splitting', 'Now L is a splitting field over K(α)'],
    ['order', 0.37, 0.15, '|Gal| = [L : K]', '群的阶 = 次数', 'galois', 'Proof: an automorphism of L fixing K'],
    ['artin', 0.37, 0.36, "Artin's theorem", '阿廷定理', 'artin', 'Every element of L is a combination of the y'],
    ['ftgt', 0.56, 0.22, 'Fundamental theorem', '基本定理', 'fundamental', 'Conversely, if H = Gal(L/E) is normal'],
    ['unity', 0.56, 0.42, 'Roots of unity', '单位根', 'radicals', 'Every automorphism sends ζ to another primitive root'],
    ['kummer', 0.56, 0.56, 'Adjoining n-th roots', '添加 n 次根', 'radicals', 'Each automorphism σ sends α to α times'],
    ['quotients', 0.56, 0.70, 'Subgroups, quotients', '子群与商群', 'radicals', 'Lemma four: a quotient of a solvable group'],
    ['radical', 0.77, 0.46, 'Radicals ⇒ solvable', '根式 ⇒ 可解', 'radicals', 'Finally, L is a splitting field inside M'],
    ['independent', 0.37, 0.85, 'sᵢ independent', 'sᵢ 代数无关', 'general', 'Different exponents give different leading monomials'],
    ['sn', 0.56, 0.85, 'Gal = Sₙ', '伽罗瓦群 = Sₙ', 'general', 'On the other hand, the Galois group shuffles'],
    ['commutator', 0.37, 1.00, '3-cycle lemma', '三轮换引理', 'five', 'Any 3-cycle can be written this way'],
    ['notsolvable', 0.56, 1.00, 'Sₙ not solvable', 'Sₙ 不可解', 'five', 'So, step by step, every group in the chain'],
    ['theorem', 0.97, 0.72, 'No formula', '没有求根公式', 'conclusion', 'By the radical theorem, its Galois group would be solvable'],
  ];
  const E = [['tower', 'extend'], ['distinct', 'extend'], ['extend', 'order'], ['order', 'ftgt'], ['artin', 'ftgt'],
    ['ftgt', 'radical'], ['unity', 'radical'], ['kummer', 'radical'], ['quotients', 'radical'],
    ['independent', 'sn'], ['commutator', 'notsolvable'], ['radical', 'theorem'], ['sn', 'theorem'], ['notsolvable', 'theorem']];
  const nodes = {};
  for (const [id, u, v, en, zh, scene, phrase] of N) {
    const sc = TIMELINE.scenes.find(s => s.id === scene);
    const ln = sc && sc.lines.find(l => l.en.includes(phrase));
    if (!ln) (window.MISSES = window.MISSES || new Set()).add('proofmap:' + id);
    nodes[id] = { id, u, v, en, zh, lit: ln ? ln.end : 1e9 };
  }
  function draw(ctx, T, o) {
    const A = o.alpha ?? 1; if (A <= 0.002) return;
    const mini = !!o.mini, pad = mini ? 6 : 90;
    const P = n => [o.x + pad + n.u * (o.w - 2 * pad), o.y + (mini ? 6 : 40) + n.v * (o.h - (mini ? 12 : 80))];
    const on = n => sstep(n.lit, n.lit + 0.9, T);
    const show = n => o.reveal ? sstep(o.reveal(n), o.reveal(n) + 0.8, T) : 1;
    ctx.save(); ctx.globalAlpha *= A;
    for (const [a, b] of E) {
      const na = nodes[a], nb = nodes[b], [x1, y1] = P(na), [x2, y2] = P(nb);
      const s = Math.min(show(na), show(nb)); if (s <= 0.002) continue;
      const l = on(na);
      const mx = (x1 + x2) / 2;
      const path = c => { c.moveTo(x1, y1); c.bezierCurveTo(mx, y1, mx, y2, x2, y2); };
      glowStroke(ctx, path, 'rgba(215,210,255,0.5)', mini ? 0.8 : 1.6, 0, s * 0.45);
      if (l > 0) glowStroke(ctx, path, C.gold, mini ? 1.1 : 2.4, mini ? 4 : 12, s * l * 0.85);
    }
    for (const n of N.map(r => nodes[r[0]])) {
      const [x, y] = P(n), l = on(n), s = show(n); if (s <= 0.002) continue;
      const fresh = clamp(1 - (T - n.lit) / 2.2) * (T >= n.lit ? 1 : 0);
      if (mini) {
        dot(ctx, x, y, 3.2, 'rgba(215,210,255,0.5)', 0, s * (1 - l));
        if (l > 0) jewel(ctx, x, y, 3.4 + 2 * fresh, n.id === 'theorem' ? C.rose : C.gold2, s * l);
        if (fresh > 0) glowStroke(ctx, c => c.arc(x, y, 6 + 22 * (1 - fresh), 0, TAU), C.gold, 1.2, 6, s * fresh);
      } else {
        const big = n.id === 'theorem';
        const fs = big ? 30 : 24, w = Math.max(measure(ctx, n.en, { size: fs, font: F.serif, weight: 600 }),
          measure(ctx, n.zh, { size: 18, font: F.zhSans })) + 40, h = 66;
        const col = big ? C.rose : C.gold;
        ctx.save(); ctx.globalAlpha *= s;
        ctx.fillStyle = `rgba(14,12,34,${0.55 + 0.25 * l})`; ctx.beginPath(); roundRect(ctx, x - w / 2, y - h / 2, w, h, 14); ctx.fill();
        ctx.strokeStyle = l > 0 ? hexA(col, 0.35 + 0.6 * l) : 'rgba(215,210,255,0.25)'; ctx.lineWidth = 1.5;
        if (l > 0) { ctx.shadowColor = col; ctx.shadowBlur = 18 * l + 30 * fresh; }
        ctx.beginPath(); roundRect(ctx, x - w / 2, y - h / 2, w, h, 14); ctx.stroke();
        ctx.restore();
        const pt = o.pulse && o.pulse[n.id];
        if (pt !== undefined) { const q = (T - pt) / 1.6; if (q > 0 && q < 1) { ctx.save(); ctx.globalAlpha *= s * (1 - q); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.shadowColor = col; ctx.shadowBlur = 24; const g = 14 + 30 * eout(q); ctx.beginPath(); roundRect(ctx, x - w / 2 - g, y - h / 2 - g, w + 2 * g, h + 2 * g, 14 + g); ctx.stroke(); ctx.restore(); } }
        text(ctx, n.en, x, y - 10, { size: fs, font: F.serif, weight: 600, color: l > 0.5 ? C.white : 'rgba(230,226,255,0.62)', alpha: s });
        text(ctx, n.zh, x, y + 18, { size: 18, font: F.zhSans, weight: 400, color: l > 0.5 ? C.gold2 : 'rgba(255,231,176,0.45)', alpha: s });
      }
    }
    ctx.restore();
  }
  return { draw, nodes, unlit: T => Object.values(nodes).filter(n => n.lit > T).map(n => n.id) };
})();
window.PROOF_MAP = PROOF_MAP;

// ------------------------------------------------------------------ cues and panels
// A cue is a line index (its start), [line, 'end'], or [line, word, k?, dt?] (the k-th spoken word starting so, plus dt).
function cue(S, c) {
  if (c == null) return 1e9;
  if (typeof c === 'number') return S.s(c);
  if (c[1] === 'end') return S.e(c[0]) + (c[2] || 0);
  return S.w(c[0], c[1], c[2] || 0) + (c[3] || 0);
}
// 0..1 visibility between two cues, with a soft fade in and a quicker fade out
function vis(S, from, to, d = 0.6) {
  const a = cue(S, from), b = to == null ? 1e9 : cue(S, to);
  return sstep(a - 0.15, a + d, S.t) * (1 - sstep(b - 0.55, b + 0.05, S.t));
}
// progress 0..1 of an animation that starts at a cue and lasts dur seconds
function prog(S, c, dur = 1) { return clamp((S.t - cue(S, c)) / dur); }
// a formula between two cues; o.wipe reveals it left to right as it arrives
function show(S, id, x, y, from, to, o = {}) {
  const a = vis(S, from, to) * (o.alpha ?? 1);
  if (a > 0.002) tex(id, x, y, { ...o, alpha: a, reveal: o.wipe ? eout((S.t - cue(S, from) + 0.15) / (o.wipeDur || 1.1)) : 1 });
  return a;
}
// canvas text between two cues
function label(ctx, S, s, x, y, from, to, o = {}) {
  const a = vis(S, from, to) * (o.alpha ?? 1);
  if (a > 0.002) text(ctx, s, x, y, { ...o, alpha: a });
  return a;
}
// panels: [{from, to, tex: [[id, x, y, {at?, wipe?, ...}]], labels: [[s, x, y, {at?, ...}]], draw(ctx, S, a)}]
// a panel is visible between its cues; an item's own `at` cue delays it inside the panel
function panels(ctx, S, list) {
  for (const P of list) {
    const pa = vis(S, P.from, P.to);
    if (pa <= 0.002) continue;
    if (P.draw) { ctx.save(); P.draw(ctx, S, pa); ctx.restore(); }
    for (const [id, x, y, o = {}] of P.tex || []) {
      const from = o.at ?? P.from;
      const a = pa * vis(S, from, o.until ?? null) * (o.alpha ?? 1);
      if (a > 0.002) tex(id, x, y, { ...o, alpha: a, reveal: o.wipe ? eout((S.t - cue(S, from) + 0.15) / (o.wipeDur || 1.1)) : 1 });
    }
    for (const [s, x, y, o = {}] of P.labels || []) {
      const a = pa * vis(S, o.at ?? P.from, o.until ?? null) * (o.alpha ?? 1);
      if (a > 0.002) text(ctx, s, x, y, { ...o, alpha: a });
    }
  }
}
// register formulas at page setup: defs([[id, latex, size?, color?], ...])
function defs(list) { SETUP.push(() => { for (const [id, l, s, c] of list) defTex(id, l, s || 48, c || C.white); }); }

// ------------------------------------------------------------------ shared pictures
// n labelled dots on a circle; perm (0-based array, perm[i] = image of i) moves tokens along arcs with progress p
function permDots(ctx, cx, cy, R, n, perm, p, a = 1, o = {}) {
  if (a <= 0.002) return;
  const pos = i => { const t = -PI / 2 + i * TAU / n; return [cx + R * Math.cos(t), cy + R * Math.sin(t)]; };
  const cols = o.colors || [C.gold, C.cyan, C.rose, C.lime, C.violet, C.amber, C.teal];
  ctx.save(); ctx.globalAlpha *= a;
  for (let i = 0; i < n; i++) { const [x, y] = pos(i); dot(ctx, x, y, 30, 'rgba(215,210,255,0.08)'); glowStroke(ctx, c => c.arc(x, y, 30, 0, TAU), 'rgba(215,210,255,0.35)', 1.2, 0); }
  if (perm && o.arrows !== false) for (let i = 0; i < n; i++) {
    const j = perm[i]; if (j === i) continue;
    const [x1, y1] = pos(i), [x2, y2] = pos(j);
    const mx = (x1 + x2) / 2 + (cx - (x1 + x2) / 2) * -0.25, my = (y1 + y2) / 2 + (cy - (y1 + y2) / 2) * -0.25;
    const bend = (x1 + x2 === 2 * cx && y1 + y2 === 2 * cy) ? 0 : 1;
    const qx = lerp((x1 + x2) / 2, mx, bend) + (y2 - y1) * 0.18, qy = lerp((y1 + y2) / 2, my, bend) - (x2 - x1) * 0.18;
    const sh = 36 / Math.hypot(x2 - x1, y2 - y1);
    const P0 = [lerp(x1, qx, sh), lerp(y1, qy, sh)], P2 = [lerp(x2, qx, sh), lerp(y2, qy, sh)];
    glowStroke(ctx, c => { c.moveTo(P0[0], P0[1]); c.quadraticCurveTo(qx, qy, P2[0], P2[1]); }, hexA(o.arrow || C.gold, 0.7), 2, 6);
    const ang = Math.atan2(P2[1] - qy, P2[0] - qx);
    glowStroke(ctx, c => arrowHead(c, P2[0], P2[1], ang, 12), hexA(o.arrow || C.gold, 0.8), 2, 6);
  }
  const lbl = o.labels || Array.from({ length: n }, (_, i) => String(i + 1));
  for (let i = 0; i < n; i++) {
    const src = o.from ? o.from[i] : i, j = perm ? perm[src] : src;
    const [x1, y1] = pos(src), [x2, y2] = pos(j);
    const e = eio(p);
    const qx = (x1 + x2) / 2 + (y2 - y1) * 0.18, qy = (y1 + y2) / 2 - (x2 - x1) * 0.18;
    const x = (1 - e) * (1 - e) * x1 + 2 * (1 - e) * e * qx + e * e * x2, y = (1 - e) * (1 - e) * y1 + 2 * (1 - e) * e * qy + e * e * y2;
    jewel(ctx, x, y, 11, cols[i % cols.length], 1);
    text(ctx, lbl[i], x, y - 30, { size: 26, font: F.serif, weight: 600, color: C.white });
  }
  ctx.restore();
}
// a labelled rounded box (English over Chinese), centred at x, y; returns its width
function pill(ctx, x, y, en, zh, col = C.gold, a = 1, o = {}) {
  if (a <= 0.002) return 0;
  const fs = o.size || 28;
  const w = o.w || Math.max(measure(ctx, en, { size: fs, font: F.serif, weight: 600 }), zh ? measure(ctx, zh, { size: 18, font: F.zhSans }) : 0) + 44;
  const h = o.h || (zh ? 72 : 54);
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = o.fill || 'rgba(14,12,34,0.7)'; ctx.beginPath(); roundRect(ctx, x - w / 2, y - h / 2, w, h, 14); ctx.fill();
  ctx.strokeStyle = hexA(col, 0.85); ctx.lineWidth = 1.6; if (o.glow) { ctx.shadowColor = col; ctx.shadowBlur = o.glow; }
  ctx.beginPath(); roundRect(ctx, x - w / 2, y - h / 2, w, h, 14); ctx.stroke();
  ctx.restore();
  text(ctx, en, x, y - (zh ? 11 : 0), { size: fs, font: F.serif, weight: 600, color: o.color || C.white, alpha: a });
  if (zh) text(ctx, zh, x, y + 19, { size: 18, font: F.zhSans, weight: 400, color: C.gold2, alpha: a * 0.9 });
  return w;
}
// straight arrow from (x1, y1) to (x2, y2), drawn up to progress p
function arrow(ctx, x1, y1, x2, y2, col = C.gold, a = 1, p = 1, w = 2.2) {
  if (a <= 0.002 || p <= 0) return;
  const x = lerp(x1, x2, p), y = lerp(y1, y2, p);
  glowStroke(ctx, c => { c.moveTo(x1, y1); c.lineTo(x, y); }, col, w, 8, a);
  glowStroke(ctx, c => arrowHead(c, x, y, Math.atan2(y2 - y1, x2 - x1), 13), col, w, 8, a);
}
// a red cross
function cross(ctx, x, y, r, a = 1) {
  glowStroke(ctx, c => { c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); }, C.red, 4, 12, a);
}
// complex-plane axes centred at cx, cy
function cplane(ctx, cx, cy, w, h, a = 1) {
  if (a <= 0.002) return;
  glowStroke(ctx, c => { c.moveTo(cx - w / 2, cy); c.lineTo(cx + w / 2, cy); c.moveTo(cx, cy - h / 2); c.lineTo(cx, cy + h / 2); }, 'rgba(215,210,255,0.4)', 1.2, 0, a);
  text(ctx, 'Re', cx + w / 2 + 22, cy, { size: 20, font: F.sans, color: C.dim, alpha: a });
  text(ctx, 'Im', cx, cy - h / 2 - 20, { size: 20, font: F.sans, color: C.dim, alpha: a });
}
// roots of a polynomial (coefficients highest first, real) by Durand–Kerner
function polyRoots(cf) {
  const n = cf.length - 1, a = cf.map(c => c / cf[0]);
  const mul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];
  const div = (p, q) => { const d = q[0] * q[0] + q[1] * q[1]; return [(p[0] * q[0] + p[1] * q[1]) / d, (p[1] * q[0] - p[0] * q[1]) / d]; };
  const ev = z => a.reduce((s, c) => { const m = mul(s, z); return [m[0] + c, m[1]]; }, [0, 0]);
  let r = Array.from({ length: n }, (_, k) => { const t = 0.4 + k * TAU / n; return [1.1 * Math.cos(t), 1.1 * Math.sin(t)]; });
  for (let it = 0; it < 500; it++) r = r.map((z, i) => {
    let d = [1, 0]; r.forEach((w, j) => { if (j !== i) d = mul(d, [z[0] - w[0], z[1] - w[1]]); });
    const q = div(ev(z), d); return [z[0] - q[0], z[1] - q[1]];
  });
  return r;
}

// the three roots of x^3 - 2 in the complex plane, labelled 1, 2, 3 (∛2, ∛2ω, ∛2ω²).
// o.move: {kind: 'conj' | 'rot', p} animates complex conjugation or ∛2 -> ∛2ω; o.names shows ∛2-style names
function cubePlane(ctx, cx, cy, s, a, o = {}) {
  if (a <= 0.002) return;
  cplane(ctx, cx, cy, 3.4 * s, 3.2 * s, a);
  glowStroke(ctx, c => c.arc(cx, cy, s, 0, TAU), 'rgba(215,210,255,0.22)', 1, 0, a);
  const r = Math.cbrt(2) * s, cols = [C.gold, C.cyan, C.rose];
  const names = ['∛2', '∛2·ω', '∛2·ω²'];
  for (let k = 0; k < 3; k++) {
    let ang = k * TAU / 3, x, y;
    const m = o.move;
    if (m && m.kind === 'rot') { ang += eio(m.p) * TAU / 3; x = cx + r * Math.cos(ang); y = cy - r * Math.sin(ang); }
    else { x = cx + r * Math.cos(ang); y = cy - r * Math.sin(ang); if (m && m.kind === 'conj') y = lerp(y, cy + r * Math.sin(ang), eio(m.p)); }
    jewel(ctx, x, y, 9, cols[k], a);
    text(ctx, String(k + 1), x, y - 28, { size: 26, font: F.serif, weight: 600, color: C.white, alpha: a });
    if (o.names) {
      if (x > cx + 5) text(ctx, names[k], x + 4, y + 36, { size: 26, font: F.serif, italic: true, color: cols[k], alpha: a * o.names });
      else text(ctx, names[k], x - 22, y + (y < cy ? -4 : 4), { size: 26, font: F.serif, italic: true, color: cols[k], alpha: a * o.names, align: 'right' });
    }
  }
  if (o.omega) { const x = cx + s * Math.cos(TAU / 3), y = cy - s * Math.sin(TAU / 3); dot(ctx, x, y, 5, C.violet, 8, a * o.omega); text(ctx, 'ω', x + 20, y + 16, { size: 28, font: F.serif, italic: true, color: C.violet, alpha: a * o.omega }); }
}
// a Hasse diagram: nodes [[texId, x, y, w, color?]], edges [[i, j, label?]]; o.lab: alpha of edge labels
function lattice(ctx, nodes, edges, a, o = {}) {
  if (a <= 0.002) return;
  for (const [i, j, l] of edges) {
    const [, x1, y1] = nodes[i], [, x2, y2] = nodes[j];
    const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
    glowStroke(ctx, c => { c.moveTo(x1 + ux * 34, y1 + uy * 34); c.lineTo(x2 - ux * 34, y2 - uy * 34); }, 'rgba(215,210,255,0.45)', 1.6, 0, a);
    if (l && o.lab) text(ctx, l, (x1 + x2) / 2 + (x2 >= x1 ? 14 : -14), (y1 + y2) / 2, { size: 24, font: F.serif, weight: 600, color: C.gold, alpha: a * o.lab });
  }
  for (const [id, x, y, w, col] of nodes) {
    const hl = col || 'rgba(215,210,255,0.35)';
    ctx.save(); ctx.globalAlpha *= a;
    ctx.fillStyle = 'rgba(14,12,34,0.85)'; ctx.beginPath(); roundRect(ctx, x - w / 2, y - 30, w, 60, 14); ctx.fill();
    ctx.strokeStyle = hl; ctx.lineWidth = 1.6; if (col) { ctx.shadowColor = col; ctx.shadowBlur = 14; }
    ctx.beginPath(); roundRect(ctx, x - w / 2, y - 30, w, 60, 14); ctx.stroke(); ctx.restore();
    tex(id, x, y, { alpha: a });
  }
}
