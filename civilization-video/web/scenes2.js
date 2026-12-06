/* Scenes, part 2: III Cities and Writing, IV Ideas and Empires, V Crossroads. */
'use strict';

// an annotation on a picture: a gold dot, a leader line and a two-language caption
function callout(ctx, x, y, tx, ty, en, zh, a) {
  if (a <= 0.003) return;
  const al = tx >= x ? 'left' : 'right', dx = tx >= x ? 14 : -14;
  const bw = Math.max(measure(ctx, en, { size: 28, italic: true, weight: 500 }), measure(ctx, zh, { size: 19, font: F.zhSans })) + 40;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(lerp(x, tx, eout(a)), lerp(y, ty, eout(a)));
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = C.goldL; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.arc(x, y, 8, 0, TAU); ctx.fill();
  ctx.fillStyle = C.goldL; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(10,8,6,0.72)'; ctx.beginPath(); ctx.roundRect(al === 'left' ? tx : tx - bw, ty - 38, bw, 74, 6); ctx.fill();
  ctx.fillStyle = C.goldL; ctx.fillRect(al === 'left' ? tx : tx - 2, ty - 38, 2, 74);
  ctx.restore();
  text(ctx, en, tx + dx + (al === 'left' ? 6 : -6), ty - 12, { size: 28, italic: true, weight: 500, align: al, alpha: a });
  text(ctx, zh, tx + dx + (al === 'left' ? 6 : -6), ty + 18, { size: 19, font: F.zhSans, color: C.goldL, align: al, alpha: a });
}
// a ring around something in a picture
function ringAt(ctx, x, y, r, a, p = 1) {
  if (a <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.arc(x, y, r, -PI / 2, -PI / 2 + TAU * eio(p));
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = C.goldL; ctx.lineWidth = 2.2; ctx.stroke(); ctx.restore();
}
// points of a named river inside a lon/lat box, projected (for villages along the rivers)
function riverPoints(name, lo0, la0, lo1, la1, step = 3) {
  const [x0, y0] = MAP.fwd(lo0, la0), [x1, y1] = MAP.fwd(lo1, la1), out = [];
  (GEO.rivers.named[name] || []).forEach(l => { for (let k = 0; k < l.length; k += 2 * step) { const x = l[k], y = l[k + 1]; if (x >= Math.min(x0, x1) && x <= Math.max(x0, x1) && y >= Math.min(y0, y1) && y <= Math.max(y0, y1)) out.push([x, y]); } });
  return out;
}

// ------------------------------------------------------------------ III. Cities and writing
const VALLEYS = [
  { rivers: ['tigris', 'euphrates'], box: [39, 29.5, 48.5, 38], lo: 45.6, la: 31.3, en: 'Mesopotamia', zh: '美索不达米亚', dx: -30, dy: -70 },
  { rivers: ['nile'], box: [29, 23.5, 33.5, 31.6], lo: 31.2, la: 27, en: 'Egypt', zh: '埃及', dx: -50, dy: 40 },
  { rivers: ['indus'], box: [66, 23.5, 75, 34], lo: 69, la: 27, en: 'Indus Valley', zh: '印度河流域', dx: 40, dy: 50 },
  { rivers: ['yellow'], box: [104, 32.5, 120, 39.5], lo: 112.5, la: 35, en: 'Yellow River', zh: '黄河流域', dx: 30, dy: -70 },
];
const SUMER = [[45.64, 31.32, 'Uruk', '乌鲁克'], [46.10, 30.96, 'Ur', '乌尔'], [45.99, 30.82, 'Eridu', '埃利都'], [45.23, 32.13, 'Nippur', '尼普尔'], [44.6, 32.55, 'Kish', '基什'], [46.25, 31.48, 'Lagash', '拉格什']];
const ORIGINS = [
  { lo: 45.64, la: 31.32, en: 'Mesopotamia · c. 3200 BCE', zh: '美索不达米亚 · 约公元前3200年', img: 'tablet', px: 960, py: 330, h: 300, cue: [3, 'mesopotamia'] },
  { lo: 114.3, la: 36.1, en: 'China · c. 1200 BCE', zh: '中国 · 约公元前1200年', img: 'oracle', px: 1530, py: 340, h: 260, cue: [3, 'china'] },
  { lo: -96.7, la: 17.0, en: 'Mesoamerica · c. 900–600 BCE', zh: '中美洲 · 约公元前900–前600年', img: 'dresden', px: 380, py: 330, h: 340, cue: [3, 'mesoamerica'] },
];
const CITIES_X = (() => {
  let pts = null;
  const r = mulberry(404);
  return {
    villages() {
      if (pts) return pts;
      pts = [];
      VALLEYS.forEach((v, vi) => v.rivers.forEach(name => riverPoints(name, ...v.box, 2).forEach(([x, y]) => {
        if (r() < 0.55) pts.push({ x: x + (r() - 0.5) * 0.012, y: y + (r() - 0.5) * 0.012, d: r(), big: r() < 0.18, vi });
      })));
      return pts;
    },
  };
})();
function clayTablet(ctx, cx, cy, w, h, n, t) {
  // a wet clay tablet with wedges pressed into it, one by one
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
  const g = ctx.createLinearGradient(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2);
  g.addColorStop(0, '#b48a5e'); g.addColorStop(1, '#7d5a38');
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 40); ctx.fill();
  ctx.restore();
  const hl = ctx.createRadialGradient(cx - w * 0.2, cy - h * 0.3, 10, cx, cy, w * 0.7);
  hl.addColorStop(0, 'rgba(255,230,190,0.25)'); hl.addColorStop(1, 'rgba(0,0,0,0.15)');
  ctx.fillStyle = hl; ctx.beginPath(); ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 40); ctx.fill();
  const r = mulberry(88), cols = 6, rows = 5;
  for (let i = 0; i < Math.min(n, cols * rows * 3); i++) {
    const cell = Math.floor(i / 3), k = i % 3, col = cell % cols, row = Math.floor(cell / cols);
    const x = cx - w / 2 + 50 + col * (w - 100) / (cols - 1) + (k - 1) * 18 + (r() - 0.5) * 6, y = cy - h / 2 + 52 + row * (h - 104) / (rows - 1) + (r() - 0.5) * 8;
    const ang = [0, PI / 2, -PI / 4][Math.floor(r() * 3)];
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.fillStyle = 'rgba(60,38,20,0.75)'; ctx.beginPath(); ctx.moveTo(-9, -6); ctx.lineTo(9, 0); ctx.lineTo(-9, 6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,225,180,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-9, 6); ctx.lineTo(9, 0); ctx.stroke();
    ctx.restore();
  }
  // the stylus
  const i = Math.min(n, cols * rows * 3 - 1), cell = Math.floor(i / 3), col = cell % cols, row = Math.floor(cell / cols);
  const sx = cx - w / 2 + 50 + col * (w - 100) / (cols - 1) + (i % 3 - 1) * 18, sy = cy - h / 2 + 52 + row * (h - 104) / (rows - 1);
  const press = 0.5 + 0.5 * Math.cos((n % 1) * TAU);
  ctx.save(); ctx.translate(sx + 10, sy - 12 - press * 22); ctx.rotate(-0.75);
  ctx.fillStyle = '#c8a46a'; ctx.fillRect(0, -6, 260, 12); ctx.fillStyle = '#e8d4a4'; ctx.fillRect(0, -6, 260, 3);
  ctx.restore();
}
function fieldsLedger(ctx, S, t) {
  // fields seen at an angle; owners' marks and question marks; grain tokens piling up; then memory blurs
  const own = sstep(S.c(1, 1) - 0.2, S.c(1, 1) + 0.6, t), owe = clamp((t - S.c(1, 2) + 0.1) / 1.8), mem = sstep(S.c(1, 3), S.c(1, 3) + 1.4, t);
  ctx.save();
  if (mem > 0) ctx.filter = `blur(${(mem * 7).toFixed(2)}px)`;
  ctx.globalAlpha *= 1 - 0.55 * mem;
  const hy = 280, rows = 6, cols = 9, r = mulberry(17);
  const P = (u, v) => { const k = lerp(0.42, 1, v); return [W / 2 + (u - 0.5) * W * 1.2 * k, lerp(hy, H + 40, Math.pow(v, 1.25))]; };
  const sky = ctx.createLinearGradient(0, 0, 0, hy); sky.addColorStop(0, '#0d0a08'); sky.addColorStop(1, '#2a1c10'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, hy);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const a = P(i / cols, j / rows), b = P((i + 1) / cols, j / rows), c = P((i + 1) / cols, (j + 1) / rows), d = P(i / cols, (j + 1) / rows);
    const tone = r();
    ctx.fillStyle = `rgb(${Math.round(70 + 50 * tone)},${Math.round(52 + 34 * tone)},${Math.round(26 + 14 * tone)})`;
    ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.lineTo(...d); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(30,18,8,0.9)'; ctx.lineWidth = 2 + j; ctx.stroke();
    const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], ow = r(), ph = r();
    if (own > 0) {
      const k = sstep(ow * 0.6, ow * 0.6 + 0.4, own);
      glow(ctx, m[0], m[1], 16 + j * 4, k * 0.8, 'rgba(255,240,210,1)', ['rgba(255,140,60,0.5)', 'rgba(120,180,255,0.5)', 'rgba(140,220,140,0.5)'][Math.floor(ow * 3)]);
      text(ctx, '?', m[0], m[1] - 18 - j * 4, { size: 18 + j * 6, font: F.serif, weight: 600, color: C.goldL, alpha: k * (0.5 + 0.5 * Math.sin(t * 3 + ph * 6)) });
    }
  }
  // tokens: small clay counters (cones, spheres, discs), more and more
  const n = Math.floor(owe * 90);
  for (let i = 0; i < n; i++) {
    const x = 240 + (i % 30) * 48 + (Math.floor(i / 30) % 2) * 24, y = 880 - Math.floor(i / 30) * 38, kind = i % 3;
    const k = clamp(owe * 90 - i);
    ctx.save(); ctx.globalAlpha *= k; ctx.translate(x, y + (1 - k) * -20);
    ctx.fillStyle = '#a77d52';
    ctx.beginPath();
    if (kind === 0) { ctx.moveTo(-10, 8); ctx.lineTo(0, -14); ctx.lineTo(10, 8); ctx.closePath(); }
    else if (kind === 1) ctx.arc(0, 0, 10, 0, TAU);
    else ctx.ellipse(0, 0, 13, 7, 0, 0, TAU);
    ctx.fill(); ctx.strokeStyle = 'rgba(255,220,170,0.4)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}
SCENES.cities = chapter(-10000, (ctx, S) => {
  const t = S.t;
  const tUr = S.w(0, 'uruk');
  const mapA = 1 - sstep(S.s(1) - 0.5, S.s(1) + 0.3, t) + sstep(S.s(3) - 0.6, S.s(3) + 0.2, t) * (1 - sstep(S.s(4) - 0.6, S.s(4) + 0.1, t));
  if (mapA > 0.003) {
    ctx.save(); ctx.globalAlpha *= clamp(mapA);
    const early = t < S.s(2);
    const cam = early ? MAP.camAt(t, [[S.s(0) - 1.2, 72, 31, 1.75], [tUr - 0.9, 72, 31, 1.75], [tUr + 1.6, 45.6, 31.6, 5.2], [S.e(0) + 1, 45.6, 31.6, 5.6]])
      : MAP.camAt(t, [[S.s(3) - 0.6, 10, 22, 1.08], [S.dur, 10, 22, 1.12]]);
    MAP.draw(ctx, cam, { bright: early ? 0.72 : 0.5, coast: 0.6, rivers: 0.35 });
    if (early) {
      const lit = sstep(S.s(0) - 0.6, S.s(0) + 1.4, t);
      VALLEYS.forEach(v => v.rivers.forEach(n => MAP.river(ctx, cam, n, lit, { w: 2.2 })));
      const grow = clamp((t - S.s(0)) / (S.c(0, 1) - S.s(0) + 0.5));
      CITIES_X.villages().forEach(p => {
        const k = sstep(p.d * 0.7, p.d * 0.7 + 0.25, grow);
        if (k <= 0) return;
        const x = MAP.X(cam, p.x), y = MAP.Y(cam, p.y), city = p.big ? sstep(0.6, 1, grow) : 0;
        glow(ctx, x, y, (5 + 10 * city) * Math.sqrt(cam.zoom) * 0.8, k * (0.6 + 0.4 * city), 'rgba(255,240,200,1)', 'rgba(255,150,60,0.45)');
      });
      VALLEYS.forEach((v, i) => MAP.label(ctx, cam, v.lo, v.la, v.en, v.zh, sstep(S.s(0) + 0.6 + i * 0.5, S.s(0) + 1.4 + i * 0.5, t) * (1 - sstep(tUr - 1.2, tUr - 0.5, t)), { dx: v.dx, dy: v.dy, size: 22 }));
      SUMER.forEach(([lo, la, en, zh], i) => {
        const k = sstep(tUr + 0.6 + i * 0.25, tUr + 1.2 + i * 0.25, t);
        if (i === 0) {
          const [x, y] = MAP.pt(cam, lo, la), R = 18;   // a ring for the city walls (symbolic: about 9.5 km around)
          ctx.save(); ctx.globalAlpha *= k; ctx.strokeStyle = C.goldL; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.arc(x, y, Math.max(14, R), 0, TAU); ctx.stroke(); ctx.restore();
          MAP.dot(ctx, cam, lo, la, k, { t, r: 9 });
          MAP.label(ctx, cam, lo, la, 'Uruk · tens of thousands of people, c. 3000 BCE', '乌鲁克 · 约公元前3000年，人口数万', sstep(S.c(0, 2) - 0.2, S.c(0, 2) + 0.6, t), { dx: 60, dy: -110, size: 24 });
        } else { MAP.dot(ctx, cam, lo, la, k * 0.8, { t, r: 5, ring: false }); MAP.label(ctx, cam, lo, la, en, zh, k * 0.85, { dx: [0, 30, -30, -40, -40, 40][i], dy: [0, 40, 50, -40, -30, -40][i], size: 18, leader: false }); }
      });
    } else {
      // three independent inventions of writing
      ORIGINS.forEach((o, i) => {
        const t0 = S.w(...o.cue), k = sstep(t0 - 0.2, t0 + 0.6, t);
        const [x, y] = MAP.dot(ctx, cam, o.lo, o.la, k, { t, r: 9, ph: i * 0.3 });
        if (k <= 0.003) return;
        const g = plate(ctx, o.img, { cx: o.px, cy: o.py + (1 - eout(k)) * 30, h: o.h, alpha: k, caption: false, credit: false, glow: sstep(S.c(3, 2), S.c(3, 2) + 1.5, t) });
        ctx.save(); ctx.globalAlpha *= k * 0.7; ctx.strokeStyle = C.goldL; ctx.lineWidth = 1.4; ctx.setLineDash([4, 5]);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(o.px, g.y + g.h); ctx.stroke(); ctx.restore();
        tag(ctx, o.en, o.zh, o.px, g.y + g.h + 34, k, { align: 'center', size: 22 });
      });
      text(ctx, 'Wikimedia Commons · The Met (CC0) · Gary Lee Todd (CC0) · Adamt (CC0)', W - 28, 28, { size: 13, font: F.sans, color: 'rgba(244,236,220,0.5)', align: 'right', alpha: sstep(S.s(3), S.s(3) + 1, t) * (1 - sstep(S.s(4) - 0.8, S.s(4), t)) });
    }
    ctx.restore();
  }
  // keeping track: fields, debts, tokens
  const ledA = pulse(S.s(1) - 0.5, S.s(2) - 0.1, t, 0.7);
  if (ledA > 0.003) { ctx.save(); ctx.globalAlpha *= ledA; BG.wall(ctx); fieldsLedger(ctx, S, t); ctx.restore(); }
  // wedges in wet clay, then a real tablet
  const tabA = pulse(S.s(2) - 0.5, S.s(3) - 0.4, t, 0.7);
  if (tabA > 0.003) {
    ctx.save(); ctx.globalAlpha *= tabA; BG.wall(ctx);
    const born = sstep(S.c(2, 2) - 0.4, S.c(2, 2) + 0.6, t);
    if (born < 1) { ctx.save(); ctx.globalAlpha *= 1 - born; clayTablet(ctx, W / 2, 470, 760, 560, Math.max(0, (t - S.c(2, 1) + 0.6) * 13), t); ctx.restore(); }
    if (born > 0) {
      const g = plate(ctx, 'tablet', { cx: 820, cy: 460, h: 700, z: 1 + 0.06 * clamp((t - S.c(2, 2)) / 4), alpha: born, caption: 'right', glow: 0.5 });
      const acc = sstep(S.c(2, 3) - 0.1, S.c(2, 3) + 0.7, t);
      if (acc > 0) {
        const [nx, ny] = g.map(0.555, 0.18), [bx, by] = g.map(0.21, 0.21);
        ringAt(ctx, nx, ny, 46, acc, acc); ringAt(ctx, bx, by, 40, sstep(S.c(2, 3) + 0.5, S.c(2, 3) + 1.2, t));
        callout(ctx, nx + 46, ny - 10, 1300, 170, 'numbers', '数字', acc);
        callout(ctx, bx - 40, by, 300, 200, 'barley', '大麦', sstep(S.c(2, 3) + 0.5, S.c(2, 3) + 1.2, t));
      }
    }
    ctx.restore();
  }
  // laws and monuments
  const lawA = pulse(S.s(4) - 0.5, S.c(4, 1) - 0.1, t, 0.6), pyrA = pulse(S.c(4, 1) - 0.5, S.s(5) - 0.3, t, 0.6);
  if (lawA > 0.003) {
    ctx.save(); ctx.globalAlpha *= lawA; BG.wall(ctx);
    const g = plate(ctx, 'hammurabi', { cx: 700, cy: 470, h: 780, z: 1 + 0.05 * clamp((t - S.s(4)) / 3), caption: 'right', glow: 0.4 });
    const k1 = sstep(S.s(4) + 0.6, S.s(4) + 1.3, t), k2 = sstep(S.s(4) + 1.2, S.s(4) + 1.9, t);
    callout(ctx, ...g.map(0.28, 0.22), 230, 150, 'King Hammurabi', '汉谟拉比王', k1);
    callout(ctx, ...g.map(0.74, 0.3), 1240, 210, 'Shamash, god of justice', '正义之神沙玛什', k2);
    callout(ctx, ...g.map(0.5, 0.86), 1240, 420, '282 laws, in cuneiform', '282条法律，以楔形文字刻成', sstep(S.s(4) + 1.8, S.s(4) + 2.5, t));
    ctx.restore();
  }
  if (pyrA > 0.003) {
    ctx.save(); ctx.globalAlpha *= pyrA; BG.wall(ctx);
    plate(ctx, 'pyramid', { cx: 780, cy: 400, h: 560, z: 1.04 + 0.08 * clamp((t - S.c(4, 1)) / 6), v: 0.45, caption: 'right', glow: 0.4 });
    const k = sstep(S.c(4, 2) - 0.2, S.c(4, 2) + 0.8, t);
    if (k > 0) {
      const x0 = 300, x1 = 1620, y = 800, yr0 = -2700, yr1 = 1500, X = yr => lerp(x0, x1, (yr - yr0) / (yr1 - yr0)), p = eio((t - S.c(4, 2)) / 2.4);
      ctx.save(); ctx.globalAlpha *= k;
      ctx.fillStyle = 'rgba(10,8,6,0.7)'; ctx.beginPath(); ctx.roundRect(x0 - 40, y - 64, x1 - x0 + 80, 118, 8); ctx.fill();
      const xe = lerp(X(-2560), X(1311), p);
      const gr = ctx.createLinearGradient(X(-2560), 0, X(1311), 0); gr.addColorStop(0, C.goldL); gr.addColorStop(1, C.gold);
      ctx.fillStyle = gr; ctx.fillRect(X(-2560), y - 5, xe - X(-2560), 10);
      for (const yr of [-2000, -1000, 0, 1000]) { ctx.fillStyle = 'rgba(244,236,220,0.35)'; ctx.fillRect(X(yr), y + 8, 1, 8); text(ctx, yr < 0 ? `${-yr} BCE` : yr === 0 ? '1 CE' : `${yr} CE`, X(yr), y + 28, { size: 14, font: F.sans, color: 'rgba(244,236,220,0.55)' }); }
      ctx.restore();
      text(ctx, 'c. 2560 BCE', X(-2560), y - 34, { size: 20, font: F.sans, weight: 600, color: C.ivory, alpha: k, align: 'left' });
      text(ctx, 'Lincoln Cathedral · 1311 CE', X(1311), y - 34, { size: 20, font: F.sans, weight: 600, color: C.ivory, alpha: k * sstep(0.9, 1, p), align: 'right' });
      text(ctx, 'the tallest structure on Earth for ≈ 3,800 years · 约三千八百年间的世界最高建筑', (x0 + x1) / 2, y + 40 + 0, { size: 18, font: F.sans, weight: 500, color: C.goldL, alpha: k * sstep(0.6, 1, p) });
    }
    ctx.restore();
  }
  // knowledge outlives the people who held it
  const genA = sstep(S.s(5) - 0.5, S.s(5) + 0.4, t);
  if (genA > 0.003) {
    ctx.save(); ctx.globalAlpha *= genA; BG.wall(ctx);
    const keep = sstep(S.c(5, 2) - 0.3, S.c(5, 2) + 0.8, t);
    plate(ctx, 'tablet', { cx: W / 2, cy: 360, h: 420, caption: false, credit: false, glow: 0.6 + 0.6 * keep });
    const n = 12, wave = (t - S.s(5) + 0.5) / 5.5;
    for (let i = 0; i < n; i++) {
      const x = 300 + i * (1320 / (n - 1)), k = wave * (n + 3) - i;
      const lit = sstep(0, 0.4, k) * (1 - sstep(2.2, 3.0, k));
      flame(ctx, x, 760, 12, t, lit, i);
      if (k > 2.4 && k < 6) {     // as each goes out, a spark flies up into the tablet
        const f = clamp((k - 2.4) / 2.2), sx = lerp(x, W / 2 + (i - 5.5) * 20, eio(f)), sy = lerp(740, 470, eio(f)) - Math.sin(f * PI) * 80;
        glow(ctx, sx, sy, 12, (1 - f) * 0.9 + 0.1, 'rgba(255,248,230,1)', 'rgba(255,170,80,0.5)');
      }
      if (k > 3) { ctx.save(); ctx.globalAlpha *= 0.35; ctx.fillStyle = '#3a2a20'; ctx.beginPath(); ctx.ellipse(x, 764, 9, 3, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    }
    hairline(ctx, W / 2, 790, 1400, 0.5);
    ctx.restore();
  }
});

// ------------------------------------------------------------------ IV. Ideas and empires
const AXIAL = [
  { lo: 117.0, la: 35.6, en: 'Lu · Confucius', zh: '鲁国 · 孔子', dx: 30, dy: -60 },
  { lo: 85.0, la: 24.7, en: 'Magadha · the Buddha', zh: '摩揭陀 · 佛陀', dx: 20, dy: 70 },
  { lo: 23.7, la: 38.0, en: 'Athens · Socrates', zh: '雅典 · 苏格拉底', dx: -30, dy: -70 },
];
const ROME = [[-9.5, 43.8], [-1.5, 43.6], [-1.8, 47.5], [-4.8, 48.6], [1.5, 51.0], [4.0, 51.8], [6.0, 51.8], [7.0, 50.5], [8.0, 49.0], [7.6, 47.6], [9.5, 47.6], [12.5, 48.0],
  [16.4, 48.2], [18.8, 47.8], [19.0, 46.0], [20.5, 44.8], [22.5, 44.6], [25.0, 43.7], [28.0, 44.0], [29.6, 45.2], [28.6, 43.8], [29.0, 41.2], [31.0, 41.3], [33.5, 42.0],
  [36.0, 41.7], [38.0, 41.0], [39.5, 39.8], [38.8, 38.5], [38.2, 37.2], [38.5, 35.5], [37.0, 33.5], [36.6, 32.0], [35.8, 30.5], [35.0, 29.5], [34.0, 28.0], [33.5, 26.5],
  [34.5, 24.8], [33.0, 23.8], [31.5, 24.5], [30.0, 27.0], [28.5, 29.0], [25.0, 29.8], [22.0, 30.5], [19.5, 30.2], [16.0, 30.8], [13.0, 31.0], [11.0, 32.0], [9.5, 33.5],
  [8.0, 35.0], [5.0, 36.0], [5.0, 37.4], [0.0, 37.2], [-2.0, 36.7], [-5.4, 36.1], [-6.5, 36.8], [-8.9, 37.0], [-9.5, 38.7], [-9.2, 41.0]];
const HAN = [[121.0, 41.5], [124.5, 41.5], [127.5, 40.2], [127.0, 38.0], [125.0, 37.5], [122.5, 37.0], [121.0, 34.5], [122.0, 31.5], [122.0, 29.5], [120.5, 27.0], [119.5, 25.5],
  [117.5, 23.5], [114.5, 22.0], [111.0, 21.0], [108.5, 21.5], [107.5, 20.5], [106.5, 18.5], [105.8, 17.5], [104.5, 18.5], [104.0, 21.5], [103.0, 22.5], [100.5, 23.0],
  [99.0, 24.5], [98.5, 26.5], [100.0, 28.0], [102.0, 29.5], [103.0, 31.5], [103.5, 33.5], [101.5, 35.5], [100.0, 37.0], [99.0, 38.5], [97.0, 39.5], [94.5, 40.0],
  [93.5, 40.6], [97.5, 41.0], [100.5, 39.5], [104.0, 39.0], [106.5, 40.5], [108.0, 41.5], [111.0, 41.2], [114.0, 41.6], [117.0, 41.3], [119.0, 41.5]];
const TARIM = [[94.5, 40.0], [90, 42.8], [84, 43.0], [76, 41.0], [74, 39.5], [76, 37.0], [80, 36.5], [86, 37.5], [90, 38.5]];
const SILK = [[108.94, 34.34], [105.7, 34.6], [103.8, 36.06], [102.6, 37.9], [100.45, 38.93], [98.5, 39.75], [94.66, 40.14], [93.5, 42.8], [89.19, 42.95], [82.96, 41.72],
  [80.26, 41.17], [75.99, 39.47], [71.8, 40.4], [66.96, 39.65], [64.42, 39.77], [62.19, 37.66], [58.8, 36.2], [54.35, 36.17], [51.43, 35.59], [48.5, 34.8], [44.58, 33.09],
  [40.73, 34.75], [38.27, 34.55], [36.16, 36.2], [32, 35.3], [25, 35.4], [19, 37.6], [15.6, 38.3], [14, 40.6], [12.5, 41.9]];
function dharmaWheel(ctx, x, y, R, a, rot) {
  if (a <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot);
  ctx.strokeStyle = C.goldL; ctx.fillStyle = C.goldL; ctx.lineWidth = R * 0.07; ctx.shadowColor = 'rgba(255,190,90,0.6)'; ctx.shadowBlur = 18;
  ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
  ctx.lineWidth = R * 0.04; ctx.beginPath(); ctx.arc(0, 0, R * 0.86, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, R * 0.17, 0, TAU); ctx.fill();
  for (let i = 0; i < 8; i++) {
    const g = i / 8 * TAU; ctx.save(); ctx.rotate(g);
    ctx.beginPath(); ctx.moveTo(-R * 0.035, R * 0.17); ctx.lineTo(-R * 0.06, R * 0.55); ctx.lineTo(0, R * 0.86); ctx.lineTo(R * 0.06, R * 0.55); ctx.lineTo(R * 0.035, R * 0.17); ctx.fill();
    ctx.beginPath(); ctx.arc(0, R * 1.08, R * 0.07, 0, TAU); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
function quoteCard(ctx, x, S, t, i, a) {
  if (a <= 0.003) return;
  const y0 = 120, w = 540, h = 600;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = 'rgba(14,10,7,0.82)'; ctx.beginPath(); ctx.roundRect(x - w / 2, y0, w, h, 10); ctx.fill();
  ctx.fillStyle = C.gold; ctx.fillRect(x - w / 2, y0, w, 2.5);
  ctx.restore();
  const k = j => a * sstep(0.15 * j, 0.15 * j + 0.5, a);
  if (i === 0) {
    text(ctx, '己所不欲，', x, y0 + 150, { size: 78, font: F.zhKai, color: '#f6e7c4', alpha: k(0), glow: 14, glowColor: 'rgba(255,170,80,0.4)', ls: 4 });
    text(ctx, '勿施于人。', x, y0 + 250, { size: 78, font: F.zhKai, color: '#f6e7c4', alpha: k(0), glow: 14, glowColor: 'rgba(255,170,80,0.4)', ls: 4 });
    text(ctx, '“What you do not wish for yourself,', x, y0 + 360, { size: 30, italic: true, alpha: k(1) });
    text(ctx, 'do not do to others.”', x, y0 + 396, { size: 30, italic: true, alpha: k(1) });
    text(ctx, 'Confucius · 孔子', x, y0 + 470, { size: 30, font: F.title, color: C.goldL, alpha: k(2), ls: 2 });
    text(ctx, '551–479 BCE · Analects 15.24 ·《论语·卫灵公》', x, y0 + 512, { size: 17, font: F.sans, color: 'rgba(244,236,220,0.65)', alpha: k(3) });
  } else if (i === 1) {
    dharmaWheel(ctx, x, y0 + 170, 92, k(0), t * 0.15);
    text(ctx, 'dukkha-nirodha-gāminī paṭipadā', x, y0 + 330, { size: 31, italic: true, font: F.serif, color: '#f6e7c4', alpha: k(1) });
    text(ctx, '“the path that leads to the end of suffering”', x, y0 + 378, { size: 27, italic: true, alpha: k(1) });
    text(ctx, 'The Buddha · 佛陀', x, y0 + 470, { size: 30, font: F.title, color: C.goldL, alpha: k(2), ls: 2 });
    text(ctx, 'c. 5th century BCE · Pali canon ·《转法轮经》', x, y0 + 512, { size: 17, font: F.sans, color: 'rgba(244,236,220,0.65)', alpha: k(3) });
  } else {
    text(ctx, 'ὁ δὲ ἀνεξέταστος βίος', x, y0 + 150, { size: 46, font: F.greek, color: '#f6e7c4', alpha: k(0), glow: 12, glowColor: 'rgba(255,170,80,0.35)' });
    text(ctx, 'οὐ βιωτὸς ἀνθρώπῳ', x, y0 + 220, { size: 46, font: F.greek, color: '#f6e7c4', alpha: k(0), glow: 12, glowColor: 'rgba(255,170,80,0.35)' });
    text(ctx, '“The unexamined life', x, y0 + 342, { size: 30, italic: true, alpha: k(1) });
    text(ctx, 'is not worth living.”', x, y0 + 378, { size: 30, italic: true, alpha: k(1) });
    text(ctx, 'Socrates · 苏格拉底', x, y0 + 470, { size: 30, font: F.title, color: C.goldL, alpha: k(2), ls: 2 });
    text(ctx, '470–399 BCE · Plato, Apology 38a ·《申辩篇》', x, y0 + 512, { size: 17, font: F.sans, color: 'rgba(244,236,220,0.65)', alpha: k(3) });
  }
}
function camel(ctx, x, y, ang, s, a) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(ang); if (Math.cos(ang) < 0) ctx.scale(1, -1); ctx.scale(s, s);
  ctx.fillStyle = '#f3d79b';
  ctx.beginPath(); ctx.moveTo(-9, 0); ctx.quadraticCurveTo(-7, -7, -3, -6); ctx.quadraticCurveTo(-1, -10, 2, -6); ctx.quadraticCurveTo(5, -5, 6, -8); ctx.lineTo(9, -9); ctx.lineTo(9, -7); ctx.lineTo(7, -6); ctx.lineTo(6, 0);
  ctx.lineTo(5, 5); ctx.lineTo(4, 5); ctx.lineTo(4, 1); ctx.lineTo(-5, 1); ctx.lineTo(-5, 5); ctx.lineTo(-6, 5); ctx.lineTo(-7, 1); ctx.closePath(); ctx.fill();
  ctx.restore();
}
SCENES.ideas = chapter(-3200, (ctx, S) => {
  const t = S.t;
  const cardsA = pulse(S.s(1) - 0.6, S.s(3) - 0.3, t, 0.7);
  const mapOn = cardsA < 0.999;
  if (mapOn) {
    const late = t > S.s(2);
    const cam = late ? MAP.camAt(t, [[S.s(3) - 0.6, 62, 33, 1.55], [S.s(4) - 0.5, 62, 33, 1.6], [S.s(4) + 1.5, 62, 38, 1.9], [S.dur, 62, 38, 1.95]])
      : MAP.camAt(t, [[S.s(0) - 1.2, 70, 30, 1.6], [S.dur, 70, 30, 1.7]]);
    MAP.draw(ctx, cam, { bright: 0.6, coast: 0.55, rivers: 0.25 });
    if (!late) {
      AXIAL.forEach((p, i) => {
        const k = sstep(S.c(0, 1) + i * 0.45 - 0.6, S.c(0, 1) + i * 0.45, t);
        MAP.dot(ctx, cam, p.lo, p.la, k, { t: t * 1.0, r: 9, ph: 0 });
        MAP.label(ctx, cam, p.lo, p.la, p.en, p.zh, k, { dx: p.dx, dy: p.dy, size: 24 });
        const q = sstep(S.c(0, 2) - 0.2, S.c(0, 2) + 0.6, t);
        if (q > 0) { const [x, y] = MAP.pt(cam, p.lo, p.la); for (let j = 0; j < 3; j++) { const f = ((t * 0.5 + j / 3) % 1); text(ctx, '?', x + Math.sin(j * 2 + t) * 14, y - 20 - f * 90, { size: 24 + 10 * f, font: F.serif, weight: 600, color: C.goldL, alpha: q * (1 - f) }); } }
      });
    } else {
      const ra = sstep(S.c(3, 1) - 0.3, S.c(3, 1) + 1.2, t);
      MAP.region(ctx, cam, ROME, ra, { fill: 'rgba(196,72,48,0.42)', blur: 2 });
      MAP.region(ctx, cam, HAN, ra, { fill: 'rgba(230,170,70,0.42)', blur: 2 });
      MAP.region(ctx, cam, TARIM, ra * 0.8, { stroke: 'rgba(230,170,70,0.8)', lw: 1.6, dash: [6, 6], clipLand: false });
      MAP.label(ctx, cam, 14, 46, 'Roman Empire', '罗马帝国', ra * (1 - sstep(S.s(4) + 1, S.s(4) + 2, t)), { dx: -20, dy: -90, size: 26, accent: '#e0705a' });
      MAP.label(ctx, cam, 110, 33, 'Han China', '汉朝', ra * (1 - sstep(S.s(4) + 1, S.s(4) + 2, t)), { dx: 30, dy: -110, size: 26 });
      const half = sstep(S.c(3, 2) - 0.2, S.c(3, 2) + 0.8, t) * (1 - sstep(S.s(4) - 0.4, S.s(4) + 0.4, t));
      if (half > 0) {
        const cx = 960, cy = 790, R = 62;
        ctx.save(); ctx.globalAlpha *= half;
        ctx.fillStyle = 'rgba(10,8,6,0.75)'; ctx.beginPath(); ctx.roundRect(cx - 360, cy - 92, 720, 184, 10); ctx.fill();
        ctx.fillStyle = 'rgba(244,236,220,0.12)'; ctx.beginPath(); ctx.arc(cx - 230, cy, R, 0, TAU); ctx.fill();
        const p = eio(half);
        ctx.fillStyle = 'rgba(196,72,48,0.9)'; ctx.beginPath(); ctx.moveTo(cx - 230, cy); ctx.arc(cx - 230, cy, R, -PI / 2, -PI / 2 + PI * 0.5 * p); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(230,170,70,0.95)'; ctx.beginPath(); ctx.moveTo(cx - 230, cy); ctx.arc(cx - 230, cy, R, -PI / 2 + PI * 0.5 * p, -PI / 2 + PI * p); ctx.closePath(); ctx.fill();
        ctx.restore();
        text(ctx, 'Rome + Han ≈ half of humanity', cx - 140, cy - 24, { size: 32, weight: 600, align: 'left', alpha: half });
        text(ctx, '罗马 + 汉朝 ≈ 世界人口的一半', cx - 140, cy + 18, { size: 22, font: F.zhSans, color: C.goldL, align: 'left', alpha: half });
        text(ctx, 'around 1 CE (estimates: Scheidel)', cx - 140, cy + 52, { size: 15, font: F.sans, color: 'rgba(244,236,220,0.55)', align: 'left', alpha: half });
      }
      // the Silk Road
      const sp = clamp((t - S.s(4) + 0.2) / 2.6);
      MAP.route(ctx, cam, 'silk', SILK, sp, { color: '#f3d79b', w: 2.6, dash: [10, 6] });
      [[108.94, 34.34, "Chang'an", '长安', 20, 40], [66.96, 39.65, 'Samarkand', '撒马尔罕', -10, -50], [12.5, 41.9, 'Rome', '罗马', -20, 50]].forEach(([lo, la, en, zh, dx, dy], i) =>
        MAP.label(ctx, cam, lo, la, en, zh, sstep(S.s(4) + 0.3 + i * 0.9, S.s(4) + 0.9 + i * 0.9, t), { dx, dy, size: 20, leader: false }));
      const goods = sstep(S.c(4, 1) - 0.2, S.c(4, 1) + 0.5, t), unseen = sstep(S.c(4, 3) - 0.3, S.c(4, 3) + 0.6, t);
      for (let i = 0; i < 9; i++) {
        const f = ((t * 0.035 + i / 9) % 1), dir = i % 2 ? f : 1 - f;
        const [x, y, ang] = MAP.along(cam, 'silk', SILK, dir);
        for (let c = 0; c < 4; c++) { const [cx2, cy2, a2] = MAP.along(cam, 'silk', SILK, clamp(dir + (i % 2 ? -1 : 1) * c * 0.006)); camel(ctx, cx2, cy2 - 8, i % 2 ? a2 : a2 + PI, 1.4, goods * (1 - unseen * 0.5)); }
        const lab = [['silk', '丝绸'], ['silver', '白银'], ['horses', '马匹'], ['glass', '玻璃']][i % 4];
        if (i < 4) text(ctx, `${lab[0]} · ${lab[1]}`, x, y - 30, { size: 17, font: F.sans, weight: 500, color: '#f6e7c4', alpha: goods * (1 - unseen), shadow: 'rgba(0,0,0,0.9)' });
      }
      if (unseen > 0) for (let i = 0; i < 24; i++) {
        const f = ((t * 0.06 + i / 24) % 1), dir = i % 2 ? f : 1 - f, [x, y] = MAP.along(cam, 'silk', SILK, dir);
        const kind = i % 3, col = ['rgba(255,236,170,0.55)', 'rgba(190,160,255,0.55)', 'rgba(140,200,255,0.55)'][kind];
        glow(ctx, x, y + (kind - 1) * 10, 16, unseen, 'rgba(255,255,255,1)', col);
      }
      const ul = sstep(S.c(4, 3) + 0.2, S.c(4, 3) + 1.0, t);
      [['ideas', '思想', 'rgba(255,236,170,1)'], ['faiths', '信仰', 'rgba(200,175,255,1)'], ['inventions', '发明', 'rgba(150,205,255,1)']].forEach(([en, zh, col], i) => {
        text(ctx, en, 760 + i * 200, 860, { size: 30, italic: true, weight: 600, color: col, alpha: ul * sstep(i * 0.25, i * 0.25 + 0.5, ul) });
        text(ctx, zh, 760 + i * 200, 896, { size: 20, font: F.zhSans, color: C.goldL, alpha: ul * sstep(i * 0.25, i * 0.25 + 0.5, ul) });
      });
    }
  }
  if (cardsA > 0.003) {
    ctx.save(); ctx.globalAlpha *= cardsA; BG.wall(ctx);
    const outlive = sstep(S.s(2) - 0.2, S.s(2) + 1.8, t);
    [['State of Lu', '鲁国'], ['Kingdom of Magadha', '摩揭陀国'], ['City of Athens', '雅典城邦']].forEach(([en, zh], i) => {
      const x = 360 + i * 600, cue = [S.s(1), S.w(1, 'india'), S.w(1, 'greece')][i];
      quoteCard(ctx, x, S, t, i, sstep(cue - 0.3, cue + 0.9, t));
      const ka = sstep(cue + 0.6, cue + 1.4, t) * (1 - outlive);
      tag(ctx, `born in: ${en}`, `诞生于：${zh}`, x, 790, ka, { align: 'center', size: 20 });
      if (outlive > 0.02 && outlive < 0.98) embers(ctx, t, { x, y: 800, w: 220, n: 30, rise: 60, life: 2.2, size: 2.2, sway: 20, seed: 50 + i, alpha: pulse(0.02, 0.98, outlive, 0.3) });
    });
    const later = sstep(S.c(2, 1) - 0.2, S.c(2, 1) + 0.8, t);
    if (later > 0) {
      const y = 800, x0 = 160, x1 = 1760;
      ctx.save(); ctx.globalAlpha *= later;
      const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, hexA(C.gold, 0.2)); g.addColorStop(1, hexA(C.goldL, 0.9));
      ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(lerp(x0, x1, eio(later)), y); ctx.stroke(); ctx.restore();
      text(ctx, '500 BCE', x0, y + 26, { size: 16, font: F.sans, color: 'rgba(244,236,220,0.6)', alpha: later, align: 'left' });
      text(ctx, 'today', x1, y + 26, { size: 16, font: F.sans, color: 'rgba(244,236,220,0.6)', alpha: later, align: 'right' });
      text(ctx, '2,500 years · 两千五百年', (x0 + x1) / 2, y - 22, { size: 22, font: F.sans, weight: 500, color: C.goldL, alpha: later });
      const bil = sstep(S.c(2, 2) - 0.2, S.c(2, 2) + 1.2, t);
      for (let i = 0; i < 140 * bil; i++) { const r = hash1(i * 3.7), f = (t * 0.12 + r) % 1; glow(ctx, lerp(x0, x1, f), y + 40 + (hash1(i * 1.3) - 0.5) * 60, 6, bil * 0.8, 'rgba(255,245,225,1)', 'rgba(255,170,90,0.4)'); }
    }
    ctx.restore();
  }
});

// ------------------------------------------------------------------ V. Crossroads
const PAPER = [[109, 34.3, 'China · c. 100', '中国 · 约公元100年'], [94.66, 40.14, '', ''], [75.99, 39.47, '', ''], [66.96, 39.65, 'Samarkand · 751', '撒马尔罕 · 751年'], [62.2, 37.7, '', ''],
  [51.4, 35.6, '', ''], [44.4, 33.3, 'Baghdad · 794', '巴格达 · 794年'], [36.3, 33.5, '', ''], [31.2, 30.05, 'Cairo · c. 900', '开罗 · 约900年'], [20, 32, '', ''], [10, 35, '', ''],
  [-5.0, 34.0, 'Fez · c. 1100', '非斯 · 约1100年'], [-0.52, 38.99, 'Xàtiva · c. 1150', '哈蒂瓦 · 约1150年'], [5, 42, '', ''], [12.9, 43.3, 'Fabriano · 1276', '法布里亚诺 · 1276年']];
const PLAGUE = [[77.3, 42.5, 0, 'Central Asia · 1338', '中亚 · 1338年'], [35.4, 45.0, 0.22, 'Caffa · 1346', '卡法 · 1346年'], [29.0, 41.0, 0.3, 'Constantinople · 1347', '君士坦丁堡 · 1347年'],
  [31.2, 30.05, 0.38, '', ''], [15.55, 38.2, 0.4, 'Messina · 1347', '墨西拿 · 1347年'], [5.4, 43.3, 0.48, 'Marseille · 1348', '马赛 · 1348年'], [12.3, 45.4, 0.5, '', ''],
  [2.35, 48.85, 0.6, 'Paris · 1348', '巴黎 · 1348年'], [-3.7, 40.4, 0.58, '', ''], [-0.1, 51.5, 0.68, 'London · 1348', '伦敦 · 1348年'], [10.0, 53.5, 0.75, '', ''],
  [5.3, 60.4, 0.82, 'Bergen · 1349', '卑尔根 · 1349年'], [18.0, 59.3, 0.86, '', ''], [24.0, 54.0, 0.88, '', ''], [37.6, 55.75, 0.97, 'Moscow · 1352', '莫斯科 · 1352年']];
const SLAVE_FROM = [[-16.5, 14.0], [-13.5, 9.5], [-1.0, 5.2], [2.4, 6.4], [6.5, 4.4], [9.5, 3.8], [12.4, -6.0], [13.2, -8.8], [13.4, -12.5]];
const SLAVE_TO = [[-38.5, -13.0], [-43.2, -22.9], [-34.9, -8.0], [-76.8, 18.0], [-72.3, 19.0], [-61.5, 15.0], [-79.9, 32.8], [-66.0, 18.4], [-58.0, 6.8], [-90.0, 29.9]];
const WORLD_OFF = (() => { let c = null; return () => c || (c = Object.assign(document.createElement('canvas'), { width: W, height: H })); })();
SCENES.world = chapter(-400, (ctx, S) => {
  const t = S.t;
  const burnP = clamp((t - S.c(6, 2) + 0.5) / 2.6);
  const off = WORLD_OFF(), o = off.getContext('2d');
  o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over'; o.filter = 'none';
  drawWorld(o, S, t);
  if (burnP > 0) {
    BG.wall(ctx);
    GL.burn(ctx, off, burnP, t);
    embers(ctx, t, { x: W / 2, y: H + 40, w: 1800, n: Math.round(120 * burnP), rise: 220, life: 4, size: 2.8, sway: 60, seed: 61, alpha: sstep(0, 0.3, burnP) * (0.8 + 0.2 * vnoise(t * 6)) });
  } else ctx.drawImage(off, 0, 0);
  // the fire that warms us can also burn
  const fa = sstep(S.c(6, 1) - 0.3, S.c(6, 1) + 0.6, t);
  if (fa > 0) flame(ctx, W / 2, 610, 18 + 16 * sstep(S.c(6, 2) - 0.3, S.c(6, 2) + 0.5, t), t, fa, 3);
});
function drawWorld(ctx, S, t) {
  BG.wall(ctx);
  const tAl = S.s(1), tSong = S.s(2), tMusa = S.s(3), tPl = S.s(4), t1492 = S.s(5), tEnd = S.s(6);
  const mapA = 1 - pulse(tAl - 0.5, tPl - 0.3, t, 0.7);
  if (mapA > 0.003) {
    ctx.save(); ctx.globalAlpha *= mapA;
    const cam = t < tAl ? MAP.camAt(t, [[S.s(0) - 1.2, 64, 33, 1.75], [S.c(0, 1) - 0.4, 64, 33, 1.75], [S.c(0, 1) + 1.2, 46, 34, 3.0], [tAl, 46, 34, 3.1]])
      : t < t1492 - 0.2 ? MAP.camAt(t, [[tPl - 0.4, 40, 40, 2.15], [t1492 - 0.2, 38, 42, 2.3]])
        : MAP.camAt(t, [[t1492 - 0.2, 38, 42, 2.3], [t1492 + 1.6, -35, 12, 1.5], [S.dur, -35, 10, 1.6]]);
    MAP.draw(ctx, cam, { bright: 0.6, coast: 0.55, rivers: 0.25 });
    if (t < tAl) {
      // paper travels west
      const pp = clamp((t - S.s(0) + 0.3) / (S.c(0, 1) - S.s(0) + 0.6));
      MAP.route(ctx, cam, 'paper', PAPER.map(p => [p[0], p[1]]), pp, { color: '#f6e7c4', w: 2.8 });
      PAPER.forEach((p, i) => { if (!p[2]) return; const k = sstep(i / (PAPER.length - 1) - 0.02, i / (PAPER.length - 1) + 0.06, pp) * (1 - sstep(S.c(0, 1) + 0.6, S.c(0, 1) + 1.2, t) * (i !== 6)); MAP.dot(ctx, cam, p[0], p[1], k, { t, r: 6, ring: false, color: '#f6e7c4' }); MAP.label(ctx, cam, p[0], p[1], p[2], p[3], k, { dx: i % 2 ? 26 : -26, dy: i % 2 ? 40 : -44, size: 19, leader: false }); });
      // the House of Wisdom: books arrive from Greece, Persia and India
      const hw = sstep(S.c(0, 1) - 0.2, S.c(0, 1) + 0.8, t);
      if (hw > 0) {
        MAP.dot(ctx, cam, 44.4, 33.3, hw, { t, r: 12, color: '#f6e7c4' });
        MAP.label(ctx, cam, 44.4, 33.3, 'House of Wisdom, Baghdad', '巴格达智慧宫', hw, { dx: 50, dy: -110, size: 24 });
        const tr = clamp((t - S.c(0, 2) + 0.2) / 2.6);
        [[[23.7, 38.0], [33, 37], [40, 35], [44.4, 33.3], 'Greek', '希腊文'], [[52.5, 29.6], [49, 31.5], [44.4, 33.3], null, 'Persian', '波斯文'], [[75.8, 23.2], [64, 26], [52, 29], [44.4, 33.3], 'Sanskrit', '梵文']].forEach((r, i) => {
          const pts = r.slice(0, 4).filter(Boolean);
          const k = clamp(tr * 1.4 - i * 0.2);
          MAP.route(ctx, cam, 'hw' + i, pts, k, { color: ['#a9d0ff', '#d9b8ff', '#ffd08a'][i], w: 2.2, arrow: true });
          MAP.label(ctx, cam, pts[0][0], pts[0][1], r[4], r[5], sstep(0, 0.2, k), { dx: i === 2 ? 20 : -20, dy: 40, size: 18, leader: false, accent: ['#a9d0ff', '#d9b8ff', '#ffd08a'][i] });
        });
      }
    } else if (t > tPl - 1) {
      // the plague follows the trade routes
      const pp = clamp((t - S.c(4, 1) + 0.4) / 5.2);
      MAP.route(ctx, cam, 'silk2', SILK, 1, { color: '#f3d79b', w: 1.6, head: false, alpha: 0.5 * (1 - sstep(t1492 - 0.4, t1492, t)) });
      PLAGUE.forEach(([lo, la, d, en, zh], i) => {
        const k = clamp((pp - d) / 0.12);
        if (k <= 0) return;
        const [x, y] = MAP.pt(cam, lo, la), R = (40 + 220 * eout(clamp((pp - d) / 0.35))) * cam.zoom / 2.2;
        ctx.save(); ctx.globalAlpha *= 0.42 * k * (1 - sstep(t1492 - 0.5, t1492 + 0.3, t));
        const g = ctx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, 'rgba(200,30,20,0.9)'); g.addColorStop(1, 'rgba(160,20,10,0)');
        ctx.fillStyle = g; ctx.fillRect(x - R, y - R, 2 * R, 2 * R); ctx.restore();
        MAP.dot(ctx, cam, lo, la, k * (1 - sstep(t1492 - 0.5, t1492, t)), { t, r: 6, color: C.bloodL });
        if (en) MAP.label(ctx, cam, lo, la, en, zh, k * (1 - sstep(S.c(4, 2) + 2.8, S.c(4, 2) + 3.4, t)), { dx: i % 2 ? 24 : -24, dy: i % 2 ? 30 : -36, size: 17, leader: false, accent: C.bloodL });
      });
      const toll = sstep(S.c(4, 2) + 2.6, S.c(4, 2) + 3.4, t) * (1 - sstep(t1492 - 0.6, t1492, t));
      if (toll > 0) {
        tag(ctx, 'The Black Death, 1346–1353', '黑死病，1346–1353年', 120, 150, toll, { size: 30, accent: C.bloodL });
        tag(ctx, '30–60% of Europe died', '欧洲三成至六成人口死亡', 120, 250, toll, { size: 30, accent: C.bloodL });
      }
      if (t > t1492 - 0.4) {
        // 1492: across the Atlantic, then conquest, epidemics and the slave trade
        const cp = clamp((t - t1492 + 0.2) / 3.2);
        MAP.route(ctx, cam, 'col', [[-6.9, 37.2], [-15.5, 28.1], [-40, 26], [-60, 25], [-74.5, 24.1]], cp, { color: '#f6e7c4', w: 3, dash: [12, 8], arrow: true });
        MAP.label(ctx, cam, -74.5, 24.1, '1492', '1492年', sstep(0.95, 1, cp) * (1 - sstep(S.c(5, 2) + 1, S.c(5, 2) + 2, t)), { dx: -30, dy: -50, size: 24 });
        const clash = pulse(S.c(5, 1) - 0.2, S.c(5, 1) + 1.6, t, 0.3);
        if (clash > 0) { const [x, y] = MAP.pt(cam, -74.5, 24.1); glow(ctx, x, y, 260, clash * 0.6, 'rgba(255,250,235,1)', 'rgba(255,160,80,0.35)'); }
        const fall = sstep(S.c(5, 2) - 0.2, S.c(5, 2) + 0.8, t);
        [[-99.13, 19.43, 'Tenochtitlan · Aztec · 1521', '特诺奇蒂特兰 · 阿兹特克 · 1521年', -40, 70], [-71.97, -13.53, 'Cusco · Inca · 1533', '库斯科 · 印加 · 1533年', 40, 40]].forEach(([lo, la, en, zh, dx, dy]) => {
          MAP.dot(ctx, cam, lo, la, fall * (1 - 0.6 * sstep(S.c(5, 3), S.c(5, 3) + 1, t)), { t, r: 8, color: '#f3d79b' });
          MAP.label(ctx, cam, lo, la, en, zh, fall * (1 - sstep(S.c(5, 3) + 1.5, S.c(5, 3) + 2.2, t)), { dx, dy, size: 20 });
        });
        const epi = sstep(S.c(5, 3) - 0.2, S.c(5, 3) + 2.0, t);
        if (epi > 0) {
          MAP.region(ctx, cam, [[-170, 72], [-50, 72], [-50, 50], [-30, -5], [-35, -55], [-80, -58], [-120, 10], [-170, 50]], epi * 0.85, { fill: 'rgba(8,6,6,0.7)' });
          tag(ctx, 'Native population of the Americas: down ~90%', '美洲原住民人口：减少约九成', 120, 160, epi * (1 - sstep(S.c(5, 4) + 2.5, S.c(5, 4) + 3.2, t)), { size: 26, accent: '#9aa' });
          text(ctx, 'estimate: Koch et al. 2019', 134, 214, { size: 14, font: F.sans, color: 'rgba(244,236,220,0.5)', align: 'left', alpha: epi * (1 - sstep(S.c(5, 4) + 2.5, S.c(5, 4) + 3.2, t)) });
        }
        const sl = clamp((t - S.c(5, 4) + 0.3) / 4.5);
        if (sl > 0) {
          SLAVE_FROM.forEach((a, i) => SLAVE_TO.forEach((b, j) => {
            if ((i * 7 + j * 3) % 4) return;
            const k = clamp(sl * 1.8 - ((i + j) % 6) * 0.12);
            MAP.route(ctx, cam, `sl${i}_${j}`, MAP.arcPts(a, b, 0.12 + 0.05 * ((i + j) % 3)), k, { color: '#c46a52', w: 1.8, head: k < 1 });
          }));
          tag(ctx, '12.5 million people embarked, 1501–1866', '1501–1866年，1250万人被运上奴隶船', 120, 280, sstep(0.25, 0.5, sl), { size: 26, accent: '#c46a52' });
          text(ctx, 'source: SlaveVoyages.org', 134, 334, { size: 14, font: F.sans, color: 'rgba(244,236,220,0.5)', align: 'left', alpha: sstep(0.25, 0.5, sl) });
        }
      }
    }
    ctx.restore();
  }
  // al-Khwarizmi
  const kwA = pulse(tAl - 0.5, tSong - 0.2, t, 0.7);
  if (kwA > 0.003) {
    ctx.save(); ctx.globalAlpha *= kwA; BG.wall(ctx);
    const g = plate(ctx, 'khwarizmi', { cx: 640, cy: 420, h: 560, z: 1 + 0.05 * clamp((t - tAl) / 5), caption: 'below', glow: 0.4 });
    callout(ctx, ...g.map(0.27, 0.8), 160, 790, 'geometry for solving equations', '用几何图形解方程', sstep(tAl + 1.2, tAl + 2.0, t) * (1 - sstep(S.c(1, 1) + 0.6, S.c(1, 1) + 1.2, t)));
    const ety = sstep(S.c(1, 1) - 0.3, S.c(1, 1) + 0.5, t), made = sstep(S.c(1, 3) - 0.3, S.c(1, 3) + 0.8, t);
    const x = 1500;
    text(ctx, 'الخوارزمي', x, 260, { size: 64, font: '"Segoe UI", Arial, sans-serif', color: '#f6e7c4', alpha: ety, glow: 10, glowColor: 'rgba(255,170,80,0.4)' });
    text(ctx, 'al-Khwārizmī', x, 340, { size: 44, italic: true, alpha: ety * sstep(0.3, 1, ety) });
    text(ctx, '↓', x, 400, { size: 34, color: C.goldL, alpha: ety * sstep(0.5, 1, ety) });
    text(ctx, 'Algoritmi', x, 456, { size: 44, italic: true, alpha: sstep(S.c(1, 1) + 0.6, S.c(1, 1) + 1.2, t) });
    text(ctx, '(Latin, 12th century)', x, 494, { size: 18, font: F.sans, color: 'rgba(244,236,220,0.6)', alpha: sstep(S.c(1, 1) + 0.6, S.c(1, 1) + 1.2, t) });
    text(ctx, '↓', x, 540, { size: 34, color: C.goldL, alpha: sstep(S.c(1, 1) + 1.0, S.c(1, 1) + 1.5, t) });
    typeIn(ctx, 'algorithm', x, 610, clamp((t - S.c(1, 1) - 1.2) / 1.0), { size: 66, font: F.mono, color: '#9fd0ff', glow: 16, glowColor: 'rgba(120,180,255,0.6)' });
    text(ctx, '算法', x, 680, { size: 30, font: F.zhSans, color: C.goldL, alpha: sstep(S.c(1, 1) + 2, S.c(1, 1) + 2.6, t) });
    if (made > 0) {          // "I am made of them": the word dissolves into streams of light
      const r = mulberry(99);
      for (let i = 0; i < 90; i++) {
        const sx = x + (r() - 0.5) * 300, sy = 610 + (r() - 0.5) * 50, ang = r() * TAU, d = 80 + r() * 420, f = clamp(made * 1.4 - r() * 0.4);
        glow(ctx, sx + Math.cos(ang) * d * eout(f), sy + Math.sin(ang) * d * 0.6 * eout(f), 7, made * (1 - 0.6 * f), 'rgba(225,240,255,1)', 'rgba(110,160,255,0.5)');
      }
      glow(ctx, x, 610, 150, made * 0.4, 'rgba(225,240,255,0.9)', 'rgba(90,140,255,0.25)');
    }
    ctx.restore();
  }
  // Tang and Song: printing, the compass, gunpowder
  const sgA = pulse(tSong - 0.5, tMusa - 0.2, t, 0.7);
  if (sgA > 0.003) {
    ctx.save(); ctx.globalAlpha *= sgA; BG.wall(ctx);
    plate(ctx, 'sutra', { cx: 960, cy: 380, h: 520, z: 1.02 + 0.05 * clamp((t - tSong) / 6), u: 0.6, caption: false, glow: 0.4 });
    const ca = sstep(tSong + 0.4, tSong + 1.2, t);
    text(ctx, 'The Diamond Sutra · 868 · the oldest dated printed book', 960, 680, { size: 24, italic: true, weight: 500, alpha: ca });
    text(ctx, '《金刚经》· 868年 · 现存最早的有确切纪年的印本 · 大英图书馆', 960, 714, { size: 17, font: F.zhSans, color: C.goldL, alpha: ca });
    [['read', 'printing', '印刷术'], ['sailed', 'the compass', '指南针'], ['fought', 'gunpowder', '火药']].forEach(([w, en, zh], i) => {
      const k = sstep(S.w(2, w) - 0.3, S.w(2, w) + 0.4, t), x = 560 + i * 400, y = 830;
      if (k <= 0.003) return;
      ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = 'rgba(12,9,6,0.8)'; ctx.beginPath(); ctx.roundRect(x - 170, y - 46, 340, 92, 10); ctx.fill(); ctx.restore();
      const ix = x - 112;
      if (i === 0) { ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = '#e9dfca'; ctx.fillRect(ix - 26, y - 22, 24, 40); ctx.fillRect(ix + 2, y - 22, 24, 40); ctx.fillStyle = '#7a5a3a'; for (let l = 0; l < 6; l++) { ctx.fillRect(ix - 22, y - 16 + l * 6, 16, 2); ctx.fillRect(ix + 6, y - 16 + l * 6, 16, 2); } ctx.restore(); }
      if (i === 1) { ctx.save(); ctx.globalAlpha *= k; ctx.strokeStyle = C.goldL; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ix, y, 26, 0, TAU); ctx.stroke(); ctx.translate(ix, y); ctx.rotate(-0.4 + 0.15 * Math.sin(t * 2)); ctx.fillStyle = '#e0705a'; ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(5, 0); ctx.lineTo(-5, 0); ctx.fill(); ctx.fillStyle = '#e9dfca'; ctx.beginPath(); ctx.moveTo(0, 22); ctx.lineTo(5, 0); ctx.lineTo(-5, 0); ctx.fill(); ctx.restore(); }
      if (i === 2) { for (let s = 0; s < 14; s++) { const a = s / 14 * TAU, f = ((t * 0.8 + s * 0.13) % 1); glow(ctx, ix + Math.cos(a) * 30 * f, y + Math.sin(a) * 30 * f, 7, k * (1 - f), 'rgba(255,240,200,1)', 'rgba(255,120,40,0.5)'); } }
      text(ctx, en, x - 66, y - 12, { size: 28, italic: true, weight: 600, align: 'left', alpha: k });
      text(ctx, zh, x - 66, y + 20, { size: 19, font: F.zhSans, color: C.goldL, align: 'left', alpha: k });
    });
    ctx.restore();
  }
  // Mansa Musa
  const mmA = pulse(tMusa - 0.5, tPl - 0.2, t, 0.7);
  if (mmA > 0.003) {
    ctx.save(); ctx.globalAlpha *= mmA; BG.wall(ctx);
    const z = 1 + 0.35 * eio((t - tMusa - 0.5) / 7);
    const g = plate(ctx, 'musa', { cx: 760, cy: 450, h: 780, z, u: lerp(0.5, 0.3, eio((t - tMusa - 0.5) / 7)), v: lerp(0.5, 0.3, eio((t - tMusa - 0.5) / 7)), caption: 'right', glow: 0.5 });
    const gold = sstep(S.c(3, 1) + 1.4, S.c(3, 1) + 2.2, t);
    if (gold > 0) {
      const [x, y] = g.map(0.155, 0.245);
      glow(ctx, x, y, 90, gold * (0.6 + 0.2 * Math.sin(t * 4)), 'rgba(255,245,200,1)', 'rgba(255,200,80,0.45)');
      for (let i = 0; i < 6; i++) { const a = t * 0.8 + i; glow(ctx, x + Math.cos(a) * 60, y + Math.sin(a * 1.3) * 60, 8, gold * (0.5 + 0.5 * Math.sin(t * 5 + i)), 'rgba(255,255,230,1)', 'rgba(255,210,90,0.5)'); }
      callout(ctx, x + 40, y + 40, 1280, 760, 'a nugget of gold', '一块金子', gold);
    }
    ctx.restore();
  }
  // the end: the map dims before it burns
  const endA = sstep(tEnd - 0.4, tEnd + 1.2, t);
  if (endA > 0.003) { ctx.save(); ctx.globalAlpha *= endA * 0.45; ctx.fillStyle = 'rgb(6,4,3)'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}
