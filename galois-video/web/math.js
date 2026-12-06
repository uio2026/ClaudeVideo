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
// items: [[lineIdx, texId, cueWord?], ...]; each step is wiped in when its line (or cue word) is spoken,
// numbered, and dimmed once the next one arrives. o: {dy, alpha, num}
function steps(ctx, S, items, x, y, o = {}) {
  const dy = o.dy || 76, A = o.alpha ?? 1;
  items.forEach(([li, id, word], k) => {
    const t0 = word ? S.w(li, word) : S.s(li);
    const a = sstep(t0 - 0.2, t0 + 0.5, S.t) * A;
    if (a <= 0.002) return;
    const next = items[k + 1];
    const t1 = next ? (next[2] ? S.w(next[0], next[2]) : S.s(next[0])) : 1e9;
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
        text(ctx, n.en, x, y - 10, { size: fs, font: F.serif, weight: 600, color: l > 0.5 ? C.white : 'rgba(230,226,255,0.62)', alpha: s });
        text(ctx, n.zh, x, y + 18, { size: 18, font: F.zhSans, weight: 400, color: l > 0.5 ? C.gold2 : 'rgba(255,231,176,0.45)', alpha: s });
      }
    }
    ctx.restore();
  }
  return { draw, nodes, unlit: T => Object.values(nodes).filter(n => n.lit > T).map(n => n.id) };
})();
window.PROOF_MAP = PROOF_MAP;
