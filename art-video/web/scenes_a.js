/* Scenes, part 1: opening, title, I caves, II ancient worlds, III gold and faith, IV mountains and rivers. */
'use strict';
const K = (t, u, v, z, r = 0, lin = false) => [t, { u, v, z, r, lin }];
const PREV = { caves: -40000, ancient: -17000, faith: -800, east: 900, window: 1080, light: 1480, eye: 1650, art: 1850, think: 1960 };
const CHRONO = ['hands', 'lascaux', 'nebamun', 'terracotta', 'nike', 'justinian', 'giotto', 'fankuan', 'athens', 'arnolfini', 'monalisa', 'adam',
  'caravaggio', 'meninas', 'vermeer', 'friedrich', 'daguerre', 'monet', 'wave', 'starry', 'kiss', 'kandinsky', 'malevich'];
const YEAR = { hands: -9000, lascaux: -15000, nebamun: -1350, terracotta: -210, nike: -190, justinian: 547, giotto: 1305, fankuan: 1000, athens: 1510,
  arnolfini: 1434, monalisa: 1503, adam: 1512, caravaggio: 1600, meninas: 1656, vermeer: 1665, friedrich: 1818, daguerre: 1838, monet: 1872, wave: 1831,
  starry: 1889, kiss: 1908, kandinsky: 1913, malevich: 1915 };

// a chapter: its title card, then a list of shots
function chapterScene(firstArt, build, o = {}) {
  let shots = null;
  return {
    draw(ctx, S) {
      if (!shots) shots = build(S);
      BG.wall(ctx);
      if (o.under) o.under(ctx, S);
      runShots(ctx, S, shots);
      if (o.over) o.over(ctx, S);
      const t0 = S.s(0);
      chapterCard(ctx, S, S.chapter, PREV[S.id], 1 - sstep(t0 - 1.5, t0 - 0.35, S.t), firstArt);
    },
  };
}
// a framed picture at a given rectangle (thumbnail when small)
function framePic(ctx, id, x, y, w, h, a = 1, o = {}) {
  if (a <= 0.002) return;
  const A = IMG[id], keyed = id === 'nebamun';
  ctx.save(); ctx.globalAlpha *= a;
  if (o.glow) {
    const gl = ctx.createRadialGradient(x + w / 2, y + h / 2, Math.min(w, h) * 0.3, x + w / 2, y + h / 2, Math.max(w, h) * 0.95);
    gl.addColorStop(0, `rgba(236,213,156,${0.32 * o.glow})`); gl.addColorStop(1, 'rgba(236,213,156,0)');
    ctx.fillStyle = gl; ctx.fillRect(x - w, y - h, w * 3, h * 3);
  }
  ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = o.shadow ?? 28; ctx.shadowOffsetY = (o.shadow ?? 28) * 0.35;
  if (!keyed) { ctx.fillStyle = '#000'; ctx.fillRect(x, y, w, h); ctx.shadowColor = 'transparent'; }
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(w > 600 || h > 600 ? A.img : A.thumb, x, y, w, h);
  ctx.shadowColor = 'transparent';
  if (!keyed) { ctx.strokeStyle = `rgba(236,213,156,${0.25 + 0.5 * (o.glow || 0)})`; ctx.lineWidth = 1 + (o.glow || 0); ctx.strokeRect(x - 0.5, y - 0.5, w + 1, h + 1); }
  ctx.restore();
}
// pictures hung side by side, all the same height
function hangLayout(ids, hgt, gap, cx = W / 2, cy = H / 2 - 40) {
  const ws = ids.map(id => hgt * aspect(id));
  const total = ws.reduce((a, b) => a + b, 0) + gap * (ids.length - 1);
  let x = cx - total / 2;
  return ids.map((id, i) => { const r = { id, x, y: cy - hgt / 2, w: ws[i], h: hgt }; x += ws[i] + gap; return r; });
}
function hang(ctx, ids, t, t0, o = {}) {
  const z = 1 + (o.zoom ?? 0.03) * clamp((t - t0) / (o.dur || 8));
  ctx.save(); ctx.translate(W / 2, H / 2 - 40); ctx.scale(z, z); ctx.translate(-W / 2, -(H / 2 - 40));
  hangLayout(ids, o.h || 420, o.gap || 70, W / 2, o.cy || H / 2 - 40).forEach((r, i) => {
    const a = sstep(t0 + i * (o.stagger ?? 0.45), t0 + i * (o.stagger ?? 0.45) + 0.9, t) * (o.alpha ?? 1);
    framePic(ctx, r.id, r.x, r.y + (1 - eout(a)) * 20, r.w, r.h, a, { glow: o.glow ? o.glow(r.id) : 0 });
    if (o.captions) {
      const L = IMG[r.id].label;
      text(ctx, L.title.en, r.x + r.w / 2, r.y + r.h + 40, { size: 26, italic: true, weight: 500, alpha: a });
      text(ctx, `${L.artist.en} · ${L.date.en}`, r.x + r.w / 2, r.y + r.h + 70, { size: 15, font: F.sans, weight: 400, color: 'rgba(242,234,219,0.65)', alpha: a });
    }
  });
  ctx.restore();
}
function fireOver(lxFn, lyFn, o = {}) {
  return (ctx, g, t) => firelight(ctx, lxFn(t, g), lyFn(t, g), t, o);
}
function bigWords(ctx, en, zh, x, y, a, o = {}) {
  if (a <= 0.003) return;
  text(ctx, en, x, y, { size: o.size || 76, italic: true, weight: 400, color: C.ivory, alpha: a, align: o.align || 'center', shadow: 'rgba(0,0,0,0.9)', shadowBlur: 24 });
  text(ctx, zh, x, y + (o.size || 76) * 0.82, { size: (o.size || 76) * 0.5, font: F.zhKai, color: C.goldL, alpha: a, align: o.align || 'center', ls: 6, shadow: 'rgba(0,0,0,0.9)', shadowBlur: 20 });
}

