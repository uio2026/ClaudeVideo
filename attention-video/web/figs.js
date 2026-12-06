/* The paper's own figures and tables (rendered by tools/fetch_paper.py), with their credit while on screen;
   plots (curves and axes); heatmaps. */
'use strict';
window.PRELOAD = window.PRELOAD || [];
const FIGIMG = {};
for (const id in (window.PAPER || {})) {
  const im = new Image();
  FIGIMG[id] = im;
  PRELOAD.push(new Promise(res => { im.onload = res; im.onerror = () => { console.error('missing paper figure', id, '(run tools/fetch_paper.py)'); res(); }; }));
  im.src = PAPER[id].src;
}
const FIG_SEEN = new Set();
const FIG_BOX = { x: 150, y: 205, w: 1540, h: 640 };  // z = 1 fits the image here: below the chapter title and the corner map, above the subtitles

// cam: {u, v, z} = centre of view in image fractions, zoom (1 = whole image fits FIG_BOX); o: {box, credit = true, card = true}
function paperFig(ctx, id, cam, a = 1, o = {}) {
  const P = PAPER[id], im = FIGIMG[id];
  if (a <= 0.002 || !P) return null;
  const bx = o.box || FIG_BOX;
  const fit = Math.min(bx.w / P.w, bx.h / P.h), sc = fit * (cam.z ?? 1);
  if (sc > 1.5 && !FIG_SEEN.has(id)) { FIG_SEEN.add(id); console.warn('FIG SCALE', id, sc.toFixed(2)); }
  const cx = bx.x + bx.w / 2, cy = bx.y + bx.h / 2;
  const u = cam.u ?? 0.5, v = cam.v ?? 0.5;
  const dx = cx - u * P.w * sc, dy = cy - v * P.h * sc, dw = P.w * sc, dh = P.h * sc;
  // the visible part: the image clipped to the box
  const vx = Math.max(dx, bx.x), vy = Math.max(dy, bx.y), vw = Math.min(dx + dw, bx.x + bx.w) - vx, vh = Math.min(dy + dh, bx.y + bx.h) - vy;
  if (vw <= 0 || vh <= 0) return null;
  ctx.save(); ctx.globalAlpha *= a;
  if (o.card !== false) {
    ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40; ctx.fillStyle = '#ffffff';
    ctx.beginPath(); roundRect(ctx, vx - 14, vy - 14, vw + 28, vh + 28, 10); ctx.fill(); ctx.shadowBlur = 0;
  }
  ctx.beginPath(); ctx.rect(vx, vy, vw, vh); ctx.clip();
  ctx.imageSmoothingQuality = 'high';
  if (im && im.complete && im.naturalWidth) ctx.drawImage(im, dx, dy, dw, dh);
  ctx.restore();
  if (o.credit !== false) figCredit(ctx, id, a);
  return { x: dx, y: dy, w: dw, h: dh, sc, vis: { x: vx, y: vy, w: vw, h: vh }, map: (fu, fv) => [dx + fu * dw, dy + fv * dh] };
}
// the credit line (bottom-left, above the subtitles)
function figCredit(ctx, id, a = 1) {
  const P = PAPER[id]; if (!P || a <= 0.002) return;
  text(ctx, P.credit.en, 88, 862, { size: 15, font: F.sans, weight: 400, color: 'rgba(235,232,255,0.78)', align: 'left', alpha: a });
  text(ctx, P.credit.zh, 88, 884, { size: 14, font: F.zhSans, weight: 400, color: 'rgba(255,217,143,0.7)', align: 'left', alpha: a });
}
// a highlight rectangle over part of a figure, in image fractions [u0, v0, u1, v1]
function figMark(ctx, r, rect, col = C.gold, a = 1) {
  if (!r || a <= 0.002) return;
  let [x0, y0] = r.map(rect[0], rect[1]), [x1, y1] = r.map(rect[2], rect[3]);
  const v = r.vis; x0 = Math.max(x0, v.x + 4); x1 = Math.min(x1, v.x + v.w - 4); y0 = Math.max(y0, v.y + 4); y1 = Math.min(y1, v.y + v.h - 4);
  if (x1 <= x0 || y1 <= y0) return;
  glowStroke(ctx, c => roundRect(c, x0 - 6, y0 - 6, x1 - x0 + 12, y1 - y0 + 12, 8), col, 3, 16, a);
}

