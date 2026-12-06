/* The architecture: the paper's Figure 1, redrawn in its own colours, built block by block, with blocks lit.
   Drawn in local units (760 x 1000) at (x, y) and scale s. ARCH.mini draws it small in the top-right corner. */
'use strict';
const ARCH = (() => {
  // colours sampled from the paper's Figure 1
  const FILL = { att: '#fce0b8', ff: '#c0e8f4', an: '#f0f4c0', emb: '#fce0e0', lin: '#dcdcf4', soft: '#cce4cc' };
  const E = 200, D = 560, BW = 230;
  // id: [cx, cy, h, type, english lines, chinese]
  const B = {
    'in-emb': [E, 915, 64, 'emb', ['Input', 'Embedding'], '输入嵌入'],
    'enc-mha': [E, 730, 78, 'att', ['Multi-Head', 'Attention'], '多头注意力'],
    'enc-an1': [E, 660, 34, 'an', ['Add & Norm'], ''],
    'enc-ff': [E, 585, 70, 'ff', ['Feed', 'Forward'], '前馈网络'],
    'enc-an2': [E, 515, 34, 'an', ['Add & Norm'], ''],
    'out-emb': [D, 915, 64, 'emb', ['Output', 'Embedding'], '输出嵌入'],
    'dec-mmha': [D, 730, 84, 'att', ['Masked', 'Multi-Head', 'Attention'], '掩码多头注意力'],
    'dec-an1': [D, 660, 34, 'an', ['Add & Norm'], ''],
    'dec-cross': [D, 585, 78, 'att', ['Multi-Head', 'Attention'], '交叉注意力'],
    'dec-an2': [D, 515, 34, 'an', ['Add & Norm'], ''],
    'dec-ff': [D, 440, 70, 'ff', ['Feed', 'Forward'], '前馈网络'],
    'dec-an3': [D, 370, 34, 'an', ['Add & Norm'], ''],
    'linear': [D, 240, 40, 'lin', ['Linear'], '线性层'],
    'softmax': [D, 170, 40, 'soft', ['Softmax'], ''],
  };
  const PE = { 'in-pe': [E, 835, -1], 'out-pe': [D, 835, 1] };
  const IDS = [...Object.keys(B), ...Object.keys(PE)];
  const CHAPTER_LIT = {
    problem: [], tokens: ['in-emb', 'out-emb'], attention: ['enc-mha'], heads: ['enc-mha', 'dec-mmha', 'dec-cross'],
    layer: ['enc-an1', 'enc-ff', 'enc-an2'], order: ['in-pe', 'out-pe'], decoder: ['dec-mmha', 'dec-cross', 'linear', 'softmax'],
    training: IDS, why: ['enc-mha'], results: IDS, after: IDS,
  };

  const amap = built => built === 'all' || built == null ? (() => 1) : Array.isArray(built) ? (id => (built.includes(id) ? 1 : 0)) : (id => built[id] ?? 0);

  function rect(id) { const [cx, cy, h] = B[id]; return { x: cx - BW / 2, y: cy - h / 2, w: BW, h }; }
  // screen rectangle of a block, for callouts
  function at(id, x, y, s) {
    if (PE[id]) { const [cx, cy] = PE[id]; return { x: x + (cx - 16) * s, y: y + (cy - 16) * s, w: 32 * s, h: 32 * s }; }
    const r = rect(id); return { x: x + r.x * s, y: y + r.y * s, w: r.w * s, h: r.h * s };
  }

  function line(ctx, pts, col, wd, a, head = true) {
    if (a <= 0.002) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]); ctx.stroke();
    if (head) {
      const [x1, y1] = pts[pts.length - 2], [x2, y2] = pts[pts.length - 1], an = Math.atan2(y2 - y1, x2 - x1);
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - 11 * Math.cos(an - 0.45), y2 - 11 * Math.sin(an - 0.45)); ctx.lineTo(x2 - 11 * Math.cos(an + 0.45), y2 - 11 * Math.sin(an + 0.45)); ctx.fill();
    }
    ctx.restore();
  }

  // o: {built ('all' | [ids] | {id: alpha}), lit ([ids]), a, text = true, zh = false, labels = true}
  function draw(ctx, x, y, s, o = {}) {
    const A = o.a ?? 1; if (A <= 0.002) return;
    const al = amap(o.built), lit = new Set(o.lit || []);
    const dim = id => (lit.size && !lit.has(id) ? 0.42 : 1);
    const ink = '#d9d6ee', TX = o.text !== false;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= A;
    // the two stacks (N x)
    const encA = Math.max(al('enc-mha'), al('enc-ff')), decA = Math.max(al('dec-mmha'), al('dec-ff'));
    for (const [cx, y0, y1, a, side] of [[E, 470, 790, encA, -1], [D, 330, 790, decA, 1]]) {
      if (a <= 0.002) continue;
      ctx.save(); ctx.globalAlpha *= a;
      ctx.fillStyle = 'rgba(210,210,230,0.07)'; ctx.strokeStyle = 'rgba(220,218,245,0.45)'; ctx.lineWidth = 2;
      ctx.beginPath(); roundRect(ctx, cx - BW / 2 - 34, y0, BW + 68, y1 - y0, 18); ctx.fill(); ctx.stroke();
      ctx.restore();
      if (TX) text(ctx, 'N×', cx + side * (BW / 2 + 70), (y0 + y1) / 2, { size: 30, font: F.sans, weight: 500, color: ink, alpha: a });
    }
    // flow arrows and residual paths (drawn under the blocks)
    const flow = (ids, pts, head = true) => { const a = Math.min(...ids.map(al)); line(ctx, pts, 'rgba(230,228,250,0.85)', 2.6, a * Math.min(...ids.map(dim)), head); };
    flow(['in-emb'], [[E, 975], [E, 947]]); flow(['out-emb'], [[D, 975], [D, 947]]);
    flow(['in-emb', 'in-pe'], [[E, 883], [E, 851]]); flow(['out-emb', 'out-pe'], [[D, 883], [D, 851]]);
    flow(['in-pe', 'enc-mha'], [[E, 819], [E, 769]]); flow(['out-pe', 'dec-mmha'], [[D, 819], [D, 772]]);
    flow(['enc-mha', 'enc-an1'], [[E, 691], [E, 677]]); flow(['enc-an1', 'enc-ff'], [[E, 643], [E, 620]]); flow(['enc-ff', 'enc-an2'], [[E, 550], [E, 532]]);
    flow(['dec-mmha', 'dec-an1'], [[D, 688], [D, 677]]); flow(['dec-an1', 'dec-cross'], [[D + 40, 643], [D + 40, 624]]);
    flow(['dec-cross', 'dec-an2'], [[D, 546], [D, 532]]); flow(['dec-an2', 'dec-ff'], [[D, 498], [D, 475]]); flow(['dec-ff', 'dec-an3'], [[D, 405], [D, 387]]);
    flow(['dec-an3', 'linear'], [[D, 353], [D, 260]]); flow(['linear', 'softmax'], [[D, 220], [D, 190]]); flow(['softmax'], [[D, 150], [D, 120]]);
    // residual connections: around each sub-layer into its Add & Norm
    const res = (ids, pts) => flow(ids, pts);
    res(['enc-mha', 'enc-an1'], [[E, 800], [E - 148, 800], [E - 148, 660], [E - BW / 2, 660]]);
    res(['enc-ff', 'enc-an2'], [[E, 638], [E - 148, 638], [E - 148, 515], [E - BW / 2, 515]]);
    res(['dec-mmha', 'dec-an1'], [[D, 800], [D + 148, 800], [D + 148, 660], [D + BW / 2, 660]]);
    res(['dec-cross', 'dec-an2'], [[D, 638], [D + 148, 638], [D + 148, 515], [D + BW / 2, 515]]);
    res(['dec-ff', 'dec-an3'], [[D, 492], [D + 148, 492], [D + 148, 370], [D + BW / 2, 370]]);
    // the encoder's output (the memory) into the decoder's cross-attention
    flow(['enc-an2', 'dec-cross'], [[E, 498], [E, 452], [D - 132, 452], [D - 132, 640], [D - 40, 640], [D - 40, 624]]);
    // blocks
    for (const id of Object.keys(B)) {
      const a = al(id); if (a <= 0.002) continue;
      const [cx, cy, h, type, en, zh] = B[id], r = rect(id), dm = dim(id);
      ctx.save(); ctx.globalAlpha *= a;
      if (lit.has(id)) { ctx.shadowColor = C.gold; ctx.shadowBlur = 34; }
      ctx.fillStyle = FILL[type]; ctx.beginPath(); roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.globalAlpha *= 1; ctx.strokeStyle = lit.has(id) ? C.gold : 'rgba(40,36,60,0.9)'; ctx.lineWidth = lit.has(id) ? 4 : 2.2; ctx.stroke();
      if (dm < 1) { ctx.fillStyle = `rgba(5,4,13,${1 - dm})`; ctx.beginPath(); roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 11); ctx.fill(); }
      ctx.restore();
      if (TX) {
        const lh = 25, top = cy - (en.length - 1) * lh / 2 - (o.zh && zh ? 9 : 0);
        en.forEach((s2, k) => text(ctx, s2, cx, top + k * lh, { size: 22, font: F.sans, weight: 500, color: '#1b1a28', alpha: a * dm }));
        if (o.zh && zh) text(ctx, zh, cx, top + en.length * lh - 4, { size: 16, font: F.zhSans, weight: 500, color: '#5a4630', alpha: a * dm });
      }
    }
    // positional encodings: a sine wave beside a (+)
    for (const id of Object.keys(PE)) {
      const a = al(id); if (a <= 0.002) continue;
      const [cx, cy, side] = PE[id], dm = dim(id), lt = lit.has(id);
      ctx.save(); ctx.globalAlpha *= a * dm; ctx.strokeStyle = lt ? C.gold : ink; ctx.lineWidth = 2.4;
      if (lt) { ctx.shadowColor = C.gold; ctx.shadowBlur = 22; }
      ctx.beginPath(); ctx.arc(cx, cy, 16, 0, TAU); ctx.moveTo(cx - 10, cy); ctx.lineTo(cx + 10, cy); ctx.moveTo(cx, cy - 10); ctx.lineTo(cx, cy + 10); ctx.stroke();
      const wx = cx + side * 76;
      ctx.beginPath(); ctx.arc(wx, cy, 26, 0, TAU); ctx.stroke();
      ctx.beginPath(); for (let k = 0; k <= 30; k++) { const u = k / 30; const px = wx - 18 + 36 * u, py = cy - 11 * Math.sin(u * TAU); k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
      ctx.beginPath(); ctx.moveTo(wx - side * 26, cy); ctx.lineTo(cx + side * 16, cy); ctx.stroke();
      ctx.restore();
      if (TX) {
        const tx = cx + side * 112;
        text(ctx, 'Positional', tx, cy - 13, { size: 20, font: F.sans, color: ink, align: side < 0 ? 'right' : 'left', alpha: a * dm });
        text(ctx, 'Encoding', tx, cy + 13, { size: 20, font: F.sans, color: ink, align: side < 0 ? 'right' : 'left', alpha: a * dm });
        if (o.zh) text(ctx, '位置编码', tx, cy + 40, { size: 16, font: F.zhSans, color: C.gold2, align: side < 0 ? 'right' : 'left', alpha: a * dm });
      }
    }
    if (TX) {
      text(ctx, 'Inputs', E, 990, { size: 22, font: F.sans, color: ink, alpha: al('in-emb') });
      text(ctx, 'Outputs (shifted right)', D, 990, { size: 22, font: F.sans, color: ink, alpha: al('out-emb') });
      text(ctx, 'Output Probabilities', D, 100, { size: 22, font: F.sans, color: ink, alpha: al('softmax') });
    }
    ctx.restore();
  }

  // the corner map: a small, wordless Figure 1 with this chapter's blocks lit
  function mini(ctx, lit, a) {
    if (a <= 0.002) return;
    const x = 1724, y = 28, s = 0.19;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.fillStyle = 'rgba(8,7,20,0.55)'; ctx.beginPath(); roundRect(ctx, x - 8, y - 4, 760 * s + 16, 1010 * s + 8, 10); ctx.fill();
    ctx.restore();
    draw(ctx, x, y, s, { built: 'all', lit, a, text: false });
  }

  return { draw, mini, at, IDS, CHAPTER_LIT, FILL };
})();
window.ARCH = ARCH;
