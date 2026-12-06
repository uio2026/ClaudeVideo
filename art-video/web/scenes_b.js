/* Scenes, part 2: V the window, VI light and shadow, VII the eye set free, VIII what is art? */
'use strict';

// ------------------------------------------------------------------ V. the window
SCENES.window = (() => {
  const VP = [0.512, 0.488];       // vanishing point of the School of Athens (picture coordinates)
  // picture points whose orthogonals run to the vanishing point (floor, steps, cornices, vault)
  const RAYS = [[0.18, 0.8], [0.29, 0.8], [0.4, 0.8], [0.62, 0.8], [0.73, 0.8], [0.85, 0.8], [0.06, 0.53], [0.97, 0.53],
    [0.27, 0.1], [0.75, 0.1], [0.37, 0.17], [0.66, 0.17], [0.2, 0.3], [0.83, 0.3], [0.0, 0.69], [1.0, 0.69]];
  let fz = 0;
  return chapterScene('athens', S => {
    fz = coverH('athens');
    const tOpen = S.w(0, 'opens'), tPl = S.w(1, 'plato'), tAr = S.w(1, 'aristotle'), fzA = fitZ('arnolfini', 0.96);
    const tSig = S.c(3, 1), tHand = S.c(3, 2);
    return [
      { t0: S.s(0) - 1.6, draw: () => {} },
      { art: 'athens', t0: tOpen - 0.25, xf: 1.8, label: 'tl', labelFor: 7.5,
        keys: [K(tOpen - 0.25, 0.5, 0.5, fz), K(S.s(1) + 1.2, 0.5, 0.5, fz * 1.03), K(tPl - 0.2, 0.515, 0.47, 2.15), K(S.e(1) + 0.6, 0.515, 0.47, 2.3)],
        over: (ctx, g, t) => {
          const a1 = S.fade(tPl - 0.1, S.e(1) + 0.3), a2 = S.fade(tAr - 0.1, S.e(1) + 0.3);
          callout(ctx, g.X(0.487), g.Y(0.451), g.X(0.487) - 170, g.Y(0.451) - 150, 'Plato', '柏拉图', a1);
          callout(ctx, g.X(0.529), g.Y(0.451), g.X(0.529) + 170, g.Y(0.451) - 150, 'Aristotle', '亚里士多德', a2);
        } },
      { art: 'arnolfini', t0: S.s(2) - 0.6, xf: 1.2, label: 'tr', labelFor: 6.5,
        keys: [K(S.s(2) - 0.6, 0.5, 0.5, fzA), K(S.c(2, 1) - 0.2, 0.5, 0.36, 1.0), K(S.w(2, 'palm') + 0.3, 0.495, 0.297, 4.3), K(S.e(2) + 0.4, 0.495, 0.297, 4.6),
          K(S.w(3, 'signed') + 0.1, 0.487, 0.212, 4.3), K(tHand - 0.2, 0.487, 0.214, 4.55), K(S.e(3) + 0.9, 0.49, 0.26, 3.2)],
        over: (ctx, g, t) => {
          const a = S.fade(tSig - 0.2, S.e(3) + 0.4, 0.7);
          text(ctx, 'Johannes de eyck fuit hic · 1434', W / 2, 140, { size: 44, italic: true, weight: 500, color: C.goldL, alpha: a, shadow: 'rgba(0,0,0,0.95)', shadowBlur: 20 });
          text(ctx, '“Jan van Eyck was here.”  ·  “扬 · 凡 · 艾克曾在此。”', W / 2, 196, { size: 26, font: F.serif, color: C.ivory, alpha: a * sstep(tSig + 0.4, tSig + 1.2, t), shadow: 'rgba(0,0,0,0.95)', shadowBlur: 16 });
          const ha = 0.42 * S.fade(tHand - 0.2, S.e(3) + 0.2, 0.9);
          if (ha > 0) {
            ctx.save(); ctx.globalCompositeOperation = 'screen';
            drawArt(ctx, 'hand1', { u: 0.56, v: 0.47, z: 1.3 + 0.05 * (t - tHand) }, { alpha: ha, frame: false });
            ctx.restore();
          }
        } },
      { art: 'monalisa', t0: S.s(4) - 0.6, xf: 1.2, label: 'tl', labelFor: 7,
        keys: [K(S.s(4) - 0.6, 0.47, 0.36, 1.0), K(S.w(4, 'smile'), 0.445, 0.27, 2.0), K(S.e(4) + 0.6, 0.445, 0.285, 2.6)] },
      { art: 'adam', t0: S.s(5) - 0.6, xf: 1.2, label: 'tl', labelFor: 6.5,
        keys: [K(S.s(5) - 0.6, 0.5, 0.5, 1.0), K(S.w(5, 'gap') - 0.8, 0.42, 0.47, 1.45), K(S.w(5, 'fingers') + 0.2, 0.379, 0.452, 2.45), K(S.e(5) + 0.9, 0.379, 0.452, 2.7)],
        over: (ctx, g, t) => {
          const a = S.fade(S.c(5, 2) - 0.3, S.e(5) + 0.6, 1.0) * (0.75 + 0.25 * Math.sin(t * 2.4));
          if (a <= 0) return;
          const x = g.X(0.379), y = g.Y(0.452), r = 0.06 * g.h;
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
          gr.addColorStop(0, `rgba(255,236,190,${0.35 * a})`); gr.addColorStop(1, 'rgba(255,236,190,0)');
          ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
        } },
      { t0: S.s(6) - 0.6, xf: 1.0, draw: (ctx, t, a) => {
        ctx.save(); ctx.globalAlpha = a;
        hang(ctx, ['athens', 'arnolfini', 'monalisa', 'adam'], t, S.s(6) - 0.4, { h: 300, gap: 56, stagger: 0.3, dur: 9, captions: true, cy: 470 });
        ctx.restore();
      } },
    ];
  }, {
    over: (ctx, S) => {
      // the geometry of perspective, drawn before the fresco opens behind it
      const t = S.t, t0 = S.s(0);
      const a = sstep(t0 - 1.4, t0 - 0.4, t) * (1 - sstep(S.w(1, 'plato') - 1.4, S.w(1, 'plato') - 0.4, t));
      if (a <= 0.003) return;
      const g = artGeom('athens', { u: 0.5, v: 0.5, z: coverH('athens') });
      const vx = g.X(VP[0]), vy = g.Y(VP[1]);
      const tPar = S.c(0, 2), tWall = S.w(0, 'flat'), tOpen = S.w(0, 'opens');
      ctx.save(); ctx.globalAlpha *= a;
      ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 6;
      // horizon
      const hp = eio((t - t0 + 1.2) / 2.4);
      ctx.strokeStyle = hexA(C.goldL, 0.55); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(lerp(vx, 120, hp), vy); ctx.lineTo(lerp(vx, W - 120, hp), vy); ctx.stroke();
      // orthogonals
      RAYS.forEach(([u, v], i) => {
        const p = eio((t - tPar - 0.12 * i) / 1.3); if (p <= 0) return;
        const x0 = g.X(u), y0 = g.Y(v);
        ctx.strokeStyle = hexA(C.goldL, 0.8); ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, vx, p), lerp(y0, vy, p)); ctx.stroke();
      });
      // the wall (the picture plane)
      const wp = eio((t - tWall) / 1.0);
      if (wp > 0) { ctx.strokeStyle = hexA(C.goldL, 0.9 * (1 - sstep(tOpen + 1.2, tOpen + 2.4, t))); ctx.lineWidth = 2.5; ctx.strokeRect(g.x, g.y, g.w * wp, g.h); }
      // vanishing point
      const dp = sstep(S.w(0, 'vanishing') - 0.2, S.w(0, 'vanishing') + 0.4, t);
      const r = ctx.createRadialGradient(vx, vy, 0, vx, vy, 30);
      r.addColorStop(0, `rgba(255,244,214,${dp})`); r.addColorStop(0.3, `rgba(236,213,156,${0.6 * dp})`); r.addColorStop(1, 'rgba(236,213,156,0)');
      ctx.fillStyle = r; ctx.beginPath(); ctx.arc(vx, vy, 30, 0, TAU); ctx.fill();
      ctx.restore();
      const ta = sstep(t0 - 0.9, t0 + 0.2, t) * (1 - sstep(tPar - 0.6, tPar + 0.2, t));
      text(ctx, 'linear perspective', W / 2, 250, { size: 64, italic: true, alpha: ta * a });
      text(ctx, '线性透视', W / 2, 318, { size: 32, font: F.zhKai, color: C.goldL, ls: 8, alpha: ta * a });
      text(ctx, 'Florence, early 15th century  ·  十五世纪初，佛罗伦萨', W / 2, 372, { size: 18, font: F.sans, color: 'rgba(242,234,219,0.6)', alpha: ta * a, ls: 1 });
      const la = dp * (1 - sstep(tOpen - 0.2, tOpen + 0.6, t));
      text(ctx, 'vanishing point', vx + 40, vy - 34, { size: 32, italic: true, align: 'left', alpha: la * a, shadow: 'rgba(0,0,0,0.9)' });
      text(ctx, '消失点', vx + 40, vy + 4, { size: 22, font: F.zhSerif, color: C.goldL, align: 'left', alpha: la * a, shadow: 'rgba(0,0,0,0.9)' });
    },
  });
})();

