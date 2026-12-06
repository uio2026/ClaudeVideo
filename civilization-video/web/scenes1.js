/* Scenes, part 1: the campfire opening, the title, I Embers, II Seeds. */
'use strict';

// a chapter scene: the body, with the chapter card on top until the narration begins
function chapter(prevYear, body, o = {}) {
  return {
    setup: o.setup,
    draw(ctx, S, T) {
      const t0 = S.s(0), ca = 1 - sstep(t0 - 1.4, t0 - 0.3, S.t);
      if (ca < 0.999) body(ctx, S, T);
      chapterCard(ctx, S, prevYear, ca);
    },
  };
}

// ------------------------------------------------------------------ the campfire world (shared by the opening and the closing)
const CAMP = (() => {
  const r = mulberry(5);
  const hills = Array.from({ length: 64 }, (_, i) => 0.5 * vnoise(i * 0.35 + 3) + 0.3 * vnoise(i * 0.9 + 11) + 0.2 * vnoise(i * 2.1 + 7));
  // seated figures around the fire: x offset from the fire, scale, facing (+1 looks right), appear group
  const PEOPLE = [[-300, 1.0, 1, 0], [330, 0.95, -1, 0], [-520, 0.8, 1, 1], [560, 0.78, -1, 1], [-170, 0.62, 1, 2], [190, 0.6, -1, 2]];
  const FIRES = Array.from({ length: 9 }, (_, i) => ({ x: 150 + i * 205 + (r() - 0.5) * 60, y: (r() - 0.5) * 14, s: 3 + r() * 2 }));
  function ground(ctx, fx, gy, glowA) {
    // distant hills, then the ground plane lit by the fire
    ctx.fillStyle = '#07060a';
    ctx.beginPath(); ctx.moveTo(-10, H + 400);
    for (let i = 0; i < 64; i++) { const x = -40 + i * 32; ctx.lineTo(x, gy - 70 - 60 * hills[i] - 30 * Math.sin(i * 0.17)); }
    ctx.lineTo(W + 40, H + 400); ctx.closePath(); ctx.fill();
    const g = ctx.createLinearGradient(0, gy - 20, 0, H + 300);
    g.addColorStop(0, '#0c0907'); g.addColorStop(1, '#050403'); ctx.fillStyle = g; ctx.fillRect(-10, gy, W + 20, H + 400);
    if (glowA > 0.003) {
      const lg = ctx.createRadialGradient(fx, gy + 90, 10, fx, gy + 90, 760);
      lg.addColorStop(0, `rgba(255,140,60,${0.5 * glowA})`); lg.addColorStop(0.35, `rgba(200,80,30,${0.18 * glowA})`); lg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = lg; ctx.fillRect(fx - 800, gy - 500, 1600, 1200);
    }
  }
  function logs(ctx, x, y, a) {
    ctx.save(); ctx.globalAlpha *= a;
    for (const [dx, ang, len] of [[-30, -0.35, 150], [30, 0.4, 150], [0, 0.05, 170], [-10, -0.9, 110], [15, 1.0, 110]]) {
      ctx.save(); ctx.translate(x + dx * 0.3, y + 6); ctx.rotate(ang);
      ctx.fillStyle = '#1a100a'; ctx.beginPath(); ctx.roundRect(-len / 2, -9, len, 18, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(255,120,40,0.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-len / 2 + 10, -8); ctx.lineTo(len / 2 - 10, -8); ctx.stroke();
      ctx.restore();
    }
    for (let i = 0; i < 12; i++) {      // stones
      const ang = i / 12 * TAU, sx = x + Math.cos(ang) * 120, sy = y + 18 + Math.sin(ang) * 22;
      ctx.fillStyle = Math.sin(ang) < 0 ? '#120d0a' : '#1d140e'; ctx.beginPath(); ctx.ellipse(sx, sy, 16, 9, 0, 0, TAU); ctx.fill();
      if (Math.sin(ang) > -0.2) { ctx.strokeStyle = 'rgba(255,140,60,0.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(sx, sy, 16, 9, 0, PI * 1.1, PI * 1.9); ctx.stroke(); }
    }
    ctx.restore();
  }
  // a seated person, in silhouette, rim-lit from the fire side
  function person(ctx, x, y, s, dir, a, t, k) {
    if (a <= 0.003) return;
    const breathe = 1 + 0.012 * Math.sin(t * 1.3 + k * 2);
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s * breathe); ctx.globalAlpha *= a;
    ctx.fillStyle = '#060404'; ctx.fill(PERSON); ctx.fill(HEAD);
    ctx.save(); ctx.beginPath(); ctx.rect(6, -200, 120, 210); ctx.clip();
    ctx.shadowColor = 'rgba(255,130,50,0.9)'; ctx.shadowBlur = 10;
    ctx.strokeStyle = `rgba(255,150,70,${0.5 + 0.2 * Math.sin(t * 9 + k)})`; ctx.lineWidth = 2.4 / s;
    ctx.stroke(PERSON); ctx.stroke(HEAD); ctx.restore();
    ctx.restore();
  }
  // seated, hugging the knees, facing +x (the fire)
  const PERSON = pathOf(smoothPts([[0, -128], [-14, -112], [-26, -80], [-32, -40], [-34, -10], [-28, 0], [18, 0], [22, -10], [50, -42], [56, -30], [60, -8], [62, 0], [80, 0],
    [82, -6], [74, -30], [72, -58], [70, -72], [62, -80], [48, -82], [32, -94], [24, -110], [16, -122]], true, 6), true);
  const HEAD = new Path2D(); HEAD.ellipse(12, -144, 14.5, 16.5, 0.3, 0, TAU);
  // an aurochs, like a cave painting, drawn in sparks: a story told in the dark
  const AUR = smoothPts([[104, 34], [101, 41], [94, 44], [87, 48], [82, 53], [80, 62], [82, 76], [77, 76], [75, 63], [72, 56], [60, 57], [46, 58], [36, 56], [34, 64], [37, 76], [32, 76],
    [28, 64], [24, 58], [20, 66], [23, 76], [18, 76], [14, 63], [12, 48], [11, 36], [13, 26], [24, 21], [40, 19], [56, 14], [66, 10], [76, 12], [86, 17], [91, 19], [93, 11], [99, 5],
    [108, 3], [101, 8], [97, 14], [97, 20], [101, 26], [104, 34]], false, 6);
  const TAIL = [[12, 30], [8, 40], [6, 52], [4, 58]];
  const BL = [0]; for (let i = 1; i < AUR.length; i++) BL.push(BL[i - 1] + Math.hypot(AUR[i][0] - AUR[i - 1][0], AUR[i][1] - AUR[i - 1][1]));
  function story(ctx, cx, cy, sc, p, a, t) {
    if (a <= 0.003 || p <= 0) return;
    const end = BL[BL.length - 1] * clamp(p);
    ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.translate(cx - 55 * sc, cy - 40 * sc); ctx.scale(sc, sc);
    const fillA = sstep(0.85, 1, p);
    if (fillA > 0) { ctx.fillStyle = `rgba(196,90,40,${0.22 * fillA})`; ctx.fill(pathOf(AUR, true)); }
    ctx.beginPath(); ctx.moveTo(...AUR[0]);
    let hx = AUR[0][0], hy = AUR[0][1];
    for (let i = 1; i < AUR.length; i++) {
      if (BL[i] <= end) { ctx.lineTo(...AUR[i]); hx = AUR[i][0]; hy = AUR[i][1]; }
      else { const f = (end - BL[i - 1]) / (BL[i] - BL[i - 1]); hx = lerp(AUR[i - 1][0], AUR[i][0], f); hy = lerp(AUR[i - 1][1], AUR[i][1], f); ctx.lineTo(hx, hy); break; }
    }
    if (p > 0.97) { ctx.moveTo(...TAIL[0]); TAIL.slice(1).forEach(q => ctx.lineTo(...q)); }
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(255,120,40,0.4)'; ctx.lineWidth = 3.4; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,224,170,0.95)'; ctx.lineWidth = 0.9; ctx.stroke();
    ctx.restore();
    if (p < 1) glow(ctx, cx - 55 * sc + hx * sc, cy - 40 * sc + hy * sc, 26, a, 'rgba(255,250,230,1)', 'rgba(255,140,60,0.5)');
  }
  // the whole camp. o: {fx (fire x), gy (ground y), inten, people (0..3 groups), relay (0..1), story, alpha}
  function draw(ctx, t, o) {
    const fx = o.fx ?? W / 2, gy = o.gy ?? 700, fy = gy + 110, inten = o.inten ?? 1;
    ground(ctx, fx, gy, inten * (0.85 + 0.15 * vnoise(t * 6)));
    if (o.relay > 0) FIRES.forEach((f, i) => {           // distant fires along the horizon, each lit from the last
      const k = clamp(o.relay * (FIRES.length + 1) - i);
      const fade = 1 - 0.55 * clamp(o.relay * (FIRES.length + 1) - i - 2.5);
      flame(ctx, f.x, gy - 64 + f.y, f.s, t, eout(k) * fade, i);
    });
    logs(ctx, fx, fy, 1);
    PEOPLE.forEach(([dx, s, dir, grp], k) => person(ctx, fx + dx, fy + 30 - (1 - s) * 70, s, dir, sstep(grp, grp + 1, o.people ?? 0), t, k));
    GL.fire(ctx, { x: fx, y: fy, size: 120, time: t, inten, seed: 3.1, spread: 1 });
    glow(ctx, fx, fy - 80, 420 * inten, 0.35 * inten, 'rgba(255,190,110,0.9)', 'rgba(255,90,20,0.25)');
    embers(ctx, t, { x: fx, y: fy - 60, w: 90, n: Math.round(55 * inten), rise: 150, life: 5, size: 2.6, sway: 40, seed: 2, alpha: clamp(inten) });
    if (o.story) story(ctx, fx + 10, gy - 260, 3.4, o.story.p, o.story.a, t);
  }
  return { draw, person };
})();

// ------------------------------------------------------------------ opening
SCENES.intro = {
  xout: 0.9,
  draw(ctx, S) {
    const t = S.t;
    const tilt = eio((t - S.c(3, 2) - 1.0) / 6.5);          // the camera looks up into the sky
    const pan = -250 * pulse(S.s(2) - 1.2, S.s(3) - 0.2, t, 1.6);   // make room for the calligraphy
    ctx.fillStyle = '#040306'; ctx.fillRect(0, 0, W, H);
    GL.sky(ctx, { time: t, alpha: sstep(2.0, 9.0, t) * (0.55 + 0.45 * tilt), bright: 0.75 + 0.5 * tilt, ang: -0.62, off: [pan / 3000, 0.18 - tilt * 0.62], band: 0.25 + 0.95 * tilt });
    const ign = sstep(1.6, 5.2, t);
    ctx.save(); ctx.translate(pan, tilt * 640);
    // a spark falls into the kindling, then the fire catches
    if (t < 2.4) { const k = clamp((t - 0.6) / 1.6); glow(ctx, W / 2 + 30 * (1 - k), 120 + 690 * eout(k), 16, sstep(0.6, 0.9, t) * (1 - sstep(2.1, 2.4, t))); }
    CAMP.draw(ctx, t, {
      inten: ign * (0.85 + 0.15 * sstep(S.s(1), S.s(1) + 3, t)), people: sstep(S.w(0, 'ancestors') - 0.5, S.w(0, 'ancestors') + 1.5, t) + sstep(S.c(1, 1), S.c(1, 1) + 2.2, t) * 2,
      relay: clamp((t - S.c(3, 1) + 0.3) / 3.6), story: { p: clamp((t - S.c(1, 2) + 0.1) / 2.4), a: pulse(S.c(1, 2) - 0.2, S.s(2) + 0.8, t, 0.6) },
    });
    ctx.restore();
    // embers rising into the Milky Way; one of them is new
    if (tilt > 0.01) {
      embers(ctx, t, { x: W / 2 + pan, y: H + 160 - tilt * 120, w: 500, n: 90, rise: 170, life: 9, size: 2.4, sway: 80, seed: 9, alpha: tilt });
      const k = sstep(S.s(4) - 0.2, S.c(4, 1) + 0.5, t), x = W / 2 + 120 + 40 * Math.sin(t * 0.7), y = lerp(760, 380, eout((t - S.s(4) + 0.5) / 5));
      glow(ctx, x, y, 34 + 6 * Math.sin(t * 3), k * (1 - 0.6 * sstep(S.e(4) - 0.6, S.e(4) + 0.4, t)), 'rgba(235,245,255,1)', 'rgba(120,170,255,0.55)');
      glow(ctx, x, y, 110, k * 0.35, 'rgba(200,225,255,0.7)', 'rgba(90,140,255,0.15)');
    }
    // Zhuangzi, in three columns, right to left
    const qa = pulse(S.s(2) - 0.2, S.s(3) + 0.4, t, 0.8);
    if (qa > 0.003) {
      const cols = [['指穷于为薪，', S.c(2, 1)], ['火传也，', S.c(2, 2)], ['不知其尽也。', S.c(2, 3)]];
      cols.forEach(([s, t0], i) => vtext(ctx, s, 1560 - i * 118, 210, clamp((t - t0 + 0.2) / 1.6), { size: 84, font: F.zhKai, color: '#f6e7c4', alpha: qa, glow: 22, glowColor: 'rgba(255,170,80,0.55)' }));
      const aa = qa * sstep(S.s(2) + 0.4, S.s(2) + 1.6, t);
      text(ctx, '—— 庄子 · 养生主', 1446, 846, { size: 30, font: F.zhKai, color: C.goldL, alpha: aa, ls: 4, align: 'center' });
      text(ctx, 'Zhuangzi, c. 4th century BCE', 1446, 888, { size: 22, italic: true, font: F.serif, color: 'rgba(244,236,220,0.75)', alpha: aa });
      const sa = qa * sstep(S.c(2, 3) + 1.2, S.c(2, 3) + 1.8, t);           // a seal, after the last column
      ctx.save(); ctx.globalAlpha *= sa; ctx.fillStyle = '#b3262a'; ctx.beginPath(); ctx.roundRect(1236, 690, 56, 56, 4); ctx.fill(); ctx.restore();
      text(ctx, '薪火', 1264, 719, { size: 23, font: F.zhKai, color: '#f8e9d8', alpha: sa });
    }
  },
};

// ------------------------------------------------------------------ title
SCENES.title = {
  xin: 0.9,
  draw(ctx, S) {
    const t = S.t;
    ctx.fillStyle = '#050407'; ctx.fillRect(0, 0, W, H);
    GL.sky(ctx, { time: t + 48, alpha: 0.55, bright: 0.9, ang: -0.62, off: [0, -0.44 - t * 0.004], band: 1.0 });
    const fl = 0.85 + 0.15 * vnoise(t * 5);
    const g = ctx.createRadialGradient(W / 2, H + 200, 50, W / 2, H + 200, 1000);
    g.addColorStop(0, `rgba(255,110,30,${0.42 * fl})`); g.addColorStop(1, 'rgba(255,110,30,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    embers(ctx, t + 50, { x: W / 2, y: H + 40, w: 1300, n: 110, rise: 140, life: 8, size: 2.8, sway: 60, seed: 21, alpha: 1 });
    const k = i => eout((t - 0.5 - 0.35 * i) / 1.6);
    typeIn(ctx, 'THE LONG FIRE', W / 2, 410, clamp((t - 0.45) / 1.8), { size: 132, font: F.title, weight: 500, color: '#fbf1dc', ls: 22, glow: 34, glowColor: 'rgba(255,150,60,0.6)' });
    text(ctx, '薪 火', W / 2, 580 + 12 * (1 - k(2)), { size: 110, font: F.zhKai, color: C.goldL, alpha: k(2), ls: 40, glow: 26, glowColor: 'rgba(255,170,80,0.5)' });
    hairline(ctx, W / 2, 680, 700 * eio((t - 1.6) / 1.6), 1, C.gold);
    text(ctx, TIMELINE.subtitle.en, W / 2, 732, { size: 40, italic: true, weight: 400, color: 'rgba(244,236,220,0.9)', alpha: k(4) });
    text(ctx, TIMELINE.subtitle.zh, W / 2, 784, { size: 26, font: F.zhSerif, color: 'rgba(236,213,156,0.85)', alpha: k(5), ls: 4 });
  },
};

// ------------------------------------------------------------------ I. Embers: out of Africa
const ROUTES = {
  out: [[37, 7], [39.5, 10.5], [43.3, 12.7]],
  asia: [[43.3, 12.7], [48, 14.5], [55, 17.5], [57.5, 22.5], [62, 25.2], [67, 24.6], [72, 20], [76.5, 13], [80, 15], [86, 21], [92, 22.5], [97, 16.5], [100, 12.5], [104.5, 11]],
  china: [[104.5, 11], [107, 17], [109.5, 22.5], [112, 28], [114.5, 33.5]],
  australia: [[104.5, 11], [103.5, 3.5], [106, -3], [112, -7.6], [119, -8.6], [126, -10], [131, -13], [134, -18.5], [137, -23.5]],
  europe: [[33, 15], [32.6, 22], [31.6, 28], [33, 30.6], [35.4, 32.6], [36.6, 36], [33, 38.6], [29, 40.6], [25, 42], [20, 44.6], [15, 46.6], [9, 48], [3, 47.4], [-2, 43.6]],
  north: [[36.6, 36], [42, 37.2], [50, 37.2], [58, 38.6], [66, 40], [75, 42], [85, 45], [95, 44.5], [105, 41], [112, 39], [120, 45], [128, 52], [138, 58], [150, 62], [162, 65], [172, 66], [179.8, 66]],
  americas: [[-179.8, 66], [-170, 65.5], [-160, 63], [-150, 61], [-141, 59.6], [-134, 56], [-128, 50], [-123.5, 43], [-118.5, 34.5], [-110, 25], [-102, 19], [-92, 15], [-84, 10], [-78.5, 4], [-79.5, -3], [-77, -12], [-71, -22], [-71, -33], [-72.5, -43]],
};
SCENES.embers = chapter(2026, (ctx, S) => {
  const t = S.t;
  const tOut = S.c(2, 1), tAs = S.w(2, 'asia'), tAu = S.w(2, 'australia'), tEu = S.w(2, 'europe'), tAm = S.w(2, 'americas');
  const cam = MAP.camAt(t, [[S.s(0) - 1.2, 18, 8, 2.35], [S.e(1) - 0.6, 18, 8, 2.35], [S.s(2) + 1.2, 42, 22, 1.18], [S.s(3) + 1.5, 40, 18, 1.12], [S.dur, 30, 15, 1.05]]);
  MAP.draw(ctx, cam, { bright: 0.62 + 0.25 * sstep(S.s(2), S.s(2) + 2, t), coast: 0.55, rivers: 0.3 });
  // Africa first: everything else waits in the dark
  MAP.spotlight(ctx, cam, 20, 5, 620, 1 - sstep(S.s(2), S.s(2) + 2.5, t), 0.82);
  const tJ = S.w(0, 'three');
  MAP.dot(ctx, cam, -8.87, 31.85, sstep(tJ, tJ + 0.8, t), { t, r: 8 });
  MAP.label(ctx, cam, -8.87, 31.85, 'Jebel Irhoud · ~300,000 years ago', '杰贝尔依罗 · 约三十万年前', sstep(tJ + 0.4, tJ + 1.4, t) * (1 - sstep(S.s(2) - 0.5, S.s(2) + 0.5, t)), { dx: -40, dy: -70, align: 'right' });
  MAP.dot(ctx, cam, 35.9, 5.4, sstep(S.c(0, 1), S.c(0, 1) + 0.8, t), { t, r: 6, ph: 0.4 });
  MAP.label(ctx, cam, 35.9, 5.4, 'Omo Kibish · ~230,000 years ago', '奥莫基比什 · 约二十三万年前', sstep(S.c(0, 1) + 0.4, S.c(0, 1) + 1.4, t) * (1 - sstep(S.s(2) - 0.5, S.s(2) + 0.5, t)), { dx: 46, dy: 40 });
  const us = pulse(S.c(0, 3) - 0.1, S.c(0, 3) + 1.6, t, 0.3);
  if (us > 0) { const [x, y] = MAP.pt(cam, 20, 5); glow(ctx, x, y, 520, us * 0.35, 'rgba(255,220,170,0.8)', 'rgba(255,140,60,0.2)'); }
  // small bands of hunters and gatherers: tiny fires scattered over Africa, then gathered into one city's worth
  const bandsA = sstep(S.s(1) - 0.3, S.s(1) + 1.5, t) * (1 - sstep(S.s(2) + 2, S.s(2) + 4, t));
  const gather = eio((t - S.c(1, 1) - 0.4) / 2.4) * (1 - sstep(S.s(2) - 0.4, S.s(2) + 0.6, t));
  if (bandsA > 0.003) {
    const r = mulberry(31);
    const [gx, gy] = MAP.pt(cam, 22, 2);
    for (let i = 0; i < 46; i++) {
      let lo, la; do { lo = -15 + r() * 62; la = -32 + r() * 64; } while (!inAfrica(lo, la));
      const [x, y] = MAP.pt(cam, lo, la), d = r() * 0.6;
      const k = eio((gather - d * 0.4) / 0.6);
      flame(ctx, lerp(x, gx + Math.cos(i * 2.4) * 22 * Math.sqrt(i / 46), k), lerp(y, gy + Math.sin(i * 2.4) * 22 * Math.sqrt(i / 46), k), 3.2 * (1 - 0.4 * k), t, bandsA * sstep(S.s(1) + d * 2, S.s(1) + d * 2 + 0.6, t), i);
    }
    MAP.label(ctx, cam, 22, 2, 'Fewer people than one city today', '人口还不及今天的一座城市', gather * bandsA, { dx: 70, dy: -90 });
  }
  // out of Africa
  const P = (a, b) => clamp((t - a) / (b - a));
  const rt = { color: C.emberL, w: 3.2 };
  MAP.route(ctx, cam, 'out', ROUTES.out, P(tOut - 0.6, tOut + 0.6), rt);
  MAP.route(ctx, cam, 'asia', ROUTES.asia, P(tOut + 0.4, tAs + 0.9), rt);
  MAP.route(ctx, cam, 'china', ROUTES.china, P(tAs + 0.8, tAs + 2.0), rt);
  MAP.route(ctx, cam, 'australia', ROUTES.australia, P(tAu - 0.2, tAu + 1.6), rt);
  MAP.route(ctx, cam, 'europe', ROUTES.europe, P(tOut + 0.6, tEu + 0.9), rt);
  MAP.route(ctx, cam, 'north', ROUTES.north, P(tEu - 0.4, tAm + 0.5), rt);
  MAP.route(ctx, cam, 'americas', ROUTES.americas, P(tAm + 0.5, S.e(2) + 0.8), rt);
  const lab = (t0) => sstep(t0, t0 + 0.8, t) * (1 - sstep(S.s(3) + 0.5, S.s(3) + 1.5, t));
  MAP.label(ctx, cam, 114.5, 33.5, 'Asia · ~60,000 years ago', '亚洲 · 约六万年前', lab(tAs + 1.6), { dx: 30, dy: -46 });
  MAP.label(ctx, cam, 137, -23.5, 'Australia · 50,000+ years ago', '澳大利亚 · 五万多年前', lab(tAu + 1.2), { dx: 40, dy: 40 });
  MAP.label(ctx, cam, -2, 43.6, 'Europe · ~45,000 years ago', '欧洲 · 约四万五千年前', lab(tEu + 0.8), { dx: -40, dy: -50, align: 'right' });
  MAP.label(ctx, cam, -72.5, -43, 'The Americas · 15,000+ years ago', '美洲 · 一万五千多年前', lab(S.e(2) + 0.4), { dx: 50, dy: 10 });
  // language: a web of sparks passed from person to person, and on to people not yet born
  const na = sstep(S.s(3) - 0.2, S.s(3) + 1.5, t);
  if (na > 0.003) netOfKnowledge(ctx, cam, t, S, na);
});
function inAfrica(lo, la) {
  if (la > 30 || la < -33) return false;
  if (la > 12 && lo > 33) return false;
  if (la > 5 && lo > 42) return false;
  if (la < -18 && (lo < 13 || lo > 35)) return false;
  if (la < 4 && la > -18 && (lo < 9 || lo > 40)) return false;
  if (la >= 4 && la < 12 && (lo < -12 || lo > 44)) return false;
  if (la >= 12 && lo < -16) return false;
  return lo > -17 && lo < 51;
}
const NET = (() => {
  const keys = ['asia', 'china', 'australia', 'europe', 'north', 'americas'];
  const nodes = [];
  return {
    nodes(cam) {
      if (!nodes.length) {
        const r = mulberry(77);
        keys.forEach(k => { const pts = ROUTES[k]; for (let i = 0; i < pts.length; i += 2) nodes.push({ lo: pts[i][0] + (r() - 0.5) * 6, la: pts[i][1] + (r() - 0.5) * 5, d: r() }); });
        for (let i = 0; i < 18; i++) nodes.push({ lo: -10 + r() * 50, la: -28 + r() * 50, d: r(), af: true });
      }
      return nodes.filter(n => !n.af || inAfrica(n.lo, n.la)).map(n => ({ ...n, p: MAP.pt(cam, n.lo, n.la) }));
    },
  };
})();
function netOfKnowledge(ctx, cam, t, S, a) {
  const N = NET.nodes(cam);
  const share = sstep(S.c(3, 2) - 0.3, S.c(3, 2) + 1.5, t), unborn = sstep(S.c(3, 3) - 0.2, S.c(3, 3) + 1.2, t);
  const know = sstep(S.c(4, 2) - 0.4, S.c(4, 2) + 1.2, t);
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = `rgba(5,4,3,${0.35 * a})`; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
    const A = N[i].p, B = N[j].p, d = Math.hypot(A[0] - B[0], A[1] - B[1]);
    if (d > 230) continue;
    const la = share * (1 - d / 230) * 0.55;
    ctx.strokeStyle = know > 0 ? `rgba(${Math.round(lerp(255, 236, know))},${Math.round(lerp(170, 225, know))},${Math.round(lerp(90, 190, know))},${la})` : `rgba(255,170,90,${la})`;
    ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...B); ctx.stroke();
    const sp = ((t * 0.45 + i * 0.13 + j * 0.07) % 1);
    if (share > 0.2 && (i + j) % 3 === 0) glow(ctx, lerp(A[0], B[0], sp), lerp(A[1], B[1], sp), 9, share * (1 - d / 230), 'rgba(255,248,230,1)', 'rgba(255,160,80,0.5)');
  }
  ctx.restore();
  N.forEach((n, i) => glow(ctx, n.p[0], n.p[1], 14 + 6 * know, a * (0.6 + 0.4 * Math.sin(t * 2 + i)), know > 0.5 ? 'rgba(255,252,240,1)' : 'rgba(255,236,200,1)', know > 0.5 ? 'rgba(236,213,156,0.5)' : 'rgba(255,140,60,0.45)'));
  // children not yet born: faint new points that light up from the others
  if (unborn > 0) N.forEach((n, i) => { if (i % 4) return; const x = n.p[0] + 40 + 30 * Math.sin(i), y = n.p[1] - 26; const k = sstep(n.d, n.d + 0.4, unborn); ctx.save(); ctx.globalAlpha *= a * k * 0.7; ctx.strokeStyle = 'rgba(236,213,156,0.6)'; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(...n.p); ctx.lineTo(x, y); ctx.stroke(); ctx.restore(); glow(ctx, x, y, 11, a * k, 'rgba(230,240,255,1)', 'rgba(140,180,255,0.45)'); });
}