// ------------------------------------------------------------------ opening
SCENES.intro = (() => {
  const WORDS = ['I wept', 'unforgettable', 'the light!', 'it looked back at me', 'I stood there for an hour', 'so small in person', 'that blue',
    '我哭了', '美得让人屏息', '久久不能离开', 'c’est la lumière', 'die Stille', 'breathtaking', 'I didn’t expect to feel this', 'the hands',
    'her eyes follow you', 'gold, everywhere', 'like music', 'silence', 'a window', 'it moved', 'I came back the next day', 'so alive',
    '那一刻我懂了', 'la sonrisa', 'mi ha commosso', 'too beautiful to look at', 'I can’t explain it', 'the brushstrokes', '光', '我记住了它',
    'the whole room went quiet', 'it was so much bigger', 'I cried a little', 'tender', '时间停止了', 'überwältigend', 'pure joy', 'I felt seen',
    'the shadows', 'she is smiling', 'a storm', 'every face', 'the gold', '心被击中', 'humbling', 'quiet', 'alive after all these years'];
  let parts = null, salon = null;
  function setup() {
    const r = mulberry(42);
    parts = Array.from({ length: 150 }, (_, i) => ({
      s: WORDS[i % WORDS.length], x: 120 + r() * (W - 240), y0: H + 40 + r() * 200, sp: 70 + r() * 80, t: r() * 6.5,
      size: 18 + r() * 20, a: 0.25 + r() * 0.5, zh: /[㐀-鿿]/.test(WORDS[i % WORDS.length]), gold: r() < 0.3, tx: 0.03 + r() * 0.94,
    }));
    // a salon hang: three justified rows of the film's pictures, balanced by total aspect ratio
    const rowW = 2500, gap = 26, total = CHRONO.reduce((a, id) => a + aspect(id), 0);
    const rows = [[], [], []];
    let acc = 0;
    CHRONO.forEach(id => { const k = Math.min(2, Math.floor((acc + aspect(id) / 2) / total * 3)); rows[k].push(id); acc += aspect(id); });
    let y = 0; salon = [];
    rows.forEach(ids => {
      const hgt = (rowW - gap * (ids.length - 1)) / ids.reduce((a, id) => a + aspect(id), 0);
      let x = -rowW / 2;
      ids.forEach(id => { salon.push({ id, x, y, w: hgt * aspect(id), h: hgt }); x += hgt * aspect(id) + gap; });
      y += hgt + gap;
    });
    const oy = (y - gap) / 2; salon.forEach(p => p.y -= oy);
  }
  let shots = null;
  function build(S) {
    const tHere = S.c(1, 2), tSalon = S.s(2) - 0.4, tHand = S.w(2, 'hand'), tFrame = S.s(3) - 0.6;
    return [
      { art: 'hands', t0: 0, label: false, credit: true,
        keys: [K(0, 0.62, 0.3, 1.75), K(S.e(0), 0.46, 0.42, 1.35), K(S.s(1) + 1, 0.5, 0.45, 1.3)],
        over: fireOver((t, g) => 960 + 140 * Math.sin(t * 0.4), (t, g) => 470 + 40 * Math.sin(t * 0.3), { r: 1000, dark: 0.93 }) },
      { art: 'hand1', t0: S.s(1) - 0.4, xf: 1.8, label: 'tl', labelFor: 7.5,
        keys: [K(S.s(1) - 0.4, 0.56, 0.47, 1.2), K(S.e(1) + 1.2, 0.555, 0.465, 1.55)],
        over: (ctx, g, t, a) => {
          firelight(ctx, g.X(0.56) + 40 * Math.sin(t * 0.5), g.Y(0.45), t, { r: 900, dark: 0.9 });
          bigWords(ctx, 'I was here.', '我曾在这里。', 1490, 500, a * S.fade(tHere - 0.1, S.s(2) - 0.6, 0.8), { size: 84 });
        } },
      { t0: tSalon, xf: 1.2, draw: (ctx, t, a) => {
        // the salon wall: everything that came after
        const pr = clamp((t - S.c(2, 1)) / Math.max(1, S.c(2, 2) - S.c(2, 1)));
        const fly = eio((t - tHand + 0.4) / 2.2);
        const target = salon[0];
        let sc = lerp(0.62, 0.7, clamp((t - tSalon) / 8)), cx = 0, cy = 0;
        const zs = W * 1.15 / target.w;
        sc = Math.exp(lerp(Math.log(sc), Math.log(zs), fly));
        cx = lerp(0, target.x + target.w / 2, fly); cy = lerp(0, target.y + target.h / 2, fly);
        ctx.save(); ctx.globalAlpha = a;
        ctx.translate(W / 2, H / 2 - 30); ctx.scale(sc, sc); ctx.translate(-cx, -cy);
        salon.forEach((p, i) => {
          const order = i === 0 ? 0 : (i * 7) % salon.length / salon.length;
          const k = i === 0 ? 1 : sstep(order * 0.85, order * 0.85 + 0.15, pr);
          const fx = (p.x + p.w / 2 - cx) * sc + W / 2, fw = p.w * sc;
          if (fx + fw < -50 || fx - fw > W + 50) return;
          framePic(ctx, p.id, p.x, p.y, p.w, p.h, k * (i === 0 ? 1 : 1 - fly * 0.5), { shadow: 18 / sc });
        });
        ctx.restore();
      } },
      { t0: tFrame, xf: 1.4, draw: (ctx, t, a) => {
        // an empty frame, lit from above; then the words of everyone who stood in front of a painting
        ctx.save(); ctx.globalAlpha = a;
        const fa = 1 - sstep(S.s(4) + 0.5, S.s(4) + 2.5, t);
        const cone = ctx.createLinearGradient(0, 0, 0, 760);
        cone.addColorStop(0, `rgba(255,232,190,${0.10 * fa})`); cone.addColorStop(1, 'rgba(255,232,190,0)');
        ctx.fillStyle = cone; ctx.beginPath(); ctx.moveTo(860, 0); ctx.lineTo(1060, 0); ctx.lineTo(1290, 820); ctx.lineTo(630, 820); ctx.closePath(); ctx.fill();
        ctx.save(); ctx.globalAlpha *= fa; ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14;
        ctx.fillStyle = '#16120d'; ctx.fillRect(740, 210, 440, 560); ctx.restore();
        ctx.save(); ctx.globalAlpha *= fa; ctx.strokeStyle = 'rgba(201,164,92,0.75)'; ctx.lineWidth = 6; ctx.strokeRect(737, 207, 446, 566);
        ctx.strokeStyle = 'rgba(236,213,156,0.35)'; ctx.lineWidth = 1; ctx.strokeRect(752, 222, 416, 536); ctx.restore();
        const tw = S.c(3, 1) - 2.2, conv = eio((t - S.s(4) - 0.2) / 2.4);
        for (const p of parts) {
          const lt = t - tw - p.t; if (lt < 0) continue;
          let y = p.y0 - lt * p.sp, x = p.x + 20 * Math.sin(lt * 0.6 + p.t);
          let al = p.a * sstep(0, 1.2, lt) * sstep(-40, 200, y) * (1 - 0.8 * sstep(760, 930, y));
          const tx = 260 + p.tx * 1400;
          x = lerp(x, tx, conv); y = lerp(y, 540, conv); al *= 1 - sstep(0.55, 1, conv);
          text(ctx, p.s, x, y, { size: p.size, italic: !p.zh, font: p.zh ? F.zhSerif : F.serif, weight: 400, color: p.gold ? C.goldL : C.ivory, alpha: al });
        }
        const rp = clamp((t - S.s(4) - 1.4) / 4.2);
        ribbon(ctx, 260, 1660, 540, { alpha: sstep(S.s(4) + 1.0, S.s(4) + 2.0, t), draw: rp, dot: eio(rp) * yearX(2026) });
        ctx.restore();
      } },
    ];
  }
  return {
    setup,
    draw(ctx, S) { if (!shots) shots = build(S); BG.wall(ctx); runShots(ctx, S, shots); },
  };
})();

