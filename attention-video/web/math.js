/* Furniture: cards, steps revealed line by line, word cues, panels, pills and arrows. */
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