// ------------------------------------------------------------------ VI. light and shadow
SCENES.light = (() => {
  let mask = null;
  function beam(ctx, g, p, dark) {
    if (!mask) { mask = document.createElement('canvas'); mask.width = 480; mask.height = 270; }
    const m = mask.getContext('2d'), k = 480 / W;
    m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, 480, 270); m.globalCompositeOperation = 'source-over';
    m.fillStyle = `rgba(4,3,2,${dark})`; m.fillRect(0, 0, 480, 270);
    m.globalCompositeOperation = 'destination-out'; m.filter = 'blur(14px)';
    const P = [[1.06, 0.16], [1.06, 0.42], [0.0, 0.8], [0.0, 0.31]].map(([u, v]) => [g.X(u) * k, g.Y(v) * k]);
    const xl = lerp(P[0][0], P[3][0], eio(p));
    const f = (a, b) => lerp(a[1], b[1], (a[0] - xl) / (a[0] - b[0]));
    m.beginPath(); m.moveTo(P[0][0], P[0][1]); m.lineTo(P[1][0], P[1][1]);
    m.lineTo(xl, f(P[1], P[2])); m.lineTo(xl, f(P[0], P[3])); m.closePath(); m.fillStyle = '#000'; m.fill();
    m.filter = 'none';
    ctx.drawImage(mask, 0, 0, W, H);
  }
  return chapterScene('caravaggio', S => {
    const tb = S.w(0, 'single') - 0.3, fzM = fitZ('meninas', 0.95);
    return [
      { art: 'caravaggio', t0: S.s(0) - 1.6, label: 'tr', labelFor: 7.5,
        keys: [K(S.s(0) - 1.6, 0.58, 0.44, 1.0), K(S.c(0, 2), 0.5, 0.45, 1.06), K(S.w(0, 'matthew') - 0.3, 0.3, 0.45, 1.85), K(S.e(0) + 0.6, 0.29, 0.44, 2.0)],
        over: (ctx, g, t) => beam(ctx, g, clamp((t - tb) / 2.6), lerp(0.94, 0.42, sstep(tb + 2.0, S.c(0, 2) + 1.5, t))) },
      { art: 'meninas', t0: S.s(1) - 0.6, xf: 1.2, label: 'tl', labelFor: 6.5,
        keys: [K(S.s(1) - 0.6, 0.5, 0.5, fzM), K(S.e(1), 0.45, 0.56, 0.66), K(S.w(2, 'painter'), 0.19, 0.55, 2.1), K(S.w(2, 'king') - 0.2, 0.41, 0.54, 2.7),
          K(S.c(2, 2) - 0.1, 0.41, 0.54, 2.85), K(S.c(2, 2) + 1.3, 0.5, 0.5, fzM), K(S.dur, 0.5, 0.5, fzM)],
        over: (ctx, g, t) => {
          callout(ctx, g.X(0.19), g.Y(0.51), g.X(0.19) + 260, g.Y(0.51) - 150, 'the painter', '画家本人', S.fade(S.w(2, 'painter') + 0.2, S.w(2, 'king') - 0.6));
          const a = S.fade(S.w(2, 'king') - 0.1, S.c(2, 2) + 0.1);
          ring(ctx, g.X(0.414), g.Y(0.54), 0.05 * g.h, a, clamp((t - S.w(2, 'king')) / 0.8));
          callout(ctx, g.X(0.414) + 0.05 * g.h, g.Y(0.54), g.X(0.414) + 300, g.Y(0.54) + 150, 'the king and queen', '国王与王后', a);
          const u = S.fade(S.c(2, 2) + 0.4, S.e(2) + 0.6, 0.8);
          if (u > 0) {   // they all look out of the picture, at us
            text(ctx, '…and at us.', W / 2 + 560, 520, { size: 56, italic: true, alpha: u, shadow: 'rgba(0,0,0,0.9)', shadowBlur: 20 });
            text(ctx, '也望向我们', W / 2 + 560, 584, { size: 30, font: F.zhKai, color: C.goldL, alpha: u, ls: 6, shadow: 'rgba(0,0,0,0.9)' });
          }
        } },
      { art: 'vermeer', t0: S.s(3) - 0.6, xf: 1.2, label: 'tl', labelFor: 6.5,
        keys: [K(S.s(3) - 0.6, 0.5, 0.5, 0.95), K(S.w(3, 'girl'), 0.45, 0.47, 1.35), K(S.w(3, 'pearl'), 0.61, 0.55, 2.7), K(S.w(3, 'lip'), 0.39, 0.52, 2.75),
          K(S.w(3, 'eye'), 0.36, 0.44, 2.95), K(S.s(4) + 0.4, 0.38, 0.45, 2.5), K(S.dur, 0.44, 0.47, 1.45)],
        over: (ctx, g, t) => { const d = 0.35 * sstep(S.s(4), S.e(4) + 0.5, t); if (d > 0) { ctx.fillStyle = `rgba(4,3,2,${d})`; ctx.fillRect(0, 0, W, H); } } },
    ];
  });
})();