// ------------------------------------------------------------------ title
SCENES.title = {
  draw(ctx, S, T) {
    const t = S.t;
    BG.wall(ctx);
    const g = drawArt(ctx, 'hands', { u: 0.5, v: 0.5, z: 1.1 + 0.012 * t }, { alpha: 0.55 });
    firelight(ctx, 960 + 60 * Math.sin(t * 0.5), 520, t, { r: 1000, dark: 0.96 });
    ctx.fillStyle = 'rgba(8,6,4,0.45)'; ctx.fillRect(0, 0, W, H);
    const tt = TIMELINE.title, sub = TIMELINE.subtitle;
    typeIn(ctx, tt.en, W / 2, 440, clamp((t - 0.3) / 1.6), { size: 100, weight: 300, color: C.ivory, ls: 3, glow: 18, glowColor: 'rgba(255,220,160,0.35)' });
    text(ctx, tt.zh, W / 2, 560, { size: 70, font: F.zhKai, color: C.goldL, ls: 22, alpha: sstep(1.2, 2.4, t) });
    hairline(ctx, W / 2, 628, 760 * eio((t - 1.4) / 1.6), 1);
    text(ctx, sub.en, W / 2, 682, { size: 32, italic: true, weight: 400, color: 'rgba(242,234,219,0.86)', alpha: sstep(2.2, 3.2, t) });
    text(ctx, sub.zh, W / 2, 728, { size: 22, font: F.zhSerif, color: 'rgba(236,213,156,0.75)', alpha: sstep(2.5, 3.5, t), ls: 3 });
  },
};