// Axes and curves. box {x, y, w, h}; o: {xmin, xmax, ymin, ymax, xticks [[v, label]], yticks, xlabel, ylabel, alpha, label}
// series: [{fn (x -> y) | pts [[x, y]], color, width, p (0..1 drawn from the left), samples}]
function plot(ctx, box, series, o = {}) {
  const A = o.alpha ?? 1;
  layoutCheck(o.label || 'plot', box.x - 70, box.y - 20, box.w + 90, box.h + 70);
  const X = v => box.x + (v - o.xmin) / (o.xmax - o.xmin) * box.w, Y = v => box.y + box.h - (v - o.ymin) / (o.ymax - o.ymin) * box.h;
  if (A <= 0.002) return { X, Y };
  ctx.save(); ctx.globalAlpha *= A;
  ctx.strokeStyle = 'rgba(220,218,255,0.5)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(box.x, box.y); ctx.lineTo(box.x, box.y + box.h); ctx.lineTo(box.x + box.w, box.y + box.h); ctx.stroke();
  ctx.strokeStyle = 'rgba(220,218,255,0.1)'; ctx.lineWidth = 1;
  for (const [v] of o.yticks || []) { ctx.beginPath(); ctx.moveTo(box.x, Y(v)); ctx.lineTo(box.x + box.w, Y(v)); ctx.stroke(); }
  ctx.restore();
  for (const [v, s] of o.xticks || []) text(ctx, s, X(v), box.y + box.h + 22, { size: 18, font: MONO, color: 'rgba(230,228,250,0.75)', alpha: A });
  for (const [v, s] of o.yticks || []) text(ctx, s, box.x - 12, Y(v), { size: 18, font: MONO, color: 'rgba(230,228,250,0.75)', align: 'right', alpha: A });
  if (o.xlabel) text(ctx, o.xlabel, box.x + box.w, box.y + box.h + 50, { size: 20, font: F.sans, color: 'rgba(235,232,255,0.8)', align: 'right', alpha: A });
  if (o.ylabel) text(ctx, o.ylabel, box.x, box.y - 22, { size: 20, font: F.sans, color: 'rgba(235,232,255,0.8)', align: 'left', alpha: A });
  for (const s of series) {
    const p = s.p ?? 1; if (p <= 0) continue;
    const pts = s.pts || Array.from({ length: (s.samples || 400) + 1 }, (_, k) => { const x = o.xmin + (o.xmax - o.xmin) * k / (s.samples || 400); return [x, s.fn(x)]; });
    const n = Math.max(2, Math.ceil(pts.length * p));
    glowStroke(ctx, c => { pts.slice(0, n).forEach(([x, y], k) => (k ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y)))); }, s.color || C.gold, s.width || 3, 10, A);
  }
  return { X, Y };
}

// A matrix as an image (cached by o.key). o: {cmap: 'div' (-1 blue .. +1 amber) | 'heat' (0 dark .. 1 gold), vmax, alpha, label}
const HEAT = {};
function heat(ctx, M, x, y, w, h, o = {}) {
  const A = o.alpha ?? 1;
  layoutCheck(o.label || 'heat', x, y, w, h);
  if (A <= 0.002) return;
  const key = o.key || 'h' + M.length + 'x' + M[0].length;
  if (!HEAT[key]) {
    const n = M.length, m = M[0].length, c = document.createElement('canvas'); c.width = m; c.height = n;
    const g = c.getContext('2d'), id = g.createImageData(m, n), vmax = o.vmax || 1;
    const lo = hexRGB('#3ab4ff'), hi = hexRGB('#ffb347'), mid = [10, 9, 24], gold = hexRGB('#ffd27a');
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const v = M[i][j] ?? 0, k = 4 * (i * m + j);
      let rgb;
      if (o.cmap === 'heat') { const t = clamp(v / vmax); rgb = mid.map((q, z) => q + (gold[z] - q) * t); }
      else { const t = clamp(Math.abs(v) / vmax), e = v < 0 ? lo : hi; rgb = mid.map((q, z) => q + (e[z] - q) * t); }
      id.data[k] = rgb[0]; id.data[k + 1] = rgb[1]; id.data[k + 2] = rgb[2]; id.data[k + 3] = 255;
    }
    g.putImageData(id, 0, 0); HEAT[key] = c;
  }
  ctx.save(); ctx.globalAlpha *= A; ctx.imageSmoothingEnabled = false; ctx.drawImage(HEAT[key], x, y, w, h); ctx.restore();
}
