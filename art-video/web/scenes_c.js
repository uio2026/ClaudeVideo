/* Scenes, part 3: IX what I think, outro, end credits. */
'use strict';

// ------------------------------------------------------------------ IX. what I think
SCENES.think = (() => {
  let flow = null, lay = null;
  const QS = [['Can we outlast death?', '我们能否超越死亡？', 'outlast', 0, ['nebamun', 'terracotta', 'nike']],
    ['What is holy?', '何为神圣？', 'holy', 0, ['justinian', 'giotto']],
    ['What is real?', '何为真实？', 'real', 0, ['athens', 'arnolfini', 'monalisa', 'adam', 'fankuan']],
    ['What do we feel?', '我们感受到了什么？', 'feel', 0, ['caravaggio', 'meninas', 'vermeer', 'friedrich']],
    ['What is art?', '何为艺术？', 'art', 1, ['kiss', 'kandinsky', 'malevich', 'monet', 'starry']]];
  const ARCS = [['kiss', 'justinian', 'klimt'], ['starry', 'wave', 'van'], ['arnolfini', 'hands'], ['adam', 'hands'], ['malevich', 'justinian'], ['monet', 'daguerre'], ['athens', 'nike'], ['friedrich', 'meninas']];
  function setup() {
    // works on the time axis (lanes above and below), then on a ring
    const X0 = 140, X1 = 1780, Y = 560, TH = 84;
    const items = CHRONO.map(id => ({ id, x: lerp(X0, X1, yearX(YEAR[id])), w: Math.min(TH * aspect(id), 140) })).map(o => ({ ...o, h: o.w / aspect(o.id) }));
    items.sort((a, b) => a.x - b.x);
    const lastR = { up: [], dn: [] };
    items.forEach((o, i) => {
      const side = i % 2 ? 'dn' : 'up';
      let lane = 0;
      while ((lastR[side][lane] ?? -1e9) > o.x - o.w / 2 - 8) lane++;
      lastR[side][lane] = o.x + o.w / 2;
      o.ty = side === 'up' ? Y - 70 - lane * 100 - o.h / 2 : Y + 70 + lane * 100 + o.h / 2;
      o.tx = o.x;
    });
    const byId = {};
    items.forEach(o => byId[o.id] = o);
    CHRONO.forEach((id, i) => {
      const a = -PI / 2 + TAU * i / CHRONO.length;
      byId[id].rx = 960 + 600 * Math.cos(a); byId[id].ry = 470 + 330 * Math.sin(a);
    });
    lay = { items, byId, Y, X0, X1 };
    // a flow field drawn by code
    const r = mulberry(2026); flow = [];
    const ang = (x, y) => 1.6 * Math.sin(x * 0.0021 + 1.3 * Math.cos(y * 0.0017)) + 1.1 * Math.cos(y * 0.0029 - x * 0.0009) + 0.5 * Math.sin((x + y) * 0.004);
    for (let i = 0; i < 520; i++) {
      let x = r() * W, y = r() * H; const pts = [[x, y]];
      for (let k = 0; k < 46; k++) { const a = ang(x, y); x += Math.cos(a) * 9; y += Math.sin(a) * 9; pts.push([x, y]); }
      flow.push({ pts, gold: r() < 0.45, w: 0.6 + r() * 1.6, d: r() * 0.5, a: 0.18 + r() * 0.5 });
    }
  }
  function posOf(o, m) { return [lerp(o.tx, o.rx, m), lerp(o.ty, o.ry, m)]; }
  let shots = null;
  function build(S) {
    const tL = S.w(1, 'ladder') - 0.4, tArc0 = S.s(2) - 0.2;
    return [
      { t0: S.s(0) - 1.6, draw: (ctx, t, a) => {
        const m = eio((t - tL) / 2.4);
        const out = 1 - sstep(S.s(3) - 0.6, S.s(3) + 0.4, t);
        ctx.save(); ctx.globalAlpha = a * out;
        ribbon(ctx, lay.X0, lay.X1, lay.Y, { alpha: (1 - m) * sstep(S.s(0) - 1.4, S.s(0), t), draw: 1, labels: true });
        // questions
        const qa = 1 - sstep(S.s(2) - 0.5, S.s(2) + 0.3, t);
        const glowOf = {};
        QS.forEach(([en, zh, w, k, ids], i) => {
          const tq = S.w(1, w, k) - 0.35, qa2 = sstep(tq, tq + 0.6, t) * qa;
          text(ctx, en, 960, 300 + i * 66, { size: 40, italic: true, alpha: qa2 * (0.55 + 0.45 * pulse(tq, tq + 2.4, t, 0.5)) });
          text(ctx, zh, 960, 300 + i * 66 + 30, { size: 19, font: F.zhSerif, color: C.goldL, alpha: qa2 * 0.85 });
          ids.forEach(id => glowOf[id] = Math.max(glowOf[id] || 0, pulse(tq, tq + 2.6, t, 0.5)));
        });
        const all = S.fade(S.c(1, 5) - 0.3, S.s(2) - 0.2, 0.8);
        // arcs between works in conversation
        const arcA = 1;
        ARCS.forEach(([p, q, word], i) => {
          const ts = word ? S.w(2, word) - 0.3 : S.c(2, 2) - 0.3 + i * 0.18;
          const pr = eio((t - ts) / 1.4); if (pr <= 0) return;
          const [x0, y0] = posOf(lay.byId[p], m), [x1, y1] = posOf(lay.byId[q], m);
          const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, near = Math.hypot(x1 - x0, y1 - y0) < 420;
          const cx = near ? mx + (mx - 960) * 0.45 : lerp(mx, 960, 0.55), cy = near ? my + (my - 470) * 0.45 : lerp(my, 470, 0.55);
          ctx.save(); ctx.globalAlpha *= arcA; ctx.strokeStyle = C.goldL; ctx.lineWidth = word ? 2.6 : 1.6; ctx.shadowColor = 'rgba(236,213,156,0.85)'; ctx.shadowBlur = 10;
          ctx.beginPath(); const N = 40;
          for (let k = 0; k <= N * pr; k++) { const u = k / N, x = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * cx + u * u * x1, y = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * cy + u * u * y1; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
          ctx.stroke(); ctx.restore();
          if (word) { glowOf[p] = Math.max(glowOf[p] || 0, sstep(ts, ts + 0.8, t)); glowOf[q] = Math.max(glowOf[q] || 0, sstep(ts, ts + 0.8, t)); }
        });
        // the works themselves
        lay.items.forEach((o, i) => {
          const d = i * 0.05, mm = eio((t - tL - d) / 2.2), [x, y] = posOf(o, mm);
          const ia = sstep(S.s(0) - 1.2 + i * 0.06, S.s(0) - 0.4 + i * 0.06, t);
          if (mm < 1) { ctx.save(); ctx.globalAlpha *= ia * (1 - mm) * 0.5; ctx.strokeStyle = C.gold; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(o.tx, lay.Y); ctx.lineTo(x, y + (y < lay.Y ? o.h / 2 : -o.h / 2)); ctx.stroke(); ctx.restore(); }
          framePic(ctx, o.id, x - o.w / 2, y - o.h / 2, o.w, o.h, ia, { shadow: 14, glow: Math.max(glowOf[o.id] || 0, all) });
        });
        ctx.restore();
      } },
      { t0: S.s(3) - 0.5, xf: 1.0, draw: (ctx, t, a) => {
        const p = clamp((t - S.s(3) + 0.2) / Math.max(2, S.c(3, 2) - S.s(3))), fade = lerp(1, 0.22, sstep(S.c(3, 2) - 0.3, S.c(3, 2) + 1.5, t));
        ctx.save(); ctx.globalAlpha = a * fade; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (const f of flow) {
          const q = clamp((p - f.d * 0.6) / 0.4); if (q <= 0) continue;
          const n = Math.max(2, Math.floor(f.pts.length * q));
          ctx.strokeStyle = f.gold ? hexA(C.goldL, f.a) : `rgba(242,234,219,${f.a * 0.7})`; ctx.lineWidth = f.w;
          ctx.beginPath(); for (let k = 0; k < n; k++) k ? ctx.lineTo(f.pts[k][0], f.pts[k][1]) : ctx.moveTo(f.pts[k][0], f.pts[k][1]); ctx.stroke();
        }
        ctx.restore();
        text(ctx, 'an image, made by code', W / 2, 140, { size: 30, italic: true, alpha: a * S.fade(S.c(3, 1) + 0.3, S.c(3, 2) + 0.2), shadow: 'rgba(0,0,0,0.9)' });
      } },
      { art: 'hand1', t0: S.c(3, 3) - 0.6, xf: 1.6, label: false,
        keys: [K(S.c(3, 3) - 0.6, 0.56, 0.47, 1.15), K(S.e(3) + 0.6, 0.56, 0.47, 1.6)],
        over: (ctx, g, t) => firelight(ctx, g.X(0.56) + 30 * Math.sin(t * 0.6), g.Y(0.45), t, { r: 850, dark: 0.9 }) },
      { art: 'daguerre', t0: S.s(4) - 0.5, xf: 1.0, label: false,
        keys: [K(S.s(4) - 0.5, 0.5, 0.52, 1.05), K(S.c(4, 1), 0.48, 0.55, 1.18)],
        over: ctx => { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(200,150,80,0.55)'; ctx.fillRect(0, 0, W, H); ctx.restore(); } },
      { art: 'monet', t0: S.c(4, 1) - 0.3, xf: 1.2, label: false,
        keys: [K(S.c(4, 1) - 0.3, 0.55, 0.4, 1.2), K(S.c(4, 2), 0.6, 0.34, 1.45)] },
      { art: 'hand1', t0: S.c(4, 2) - 0.3, xf: 1.4, label: false,
        keys: [K(S.c(4, 2) - 0.3, 0.56, 0.47, 1.1), K(S.e(4) + 0.6, 0.56, 0.47, 1.45)],
        over: (ctx, g, t, a) => {
          firelight(ctx, g.X(0.56) + 30 * Math.sin(t * 0.6), g.Y(0.45), t, { r: 900, dark: 0.88 });
          bigWords(ctx, '“I was here.”', '“我曾在这里。”', 1480, 500, S.fade(S.c(4, 3) - 0.1, S.e(4) + 0.4, 0.8), { size: 80 });
        } },
      { art: 'vermeer', t0: S.s(5) - 0.6, xf: 1.2, label: false,
        keys: [K(S.s(5) - 0.6, 0.38, 0.44, 2.5), K(S.c(5, 1), 0.37, 0.44, 2.85)] },
      { art: 'monalisa', t0: S.c(5, 1) - 0.4, xf: 1.0, label: false,
        keys: [K(S.c(5, 1) - 0.4, 0.45, 0.225, 2.9), K(S.w(5, 'closely') + 0.2, 0.45, 0.23, 3.2)] },
      { art: 'meninas', t0: S.w(5, 'closely') - 0.1, xf: 1.0, label: false,
        keys: [K(S.w(5, 'closely') - 0.1, 0.19, 0.52, 3.4), K(S.c(5, 2) + 0.2, 0.19, 0.53, 3.0), K(S.dur, 0.45, 0.55, 0.75)] },
    ];
  }
  return {
    setup,
    draw(ctx, S) {
      if (!shots) shots = build(S);
      BG.wall(ctx);
      runShots(ctx, S, shots);
      chapterCard(ctx, S, S.chapter, PREV[S.id], 1 - sstep(S.s(0) - 1.5, S.s(0) - 0.35, S.t), 'hands');
    },
  };
})();

// ------------------------------------------------------------------ outro
SCENES.outro = (() => {
  let shots = null;
  function build(S) {
    const fz = fitZ('starry', 0.6), tc0 = S.c(0, 1) - 0.2, tc1 = S.e(0) + 0.2;
    return [
      { art: 'starry', t0: 0, label: false, ax: 0.36, keys: [K(0, 0.5, 0.5, fz), K(S.e(0) + 1, 0.5, 0.5, fz * 1.04)],
        over: (ctx, g, t, a) => {
          const p = clamp((t - tc0) / (tc1 - tc0)), sec = 28.6 * eout(p), x = 1450, y = 450, A = sstep(S.s(0) - 0.3, S.s(0) + 0.6, t);
          ctx.save(); ctx.globalAlpha *= A;
          ctx.strokeStyle = 'rgba(242,234,219,0.15)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, 130, 0, TAU); ctx.stroke();
          ctx.strokeStyle = C.goldL; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, 130, -PI / 2, -PI / 2 + TAU * sec / 60); ctx.stroke();
          ctx.restore();
          text(ctx, `0:${String(Math.floor(sec)).padStart(2, '0')}`, x, y - 4, { size: 76, weight: 300, font: F.serif, alpha: A });
          text(ctx, 'average time in front of a painting', x, y + 196, { size: 26, italic: true, alpha: A * sstep(tc0 + 0.5, tc0 + 1.2, t) });
          text(ctx, '在一幅画前的平均停留时间', x, y + 232, { size: 18, font: F.zhSerif, color: C.goldL, alpha: A * sstep(tc0 + 0.6, tc0 + 1.3, t) });
          text(ctx, 'mean 28.6 s · Smith, Smith & Tinio, 2017', x, y + 270, { size: 14, font: F.sans, color: 'rgba(242,234,219,0.55)', alpha: A * sstep(tc0 + 0.8, tc0 + 1.5, t) });
        } },
      { t0: S.s(1) - 0.5, xf: 1.0, draw: (ctx, t, a) => {
        ctx.save(); ctx.globalAlpha = a;
        const p = eio((t - S.s(1) + 0.2) / 2.2);
        ribbon(ctx, 220, 1700, 520, { draw: p, labels: false, alpha: 1 });
        text(ctx, '40,000 years', 220, 440, { size: 64, italic: true, align: 'left', alpha: sstep(S.s(1), S.s(1) + 0.8, t) });
        text(ctx, '四万年', 222, 600, { size: 34, font: F.zhKai, color: C.goldL, align: 'left', ls: 6, alpha: sstep(S.s(1) + 0.2, S.s(1) + 1.0, t) });
        const b = sstep(S.c(1, 1) - 0.2, S.c(1, 1) + 0.6, t);
        const r = ctx.createRadialGradient(1700, 520, 0, 1700, 520, 18);
        r.addColorStop(0, `rgba(255,248,225,${b})`); r.addColorStop(1, 'rgba(255,248,225,0)');
        ctx.fillStyle = r; ctx.beginPath(); ctx.arc(1700, 520, 18, 0, TAU); ctx.fill();
        text(ctx, '30 seconds', 1700, 460, { size: 30, italic: true, align: 'right', alpha: b });
        text(ctx, '半分钟', 1700, 580, { size: 22, font: F.zhKai, color: C.goldL, align: 'right', ls: 4, alpha: b });
        ctx.restore();
      } },
      { art: 'vermeer', t0: S.s(2) - 0.6, xf: 1.3, label: false,
        keys: [K(S.s(2) - 0.6, 0.47, 0.48, 1.1), K(S.c(2, 2), 0.42, 0.46, 1.6), K(S.e(2) + 1.2, 0.37, 0.44, 2.4)] },
      { art: 'hands', t0: S.s(3) - 0.8, xf: 1.6, label: false,
        keys: [K(S.s(3) - 0.8, 0.5, 0.45, 1.05), K(S.c(3, 1), 0.48, 0.45, 1.25)],
        over: (ctx, g, t) => firelight(ctx, 960 + 100 * Math.sin(t * 0.4), 480, t, { r: 1000, dark: 0.9 }) },
      { art: 'hand1', t0: S.c(3, 1) - 0.2, xf: 1.8, label: false,
        keys: [K(S.c(3, 1) - 0.2, 0.56, 0.47, 1.2), K(S.dur, 0.56, 0.47, 1.5)],
        over: (ctx, g, t) => firelight(ctx, g.X(0.56) + 25 * Math.sin(t * 0.6), g.Y(0.45), t, { r: lerp(900, 420, sstep(S.e(3) - 1, S.dur, t)), dark: lerp(0.88, 0.97, sstep(S.e(3) - 1, S.dur, t)) }) },
    ];
  }
  return { draw(ctx, S) { if (!shots) shots = build(S); BG.wall(ctx); runShots(ctx, S, shots); } };
})();

// ------------------------------------------------------------------ end credits
SCENES.end = {
  draw(ctx, S) {
    const t = S.t, c0 = S.c(0, 0), c1 = S.c(0, 1);
    BG.wall(ctx);
    drawArt(ctx, 'hand1', { u: 0.56, v: 0.47, z: 1.5 + 0.01 * t }, { alpha: 0.22 });
    firelight(ctx, 960, 470, t, { r: 900, dark: 0.95 });
    const tt = TIMELINE.title;
    text(ctx, tt.en, W / 2, 190, { size: 40, weight: 300, ls: 3, alpha: sstep(0.2, 1.2, t) });
    text(ctx, tt.zh, W / 2, 242, { size: 28, font: F.zhKai, color: C.goldL, ls: 10, alpha: sstep(0.4, 1.4, t) });
    hairline(ctx, W / 2, 290, 420 * eio((t - 0.5) / 1.2), 1);
    const a1 = sstep(c0 - 0.4, c0 + 0.5, t);
    text(ctx, 'Created by Uio and Claude', W / 2, 400, { size: 70, italic: true, weight: 400, alpha: a1, glow: 16, glowColor: 'rgba(255,220,160,0.3)' });
    text(ctx, '由 Uio 与 Claude 共同创作', W / 2, 474, { size: 34, font: F.zhSerif, color: C.goldL, ls: 4, alpha: a1 });
    const a2 = sstep(c1 - 0.3, c1 + 0.6, t);
    text(ctx, 'If you enjoyed it, please consider subscribing.', W / 2, 586, { size: 40, italic: true, alpha: a2 });
    text(ctx, '如果你喜欢，欢迎订阅。', W / 2, 636, { size: 26, font: F.zhSerif, color: C.goldL, ls: 3, alpha: a2 });
    const pa = sstep(c1 + 0.4, c1 + 1.2, t), pz = 1 + 0.04 * pulse(c1 + 1.6, c1 + 2.4, t, 0.35);
    if (pa > 0) {
      ctx.save(); ctx.globalAlpha *= pa; ctx.translate(W / 2, 726); ctx.scale(pz, pz);
      ctx.strokeStyle = C.goldL; ctx.lineWidth = 2; ctx.fillStyle = 'rgba(201,164,92,0.16)';
      ctx.beginPath(); ctx.roundRect(-150, -32, 300, 64, 32); ctx.fill(); ctx.stroke(); ctx.restore();
      text(ctx, 'Subscribe  ·  订阅', W / 2, 727, { size: 24, font: F.sans, weight: 500, ls: 1.5, alpha: pa, color: C.ivory });
    }
    const cr = sstep(c1 + 1.0, c1 + 2.0, t);
    const credits = ['Artworks: public-domain works, reproduced via Wikimedia Commons (full list in CREDITS.md)',
      'Photographs: Maxima20 (CC BY-SA 3.0), Hiroki Ogawa (CC BY 3.0), shankar s. (CC BY 2.0), Ismoon (CC BY-SA 4.0)',
      'Narration: neural text-to-speech  ·  Music: an original score synthesized in code  ·  Pictures composed in HTML canvas',
      '艺术作品均属公有领域，图片来自维基共享资源 · 旁白：神经网络语音合成 · 音乐：以代码合成的原创配乐'];
    credits.forEach((s, i) => text(ctx, s, W / 2, 806 + i * 28, { size: i === 3 ? 15 : 16, font: i === 3 ? F.zhSans : F.sans, weight: 300, color: 'rgba(242,234,219,0.6)', alpha: cr }));
  },
};