// ------------------------------------------------------------------ I. caves
SCENES.caves = chapterScene('lascaux', S => [
  { art: 'lascaux', t0: S.s(0) - 1.6, label: 'tl',
    keys: [K(S.s(0) - 1.6, 0.2, 0.5, 1.5), K(S.e(0), 0.58, 0.42, 1.3), K(S.w(1, 'bulges'), 0.64, 0.5, 1.6), K(S.e(1) + 0.4, 0.74, 0.56, 1.95), K(S.s(2) + 1.5, 0.6, 0.5, 1.3), K(S.dur, 0.5, 0.5, 1.03)],
    over: (ctx, g, t) => {
      const sway = 1 + 1.6 * S.fade(S.s(1), S.e(1) + 0.5, 1.0);
      firelight(ctx, 960 + 170 * sway * Math.sin(t * 0.55), 470 + 50 * Math.sin(t * 0.37), t, { r: 1150, dark: 0.84 });
    } },
]);

// ------------------------------------------------------------------ II. ancient worlds
SCENES.ancient = chapterScene('nebamun', S => {
  const fz = fitZ('nebamun', 0.84);
  const tHead = S.w(1, 'head'), tEye = S.w(1, 'eye'), tSh = S.w(1, 'shoulders'), tPart = S.c(1, 2);
  return [
    { art: 'nebamun', t0: S.s(0) - 1.6, keyed: true, label: 'tl', labelFor: 7,
      keys: [K(S.s(0) - 1.6, 0.5, 0.5, fz * 0.95), K(S.e(0), 0.52, 0.46, fz * 1.12), K(tHead, 0.56, 0.22, 2.0), K(tEye, 0.545, 0.2, 2.5), K(tSh, 0.56, 0.3, 1.55),
        K(tPart + 0.3, 0.55, 0.48, 0.8), K(S.e(1) + 0.5, 0.55, 0.48, 0.76)],
      over: (ctx, g, t) => {
        const end = S.e(1) + 0.3;
        ring(ctx, g.X(0.565), g.Y(0.19), 0.07 * g.h, S.fade(tHead - 0.1, tEye - 0.2), clamp((t - tHead + 0.1) / 0.8));
        if (t < tEye + 0.2) callout(ctx, g.X(0.53), g.Y(0.2), g.X(0.53) - 260, g.Y(0.2) + 140, 'the head in profile', '侧面的头', S.fade(tHead, tEye - 0.2));
        ring(ctx, g.X(0.536), g.Y(0.184), 0.022 * g.h, S.fade(tEye - 0.1, tSh - 0.2), clamp((t - tEye + 0.1) / 0.6));
        callout(ctx, g.X(0.536), g.Y(0.184), g.X(0.536) - 300, g.Y(0.184) - 120, 'the eye, from the front', '正面的眼睛', S.fade(tEye, tSh - 0.2));
        const sa = S.fade(tSh - 0.1, end);
        if (sa > 0) {
          const p = eio((t - tSh + 0.1) / 0.8);
          ctx.save(); ctx.globalAlpha *= sa; ctx.strokeStyle = C.goldL; ctx.lineWidth = 3; ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 8;
          const x0 = g.X(0.455), y0 = g.Y(0.283), x1 = g.X(0.665), y1 = g.Y(0.27);
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, p), lerp(y0, y1, p)); ctx.stroke(); ctx.restore();
          callout(ctx, g.X(0.665), g.Y(0.27), g.X(0.665) + 170, g.Y(0.27) - 110, 'the shoulders, square', '方正的双肩', sa);
        }
        callout(ctx, g.X(0.482), g.Y(0.645), g.X(0.482) - 330, g.Y(0.645) + 50, 'the legs in profile', '侧面的双腿', S.fade(tPart, end));
      } },
    { art: 'terracotta', t0: S.s(2) - 0.5, xf: 1.2, label: 'tl', labelFor: 6,
      keys: [K(S.s(2) - 0.5, 0.42, 0.62, 1.15), K(S.w(2, 'each'), 0.6, 0.62, 1.38)] },
    { art: 'warriors', t0: S.w(2, 'each') - 0.5, xf: 1.0, label: false,
      keys: [K(S.w(2, 'each') - 0.5, 0.42, 0.3, 1.55), K(S.s(3) + 0.3, 0.42, 0.66, 1.5)] },
    { art: 'nike', t0: S.s(3) - 0.5, xf: 1.1, label: 'tl', labelFor: 7,
      keys: [K(S.s(3) - 0.5, 0.5, 0.42, 0.66), K(S.e(3), 0.5, 0.36, 0.86), K(S.w(4, 'prow'), 0.5, 0.52, 1.12), K(S.w(4, 'robes'), 0.5, 0.22, 1.42), K(S.e(4) + 0.6, 0.5, 0.2, 1.58)] },
    { t0: S.s(5) - 0.6, xf: 1.0, draw: (ctx, t, a) => {
      ctx.save(); ctx.globalAlpha = a;
      hang(ctx, ['nebamun', 'warriors', 'nike'], t, S.s(5) - 0.4, { h: 440, gap: 80, stagger: 0.35, dur: 7, captions: true });
      ctx.restore();
    } },
  ];
});

