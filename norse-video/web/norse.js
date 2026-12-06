/* The film's own furniture: chapter cards, name tags, the seeress's refrain, colour grades, the nine worlds, embers. */
'use strict';

// the picture glimpsed behind each chapter card
const CHAPTER_ART = { void: 'eismeer', tree: 'ygg_heine', wisdom: 'odin_gehrts', loki: 'loki_children', fenrir: 'fenrir_hardy',
  hammer: 'thor_gehrts', baldr: 'baldr', bound: 'sigyn_winge', ragnarok: 'lastfight', rising: 'after', epilogue: 'ygg_colling' };
const CARD_BG = {};

// an interlaced rule: two strands crossing, drawn left to right with progress p
function knotRule(ctx, cx, y, w, p, a = 1) {
  if (a <= 0.003 || p <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  const x0 = cx - w / 2, n = 90, m = Math.max(2, Math.round(n * clamp(p)));
  for (const ph of [0, PI]) {
    ctx.strokeStyle = ph ? 'rgba(201,164,92,0.75)' : 'rgba(236,213,156,0.95)';
    ctx.beginPath();
    for (let i = 0; i <= m; i++) { const u = i / n, x = x0 + u * w, y1 = y + 7 * Math.sin(u * TAU * 3 + ph) * Math.sin(PI * u); i ? ctx.lineTo(x, y1) : ctx.moveTo(x, y1); }
    ctx.stroke();
  }
  ctx.restore();
}

// chapter card: numeral, English title, Chinese title, the rule; the chapter's first picture blurred behind
function chapterCard(ctx, S, a) {
  if (a <= 0.003 || !S.chapter) return;
  const t = S.t, ch = S.chapter, art = CHAPTER_ART[S.id];
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H);
  if (art && IMG[art]) {
    if (!CARD_BG[art]) {
      const c = document.createElement('canvas'); c.width = 384; c.height = 216;
      const x = c.getContext('2d'); x.filter = 'blur(5px)'; const g = artGeom(art, { u: 0.5, v: 0.5, z: 1.05 }, { box: [0, 0, 384, 216] });
      x.drawImage(IMG[art].thumb, g.x, g.y, g.w, g.h); CARD_BG[art] = c;
    }
    ctx.save(); ctx.globalAlpha *= 0.24; const z = 1.04 + 0.015 * t;
    ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.drawImage(CARD_BG[art], -W / 2, -H / 2, W, H); ctx.restore();
    const v = ctx.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 1100);
    v.addColorStop(0, 'rgba(11,9,7,0.3)'); v.addColorStop(1, 'rgba(11,9,7,0.94)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  }
  const k = i => eout((t - 0.15 - 0.22 * i) / 1.1);
  const cy = 430;
  text(ctx, ch.num, W / 2, cy - 160 + 14 * (1 - k(0)), { size: 60, weight: 300, color: C.gold, ls: 14, alpha: k(0) });
  typeIn(ctx, ch.en, W / 2, cy - 40, clamp((t - 0.35) / 1.2), { size: 108, weight: 400, color: C.ivory, ls: 1.5 });
  text(ctx, ch.zh, W / 2, cy + 78 + 10 * (1 - k(2)), { size: 62, font: F.zhKai, color: C.goldL, ls: 10, alpha: k(2) });
  knotRule(ctx, W / 2, cy + 150, 620, eio((t - 0.6) / 1.4), k(3));
  ctx.restore();
}

// a name tag at a figure's first appearance: Old Norse name, English and Chinese
function nameTag(ctx, on, en, zh, x, y, a, align = 'left') {
  if (a <= 0.003) return;
  const k = eout(a), dx = (align === 'right' ? 1 : -1) * 14 * (1 - k);
  ctx.save(); ctx.globalAlpha *= a;
  const w = Math.max(measure(ctx, on, { size: 46, italic: true, weight: 500 }), measure(ctx, en + '  ·  ' + zh, { size: 22, font: F.sans, weight: 500 })) + 40;
  const bx = align === 'right' ? x - w : x;
  const g = ctx.createLinearGradient(bx, 0, bx + w, 0);
  g.addColorStop(align === 'right' ? 1 : 0, 'rgba(10,8,6,0.72)'); g.addColorStop(align === 'right' ? 0 : 1, 'rgba(10,8,6,0)');
  ctx.fillStyle = g; ctx.fillRect(bx + dx, y - 44, w, 100);
  ctx.fillStyle = C.gold; ctx.fillRect(align === 'right' ? x - 2 + dx : x + dx, y - 40, 2, 92 * k);
  const tx = align === 'right' ? x - 20 : x + 20, al = align === 'right' ? 'right' : 'left';
  text(ctx, on, tx + dx, y - 6, { size: 46, italic: true, weight: 500, color: C.goldL, align: al, shadow: 'rgba(0,0,0,0.9)', shadowBlur: 12 });
  if (align !== 'right') text(ctx, en, tx + dx, y + 36, { size: 22, font: F.sans, weight: 500, color: C.ivory, align: al, ls: 1, shadow: 'rgba(0,0,0,0.9)', shadowBlur: 8 });
  if (align === 'right') {   // read left to right: "English  ·  中文", ending at the right edge
    const zw = measure(ctx, zh, { size: 21, font: F.zhSans, weight: 500 });
    text(ctx, zh, tx + dx, y + 37, { size: 21, font: F.zhSans, weight: 500, color: C.goldL, align: 'right', shadow: 'rgba(0,0,0,0.9)', shadowBlur: 8 });
    text(ctx, en + '  ·', tx + dx - zw - 10, y + 36, { size: 22, font: F.sans, weight: 500, color: C.ivory, align: 'right', ls: 1, shadow: 'rgba(0,0,0,0.9)', shadowBlur: 8 });
  } else {
    const ew = measure(ctx, en, { size: 22, font: F.sans, weight: 500, ls: 1 });
    text(ctx, '·  ' + zh, tx + dx + ew + 12, y + 37, { size: 21, font: F.zhSans, weight: 500, color: C.goldL, align: 'left', shadow: 'rgba(0,0,0,0.9)', shadowBlur: 8 });
  }
  ctx.restore();
}
// right-aligned variant measured from the English text first
function nameTagR(ctx, on, en, zh, x, y, a) { nameTag(ctx, on, en, zh, x, y, a, 'right'); }

// the seeress's refrain, centred over a darkened frame
function refrain(ctx, a) {
  if (a <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= a;
  const g = ctx.createRadialGradient(W / 2, 440, 60, W / 2, 440, 820);
  g.addColorStop(0, 'rgba(8,6,4,0.78)'); g.addColorStop(1, 'rgba(8,6,4,0.35)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  text(ctx, 'Vituð ér enn, eða hvat?', W / 2, 400, { size: 82, italic: true, weight: 400, color: C.goldL, ls: 1, shadow: 'rgba(255,190,90,0.35)', shadowBlur: 30 });
  knotRule(ctx, W / 2, 470, 380, 1, 0.9);
  text(ctx, 'Would you know more?', W / 2, 532, { size: 40, italic: true, weight: 400, color: C.ivory });
  text(ctx, '你还想知道更多吗？', W / 2, 588, { size: 30, font: F.zhKai, color: C.goldL, ls: 4 });
  ctx.restore();
}

// colour grades laid over the picture: 'fire' (flickering hearth), 'cold' (Fimbulwinter), 'blaze' (Surtr), 'dawn' (the rising)
function grade(ctx, kind, a, t = 0) {
  if (a <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= a;
  if (kind === 'fire') { ctx.restore(); ctx.save(); ctx.globalAlpha *= a; firelight(ctx, W * 0.5, H * 0.62, t, { r: 1100, dark: 0.82 }); }
  else if (kind === 'cold') {
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#9fb4d0'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(40,60,90,0.25)'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
    const r = mulberry(31);
    for (let i = 0; i < 220; i++) {
      const sp = 40 + r() * 90, x = ((r() * W + t * (30 + r() * 40)) % (W + 40)) - 20, y = ((r() * H + t * sp) % (H + 40)) - 20;
      ctx.fillStyle = `rgba(240,246,255,${0.35 + 0.5 * r()})`; ctx.beginPath(); ctx.arc(x, y, 1 + r() * 2.4, 0, TAU); ctx.fill();
    }
  } else if (kind === 'blaze') {
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#e08a5a'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'screen';
    const f = 0.75 + 0.15 * vnoise(t * 5) + 0.1 * vnoise(t * 11 + 3);
    const g = ctx.createLinearGradient(0, H, 0, 0); g.addColorStop(0, `rgba(255,90,20,${0.45 * f})`); g.addColorStop(0.6, 'rgba(120,20,0,0.08)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over'; ember(ctx, t, 1);
  } else if (kind === 'dawn') {
    ctx.globalCompositeOperation = 'soft-light';
    const g = ctx.createRadialGradient(W * 0.5, H * 0.25, 50, W * 0.5, H * 0.25, W * 0.8);
    g.addColorStop(0, 'rgba(255,236,180,0.9)'); g.addColorStop(1, 'rgba(120,170,120,0.25)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

// sparks rising from below
function ember(ctx, t, a) {
  if (a <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.globalCompositeOperation = 'lighter';
  const r = mulberry(53);
  for (let i = 0; i < 140; i++) {
    const sp = 60 + r() * 140, x0 = r() * W, ph = r() * 50, life = (t + ph) * sp / H;
    const y = H + 30 - ((t + ph) * sp) % (H + 60), x = x0 + 40 * Math.sin((t + ph) * 1.3 + i);
    const s = 1.2 + r() * 2.6, al = 0.4 + 0.6 * r();
    ctx.fillStyle = `rgba(255,${140 + Math.floor(r() * 80)},60,${al * (0.5 + 0.5 * Math.sin(life * 7 + i))})`;
    ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// the nine worlds on the tree: three tiers around a trunk; burn 0..1 sets them alight one by one
const WORLDS = [
  ['Ásgarðr', 'Asgard', '阿斯加德', 0, -1.0], ['Vanaheimr', 'Vanaheim', '华纳海姆', -1.0, -0.72], ['Álfheimr', 'Alfheim', '亚尔夫海姆', 1.0, -0.72],
  ['Miðgarðr', 'Midgard', '米德加德', 0, 0], ['Jötunheimr', 'Jotunheim', '约顿海姆', -1.25, 0.02], ['Svartálfaheimr', 'Svartalfheim', '斯瓦塔尔海姆', 1.25, 0.02],
  ['Múspellsheimr', 'Muspelheim', '穆斯贝尔海姆', -1.0, 0.76], ['Niflheimr', 'Niflheim', '尼福尔海姆', 1.0, 0.76], ['Hel', 'Hel', '赫尔', 0, 1.0],
];
function worldMap(ctx, cx, cy, s, a, burn = 0, t = 0, rev = null) {
  if (a <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.strokeStyle = 'rgba(236,213,156,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx, cy - s * 1.15); ctx.lineTo(cx, cy + s * 1.15); ctx.stroke();
  for (const [, , , u, v] of WORLDS) if (u) { ctx.beginPath(); ctx.moveTo(cx, cy + v * s * 0.9); ctx.quadraticCurveTo(cx + u * s * 0.4, cy + v * s, cx + u * s, cy + v * s); ctx.stroke(); }
  WORLDS.forEach(([on, en, zh, u, v], i) => {
    const ra = rev ? rev(i) : 1; if (ra <= 0.003) return;
    ctx.save(); ctx.globalAlpha *= ra;
    const x = cx + u * s, y = cy + v * s, b = clamp(burn * 10 - i * 0.9);
    const r = 34;
    const gl = ctx.createRadialGradient(x, y, 0, x, y, r * 2.4);
    gl.addColorStop(0, b > 0 ? `rgba(255,${Math.round(200 - 120 * b)},60,${0.55 + 0.35 * b})` : 'rgba(236,213,156,0.35)');
    gl.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gl; ctx.fillRect(x - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8);
    ctx.fillStyle = 'rgba(12,10,8,0.85)'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = b > 0 ? `rgba(255,${Math.round(180 - 120 * b)},60,1)` : C.gold; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
    text(ctx, on, x, y - r - 30, { size: 30, italic: true, weight: 500, color: C.goldL, shadow: 'rgba(0,0,0,0.95)', shadowBlur: 10 });
    text(ctx, en + ' · ' + zh, x, y + r + 24, { size: 18, font: F.sans, weight: 500, color: C.ivory, shadow: 'rgba(0,0,0,0.95)', shadowBlur: 8 });
    ctx.restore();
  });
  ctx.restore();
}

// Elder Futhark runes as strokes in a unit box (x 0..0.6, y 0..1), so no runic font is needed
const RUNES = {
  f: [[0.1, 0, 0.1, 1], [0.1, 0.1, 0.5, 0.0], [0.1, 0.35, 0.5, 0.22]],          // fehu
  u: [[0.1, 1, 0.1, 0], [0.1, 0, 0.5, 0.25], [0.5, 0.25, 0.5, 1]],               // uruz
  th: [[0.1, 0, 0.1, 1], [0.1, 0.28, 0.45, 0.5], [0.45, 0.5, 0.1, 0.72]],        // thurisaz
  a: [[0.1, 0, 0.1, 1], [0.1, 0.0, 0.5, 0.2], [0.1, 0.25, 0.5, 0.45]],          // ansuz
  r: [[0.1, 0, 0.1, 1], [0.1, 0, 0.45, 0.22], [0.45, 0.22, 0.1, 0.45], [0.1, 0.45, 0.5, 1]], // raidho
  k: [[0.45, 0.1, 0.1, 0.45], [0.1, 0.45, 0.45, 0.8]],                            // kaunan
  g: [[0.05, 0.1, 0.55, 0.9], [0.55, 0.1, 0.05, 0.9]],                            // gebo
  w: [[0.1, 0, 0.1, 1], [0.1, 0, 0.45, 0.2], [0.45, 0.2, 0.1, 0.42]],            // wunjo
  h: [[0.1, 0, 0.1, 1], [0.5, 0, 0.5, 1], [0.1, 0.35, 0.5, 0.6]],                // hagalaz
  n: [[0.3, 0, 0.3, 1], [0.1, 0.35, 0.5, 0.6]],                                   // naudiz
  i: [[0.3, 0, 0.3, 1]],                                                           // isaz
  t: [[0.3, 0, 0.3, 1], [0.3, 0, 0.05, 0.3], [0.3, 0, 0.55, 0.3]],               // tiwaz (Tyr's rune)
};
// a row of runes drawn on with progress p, glowing
function runeRow(ctx, keys, cx, cy, size, p, a = 1) {
  if (a <= 0.003 || p <= 0) return;
  const step = size * 0.85, x0 = cx - (keys.length - 1) * step / 2 - size * 0.3;
  ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#ffe3a0'; ctx.shadowColor = 'rgba(255,190,80,0.9)'; ctx.shadowBlur = size * 0.35; ctx.lineWidth = size * 0.07;
  keys.forEach((k, i) => {
    const q = clamp(p * keys.length - i); if (q <= 0) return;
    const segs = RUNES[k], x = x0 + i * step, y = cy - size / 2;
    ctx.beginPath();
    segs.forEach(([a1, b1, a2, b2], j) => {
      const sq = clamp(q * segs.length - j); if (sq <= 0) return;
      ctx.moveTo(x + a1 * size, y + b1 * size); ctx.lineTo(x + lerp(a1, a2, sq) * size, y + lerp(b1, b2, sq) * size);
    });
    ctx.stroke();
  });
  ctx.restore();
}
