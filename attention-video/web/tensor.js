/* Tensors: grids of numbers with their shapes, abstract slabs, a matrix product filling in, softmax bars,
   and one [n x 512] slab splitting into eight heads. Every box stays above the subtitles (y < 900). */
'use strict';

// identity colour of each kind of tensor (the same everywhere in the film)
const KC = { x: '#e9b8d8', q: '#3ab4ff', k: '#ffa94d', v: '#2ef2b0', o: '#9a7bff', w: '#c8c8dc', a: '#ffd27a', s: '#ff7a59' };
const HEADC = ['#3ab4ff', '#2ef2b0', '#ffd27a', '#ff7a59', '#e64dff', '#9a7bff', '#b8f25c', '#2ee6f0'];
const MONO = '"Cascadia Mono", Consolas, "DejaVu Sans Mono", Menlo, monospace';
const LAYOUT_SEEN = new Set();
function layoutCheck(label, x, y, w, h) {
  if (y + h > 900.5 || x < -0.5 || y < -0.5 || x + w > W + 0.5) {
    const key = String(label);
    if (!LAYOUT_SEEN.has(key)) { LAYOUT_SEEN.add(key); console.warn('LAYOUT', key, Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  }
}

// fill colour of a cell: the tensor's colour, brighter for larger |v| (vmax sets the scale)
function valueColor(v, kind = 'w', vmax = 1) {
  const col = KC[kind] || kind;
  if (v == null) return 'rgba(8,8,20,0.9)';
  const t = clamp(Math.abs(v) / (vmax || 1));
  return hexA(col, 0.07 + 0.6 * t);
}
function fmtNum(v, digits = 2) {
  if (v == null) return '−∞';
  if (Number.isInteger(v)) return v < 0 ? '−' + (-v) : String(v);
  const s = v.toFixed(digits);
  return s.startsWith('-') ? '−' + s.slice(1) : s;
}

// A matrix as a grid. o: {cell = 62, gap = 5, digits = 2, kind, vmax, label, shape, alpha, reveal (rows, 0..1),
// hi: {rows, cols, cells}, hiColor, mask (0..1: shade above the diagonal), values = true, rows / cols (token labels),
// cellAlpha(i, j) -> 0..1, size (font), labelTex (a KaTeX id instead of label text), key (names it in LAYOUT warnings)}. Returns the box and a cell locator.
function grid(ctx, M, x, y, o = {}) {
  const n = M.length, m = M[0].length;
  const cs = o.cell || 62, gp = o.gap ?? 5, A = o.alpha ?? 1;
  const w = m * cs + (m - 1) * gp, h = n * cs + (n - 1) * gp;
  const box = { x, y, w, h, cs, gp, at: (i, j) => [x + j * (cs + gp) + cs / 2, y + i * (cs + gp) + cs / 2] };
  layoutCheck(o.key || o.label || 'grid', x - (o.rows ? 120 : 0), y - (o.cols ? 40 : 0) - (o.label || o.labelTex ? 50 : 0), w + (o.rows ? 120 : 0), h + (o.cols ? 40 : 0) + (o.label || o.labelTex ? 50 : 0) + (o.shape ? 34 : 0));
  if (A <= 0.002) return box;
  const vmax = o.vmax ?? Math.max(1e-9, ...M.flat().filter(v => v != null).map(Math.abs));
  const rev = o.reveal ?? 1;
  const fs = o.size || Math.round(cs * 0.36);
  ctx.save(); ctx.globalAlpha *= A;
  for (let i = 0; i < n; i++) {
    const ra = clamp(rev * n - i);
    if (ra <= 0) continue;
    for (let j = 0; j < m; j++) {
      const ca = ra * (o.cellAlpha ? o.cellAlpha(i, j) : 1);
      if (ca <= 0.002) continue;
      const cx = x + j * (cs + gp), cy = y + i * (cs + gp);
      const masked = (o.mask ?? 0) * (j > i ? 1 : 0);
      ctx.save(); ctx.globalAlpha *= ca;
      ctx.fillStyle = valueColor(M[i][j], o.kind, vmax); ctx.beginPath(); roundRect(ctx, cx, cy, cs, cs, 7); ctx.fill();
      ctx.strokeStyle = hexA(KC[o.kind] || C.white, 0.35); ctx.lineWidth = 1; ctx.stroke();
      if (masked > 0) { ctx.fillStyle = `rgba(4,3,12,${0.82 * masked})`; ctx.beginPath(); roundRect(ctx, cx, cy, cs, cs, 7); ctx.fill(); }
      ctx.restore();
      if (o.values !== false) {
        const s = masked > 0.5 ? '−∞' : fmtNum(M[i][j], o.digits ?? 2);
        text(ctx, s, cx + cs / 2, cy + cs / 2 + 1, { size: fs, font: MONO, weight: 500, color: masked > 0.5 ? hexA(C.red, 0.9) : C.white, alpha: ca });
      }
    }
  }
  // highlights
  const hc = o.hiColor || C.gold2;
  if (o.hi) {
    const ring = (rx, ry, rw, rh, ha = 1) => glowStroke(ctx, c => roundRect(c, rx - 4, ry - 4, rw + 8, rh + 8, 10), hc, 2.4, 14, ha);
    for (const i of o.hi.rows || []) ring(x, y + i * (cs + gp), w, cs);
    for (const j of o.hi.cols || []) ring(x + j * (cs + gp), y, cs, h);
    for (const [i, j] of o.hi.cells || []) ring(x + j * (cs + gp), y + i * (cs + gp), cs, cs);
  }
  // token labels
  if (o.rows) o.rows.forEach((s, i) => text(ctx, s, x - 16, y + i * (cs + gp) + cs / 2, { size: 24, font: F.serif, weight: 500, italic: true, color: C.gold2, align: 'right' }));
  if (o.cols) o.cols.forEach((s, j) => text(ctx, s, x + j * (cs + gp) + cs / 2, y - 22, { size: 22, font: F.serif, weight: 500, italic: true, color: C.gold2 }));
  ctx.restore();
  if (o.labelTex) tex(o.labelTex, x, y - (o.cols ? 66 : 34), { anchor: 'left', alpha: A });
  else if (o.label) text(ctx, o.label, x, y - (o.cols ? 66 : 32), { size: 34, font: F.math, italic: true, color: KC[o.kind] || C.white, align: 'left', alpha: A });
  if (o.shape) text(ctx, o.shape, x + w / 2, y + h + 26, { size: 20, font: MONO, color: 'rgba(230,228,250,0.75)', alpha: A });
  return box;
}

// An abstract tensor: a slab with a little depth. o: {kind, shape, depth (stacked copies), alpha, label, color}
function slab(ctx, x, y, w, h, o = {}) {
  const A = o.alpha ?? 1, col = o.color || KC[o.kind] || C.white, d = o.depth || 1;
  layoutCheck(o.label || o.shape || 'slab', x, y - (o.label ? 40 : 0) - (d - 1) * 10, w + (d - 1) * 10, h + (o.shape ? 34 : 0) + (o.label ? 40 : 0) + (d - 1) * 10);
  const box = { x, y, w, h };
  if (A <= 0.002) return box;
  ctx.save(); ctx.globalAlpha *= A;
  for (let k = d - 1; k >= 0; k--) {
    const ox = k * 10, oy = -k * 10;
    const g = ctx.createLinearGradient(x + ox, y + oy, x + ox + w, y + oy + h);
    g.addColorStop(0, hexA(col, 0.5)); g.addColorStop(1, hexA(col, 0.2));
    ctx.fillStyle = g; ctx.beginPath(); roundRect(ctx, x + ox, y + oy, w, h, 8); ctx.fill();
    ctx.strokeStyle = hexA(col, 0.9); ctx.lineWidth = 1.5; ctx.stroke();
  }
  ctx.restore();
  if (o.label) text(ctx, o.label, x + w / 2, y - 24 - (d - 1) * 10, { size: 30, font: F.math, italic: true, color: col, alpha: A });
  if (o.shape) text(ctx, o.shape, x + w / 2, y + h + 24, { size: 20, font: MONO, color: 'rgba(230,228,250,0.8)', alpha: A });
  return box;
}

// C = A B, filling in: as p goes 0 -> 1, cell (i, j) of C is computed from row i of A and column j of B.
// boxes: {a, b} from grid(); cAt: [x, y] where C's grid goes; o: grid options for C (kind, digits, ...), plus trail = true.
function matmul(ctx, A, B, Cm, boxes, cAt, p, o = {}) {
  const n = Cm.length, m = Cm[0].length, N = n * m;
  const k = p >= 1 ? N : Math.floor(clamp(p) * N);
  const cur = Math.min(k, N - 1), ci = Math.floor(cur / m), cj = cur % m;
  const doneAlpha = (i, j) => { const idx = i * m + j; return idx < k ? 1 : (idx === k && p < 1 ? clamp(p * N - k) : 0); };
  const cb = grid(ctx, Cm, cAt[0], cAt[1], { ...o, cellAlpha: doneAlpha });
  if (p > 0 && p < 1) {
    const a = o.alpha ?? 1;
    const hc = o.hiColor || C.gold2;
    const ra = boxes.a, rb = boxes.b;
    glowStroke(ctx, c => roundRect(c, ra.x - 4, ra.y + ci * (ra.cs + ra.gp) - 4, ra.w + 8, ra.cs + 8, 10), hc, 2.4, 14, a);
    glowStroke(ctx, c => roundRect(c, rb.x + cj * (rb.cs + rb.gp) - 4, rb.y - 4, rb.cs + 8, rb.h + 8, 10), hc, 2.4, 14, a);
    const [tx, ty] = cb.at(ci, cj);
    glowStroke(ctx, c => roundRect(c, tx - cb.cs / 2 - 4, ty - cb.cs / 2 - 4, cb.cs + 8, cb.cs + 8, 10), hc, 2.6, 16, a);
  }
  return cb;
}

// One row of weights as bars. o: {labels, digits = 2, kind = 'a', max = 1, alpha, gap = 14, title, hi (index)}
function rowBars(ctx, values, x, y, w, h, o = {}) {
  const A = o.alpha ?? 1, n = values.length, gp = o.gap ?? 14;
  const bw = (w - (n - 1) * gp) / n, mx = o.max ?? 1, col = KC[o.kind || 'a'] || o.kind;
  layoutCheck(o.title || 'bars', x, y - (o.title ? 40 : 0) - 30, w, h + (o.labels ? 40 : 0) + 30 + (o.title ? 40 : 0));
  if (A <= 0.002) return { x, y, w, h };
  ctx.save(); ctx.globalAlpha *= A;
  ctx.strokeStyle = 'rgba(220,218,255,0.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x - 8, y + h); ctx.lineTo(x + w + 8, y + h); ctx.stroke();
  ctx.restore();
  values.forEach((v, i) => {
    const bh = h * clamp(v / mx), bx = x + i * (bw + gp);
    const hi = o.hi === i;
    glowFill(ctx, c => roundRect(c, bx, y + h - bh, bw, Math.max(bh, 1.5), 5), hexA(col, hi ? 0.95 : 0.7), hi ? 18 : 0, A);
    if (o.digits !== null) text(ctx, fmtNum(v, o.digits ?? 2), bx + bw / 2, y + h - bh - 18, { size: o.size || 20, font: MONO, color: C.white, alpha: A * (bh > 0.5 || v > 0 ? 1 : 0.6) });
    if (o.labels) text(ctx, o.labels[i], bx + bw / 2, y + h + 24, { size: 22, font: F.serif, italic: true, weight: 500, color: C.gold2, alpha: A });
  });
  if (o.title) text(ctx, o.title, x, y - 44, { size: 24, font: F.sans, weight: 500, color: 'rgba(235,232,255,0.85)', align: 'left', alpha: A });
  return { x, y, w, h };
}

// One [n x 512] slab splitting into eight [n x 64] heads (p 0 -> 1), then concatenating back (p 1 -> 2).
// o: {w = 960, h = 150, spread = 34, alpha, labels = true, n = 'n'}
function splitHeads(ctx, x, y, p, o = {}) {
  const A = o.alpha ?? 1, Wd = o.w || 960, Ht = o.h || 150, sp = o.spread ?? 34;
  const s = p <= 1 ? eio(p) : eio(2 - p);
  const sw = Wd / 8, tot = Wd + 7 * sp * s;
  const x0 = x + (Wd - tot) / 2;
  layoutCheck('heads', x - (7 * sp) / 2, y - 60, Wd + 7 * sp, Ht + 100);
  if (A <= 0.002) return;
  for (let k = 0; k < 8; k++) {
    const bx = x0 + k * (sw + sp * s), lift = Math.sin(s * PI / 2) * (k % 2 ? 10 : -10) * s;
    ctx.save(); ctx.globalAlpha *= A;
    const col = HEADC[k];
    ctx.fillStyle = hexA(col, 0.18 + 0.25 * s); ctx.beginPath(); roundRect(ctx, bx, y + lift, sw, Ht, s > 0.05 ? 7 : 0); ctx.fill();
    ctx.strokeStyle = hexA(col, 0.4 + 0.5 * s); ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
    if (o.labels !== false && s > 0.3) {
      text(ctx, `head ${k + 1}`, bx + sw / 2, y + lift + Ht / 2 - 12, { size: 20, font: F.sans, weight: 600, color: col, alpha: A * sstep(0.3, 0.8, s) });
      text(ctx, `[${o.n || 'n'} × 64]`, bx + sw / 2, y + lift + Ht / 2 + 16, { size: 16, font: MONO, color: 'rgba(235,232,255,0.8)', alpha: A * sstep(0.3, 0.8, s) });
    }
  }
  if (o.labels !== false) text(ctx, `[${o.n || 'n'} × 512]`, x + Wd / 2, y + Ht + 30, { size: 22, font: MONO, color: 'rgba(235,232,255,0.8)', alpha: A * (1 - sstep(0.1, 0.4, s)) });
}