// ------------------------------------------------------------------ III. gold and faith
SCENES.faith = (() => {
  let glints = null;
  return chapterScene('justinian', S => {
    if (!glints) {
      const r = mulberry(11); glints = [];
      for (let i = 0; i < 90; i++) glints.push({ u: r(), v: r() * 0.075, ph: r() * TAU, f: 0.6 + r() * 1.4, s: 0.6 + r() * 0.9 });
      for (const u0 of [0.105, 0.245, 0.405, 0.64, 0.86]) for (let i = 0; i < 9; i++) glints.push({ u: u0 + (r() - 0.5) * 0.04, v: 0.07 + r() * 0.12, ph: r() * TAU, f: 0.6 + r() * 1.4, s: 0.6 + r() * 0.8 });
    }
    const tg = S.w(1, 'gold');
    return [
      { art: 'justinian', t0: S.s(0) - 1.6, label: 'tl', labelFor: 7.5,
        keys: [K(S.s(0) - 1.6, 0.22, 0.2, 1.5), K(S.e(0), 0.72, 0.18, 1.5), K(tg, 0.5, 0.12, 1.22), K(S.w(1, 'emperor'), 0.52, 0.17, 2.3), K(S.e(1) + 0.6, 0.52, 0.19, 2.05)],
        over: (ctx, g, t) => {
          const a = S.fade(tg - 0.6, S.e(1), 0.8);
          if (a <= 0) return;
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          for (const p of glints) {
            const k = Math.pow(Math.max(0, Math.sin(t * p.f * 2.2 + p.ph)), 12) * a;
            if (k < 0.02) continue;
            const x = g.X(p.u), y = g.Y(p.v), r = (2.2 + 2.8 * p.s) * (0.4 + 0.6 * k);
            const gr = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
            gr.addColorStop(0, `rgba(255,240,190,${0.9 * k})`); gr.addColorStop(1, 'rgba(255,220,140,0)');
            ctx.fillStyle = gr; ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
            ctx.strokeStyle = `rgba(255,245,210,${0.85 * k})`; ctx.lineWidth = 1.1;
            ctx.beginPath(); ctx.moveTo(x - r * 4, y); ctx.lineTo(x + r * 4, y); ctx.moveTo(x, y - r * 4); ctx.lineTo(x, y + r * 4); ctx.stroke();
          }
          ctx.restore();
        } },
      { art: 'giotto', t0: S.s(2) - 0.6, xf: 1.2, label: 'tl', labelFor: 7,
        keys: [K(S.s(2) - 0.6, 0.5, 0.5, 0.56), K(S.w(2, 'grieve'), 0.3, 0.62, 0.95), K(S.w(3, 'faces'), 0.2, 0.67, 1.45), K(S.w(3, 'arms'), 0.53, 0.56, 1.25),
          K(S.w(3, 'angels'), 0.5, 0.22, 1.12), K(S.c(3, 2) + 0.4, 0.5, 0.5, 0.6), K(S.dur, 0.5, 0.5, 0.64)] },
    ];
  });
})();