// ------------------------------------------------------------------ VII. the eye set free
SCENES.eye = chapterScene('friedrich', S => {
  const tPh = S.w(1, 'photography'), tFree = S.c(3, 1), tMan = S.w(2, 'man');
  return [
    { art: 'friedrich', t0: S.s(0) - 1.6, label: 'tl', labelFor: 7,
      keys: [K(S.s(0) - 1.6, 0.5, 0.43, 2.3), K(S.c(0, 1), 0.5, 0.44, 1.9), K(S.e(0) + 0.8, 0.5, 0.5, 1.0)] },
    { art: 'daguerre', t0: tPh - 0.05, xf: 0.35, label: 'tl', labelFor: 7,
      keys: [K(tPh, 0.5, 0.5, 1.04), K(S.s(2), 0.45, 0.6, 1.3), K(tMan - 0.3, 0.215, 0.775, 3.3), K(S.e(2) + 0.5, 0.215, 0.775, 3.6), K(tFree, 0.4, 0.6, 1.4)],
      over: (ctx, g, t) => {
        ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(200,150,80,0.55)'; ctx.fillRect(0, 0, W, H); ctx.restore();
        const a = S.fade(tMan - 0.2, S.e(2) + 0.6);
        ring(ctx, g.X(0.214), g.Y(0.768), 0.035 * g.h, a, clamp((t - tMan + 0.2) / 0.8));
        callout(ctx, g.X(0.214) + 0.035 * g.h, g.Y(0.768), g.X(0.214) + 330, g.Y(0.768) - 170, 'a man having his boots polished', '一位正在擦靴的人', S.fade(S.c(2, 2) - 0.2, S.e(2) + 0.6));
        const fl = Math.exp(-Math.max(0, t - tPh) * 3.2) * sstep(tPh - 0.08, tPh, t);
        if (fl > 0.003) { ctx.fillStyle = `rgba(255,252,245,${fl})`; ctx.fillRect(0, 0, W, H); }
      } },
    { art: 'monet', t0: tFree - 0.2, xf: 2.2, label: 'tl', labelFor: 8,
      filter: t => { const s = sstep(tFree, tFree + 2.8, t); return s >= 0.999 ? null : `saturate(${s.toFixed(3)})`; },
      keys: [K(tFree - 0.2, 0.5, 0.5, 1.0), K(S.e(3), 0.5, 0.5, 1.1), K(S.w(4, 'impression'), 0.58, 0.35, 1.6), K(S.e(4) + 0.4, 0.6, 0.33, 1.75)],
      over: (ctx, g, t) => {
        const a = S.fade(S.w(4, 'mocked') + 0.2, S.e(4) + 0.4);
        text(ctx, '« L’Exposition des impressionnistes »', W - 80, 120, { size: 38, italic: true, align: 'right', alpha: a, shadow: 'rgba(0,0,0,0.9)' });
        text(ctx, 'Louis Leroy, Le Charivari, 25 April 1874  ·  路易 · 勒鲁瓦，《喧声报》，1874', W - 80, 166, { size: 17, font: F.sans, color: 'rgba(242,234,219,0.75)', align: 'right', alpha: a, shadow: 'rgba(0,0,0,0.9)' });
      } },
    { art: 'wave', t0: S.s(5) - 0.6, xf: 1.2, label: 'tl', labelFor: 7,
      keys: [K(S.s(5) - 0.6, 0.3, 0.42, 1.28), K(S.e(5), 0.56, 0.5, 1.06), K(S.c(6, 1), 0.5, 0.5, 1.0)] },
    { art: 'starry', t0: S.c(6, 1) - 0.4, xf: 1.3, label: 'tl', labelFor: 6,
      keys: [K(S.c(6, 1) - 0.4, 0.5, 0.5, 1.05), K(S.w(6, 'churns'), 0.45, 0.35, 1.55), K(S.e(6) + 0.6, 0.42, 0.33, 1.72)] },
    { t0: S.s(7) - 0.6, xf: 1.0, draw: (ctx, t, a) => {
      const t0 = S.s(7) - 0.4, L = hangLayout(['wave', 'starry'], 420, 150, W / 2, 440);
      ctx.save(); ctx.globalAlpha = a;
      L.forEach((r, i) => framePic(ctx, r.id, r.x, r.y, r.w, r.h, sstep(t0 + i * 0.4, t0 + i * 0.4 + 0.9, t)));
      const p = eio((t - S.w(7, 'japanese')) / 1.8);
      if (p > 0) {
        const [a0, b0] = [L[0], L[1]];
        const x0 = a0.x + 0.36 * a0.w, y0 = a0.y + 0.22 * a0.h, x1 = b0.x + 0.45 * b0.w, y1 = b0.y + 0.33 * b0.h;
        ctx.save(); ctx.strokeStyle = C.goldL; ctx.lineWidth = 2.5; ctx.shadowColor = 'rgba(236,213,156,0.8)'; ctx.shadowBlur = 12;
        ctx.beginPath();
        const N = 40; for (let i = 0; i <= N * p; i++) { const u = i / N, x = lerp(x0, x1, u), y = lerp(y0, y1, u) - Math.sin(u * PI) * 210; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke(); ctx.restore();
      }
      const la = sstep(S.w(7, 'printmaker') - 0.2, S.w(7, 'printmaker') + 0.6, t), lb = sstep(S.w(7, 'dutch') - 0.2, S.w(7, 'dutch') + 0.6, t), lc = sstep(S.w(7, 'french') - 0.2, S.w(7, 'french') + 0.6, t);
      text(ctx, 'Hokusai · Edo, Japan', L[0].x + L[0].w / 2, L[0].y + L[0].h + 44, { size: 28, italic: true, alpha: la });
      text(ctx, '葛饰北斋 · 日本江户', L[0].x + L[0].w / 2, L[0].y + L[0].h + 80, { size: 19, font: F.zhSerif, color: C.goldL, alpha: la });
      text(ctx, 'Van Gogh · a Dutch painter', L[1].x + L[1].w / 2, L[1].y + L[1].h + 44, { size: 28, italic: true, alpha: lb });
      text(ctx, '凡 · 高 · 荷兰画家', L[1].x + L[1].w / 2, L[1].y + L[1].h + 80, { size: 19, font: F.zhSerif, color: C.goldL, alpha: lb });
      text(ctx, 'a French sky', L[1].x + L[1].w / 2, L[1].y - 44, { size: 30, italic: true, alpha: lc });
      text(ctx, '法国的天空', L[1].x + L[1].w / 2, L[1].y - 82, { size: 19, font: F.zhSerif, color: C.goldL, alpha: lc, ls: 3 });
      ctx.restore();
    } },
  ];
});

// ------------------------------------------------------------------ VIII. what is art?
SCENES.art = (() => {
  let drips = null;
  const CODE = ['// web/core.js: this film is drawn by code', 'function drawArt(ctx, id, cam) {', '  const g = artGeom(id, cam);', '  ctx.drawImage(IMG[id].img, g.x, g.y, g.w, g.h);', '  return g;  // a picture, placed by a camera', '}'];
  function setupDrips() {
    const r = mulberry(1947); drips = [];
    const cols = ['#1a1612', '#1a1612', '#f1ece0', '#c9a45c', '#8a8378', '#3d5a6b', '#1a1612'];
    for (let i = 0; i < 70; i++) {
      let x = r(), y = r(), a = r() * TAU; const pts = [[x, y]];
      const n = 30 + Math.floor(r() * 60), turn = (r() - 0.5) * 0.5;
      for (let k = 0; k < n; k++) { a += turn + (r() - 0.5) * 0.9; x += Math.cos(a) * 0.012; y += Math.sin(a) * 0.012 * 1.6; pts.push([x, y]); }
      drips.push({ pts, col: cols[i % cols.length], w: 1 + r() * 5, t: r() * 0.8, spl: Array.from({ length: 6 }, () => [r(), r(), 1 + r() * 4]) });
    }
  }
  return chapterScene('kiss', S => {
    if (!drips) setupDrips();
    const tRav = S.w(0, 'mosaics') - 0.3, tLove = S.c(0, 2) - 0.2, fzM = fitZ('malevich', 0.78), tCorner = S.w(2, 'corner') - 0.3;
    return [
      { art: 'kiss', t0: S.s(0) - 1.6, label: 'tl', labelFor: 6,
        keys: [K(S.s(0) - 1.6, 0.55, 0.12, 1.6), K(tRav + 0.8, 0.55, 0.3, 1.3)] },
      { art: 'justinian', t0: tRav, xf: 1.0, label: false,
        keys: [K(tRav, 0.5, 0.09, 1.3), K(tLove + 1, 0.56, 0.12, 1.42)] },
      { art: 'kiss', t0: tLove, xf: 1.1, label: false,
        keys: [K(tLove, 0.56, 0.13, 1.75), K(S.e(0) + 0.6, 0.56, 0.15, 1.95)] },
      { art: 'kandinsky', t0: S.s(1) - 0.6, xf: 1.2, label: 'tl', labelFor: 7,
        keys: [K(S.s(1) - 0.6, 0.38, 0.45, 1.3, -0.025), K(S.e(1) + 0.6, 0.47, 0.47, 1.55, 0.02)] },
      { art: 'malevich', t0: S.s(2) - 0.6, xf: 1.1, label: 'tl', labelFor: 5,
        keys: [K(S.s(2) - 0.6, 0.5, 0.5, fzM * 0.96), K(tCorner + 0.5, 0.5, 0.5, fzM * 1.04)] },
      { art: 'zeroten', t0: tCorner, xf: 1.1, label: 'tr', labelFor: 6,
        keys: [K(tCorner, 0.5, 0.5, 1.0), K(S.c(2, 1) + 0.2, 0.58, 0.24, 1.9), K(S.e(2) + 0.8, 0.58, 0.22, 2.1)],
        over: (ctx, g, t) => {
          const a = S.fade(S.c(2, 1) - 0.2, S.e(2) + 0.6);
          ring(ctx, g.X(0.582), g.Y(0.18), 0.12 * g.h, a, clamp((t - S.c(2, 1) + 0.2) / 0.9));
          callout(ctx, g.X(0.582) - 0.12 * g.h, g.Y(0.18), g.X(0.582) - 0.12 * g.h - 280, g.Y(0.18) + 200, 'the “beautiful corner”', '“红角”：供奉圣像之处', S.fade(S.c(2, 1) + 0.4, S.e(2) + 0.6));
        } },
      { t0: S.s(3) - 0.5, xf: 1.0, draw: (ctx, t, a) => {
        // Fountain, 1917: words only
        ctx.save(); ctx.globalAlpha = a;
        const q = S.s(4) - 0.2, fa = 1 - sstep(q - 0.4, q + 0.4, t);
        text(ctx, '1917', W / 2, 300, { size: 30, font: F.sans, weight: 300, color: C.goldL, ls: 10, alpha: fa * sstep(S.s(3), S.s(3) + 0.8, t) });
        typeIn(ctx, 'FOUNTAIN', W / 2, 430, clamp((t - S.w(3, 'urinal')) / 1.4), { size: 130, weight: 300, ls: 34, alpha: fa });
        text(ctx, '《泉》', W / 2, 545, { size: 44, font: F.zhKai, color: C.goldL, ls: 10, alpha: fa * sstep(S.w(3, 'fountain'), S.w(3, 'fountain') + 0.6, t) });
        const sp = clamp((t - S.w(3, 'signed')) / 1.0);
        if (sp > 0) {
          ctx.save(); ctx.translate(W / 2 + 330, 640); ctx.rotate(-0.12);
          ctx.beginPath(); ctx.rect(-220, -80, 440 * eio(sp), 160); ctx.clip();
          text(ctx, 'R. Mutt  1917', 0, 0, { size: 64, italic: true, weight: 500, color: C.ivory, alpha: fa });
          ctx.restore();
        }
        const wq = eio((t - S.s(5) + 0.2) / Math.max(1, S.c(5, 1) - S.s(5) + 0.4));   // ...and the question keeps widening
        typeIn(ctx, 'Who decides what art is?', W / 2, 470, clamp((t - q - 0.2) / 1.6), { size: 92, italic: true, weight: 400, ls: 60 * wq, alpha: 1 - 0.85 * wq });
        text(ctx, '谁来决定，什么是艺术？', W / 2, 580, { size: 46, font: F.zhKai, color: C.goldL, ls: 6 + 40 * wq, alpha: sstep(q + 1.0, q + 2.0, t) * (1 - 0.85 * wq) });
        ctx.restore();
      } },
      { t0: S.c(5, 1) - 0.7, xf: 1.0, draw: (ctx, t, a) => {
        // after the wars: evocations (not the artworks themselves)
        const tp = S.c(5, 1) - 0.3, tr = S.c(5, 2) - 0.3, tw = S.c(5, 3) - 0.3;
        ctx.save(); ctx.globalAlpha = a;
        const ap = sstep(tp, tp + 0.8, t) * (1 - sstep(tr, tr + 1.0, t));
        if (ap > 0) {
          ctx.save(); ctx.globalAlpha *= ap;
          const x0 = 330, y0 = 150, cw = 1260, ch = 640;
          ctx.fillStyle = '#d9cdb5'; ctx.fillRect(x0, y0, cw, ch);
          ctx.beginPath(); ctx.rect(x0, y0, cw, ch); ctx.clip();
          const p = clamp((t - tp) / Math.max(1, tr - tp));
          ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          for (const d of drips) {
            const q = clamp((p - d.t * 0.5) / 0.5); if (q <= 0) continue;
            const n = Math.max(2, Math.floor(d.pts.length * q));
            ctx.strokeStyle = d.col; ctx.lineWidth = d.w; ctx.beginPath();
            for (let k = 0; k < n; k++) { const [u, v] = d.pts[k]; const x = x0 + u * cw, y = y0 + v * ch; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
            ctx.stroke();
            ctx.fillStyle = d.col;
            d.spl.forEach(([u, v, s], k) => { if (k / 6 < q) { ctx.beginPath(); ctx.arc(x0 + (d.pts[0][0] + (u - 0.5) * 0.05) * cw, y0 + (d.pts[0][1] + (v - 0.5) * 0.05) * ch, s, 0, TAU); ctx.fill(); } });
          }
          ctx.restore();
          text(ctx, 'Jackson Pollock · drip paintings, 1947–1950  ·  an evocation', 330, 830, { size: 18, font: F.sans, align: 'left', color: 'rgba(242,234,219,0.7)', alpha: ap });
        }
        const ar = sstep(tr, tr + 1.0, t) * (1 - sstep(tw, tw + 0.8, t));
        if (ar > 0) {
          ctx.save(); ctx.globalAlpha *= ar;
          ctx.fillStyle = '#3a0f0c'; ctx.fillRect(560, 110, 800, 720);
          const br = 0.85 + 0.15 * Math.sin((t - tr) * 0.9);
          ctx.filter = 'blur(10px)';
          ctx.fillStyle = `rgba(214,96,38,${0.85 * br})`; ctx.fillRect(620, 160, 680, 330);
          ctx.fillStyle = `rgba(120,22,18,${0.9})`; ctx.fillRect(620, 530, 680, 240);
          ctx.filter = 'none'; ctx.restore();
          text(ctx, 'Mark Rothko · colour fields, 1950s  ·  an evocation', 560, 860, { size: 18, font: F.sans, align: 'left', color: 'rgba(242,234,219,0.7)', alpha: ar });
        }
        const aw = sstep(tw, tw + 0.8, t);
        if (aw > 0) {
          ctx.save(); ctx.globalAlpha *= aw;
          const cols = 8, rows = 4, cw = 120, chh = 168, gx = 36, gy = 26, x0 = W / 2 - (cols * cw + (cols - 1) * gx) / 2, y0 = 150;
          for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
            const k = sstep(tw + (i * cols + j) * 0.035, tw + (i * cols + j) * 0.035 + 0.4, t); if (k <= 0) continue;
            const x = x0 + j * (cw + gx), y = y0 + i * (chh + gy);
            ctx.globalAlpha = aw * a * k;
            ctx.fillStyle = '#c8202a'; ctx.fillRect(x, y, cw, chh * 0.48);
            ctx.fillStyle = '#f4efe4'; ctx.fillRect(x, y + chh * 0.48, cw, chh * 0.52);
            ctx.fillStyle = '#d9b44a'; ctx.beginPath(); ctx.arc(x + cw / 2, y + chh * 0.6, 15, 0, TAU); ctx.fill();
            ctx.fillStyle = '#9a9a96'; ctx.fillRect(x - 2, y - 6, cw + 4, 7); ctx.fillRect(x - 2, y + chh - 1, cw + 4, 7);
          }
          ctx.restore();
          text(ctx, 'Andy Warhol · soup cans, 1962  ·  an evocation', W / 2, 920 - 90, { size: 18, font: F.sans, color: 'rgba(242,234,219,0.7)', alpha: aw });
        }
        ctx.restore();
      } },
      { t0: S.s(6) - 0.4, xf: 0.9, draw: (ctx, t, a) => {
        // a performance, a beam of light, an idea, a few lines of code
        const tPerf = S.w(6, 'performance') - 0.2, tBeam = S.w(6, 'beam') - 0.2, tIdea = S.w(6, 'idea') - 0.2, tCode = S.c(6, 1) - 0.3;
        ctx.save(); ctx.globalAlpha = a;
        const sp = sstep(tPerf, tPerf + 0.6, t) * (1 - sstep(tBeam, tBeam + 0.6, t));
        if (sp > 0) {
          const g = ctx.createRadialGradient(W / 2, 700, 10, W / 2, 700, 380);
          g.addColorStop(0, `rgba(255,240,210,${0.5 * sp})`); g.addColorStop(1, 'rgba(255,240,210,0)');
          ctx.fillStyle = g; ctx.save(); ctx.translate(W / 2, 700); ctx.scale(1, 0.28); ctx.translate(-W / 2, -700); ctx.fillRect(0, 300, W, 800); ctx.restore();
          text(ctx, 'a performance', W / 2, 400, { size: 54, italic: true, alpha: sp });
        }
        const bp = sstep(tBeam, tBeam + 0.6, t) * (1 - sstep(tIdea, tIdea + 0.7, t));
        if (bp > 0) {
          const sw = (t - tBeam) * 0.25;
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(W / 2 + 300 * Math.sin(sw), -40); ctx.rotate(0.25 * Math.sin(sw) - 0.1);
          const g = ctx.createLinearGradient(-120, 0, 120, 0);
          g.addColorStop(0, 'rgba(255,240,210,0)'); g.addColorStop(0.5, `rgba(255,240,210,${0.4 * bp})`); g.addColorStop(1, 'rgba(255,240,210,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.lineTo(170, 1300); ctx.lineTo(-170, 1300); ctx.closePath(); ctx.fill(); ctx.restore();
          text(ctx, 'a beam of light', W / 2 - 420, 420, { size: 54, italic: true, alpha: bp });
        }
        const ip = sstep(tIdea, tIdea + 0.6, t) * (1 - sstep(tCode + 0.3, tCode + 0.9, t));
        if (ip > 0) {
          const r = 6 + 2 * Math.sin(t * 3);
          const g = ctx.createRadialGradient(W / 2, 480, 0, W / 2, 480, 60);
          g.addColorStop(0, `rgba(255,248,225,${ip})`); g.addColorStop(0.2, `rgba(236,213,156,${0.5 * ip})`); g.addColorStop(1, 'rgba(236,213,156,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(W / 2, 480, 60, 0, TAU); ctx.fill();
          ctx.fillStyle = `rgba(255,252,240,${ip})`; ctx.beginPath(); ctx.arc(W / 2, 480, r * 0.5, 0, TAU); ctx.fill();
          text(ctx, 'an idea', W / 2, 590, { size: 54, italic: true, alpha: ip });
        }
        const cp = sstep(tCode, tCode + 0.5, t);
        if (cp > 0) {
          const chars = Math.floor((t - tCode) * 42);
          let used = 0;
          CODE.forEach((ln, i) => {
            const n = clamp(chars - used, 0, ln.length); used += ln.length + 4;
            if (n <= 0) return;
            const s = ln.slice(0, n);
            const col = ln.startsWith('//') ? 'rgba(242,234,219,0.5)' : i === 0 ? C.ivory : (ln.includes('drawImage') ? C.goldL : C.ivory);
            text(ctx, s, 520, 300 + i * 56, { size: 34, font: F.mono, weight: 400, align: 'left', color: col, alpha: cp });
            if (n < ln.length || (i === CODE.length - 1 && n === ln.length)) {
              const cw = measure(ctx, s, { size: 34, font: F.mono });
              if (Math.sin(t * 9) > -0.2) { ctx.fillStyle = hexA(C.goldL, cp); ctx.fillRect(522 + cw, 283 + i * 56, 16, 34); }
            }
          });
        }
        ctx.restore();
      } },
    ];
  });
})();
