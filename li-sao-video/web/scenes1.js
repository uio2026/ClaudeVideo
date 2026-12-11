// 离骚 — painted scenes, part one: the night sky, the cloud scrolls, the garden of fragrant plants, the river.
// A scene painter is paint(g, u, P, t, seg): it fills the whole frame on context g, u seconds after the scene
// began (t is film time), following the scene's parameters P from script.json. tone(P) says whether the scene is a
// light silk painting ('silk') or dark lacquer ('dark'), so that the poem's writing can take ink or gold.
'use strict';
const PAINT = {}, TONE = {};

// ------------------------------------------------------------------ shared figures
// The poet in ink: tall 切云 hat, long robe and sleeves, the long sword at his side. Feet at (x, y), height h.
function drawPoet(g, x, y, h, u, col = C.ink, dir = 1, kneel = 0) {
  const s = h / 200, sw = Math.sin(u * 1.3) * 3 * s;
  g.save(); g.translate(x, y); g.scale(dir * s, s); g.fillStyle = col; g.strokeStyle = col;
  const ky = kneel * 60;
  g.beginPath();                                    // robe
  g.moveTo(-16, -150 + ky); g.bezierCurveTo(-30, -100 + ky, -34, -40, -44 + sw, 0); g.lineTo(40 + sw, 0);
  g.bezierCurveTo(30, -50, 22, -110 + ky, 14, -150 + ky); g.closePath(); g.fill();
  g.beginPath();                                    // the long sleeve, blown back
  g.moveTo(-12, -140 + ky); g.bezierCurveTo(-40, -120 + ky, -66 + sw * 2, -90 + ky, -70 + sw * 3, -58 + ky);
  g.bezierCurveTo(-52, -70 + ky, -36, -96 + ky, -10, -110 + ky); g.closePath(); g.fill();
  g.beginPath(); g.arc(0, -162 + ky, 11, 0, TAU); g.fill();   // head
  g.beginPath(); g.moveTo(-8, -170 + ky); g.lineTo(-4, -204 + ky); g.lineTo(8, -206 + ky); g.lineTo(9, -170 + ky); g.closePath(); g.fill();   // hat
  g.lineWidth = 3; g.beginPath(); g.moveTo(-26, -78 + ky); g.lineTo(46, -128 + ky); g.stroke();      // sword
  g.lineWidth = 1.6; g.beginPath(); g.moveTo(4, -110 + ky); g.quadraticCurveTo(18 + sw, -70, 10 + sw * 1.5, -30); g.stroke();  // pendant cord
  g.beginPath(); g.arc(10 + sw * 1.5, -26, 4, 0, TAU); g.fill();
  g.restore();
}
function drawLady(g, x, y, h, u, col = C.ink, dir = 1) {   // 女媭, a robed woman with a high bun
  const s = h / 200, sw = Math.sin(u * 1.1 + 1) * 3 * s;
  g.save(); g.translate(x, y); g.scale(dir * s, s); g.fillStyle = col;
  g.beginPath(); g.moveTo(-12, -140); g.bezierCurveTo(-26, -90, -40, -30, -56 + sw, 0); g.lineTo(36 + sw, 0);
  g.bezierCurveTo(24, -60, 18, -110, 12, -140); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(10, -128); g.bezierCurveTo(40, -112, 56 + sw, -86, 50 + sw * 2, -60); g.bezierCurveTo(40, -80, 26, -100, 8, -108); g.fill();
  g.beginPath(); g.arc(0, -152, 10, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(-4, -168, 8, 10, -0.3, 0, TAU); g.fill();
  g.restore();
}

// ------------------------------------------------------------------ the night sky and the 28 lunar mansions
const MANSIONS = '角亢氐房心尾箕斗牛女虚危室壁奎娄胃昴毕觜参井鬼柳星张翼轸';
const STARS = (() => { const r = rng(5), a = []; for (let i = 0; i < 1300; i++) a.push({ x: r() * W * 1.3 - W * 0.15, y: r() * H * 1.3 - H * 0.15, r: r() < 0.06 ? 1.6 + r() * 1.4 : 0.5 + r() * 0.9, f: 0.4 + r() * 1.6, ph: r() * TAU, warm: r() < 0.4 }); return a; })();
const MILKY = (() => {
  const c = canvas(W, H), g = c.getContext('2d'), r = rng(9);
  for (let i = 0; i < 9000; i++) {
    const s = r(), x = s * W * 1.2 - W * 0.1, y = H * 0.85 - s * H * 0.75 + (r() + r() + r() - 1.5) * 150;
    g.fillStyle = `rgba(230,220,200,${0.05 + r() * 0.25})`; g.fillRect(x, y, 1.2, 1.2);
  }
  for (let i = 0; i < 26; i++) {
    const s = i / 25, x = s * W, y = H * 0.85 - s * H * 0.75, rad = 140 + r() * 120;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(200,190,220,0.06)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  return c;
})();
function starField(g, t, alpha = 1, drift = 0) {
  for (const s of STARS) {
    const tw = 0.55 + 0.45 * Math.sin(t * s.f + s.ph);
    g.fillStyle = s.warm ? `rgba(240,210,150,${0.75 * tw * alpha})` : `rgba(225,230,245,${0.7 * tw * alpha})`;
    g.beginPath(); g.arc(((s.x - drift) % (W * 1.3) + W * 1.3) % (W * 1.3) - W * 0.15, s.y, s.r, 0, TAU); g.fill();
  }
}
function nightSky(g, u, t) {
  g.drawImage(LACQUER, 0, 0);
  const sky = g.createRadialGradient(W * 0.45, H * 0.4, 50, W * 0.45, H * 0.4, W * 0.85);
  sky.addColorStop(0, 'rgba(34,40,72,0.75)'); sky.addColorStop(0.6, 'rgba(18,18,40,0.6)'); sky.addColorStop(1, 'rgba(8,6,12,0.3)');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  g.globalAlpha = 0.8; g.drawImage(MILKY, 0, 0); g.globalAlpha = 1;
  starField(g, t, 1, u * 4);
}
// The lid of the lacquer clothes chest from the tomb of Marquis Yi of Zeng (433 BC): the 28 mansions round a great 斗.
function mansionRing(g, cx, cy, R, rot, a, t) {
  g.save(); g.globalAlpha = a; g.translate(cx, cy);
  const glow = g.createRadialGradient(0, 0, 0, 0, 0, R * 1.3);
  glow.addColorStop(0, 'rgba(184,50,31,0.22)'); glow.addColorStop(1, 'rgba(184,50,31,0)');
  g.fillStyle = glow; g.beginPath(); g.arc(0, 0, R * 1.3, 0, TAU); g.fill();
  g.strokeStyle = rgba(C.gold, 0.7); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
  g.lineWidth = 1; g.beginPath(); g.arc(0, 0, R * 0.78, 0, TAU); g.stroke();
  g.strokeStyle = rgba(C.gold, 0.35); g.beginPath(); g.arc(0, 0, R * 1.18, 0, TAU); g.stroke();
  const r = rng(77);
  for (let i = 0; i < 28; i++) {
    const th = rot + i / 28 * TAU - Math.PI / 2;
    g.save(); g.rotate(th + Math.PI / 2);
    g.font = `500 34px ${KAI}`; g.fillStyle = C.goldHi; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(MANSIONS[i], 0, -R * 0.89);
    g.restore();
    const n = 3 + Math.floor(r() * 4), pts = [];          // the mansion's stars, outside the ring
    for (let k = 0; k < n; k++) { const tt = th + (r() - 0.5) * 0.16, rr = R * (1.06 + r() * 0.1); pts.push([Math.cos(tt) * rr, Math.sin(tt) * rr]); }
    g.strokeStyle = rgba(C.goldHi, 0.45); g.lineWidth = 1; polyline(g, pts); g.stroke();
    for (const p of pts) { g.fillStyle = rgba(C.goldHi, 0.6 + 0.4 * Math.sin(t * 2 + p[0])); g.beginPath(); g.arc(p[0], p[1], 2.6, 0, TAU); g.fill(); }
    g.strokeStyle = rgba(C.gold, 0.4); g.beginPath(); g.moveTo(Math.cos(th + Math.PI / 28) * R * 0.78, Math.sin(th + Math.PI / 28) * R * 0.78);
    g.lineTo(Math.cos(th + Math.PI / 28) * R, Math.sin(th + Math.PI / 28) * R); g.stroke();
  }
  // Jupiter, 岁星, travelling round the ring (摄提: the year of the Jupiter cycle)
  const jth = rot * 3 + t * 0.05;
  const jx = Math.cos(jth) * R * 1.12, jy = Math.sin(jth) * R * 1.12;
  const jg = g.createRadialGradient(jx, jy, 0, jx, jy, 26); jg.addColorStop(0, 'rgba(255,236,180,0.95)'); jg.addColorStop(1, 'rgba(255,200,120,0)');
  g.fillStyle = jg; g.beginPath(); g.arc(jx, jy, 26, 0, TAU); g.fill();
  // the great 斗 at the centre, in vermilion
  g.shadowColor = 'rgba(212,72,44,0.7)'; g.shadowBlur = 30;
  g.font = `500 ${R * 0.62}px ${KAI}`; g.fillStyle = C.redHi; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('斗', 0, R * 0.02);
  g.restore();
}
PAINT.night = (g, u, P, t) => {
  nightSky(g, u, t);
  if (P.ring) {
    const z = 1 + u * 0.004;
    mansionRing(g, W * 0.37, H * 0.5, 360 * z, u * 0.012, smooth(0.2, 2.2, u), t);
  }
};
TONE.night = () => 'dark';

// ------------------------------------------------------------------ cloud scrolls in lacquer
const CLOUD_SPRITES = (() => {
  const out = [];
  for (let k = 0; k < 10; k++) {
    const c = canvas(640, 360), g = c.getContext('2d'), r = rng(100 + k);
    const n = 2 + Math.floor(r() * 2);
    for (let j = 0; j < n; j++) {
      const x = 150 + r() * 340, y = 120 + r() * 120, rad = 34 + r() * 40, dir = r() < 0.5 ? 1 : -1;
      const pts = cloudHookPts(x, y, rad, 1.4 + r() * 0.6, dir, 110 + r() * 120, r() * TAU);
      g.fillStyle = C.red; ribbon(g, pts, 16 + r() * 8, t => (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, t * 1.6))) * (1 - t * 0.7));
      g.strokeStyle = rgba(C.goldHi, 0.85); g.lineWidth = 2;
      const off = pts.map((p, i) => [p[0] + 10 * dir, p[1] + 9]); polyline(g, off.slice(10)); g.stroke();
      g.fillStyle = C.goldHi;
      for (let d = 0; d < 5; d++) { const p = pts[Math.floor(r() * pts.length)]; g.beginPath(); g.arc(p[0] + (r() - 0.5) * 50, p[1] + (r() - 0.5) * 40, 2.5 + r() * 2.5, 0, TAU); g.fill(); }
    }
    out.push(c);
  }
  return out;
})();
function cloudLayer(g, u, seed, count, scale, speed, alpha, yband = [0, H], tint = null) {
  const r = rng(seed);
  g.save(); g.globalAlpha = alpha;
  if (tint) g.filter = tint;
  for (let i = 0; i < count; i++) {
    const sp = CLOUD_SPRITES[Math.floor(r() * CLOUD_SPRITES.length)];
    const x0 = r() * (W + 800), y = lerp(yband[0], yband[1], r()), sc = scale * (0.7 + r() * 0.6), flip = r() < 0.5;
    const x = ((x0 - u * speed * (0.8 + r() * 0.4)) % (W + 800) + (W + 800)) % (W + 800) - 600;
    g.save(); g.translate(x + (flip ? sp.width * sc : 0), y); g.scale(flip ? -sc : sc, sc);
    g.drawImage(sp, 0, -sp.height / 2); g.restore();
  }
  g.restore();
}
PAINT.clouds = (g, u) => {
  g.drawImage(LACQUER, 0, 0);
  g.save(); g.strokeStyle = rgba(C.gold, 0.18); g.lineWidth = 1.5;      // long flowing lines of qi
  for (let k = 0; k < 9; k++) {
    g.beginPath();
    for (let x = -20; x <= W + 20; x += 20) {
      const y = H * (0.12 + k * 0.1) + Math.sin(x * 0.004 + u * 0.25 + k) * 26 + Math.sin(x * 0.011 - u * 0.4 + k * 2) * 9;
      x === -20 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.stroke();
  }
  g.restore();
  cloudLayer(g, u, 11, 9, 0.75, 14, 0.35);
  cloudLayer(g, u, 12, 7, 1.15, 26, 0.75);
  cloudLayer(g, u, 13, 4, 1.7, 44, 0.95, [H * 0.15, H * 0.85]);
};
TONE.clouds = () => 'dark';

// ------------------------------------------------------------------ the garden of fragrant plants
const LEAF = '#4f8a63', LEAF2 = '#2e5e45', DRY = '#8f6c3a', DRY2 = '#5e4526';
function leafCol(w, k = 0) { return mix(k ? LEAF2 : LEAF, k ? DRY2 : DRY, w); }

function orchid(g, x, y, s, u, w, seed, flowers = 4, many = false) {
  const r = rng(seed);
  const sway = (k) => Math.sin(u * 0.9 + x * 0.01 + k) * 0.05;
  const n = 11 + Math.floor(r() * 5);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (r() - 0.5) * 2.3, L = s * (0.6 + r() * 0.7), side = Math.sign(Math.cos(a)) || 1;
    const droop = (0.25 + r() * 0.35 + w * 0.6) * L;
    const a2 = a + sway(i) * (1 + w);
    const p0 = [x, y], p1 = [x + Math.cos(a2) * L * 0.4, y + Math.sin(a2) * L * 0.45];
    const p2 = [x + Math.cos(a2) * L * 0.8 + side * L * 0.1, y + Math.sin(a2) * L * 0.75 + droop * 0.4];
    const p3 = [x + Math.cos(a2) * L * 0.95 + side * L * 0.28, y + Math.sin(a2) * L * 0.55 + droop];
    g.fillStyle = leafCol(w, i % 3 === 0 ? 1 : 0);
    ribbon(g, bez(p0, p1, p2, p3, 26), s * 0.06, t => Math.min(1, t * 6) * (1 - t) ** 0.6);
  }
  const fl = Math.round(flowers * (1 - w * 0.8));
  for (let k = 0; k < fl; k++) {
    const sx = x + (r() - 0.5) * s * 0.3, top = [sx + (r() - 0.5) * s * 0.35 + Math.sin(u + k) * 4, y - s * (0.55 + r() * 0.35)];
    g.strokeStyle = leafCol(w, 1); g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(sx, y); g.quadraticCurveTo(sx + (top[0] - sx) * 0.2, (y + top[1]) / 2, top[0], top[1]); g.stroke();
    const m = many ? 7 : 2;
    for (let j = 0; j < m; j++) {
      const ft = many ? 0.15 + j / m * 0.85 : j === 0 ? 1 : 0.7;
      const fx = lerp(sx, top[0], ft) + (j % 2 ? 9 : -9) * (many ? 1 : 0), fy = lerp(y, top[1], ft);
      orchidFlower(g, fx, fy, s * (many ? 0.07 : 0.1), w, r() * TAU);
    }
  }
}
function orchidFlower(g, x, y, s, w, rot) {
  g.save(); g.translate(x, y); g.rotate(rot * 0.3 - 0.4);
  g.fillStyle = mix('#eef0d2', '#b79a6a', w);
  for (let p = 0; p < 5; p++) {
    g.save(); g.rotate(p / 5 * TAU - Math.PI / 2); g.beginPath(); g.ellipse(0, -s * 0.55, s * 0.18, s * 0.6, 0, 0, TAU); g.fill(); g.restore();
  }
  g.fillStyle = mix('#8a3d6a', '#6a4a30', w); g.beginPath(); g.ellipse(0, s * 0.18, s * 0.2, s * 0.25, 0, 0, TAU); g.fill();
  g.restore();
}
function umbel(g, x, y, s, u, w, seed) {           // 白芷, 江离: tall stems crowned with umbels of tiny white flowers
  const r = rng(seed);
  for (let k = 0; k < 3; k++) {
    const h = s * (0.9 + r() * 0.6), bend = (r() - 0.5) * s * 0.3 + Math.sin(u * 0.8 + k + x * 0.01) * 6 * (1 + w);
    const top = [x + (k - 1) * s * 0.18 + bend, y - h * (1 - w * 0.25)];
    g.strokeStyle = leafCol(w, 1); g.lineWidth = 3;
    g.beginPath(); g.moveTo(x + (k - 1) * 6, y); g.quadraticCurveTo(x + bend * 0.2, y - h * 0.5, top[0], top[1]); g.stroke();
    for (let l = 0; l < 4; l++) {                       // feathery leaves
      const ly = y - h * (0.15 + l * 0.15), side = l % 2 ? 1 : -1;
      g.fillStyle = leafCol(w, l % 2);
      for (let f = 0; f < 4; f++) {
        g.save(); g.translate(x + bend * (0.1 + l * 0.08) + side * f * s * 0.05, ly - f * 6); g.rotate(side * (0.9 + f * 0.1) + w * side * 0.6);
        g.beginPath(); g.ellipse(0, -s * 0.05, s * 0.022, s * 0.07, 0, 0, TAU); g.fill(); g.restore();
      }
    }
    const rays = 9;
    for (let j = 0; j < rays; j++) {
      const a = -Math.PI / 2 + (j / (rays - 1) - 0.5) * 2.2, rl = s * 0.16;
      const ex = top[0] + Math.cos(a) * rl, ey = top[1] + Math.sin(a) * rl * 0.6;
      g.strokeStyle = leafCol(w, 1); g.lineWidth = 1.2; g.beginPath(); g.moveTo(top[0], top[1]); g.lineTo(ex, ey); g.stroke();
      g.fillStyle = mix('#f6f3e4', '#a88a5a', w);
      for (let d = 0; d < 6; d++) { g.beginPath(); g.arc(ex + Math.cos(d * 1.1) * 5, ey + Math.sin(d * 1.1) * 3 - 2, 2.3, 0, TAU); g.fill(); }
    }
  }
}
function magnolia(g, x, y, s, u, w, seed, dew) {   // 木兰: a flowering branch reaching in from the side
  const r = rng(seed);
  g.strokeStyle = '#3a2a1e'; g.fillStyle = '#3a2a1e';
  const main = bez([x, y], [x + s * 0.4, y - s * 0.1], [x + s * 0.7, y - s * 0.45], [x + s * 1.1, y - s * 0.55], 30);
  ribbon(g, main, s * 0.07, t => 1 - t * 0.75);
  const tips = [];
  for (let b = 0; b < 6; b++) {
    const p = main[6 + b * 4], a = -0.6 - r() * 1.2 + (b % 2 ? 0.9 : 0), L = s * (0.25 + r() * 0.25);
    const e = [p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L + Math.sin(u * 0.7 + b) * 3];
    ribbon(g, quad(p, [(p[0] + e[0]) / 2 + 10, (p[1] + e[1]) / 2 - 8], e, 12), s * 0.03, t => 1 - t * 0.8);
    tips.push(e);
  }
  tips.push(main[main.length - 1]);
  tips.forEach((p, i) => {
    const open = 0.5 + 0.5 * r(), fs = s * 0.11 * (1 - w * 0.3);
    g.save(); g.translate(p[0], p[1]); g.rotate(-0.3 + (r() - 0.5) * 0.8);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6 - 0.5) * (1.4 + open);
      g.save(); g.rotate(a);
      const gr = g.createLinearGradient(0, 0, 0, -fs * 1.4);
      gr.addColorStop(0, mix('#a0506e', '#6a4a30', w)); gr.addColorStop(0.5, mix('#e9c8cf', '#c0a070', w)); gr.addColorStop(1, mix('#fbf2ee', '#d8c09a', w));
      g.fillStyle = gr; g.beginPath(); g.ellipse(0, -fs * 0.7, fs * 0.32, fs * 0.75, 0, 0, TAU); g.fill(); g.restore();
    }
    g.restore();
    if (dew) {                                       // dew gathering and falling from the petals
      const period = 3.2 + (i % 3) * 0.7, ph = ((u + i * 1.3) % period) / period;
      const dy = ph < 0.55 ? 0 : (ph - 0.55) * (ph - 0.55) * 2600;
      g.fillStyle = `rgba(235,245,255,${0.85 * (1 - smooth(0.85, 1, ph))})`;
      g.beginPath(); g.ellipse(p[0] + 4, p[1] + 14 + dy, 3.2, 4.6, 0, 0, TAU); g.fill();
    }
  });
}
function chrysanthemum(g, x, y, s, u, w, seed) {   // 秋菊
  const r = rng(seed);
  for (let k = 0; k < 4; k++) {
    const h = s * (0.7 + r() * 0.5), bx = x + (k - 1.5) * s * 0.16, tx = bx + (r() - 0.5) * s * 0.3 + Math.sin(u * 0.7 + k) * 5;
    g.strokeStyle = leafCol(w, 1); g.lineWidth = 3; g.beginPath(); g.moveTo(bx, y); g.quadraticCurveTo(bx, y - h * 0.6, tx, y - h); g.stroke();
    for (let l = 0; l < 3; l++) {
      g.fillStyle = leafCol(w, l % 2); const ly = y - h * (0.2 + l * 0.22), side = l % 2 ? 1 : -1;
      g.save(); g.translate(lerp(bx, tx, 0.2 + l * 0.2), ly); g.rotate(side * 1.1);
      g.beginPath(); for (let a = 0; a < 3; a++) g.ellipse(0, -s * 0.05 - a * s * 0.035, s * 0.05, s * 0.035, 0, 0, TAU); g.fill(); g.restore();
    }
    const fx = tx, fy = y - h, fr = s * 0.09;
    for (let ring = 2; ring >= 0; ring--) {
      const n = 18 - ring * 4;
      g.fillStyle = mix(ring ? '#e8b640' : '#f3d36e', '#a07840', w);
      for (let p = 0; p < n; p++) {
        const a = p / n * TAU + ring * 0.2; g.save(); g.translate(fx, fy); g.rotate(a);
        g.beginPath(); g.ellipse(0, -fr * (0.35 + ring * 0.28), fr * 0.09, fr * (0.3 + ring * 0.12), 0, 0, TAU); g.fill(); g.restore();
      }
    }
    g.fillStyle = '#9a5a1a'; g.beginPath(); g.arc(fx, fy, fr * 0.18, 0, TAU); g.fill();
  }
}
function lotus(g, x, y, s, u, w, seed) {            // 芰荷, 芙蓉: leaves and flowers rising from the pond
  const r = rng(seed);
  for (let k = 0; k < 3; k++) {
    const lx = x + (r() - 0.5) * s * 0.9, ly = y - s * (0.2 + r() * 0.5), lr = s * (0.2 + r() * 0.12);
    g.strokeStyle = leafCol(w, 1); g.lineWidth = 3; g.beginPath(); g.moveTo(lx, y + 40); g.quadraticCurveTo(lx + 10, (y + ly) / 2, lx, ly); g.stroke();
    g.save(); g.translate(lx, ly); g.rotate(Math.sin(u * 0.6 + k) * 0.05);
    g.fillStyle = leafCol(w, 0); g.beginPath(); g.ellipse(0, 0, lr, lr * 0.42, 0, 0, TAU); g.fill();
    g.strokeStyle = rgba('#1e3a2c', 0.5); g.lineWidth = 1.2;
    for (let v = 0; v < 12; v++) { const a = v / 12 * TAU; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * lr * 0.95, Math.sin(a) * lr * 0.4); g.stroke(); }
    g.restore();
  }
  for (let k = 0; k < 2; k++) {
    const fx = x + (k - 0.5) * s * 0.5 + Math.sin(u * 0.5 + k) * 4, fy = y - s * (0.75 + k * 0.2), fr = s * 0.13;
    g.strokeStyle = leafCol(w, 1); g.lineWidth = 2.6; g.beginPath(); g.moveTo(fx - 6, y + 40); g.quadraticCurveTo(fx, (y + fy) / 2, fx, fy); g.stroke();
    for (let p = 0; p < 9; p++) {
      const a = (p / 8 - 0.5) * 2.2; g.save(); g.translate(fx, fy); g.rotate(a);
      const gr = g.createLinearGradient(0, 0, 0, -fr * 1.2);
      gr.addColorStop(0, mix('#f7e6e0', '#c9b080', w)); gr.addColorStop(1, mix('#d9607a', '#8a6a40', w));
      g.fillStyle = gr; g.beginPath(); g.ellipse(0, -fr * 0.55, fr * 0.26, fr * 0.62, 0, 0, TAU); g.fill(); g.restore();
    }
  }
}
function shrub(g, x, y, s, u, w, seed, berries) {  // 申椒 (red berries), 菌桂 (glossy leaves, small yellow flowers)
  const r = rng(seed);
  g.strokeStyle = '#3a2a1e'; g.lineWidth = 4;
  for (let b = 0; b < 6; b++) {
    const a = -Math.PI / 2 + (b - 2.5) * 0.32, L = s * (0.6 + r() * 0.5);
    const e = [x + Math.cos(a) * L + Math.sin(u * 0.7 + b) * 4, y + Math.sin(a) * L];
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * 0.3, y + Math.sin(a) * L * 0.6, e[0], e[1]); g.stroke();
    for (let l = 0; l < 7; l++) {
      const t = 0.3 + l / 7 * 0.7, px = lerp(x, e[0], t), py = lerp(y, e[1], t);
      g.save(); g.translate(px, py); g.rotate((l % 2 ? 1 : -1) * 1.0 + a + Math.PI / 2);
      g.fillStyle = leafCol(w, l % 2); g.beginPath(); g.ellipse(0, -s * 0.06, s * 0.022, s * 0.065, 0, 0, TAU); g.fill(); g.restore();
    }
    g.fillStyle = berries ? mix('#c0301e', '#7a4a2a', w) : mix('#e8c050', '#9a7a40', w);
    for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(e[0] + (r() - 0.5) * 20, e[1] + (r() - 0.5) * 16, berries ? 4.5 : 3.2, 0, TAU); g.fill(); }
  }
}
function vine(g, x, y, s, u, w, seed) {            // 薜荔 climbing over a rock
  const r = rng(seed);
  g.fillStyle = '#5a4a3a'; g.beginPath(); g.ellipse(x, y - s * 0.12, s * 0.42, s * 0.2, 0, Math.PI, 0); g.fill();
  for (let k = 0; k < 4; k++) {
    const pts = [];
    for (let i = 0; i <= 30; i++) { const t = i / 30; pts.push([x - s * 0.4 + t * s * 0.8, y - s * 0.12 - Math.sin(t * Math.PI) * s * (0.15 + k * 0.03) + Math.sin(t * 9 + k + u * 0.6) * 6]); }
    g.strokeStyle = leafCol(w, 1); g.lineWidth = 2; polyline(g, pts); g.stroke();
    for (let i = 2; i < 30; i += 3) {
      g.fillStyle = leafCol(w, i % 2); g.beginPath(); g.ellipse(pts[i][0], pts[i][1] - 6, s * 0.03, s * 0.02, i, 0, TAU); g.fill();
    }
  }
}
function grass(g, x, y, s, u, w, seed, col) {      // 宿莽 and the low leaves of 杜衡
  const r = rng(seed);
  for (let i = 0; i < 18; i++) {
    const a = -Math.PI / 2 + (r() - 0.5) * 1.6, L = s * (0.3 + r() * 0.5), b = Math.sin(u * 1.1 + i + x * 0.02) * 0.08;
    const e = [x + Math.cos(a + b) * L, y + Math.sin(a + b) * L * (1 - w * 0.4)];
    g.fillStyle = col || leafCol(w, i % 2);
    ribbon(g, quad([x + (r() - 0.5) * 20, y], [x + Math.cos(a) * L * 0.4, y + Math.sin(a) * L * 0.6], e, 12), s * 0.025, t => 1 - t);
  }
}
function weeds(g, x, y, s, grow, u, seed) {        // 萧艾, 菉葹: ragged grey stalks
  const r = rng(seed);
  for (let i = 0; i < 6; i++) {
    const h = s * (0.7 + r() * 0.8) * grow, bx = x + (r() - 0.5) * s * 0.5, lean = (r() - 0.5) * 0.5 + Math.sin(u * 0.9 + i) * 0.04;
    const top = [bx + Math.sin(lean) * h, y - Math.cos(lean) * h];
    g.strokeStyle = '#5c5444'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(bx, y); g.lineTo(top[0], top[1]); g.stroke();
    g.fillStyle = 'rgba(96,90,72,0.9)';
    for (let l = 0; l < 8; l++) {
      const t = 0.15 + l / 8 * 0.85, px = lerp(bx, top[0], t), py = lerp(y, top[1], t), side = l % 2 ? 1 : -1;
      g.beginPath(); g.moveTo(px, py); g.lineTo(px + side * s * 0.12 * (1 - t * 0.5), py - s * 0.03); g.lineTo(px + side * s * 0.05, py + s * 0.02); g.closePath(); g.fill();
    }
  }
}
function jadeTree(g, x, y, s, u, seed) {           // 琼枝: a tree of jade, glowing in the dark
  const r = rng(seed);
  const branch = (x0, y0, a, L, d) => {
    const x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L;
    g.strokeStyle = rgba('#bfe8d8', 0.85 - d * 0.08); g.lineWidth = Math.max(1, 9 - d * 1.8);
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    if (d < 5) { branch(x1, y1, a - 0.35 - r() * 0.3, L * 0.72, d + 1); branch(x1, y1, a + 0.3 + r() * 0.3, L * 0.7, d + 1); }
    else {
      const tw = 0.6 + 0.4 * Math.sin(u * 2 + x1 * 0.05);
      const gr = g.createRadialGradient(x1, y1, 0, x1, y1, 16); gr.addColorStop(0, `rgba(230,255,245,${tw})`); gr.addColorStop(1, 'rgba(160,230,210,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x1, y1, 16, 0, TAU); g.fill();
    }
  };
  g.save(); g.shadowColor = 'rgba(160,230,210,0.6)'; g.shadowBlur = 14;
  branch(x, y, -Math.PI / 2, s * 0.34, 0);
  g.restore();
}

const GARDEN_LAYOUT = {};
function gardenLayout(P, key) {
  if (GARDEN_LAYOUT[key]) return GARDEN_LAYOUT[key];
  const r = rng(key.length * 131 + key.charCodeAt(0));
  const kinds = P.plants || ['lan'];
  const items = [];
  const n = P.rows ? 11 : kinds.length === 1 ? 5 : Math.max(5, kinds.length + 2);
  for (let i = 0; i < n; i++) {
    const k = kinds[i % kinds.length];
    const x = 120 + (i + 0.5) / n * 1150 + (r() - 0.5) * 70;
    const depth = P.rows ? (i % 3) : (r() < 0.35 ? 1 : 0);
    items.push({ k, x, y: 960 - depth * 70 + (r() - 0.5) * 20, s: (300 + r() * 120) * (1 - depth * 0.18), seed: 1000 + i * 37 + key.length });
  }
  items.sort((a, b) => a.y - b.y);
  return (GARDEN_LAYOUT[key] = items);
}
const PLANT_NAMES = { lan: '秋兰', hui: '蕙', zhi: '辟芷', jiangli: '江离', mulan: '木兰', ju: '秋菊', he: '芰荷', jiao: '申椒', gui: '菌桂', bili: '薜荔', duheng: '杜衡', sumang: '宿莽', qiong: '琼枝' };

function skyTint(g, time, tone) {
  if (tone === 'lacquer') return;
  const gr = g.createLinearGradient(0, 0, 0, H);
  if (time === 'dawn') { gr.addColorStop(0, 'rgba(214,140,120,0.42)'); gr.addColorStop(0.5, 'rgba(230,190,150,0.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); }
  else if (time === 'dusk') { gr.addColorStop(0, 'rgba(120,60,70,0.55)'); gr.addColorStop(0.45, 'rgba(196,110,60,0.32)'); gr.addColorStop(1, 'rgba(40,20,10,0.25)'); }
  else if (time === 'night') { gr.addColorStop(0, 'rgba(12,16,34,0.86)'); gr.addColorStop(1, 'rgba(10,10,20,0.7)'); }
  else { gr.addColorStop(0, 'rgba(255,250,235,0.15)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); }
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
function inkHills(g, u, seed, base, amp, col, speed, mist = true) {
  g.beginPath(); g.moveTo(0, H);
  for (let x = 0; x <= W; x += 12) g.lineTo(x, base - Math.abs(fbm1((x + u * speed) * 0.0021, seed)) * amp - fbm1((x + u * speed) * 0.009, seed + 5) * amp * 0.15);
  g.lineTo(W, H); g.closePath();
  const gr = g.createLinearGradient(0, base - amp, 0, base + 160);
  gr.addColorStop(0, col); gr.addColorStop(1, mist ? 'rgba(217,197,155,0)' : col);
  g.fillStyle = gr; g.fill();
}
PAINT.garden = (g, u, P, t, seg) => {
  const lac = P.tone === 'lacquer';
  if (lac) { g.drawImage(LACQUER, 0, 0); starField(g, t, 0.5, u * 2); }
  else g.drawImage(SILK, 0, 0);
  const time = P.time || 'day';
  if (!lac) {
    if (P.cycle) {                                    // the sun and moon chasing each other across the sky
      const a = u * 0.35;
      const sx = W * 0.5 + Math.cos(Math.PI + a) * W * 0.42, sy = H * 0.55 - Math.sin(a) * H * 0.42;
      g.fillStyle = 'rgba(190,60,36,0.75)'; g.beginPath(); g.arc(sx, sy, 46, 0, TAU); g.fill();
      const mx = W * 0.5 + Math.cos(a) * W * 0.42, my = H * 0.55 + Math.sin(a) * H * 0.42;
      g.fillStyle = 'rgba(244,240,226,0.85)'; g.beginPath(); g.arc(mx, my, 34, 0, TAU); g.fill();
    }
    inkHills(g, u, 3, 620, 170, 'rgba(90,96,92,0.32)', 4);
    inkHills(g, u, 7, 760, 130, 'rgba(60,70,62,0.42)', 9);
    skyTint(g, time);
  }
  if (P.pond) {                                       // still water for the lotus
    const gr = g.createLinearGradient(0, 760, 0, H); gr.addColorStop(0, 'rgba(70,110,120,0.35)'); gr.addColorStop(1, 'rgba(40,70,80,0.6)');
    g.fillStyle = gr; g.fillRect(0, 760, W, H - 760);
    g.strokeStyle = 'rgba(235,240,230,0.3)'; g.lineWidth = 1.4;
    for (let k = 0; k < 40; k++) { const y = 790 + k * 7.5, x = ((k * 211 + u * 18) % (W + 200)) - 100; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 120 + (k % 5) * 30, y); g.stroke(); }
  } else if (!lac) {
    const gr = g.createLinearGradient(0, 880, 0, H); gr.addColorStop(0, 'rgba(60,50,30,0)'); gr.addColorStop(1, 'rgba(50,40,24,0.5)');
    g.fillStyle = gr; g.fillRect(0, 880, W, H - 880);
  }
  const wither = (P.wither || 0) * smooth(0.5, P.slow ? 14 : 7, u);
  const items = gardenLayout(P, JSON.stringify(P.plants) + (P.rows ? 'r' : '') + (P.pond ? 'p' : ''));
  for (const it of items) {
    const { k, x, y, s, seed } = it;
    if (k === 'lan') orchid(g, x, y, s, u, wither, seed, 4, false);
    else if (k === 'hui') orchid(g, x, y, s, u, wither, seed, 3, true);
    else if (k === 'zhi' || k === 'jiangli' || k === 'liuyi') umbel(g, x, y, s, u, wither, seed);
    else if (k === 'mulan') magnolia(g, x - s * 0.6, y - s * 1.05, s * 1.4, u, wither, seed, P.dew);
    else if (k === 'ju') chrysanthemum(g, x, y, s, u, wither, seed);
    else if (k === 'he') lotus(g, x, y - 40, s * 1.2, u, wither, seed);
    else if (k === 'jiao') shrub(g, x, y, s * 0.8, u, wither, seed, true);
    else if (k === 'gui') shrub(g, x, y, s * 0.9, u, wither, seed, false);
    else if (k === 'bili') vine(g, x, y, s, u, wither, seed);
    else if (k === 'duheng') grass(g, x, y, s * 0.5, u, wither, seed);
    else if (k === 'sumang') grass(g, x, y, s * 1.1, u, wither, seed, null);
    else if (k === 'qiong') jadeTree(g, x, y + 40, s * 1.6, u, seed);
    if (P.labels && PLANT_NAMES[k] && it === items.find(o => o.k === k)) {
      const a = smooth(1 + items.indexOf(it) * 0.6, 2 + items.indexOf(it) * 0.6, u);
      g.save(); g.globalAlpha = a; vtext(g, PLANT_NAMES[k], x + s * 0.28, y - s * 1.05, 34, 38, lac ? C.goldHi : C.redDeep); g.restore();
    }
  }
  if (P.weeds) {
    const grow = smooth(0.3, 9, u);
    for (let i = 0; i < 9; i++) weeds(g, 100 + i * 150 + (i % 2) * 40, 990 + (i % 3) * 18, 320, grow * (0.6 + (i % 3) * 0.2), u, 300 + i);
  }
  if (wither > 0.05) {                                 // falling petals and leaves
    const r = rng(42);
    for (let i = 0; i < 40; i++) {
      const x0 = r() * 1300, sp = 30 + r() * 40, ph = r() * 30;
      const y = ((u + ph) * sp) % (H + 100) - 50, x = x0 + Math.sin((u + ph) * 0.9) * 40;
      g.fillStyle = r() < 0.5 ? `rgba(160,120,70,${0.7 * wither})` : `rgba(230,220,190,${0.6 * wither})`;
      g.beginPath(); g.ellipse(x, y, 7, 3.5, u + i, 0, TAU); g.fill();
    }
  }
  if (P.glow || lac) {                                // fragrance as drifting motes of light
    const r = rng(77);
    for (let i = 0; i < 90; i++) {
      const x = (r() * W + Math.sin(u * 0.3 + i) * 60), y = (r() * H - u * (10 + r() * 20)) % H;
      const yy = (y + H) % H, a = 0.25 + 0.5 * Math.sin(u * 1.5 + i);
      g.fillStyle = `rgba(250,225,150,${Math.max(0, a) * 0.6})`; g.beginPath(); g.arc(x, yy, 1.6 + (i % 3), 0, TAU); g.fill();
    }
  }
  if (time === 'night' && !lac) { g.fillStyle = 'rgba(244,240,226,0.9)'; g.beginPath(); g.arc(1500, 170, 40, 0, TAU); g.fill(); }
};
TONE.garden = P => (P.tone === 'lacquer' || P.time === 'night') ? 'dark' : 'silk';

// ------------------------------------------------------------------ the river: ink mountains, water, a lone walker
function dragonBoat(g, x, y, s, u, k) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = C.red; g.beginPath(); g.moveTo(-160, 0); g.quadraticCurveTo(0, 22, 170, -4); g.lineTo(176, -12); g.lineTo(-170, -10); g.closePath(); g.fill();
  g.fillStyle = C.gold; g.fillRect(-150, -12, 310, 4);
  g.fillStyle = C.red; g.beginPath(); g.moveTo(170, -8); g.quadraticCurveTo(196, -40, 214, -46); g.lineTo(222, -36); g.quadraticCurveTo(206, -30, 196, -6); g.fill();   // dragon head
  g.fillStyle = C.goldHi; g.beginPath(); g.arc(212, -42, 3, 0, TAU); g.fill();
  g.fillStyle = C.red; g.beginPath(); g.moveTo(-160, -6); g.quadraticCurveTo(-190, -30, -200, -50); g.lineTo(-180, -14); g.fill();      // tail
  for (let i = 0; i < 12; i++) {                      // rowers and their paddles
    const px = -130 + i * 23, ph = u * 6 + k + i * 0.15;
    g.fillStyle = C.ink; g.beginPath(); g.arc(px, -22, 6, 0, TAU); g.fill(); g.fillRect(px - 5, -18, 10, 8);
    g.strokeStyle = C.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(px, -16); g.lineTo(px - 12 + Math.sin(ph) * 10, 10 + Math.cos(ph) * 3); g.stroke();
  }
  g.fillStyle = C.red; g.fillRect(-12, -56, 3, 40); g.beginPath(); g.moveTo(-9, -56); g.lineTo(16, -50 + Math.sin(u * 4) * 3); g.lineTo(-9, -42); g.fill();
  g.restore();
}
PAINT.river = (g, u, P, t) => {
  g.drawImage(SILK, 0, 0);
  const time = P.time || 'day';
  if (P.moon || time === 'night') { g.fillStyle = 'rgba(250,246,232,0.95)'; g.beginPath(); g.arc(1460, 190, 44, 0, TAU); g.fill(); }
  else if (time === 'dusk') { g.fillStyle = 'rgba(190,64,36,0.8)'; g.beginPath(); g.arc(560, 380, 58, 0, TAU); g.fill(); }
  else if (time === 'dawn') { g.fillStyle = 'rgba(210,110,80,0.6)'; g.beginPath(); g.arc(1300, 420, 50, 0, TAU); g.fill(); }
  inkHills(g, u, 21, 470, 230, 'rgba(110,118,120,0.35)', 3);
  inkHills(g, u, 23, 560, 190, 'rgba(70,78,76,0.5)', 6);
  inkHills(g, u, 29, 660, 120, 'rgba(40,44,40,0.62)', 11);
  const wy = 690;                                     // the water
  const gr = g.createLinearGradient(0, wy, 0, H); gr.addColorStop(0, 'rgba(230,226,210,0.55)'); gr.addColorStop(1, 'rgba(120,130,120,0.3)');
  g.fillStyle = gr; g.fillRect(0, wy, W, H - wy);
  g.strokeStyle = 'rgba(60,64,58,0.35)'; g.lineWidth = 1.5;
  for (let k = 0; k < 46; k++) {
    const y = wy + 10 + k * k * 0.17, len = 40 + (k % 7) * 30, x = ((k * 337 + u * (12 + k * 0.6)) % (W + 300)) - 150;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + len / 2, y - 2, x + len, y); g.stroke();
  }
  if (P.boats) { for (let k = 0; k < 3; k++) dragonBoat(g, ((k * 640 + u * (90 + k * 14)) % (W + 700)) - 350, 800 + k * 70, 0.9 + k * 0.18, u, k); }
  g.fillStyle = 'rgba(30,26,20,0.88)';                // the near bank and reeds
  g.beginPath(); g.moveTo(0, H); g.lineTo(0, 880); g.quadraticCurveTo(400, 850, 760, 900); g.quadraticCurveTo(1000, 930, 1150, H); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(30,26,20,0.8)'; g.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const x = 30 + i * 26, h = 90 + (i * 53 % 80), b = Math.sin(u * 1.2 + i * 0.7) * 10;
    g.beginPath(); g.moveTo(x, 900); g.quadraticCurveTo(x + b * 0.3, 900 - h * 0.6, x + b, 900 - h); g.stroke();
  }
  if (P.figure) {
    const walk = P.figure === 2 ? 0 : u * 7;
    drawPoet(g, 520 + walk, 880, 230, u, 'rgba(22,16,12,0.95)', -1);
    if (P.figure === 2) drawLady(g, 380, 884, 200, u, 'rgba(40,30,24,0.9)', 1);
  }
  if (time === 'night') { g.fillStyle = 'rgba(14,18,36,0.5)'; g.fillRect(0, 0, W, H); }
  else if (time === 'dusk') { const d = g.createLinearGradient(0, 0, 0, H); d.addColorStop(0, 'rgba(110,50,50,0.35)'); d.addColorStop(1, 'rgba(60,30,20,0.25)'); g.fillStyle = d; g.fillRect(0, 0, W, H); }
  else if (time === 'dawn') { const d = g.createLinearGradient(0, 0, 0, H); d.addColorStop(0, 'rgba(220,150,130,0.25)'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(0, 0, W, H); }
  if (P.rain) {
    g.strokeStyle = 'rgba(70,74,80,0.35)'; g.lineWidth = 1.2; const r = rng(3);
    for (let i = 0; i < 260; i++) { const x = (r() * (W + 300) + u * 120) % (W + 300) - 150, y = (r() * H + u * 900 * (0.8 + r() * 0.4)) % H; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 10, y + 34); g.stroke(); }
  }
};
TONE.river = P => P.time === 'night' ? 'dark' : 'silk';