// ------------------------------------------------------------------ IV. mountains and rivers
SCENES.east = chapterScene('fankuan', S => {
  const fz = fitZ('fankuan', 0.94), tTr = S.w(0, 'travelers');
  const box = [0, 236, W, 540];
  return [
    { art: 'fankuan', t0: S.s(0) - 1.6, label: 'tl', labelFor: 7,
      keys: [K(S.s(0) - 1.6, 0.5, 0.24, 1.0), K(S.c(0, 1), 0.5, 0.3, 1.0), K(tTr - 0.8, 0.62, 0.74, 1.0), K(tTr + 0.4, 0.77, 0.866, 3.0), K(S.e(0) + 0.6, 0.77, 0.868, 3.3),
        K(S.c(1, 1), 0.5, 0.55, fz), K(S.dur, 0.5, 0.55, fz * 1.02)],
      over: (ctx, g, t) => {
        const a = S.fade(S.c(1, 1) - 0.4, S.e(1) + 0.6);
        ring(ctx, g.X(0.785), g.Y(0.867), 26, a, clamp((t - S.c(1, 1) + 0.4) / 0.9));
        callout(ctx, g.X(0.785) + 26, g.Y(0.867), g.X(0.785) + 330, g.Y(0.867) - 60, 'the travelers', '行旅之人', a);
      } },
    { art: 'qingming', t0: S.s(2) - 0.7, xf: 1.3, label: 'tl', labelFor: 8, box,
      keys: [K(S.s(2) - 0.7, 0.86, 0.5, 1.0), K(S.dur, 0.43, 0.5, 1.0, 0, true)],
      under: (ctx, t, a) => {
        ctx.fillStyle = '#cbb68c'; ctx.fillRect(0, box[1] - 26, W, box[3] + 52);
        ctx.fillStyle = 'rgba(80,58,30,0.5)'; ctx.fillRect(0, box[1] - 26, W, 3); ctx.fillRect(0, box[1] + box[3] + 23, W, 3);
        ctx.fillStyle = 'rgba(60,40,20,0.35)'; ctx.fillRect(0, box[1] - 4, W, 4); ctx.fillRect(0, box[1] + box[3], W, 4);
      },
      over: (ctx, g, t) => {
        const ed = ctx.createLinearGradient(0, 0, W, 0);
        ed.addColorStop(0, 'rgba(11,9,7,0.85)'); ed.addColorStop(0.1, 'rgba(11,9,7,0)'); ed.addColorStop(0.9, 'rgba(11,9,7,0)'); ed.addColorStop(1, 'rgba(11,9,7,0.85)');
        ctx.fillStyle = ed; ctx.fillRect(0, box[1] - 30, W, box[3] + 60);
        // a window and a journey
        const aw = S.fade(S.w(4, 'window') - 0.3, 1e9, 0.9), aj = S.fade(S.w(4, 'journey') - 0.3, 1e9, 0.9);
        if (aw > 0) {
          ctx.save(); ctx.globalAlpha *= aw; ctx.strokeStyle = C.goldL; ctx.lineWidth = 2;
          const wx = 470, wy = 125, ww = 170, wh = 110, vx = wx, vy = wy;
          ctx.strokeRect(wx - ww / 2, wy - wh / 2, ww, wh);
          ctx.globalAlpha *= 0.6; ctx.lineWidth = 1;
          for (const [px, py] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ctx.beginPath(); ctx.moveTo(wx + px * ww / 2, wy + py * wh / 2); ctx.lineTo(vx + px * 22, vy + py * 14); ctx.stroke(); }
          ctx.strokeRect(vx - 22, vy - 14, 44, 28);
          ctx.restore();
          text(ctx, 'a window', 640, 112, { size: 34, italic: true, align: 'left', alpha: aw });
          text(ctx, '一扇窗', 640, 150, { size: 22, font: F.zhKai, color: C.goldL, align: 'left', alpha: aw, ls: 4 });
        }
        if (aj > 0) {
          ctx.save(); ctx.globalAlpha *= aj; ctx.strokeStyle = C.goldL; ctx.lineWidth = 2;
          const p = eio((t - S.w(4, 'journey') + 0.3) / 1.6), x0 = 1660, x1 = lerp(1660, 1060, p), y = 125;
          ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x1 + 14, y - 9); ctx.lineTo(x1, y); ctx.lineTo(x1 + 14, y + 9); ctx.stroke(); ctx.restore();
          text(ctx, 'a journey', 1460, 82, { size: 34, italic: true, alpha: aj });
          text(ctx, '一段旅程', 1460, 168, { size: 22, font: F.zhKai, color: C.goldL, alpha: aj, ls: 4 });
        }
      } },
  ];
});