// ------------------------------------------------------------------ II. Seeds: the ice retreats, farming begins in many places
const ICE = {
  na: [[-152, 60], [-145, 61], [-141, 63], [-136, 66], [-132, 69.5], [-125, 72], [-115, 77], [-95, 80], [-80, 78], [-72, 74], [-66, 68], [-62, 62], [-58, 56], [-54, 51], [-57, 47],
    [-63, 44.5], [-67, 43.5], [-70, 41.5], [-74, 40.6], [-78, 41.4], [-82, 40.3], [-85, 38.8], [-89, 38.5], [-92, 41], [-95, 42.5], [-99, 45], [-104, 47.5], [-112, 48.5], [-118, 47.8],
    [-123, 47.2], [-127, 49.5], [-133, 54.5], [-140, 58.5], [-148, 59.5]],
  eu: [[-10, 53.5], [-6, 51.8], [-1, 52.5], [4, 53.2], [9, 52.8], [14, 52.4], [19, 52.6], [24, 54], [28, 55], [32, 56.5], [36, 59], [40, 62], [44, 65.5], [42, 68.5], [38, 70.5],
    [30, 72], [20, 72.5], [12, 70.5], [6, 66], [2, 62], [-2, 59], [-7, 58], [-11, 56]],
};
const CENTRES = [
  { lo: 40, la: 35.5, en: 'Fertile Crescent: wheat, barley', zh: '新月沃地：小麦、大麦', d: '~11,000 years ago', dz: '约一万一千年前', cue: [1, 'fertile'], dx: -40, dy: -80 },
  { lo: 111, la: 35.5, en: 'Yellow River: millet', zh: '黄河：粟', d: '~10,000 years ago', dz: '约一万年前', cue: [1, 'china'], dx: 40, dy: -70 },
  { lo: 116, la: 29.5, en: 'Yangtze: rice', zh: '长江：水稻', d: '~9,000 years ago', dz: '约九千年前', cue: [1, 'rice'], dx: 50, dy: 50 },
  { lo: -98, la: 18, en: 'Mesoamerica: maize, squash', zh: '中美洲：玉米、南瓜', d: '~9,000 years ago', dz: '约九千年前', cue: [1, 'maize'], dx: -40, dy: -70 },
  { lo: -72, la: -14, en: 'Andes: potatoes', zh: '安第斯：马铃薯', d: '~8,000 years ago', dz: '约八千年前', cue: [1, 'potatoes'], dx: 50, dy: 30 },
  { lo: 144, la: -6, en: 'New Guinea: taro, bananas', zh: '新几内亚：芋头、香蕉', d: '~7,000 years ago', dz: '约七千年前', cue: [1, 'again'], dx: 30, dy: 60 },
  { lo: 8, la: 14, en: 'Sahel: sorghum, millet', zh: '萨赫勒：高粱、珍珠粟', d: '~5,000 years ago', dz: '约五千年前', cue: [1, 'different'], dx: -40, dy: 60 },
  { lo: -87, la: 37, en: 'Eastern North America: sunflower', zh: '北美东部：向日葵', d: '~5,000 years ago', dz: '约五千年前', cue: [1, 'places'], dx: 40, dy: -60 },
];
function sprout(ctx, x, y, s, k, t) {
  if (k <= 0.003) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= clamp(k * 2);
  const h = 22 * eout(k), sw = Math.sin(t * 1.5 + x) * 1.5;
  ctx.strokeStyle = '#b9d98a'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(sw, -h * 0.5, sw * 1.5, -h); ctx.stroke();
  ctx.fillStyle = '#c6e59a';
  if (k > 0.4) { const l = eout((k - 0.4) / 0.6) * 9; ctx.beginPath(); ctx.ellipse(sw - l * 0.6, -h * 0.55, l, l * 0.35, -0.6, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(sw + l * 0.6, -h * 0.7, l, l * 0.35, 0.6, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// a field of wheat at the golden hour, with villages growing on the far hills
const WHEAT = (() => {
  const r = mulberry(12), stalks = [];
  for (let i = 0; i < 1100; i++) { const d = Math.pow(r(), 1.7); stalks.push({ x: r() * (W + 200) - 100, d, ph: r() * TAU, h: 0.8 + r() * 0.4, lean: (r() - 0.5) * 0.15 }); }
  stalks.sort((a, b) => a.d - b.d);
  const huts = Array.from({ length: 26 }, (_, i) => ({ x: 120 + i * 68 + (r() - 0.5) * 40, s: 0.6 + r() * 0.5, d: r() }));
  return function (ctx, t, o) {
    const hy = 560;
    const sky = ctx.createLinearGradient(0, 0, 0, hy);
    sky.addColorStop(0, '#1b1a2a'); sky.addColorStop(0.55, '#7a4a2e'); sky.addColorStop(1, '#e8a25a');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, hy + 2);
    const sx = 1320, sy = hy - 70;
    glow(ctx, sx, sy, 520, 0.55, 'rgba(255,230,170,1)', 'rgba(255,150,70,0.35)');
    ctx.fillStyle = '#fff1cc'; ctx.beginPath(); ctx.arc(sx, sy, 46, 0, TAU); ctx.fill();
    // far hills
    ctx.fillStyle = '#4b2f22';
    ctx.beginPath(); ctx.moveTo(0, hy); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, hy - 30 - 22 * Math.sin(x * 0.004 + 1) - 12 * Math.sin(x * 0.013)); ctx.lineTo(W, hy + 10); ctx.lineTo(0, hy + 10); ctx.fill();
    // villages appear: our numbers climb
    huts.forEach((hh, i) => {
      const k = sstep(hh.d, hh.d + 0.08, o.villages || 0);
      if (k <= 0.003) return;
      const x = hh.x, y = hy - 30 - 22 * Math.sin(x * 0.004 + 1) - 12 * Math.sin(x * 0.013) + 4, s = 14 * hh.s;
      ctx.save(); ctx.globalAlpha *= k;
      ctx.fillStyle = '#2b1a12'; ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x - s, y - s * 0.8); ctx.lineTo(x, y - s * 1.6); ctx.lineTo(x + s, y - s * 0.8); ctx.lineTo(x + s, y); ctx.fill();
      ctx.restore();
      glow(ctx, x, y - s * 0.4, 10, k * 0.9, 'rgba(255,220,150,1)', 'rgba(255,140,60,0.5)');
      ctx.save(); ctx.globalAlpha *= k * 0.25; ctx.strokeStyle = '#d8c0a8'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + 3, y - s * 1.5); for (let j = 1; j < 8; j++) ctx.lineTo(x + 3 + Math.sin(t * 0.8 + j + i) * 5 + j * 3, y - s * 1.5 - j * 9); ctx.stroke(); ctx.restore();
    });
    const fg = ctx.createLinearGradient(0, hy, 0, H);
    fg.addColorStop(0, '#9a6630'); fg.addColorStop(1, '#2a1a0c'); ctx.fillStyle = fg; ctx.fillRect(0, hy, W, H - hy);
    // the stalks, far to near
    ctx.lineCap = 'round';
    for (const s of stalks) {
      const y0 = hy + 10 + s.d * (H - hy + 140), sc = 0.25 + s.d * 1.9;
      const len = 120 * sc * s.h, sway = (Math.sin(t * 1.1 + s.x * 0.004 + s.ph * 0.3) * 0.12 + Math.sin(t * 2.3 + s.ph) * 0.04 + s.lean) * len;
      const tx = s.x + sway, ty = y0 - len;
      const light = 0.55 + 0.45 * (1 - s.d);
      ctx.strokeStyle = `rgb(${Math.round(150 * light + 40)},${Math.round(100 * light + 20)},${Math.round(40 * light + 10)})`;
      ctx.lineWidth = 1.2 * sc;
      ctx.beginPath(); ctx.moveTo(s.x, y0); ctx.quadraticCurveTo(s.x + sway * 0.2, y0 - len * 0.6, tx, ty); ctx.stroke();
      const ang = Math.atan2(ty - (y0 - len * 0.6), tx - (s.x + sway * 0.2));
      ctx.save(); ctx.translate(tx, ty); ctx.rotate(ang + PI / 2);
      ctx.fillStyle = `rgb(${Math.round(230 * light + 25)},${Math.round(175 * light + 20)},${Math.round(85 * light + 10)})`;
      for (let g = 0; g < 7; g++) { const gy = -g * 4.2 * sc; ctx.beginPath(); ctx.ellipse(-1.6 * sc, gy, 1.5 * sc, 3 * sc, -0.35, 0, TAU); ctx.ellipse(1.6 * sc, gy - 1.5 * sc, 1.5 * sc, 3 * sc, 0.35, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
    const v = ctx.createLinearGradient(0, H - 300, 0, H); v.addColorStop(0, 'rgba(10,6,3,0)'); v.addColorStop(1, 'rgba(10,6,3,0.7)'); ctx.fillStyle = v; ctx.fillRect(0, H - 300, W, 300);
  };
})();
SCENES.seeds = chapter(-300000, (ctx, S) => {
  const t = S.t;
  const tFC = S.w(1, 'fertile'), tCh = S.w(1, 'china'), tAm = S.w(1, 'americas'), tAg = S.w(1, 'again'), tHum = S.w(1, 'humans');
  const fieldA = pulse(S.s(2) - 0.6, S.s(3) - 0.2, t, 1.0), plateA = pulse(S.s(3) - 0.6, S.dur + 1, t, 1.0);
  if (fieldA < 0.999 && t < S.s(2) + 0.5) {
    const cam = MAP.camAt(t, [[S.s(0) - 1, 0, 40, 1.0], [S.s(1) - 1.4, 0, 30, 1.05], [tFC - 0.2, 40, 33, 3.0], [tCh - 0.6, 40, 33, 3.0], [tCh + 0.6, 112, 31, 2.7], [tAm - 0.6, 112, 31, 2.7],
      [tAm + 0.6, -86, 4, 1.9], [tAg - 0.4, -86, 4, 1.9], [tAg + 1.2, 20, 12, 1.08]]);
    const warm = sstep(S.w(0, 'warmer') - 0.4, S.w(0, 'stable') + 0.4, t);
    MAP.draw(ctx, cam, { bright: 0.55 + 0.35 * warm, coast: 0.55, rivers: 0.3, filter: warm < 1 ? `saturate(${0.5 + 0.5 * warm}) hue-rotate(${-10 * (1 - warm)}deg)` : undefined });
    const melt = eio((t - S.w(0, 'ended') + 0.3) / 6.0);
    const iceA = 1 - sstep(0.75, 1, melt);
    MAP.region(ctx, cam, ICE.na, iceA, { fill: 'rgba(222,236,248,0.62)', blur: 10, scale: [1 - 0.82 * melt, -86, 60] });
    MAP.region(ctx, cam, ICE.eu, iceA, { fill: 'rgba(222,236,248,0.62)', blur: 10, scale: [1 - 0.85 * melt, 20, 64] });
    MAP.label(ctx, cam, -100, 55, 'Ice sheets of the last Ice Age', '末次冰期的冰盖', iceA * pulse(S.s(0) - 0.6, S.w(0, 'ended') + 1.2, t, 0.6), { dx: -40, dy: 110, align: 'right', size: 20 });
    tag(ctx, 'The Ice Age ends · 11,700 years ago', '冰期结束 · 一万一千七百年前', 90, 120, pulse(S.w(0, 'ended') - 0.2, S.s(1) - 0.6, t, 0.6), { size: 26 });
    // the first sprout, then each centre in turn
    const tSp = S.c(0, 2);
    CENTRES.forEach((c, i) => {
      const t0 = i === 0 ? Math.min(tSp + 1.0, S.w(...c.cue)) : S.w(...c.cue);
      const k = clamp((t - t0 + 0.2) / 1.4), all = sstep(tHum - 0.2, tHum + 1, t);
      if (k <= 0) return;
      const [x, y] = MAP.pt(cam, c.lo, c.la);
      glow(ctx, x, y, (60 + 40 * all) * Math.sqrt(cam.zoom), k * (0.6 + 0.4 * all), 'rgba(220,255,190,0.9)', 'rgba(140,200,90,0.3)');
      for (let j = 0; j < 7; j++) sprout(ctx, x + Math.cos(j * 2.4) * 12 * Math.sqrt(j) * Math.sqrt(cam.zoom), y + 8 + Math.sin(j * 2.4) * 8 * Math.sqrt(j), 0.7 * Math.sqrt(cam.zoom), clamp(k * 1.3 - j * 0.08), t);
      const nextCue = i < 4 ? S.w(...CENTRES[i + 1].cue) + 0.4 : tAg + 1.0;
      const la = sstep(t0 + 0.3, t0 + 1.0, t) * (1 - sstep(nextCue, nextCue + 0.5, t));
      if (i < 5) MAP.label(ctx, cam, c.lo, c.la, c.en, c.zh, la, { dx: c.dx, dy: c.dy, size: 22 });
      const lb = sstep(Math.max(t0, tAg + 1.2) + 0.2, Math.max(t0, tAg + 1.2) + 0.9, t) * (1 - sstep(S.s(2) - 1.0, S.s(2) - 0.4, t));
      MAP.label(ctx, cam, c.lo, c.la, c.d, c.dz, lb, { dx: c.dx * 0.8, dy: c.dy * 0.7, size: 18, accent: '#a9d98a' });
    });
  }
  // farming was hard, but fields feed many: the wheat field
  if (fieldA > 0.003) {
    ctx.save(); ctx.globalAlpha *= fieldA;
    WHEAT(ctx, t, { villages: clamp((t - S.c(2, 2) + 0.3) / 4.5) });
    const hardA = pulse(S.c(2, 1) - 0.2, S.c(2, 2) - 0.2, t, 0.5);
    if (hardA > 0.003) {
      // a forager and an early farmer, side by side: the farmer a little shorter
      const bx = 1480, by = 860;
      [[0, 1.0], [150, 0.95]].forEach(([dx, s]) => standing(ctx, bx + dx, by, 260 * s, hardA));
      ctx.save(); ctx.globalAlpha *= hardA; ctx.strokeStyle = 'rgba(255,240,210,0.6)'; ctx.setLineDash([6, 6]); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(bx - 60, by - 260); ctx.lineTo(bx + 230, by - 260); ctx.moveTo(bx + 90, by - 244); ctx.lineTo(bx + 230, by - 244); ctx.stroke(); ctx.restore();
      text(ctx, 'forager', bx, by + 26, { size: 20, font: F.sans, color: 'rgba(255,240,210,0.85)', alpha: hardA });
      text(ctx, 'farmer', bx + 150, by + 26, { size: 20, font: F.sans, color: 'rgba(255,240,210,0.85)', alpha: hardA });
      text(ctx, '采集者', bx, by + 52, { size: 17, font: F.zhSans, color: 'rgba(236,213,156,0.85)', alpha: hardA });
      text(ctx, '农民', bx + 150, by + 52, { size: 17, font: F.zhSans, color: 'rgba(236,213,156,0.85)', alpha: hardA });
    }
    ctx.restore();
  }
  // Göbekli Tepe, and how early it is
  if (plateA > 0.003) {
    ctx.save(); ctx.globalAlpha *= plateA;
    BG.wall(ctx);
    const z = 1 + 0.22 * eio((t - S.s(3)) / (S.dur - S.s(3)));
    plate(ctx, 'gobekli', { cx: 800, cy: 430, h: 640, z, u: 0.5, v: 0.45, caption: 'right', capAlpha: sstep(S.s(3) + 0.4, S.s(3) + 1.4, t), glow: 0.4 });
    const ta = sstep(S.c(3, 3) - 0.3, S.c(3, 3) + 0.8, t);
    if (ta > 0.003) timelineBar(ctx, ta, t - S.c(3, 3));
    ctx.restore();
  }
});
function standing(ctx, x, y, h, a) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); const s = h / 180; ctx.scale(s, s);
  ctx.fillStyle = 'rgba(22,12,6,0.92)';
  ctx.beginPath(); ctx.ellipse(0, -166, 11, 13, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-17, -146); ctx.quadraticCurveTo(0, -152, 17, -146); ctx.lineTo(22, -90); ctx.lineTo(14, -88); ctx.lineTo(12, -60); ctx.lineTo(16, 0); ctx.lineTo(4, 0); ctx.lineTo(0, -52);
  ctx.lineTo(-4, 0); ctx.lineTo(-16, 0); ctx.lineTo(-12, -60); ctx.lineTo(-14, -88); ctx.lineTo(-22, -90); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function timelineBar(ctx, a, tt) {
  const x0 = 230, x1 = 1690, y = 836, yr0 = -9800, yr1 = -1200;
  const X = yr => lerp(x0, x1, (yr - yr0) / (yr1 - yr0));
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = 'rgba(10,8,6,0.7)'; ctx.beginPath(); ctx.roundRect(x0 - 40, y - 76, x1 - x0 + 80, 160, 8); ctx.fill();
  const draw = eio(tt / 1.8);
  ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(lerp(x0, x1, draw), y); ctx.stroke();
  for (let yr = -9000; yr <= -2000; yr += 1000) { const x = X(yr); if (x > lerp(x0, x1, draw)) continue; ctx.strokeStyle = 'rgba(201,164,92,0.6)'; ctx.beginPath(); ctx.moveTo(x, y - 5); ctx.lineTo(x, y + 5); ctx.stroke(); text(ctx, `${-yr} BCE`, x, y + 24, { size: 13, font: F.sans, color: 'rgba(244,236,220,0.5)' }); }
  ctx.restore();
  const pin = (yr, en, zh, k, up) => {
    if (k <= 0) return; const x = X(yr);
    glow(ctx, x, y, 18, a * k); ctx.save(); ctx.globalAlpha *= a * k; ctx.fillStyle = '#fff4dc'; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill(); ctx.restore();
    text(ctx, en, x, y - 44, { size: 22, font: F.sans, weight: 600, color: C.ivory, alpha: a * k, align: up || 'center' });
    text(ctx, zh, x, y - 20, { size: 16, font: F.zhSans, color: C.goldL, alpha: a * k, align: up || 'center' });
  };
  pin(-9500, 'Göbekli Tepe · c. 9500 BCE', '哥贝克力石阵', sstep(0, 0.5, tt), 'left');
  pin(-3000, 'Stonehenge · c. 3000 BCE', '巨石阵', sstep(1.2, 1.7, tt), 'right');
  pin(-2560, 'Great Pyramid · c. 2560 BCE', '大金字塔', sstep(1.6, 2.1, tt), 'left');
  const k = sstep(2.0, 2.8, tt);
  if (k > 0) {
    ctx.save(); ctx.globalAlpha *= a * k; ctx.strokeStyle = C.goldL; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(X(-9500), y + 38); ctx.lineTo(X(-9500), y + 46); ctx.lineTo(X(-3000), y + 46); ctx.lineTo(X(-3000), y + 38); ctx.stroke(); ctx.restore();
    text(ctx, '≈ 6,500 years · 约六千五百年', (X(-9500) + X(-3000)) / 2, y + 64, { size: 18, font: F.sans, weight: 500, color: C.goldL, alpha: a * k });
  }
}
