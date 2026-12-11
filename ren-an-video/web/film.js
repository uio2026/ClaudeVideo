// 报任安书 — every frame of the film, drawn on one canvas as a pure function of time.
//   window.renderFrame(t) draws the frame at t seconds; window.READY turns true once pictures and fonts are loaded.
// Two worlds: the story (real paintings and rubbings, filmed by a slow camera, with subtitles) and the letter
// (one long handscroll on which every character is written in ink at the moment it is read aloud).
'use strict';
const W = 1920, H = 1080;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const TL = window.TIMELINE, ART = window.ART;
const KAI = "'LXGW WenKai', KaiTi, STKaiti, 'Kaiti SC', 'Noto Serif SC', serif";
const SERIF = "'Noto Serif SC', 'Noto Serif CJK SC', 'Source Han Serif SC', serif";
const C = {
  night: '#0c0a08', ink: '#120d08', inkDry: '#3a2e24', paper: '#e8dcc3', silk: '#2c403b', silkHi: '#3d5650',
  gold: '#d6b97f', white: '#f3ebdb', red: '#b3322a', redSoft: '#c8503c', redDeep: '#8f2620', brown: '#6b5844',
};

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const ease = t => 0.5 - 0.5 * Math.cos(Math.PI * clamp(t, 0, 1));
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// ------------------------------------------------------------------ timeline helpers
const SCENES = TL.scenes;
const LETTER = SCENES.filter(s => s.kind === 'letter');
const sceneAt = t => SCENES.find(s => t < s.end) || SCENES[SCENES.length - 1];
const LETTER_T0 = LETTER[0].start, LETTER_T1 = LETTER[LETTER.length - 1].end;

// ------------------------------------------------------------------ textures (made once, deterministic)
function makePaper() {
  const S = 1024, c = canvas(S, S), g = c.getContext('2d'), r = rng(7);
  g.fillStyle = C.paper; g.fillRect(0, 0, S, S);
  const img = g.getImageData(0, 0, S, S), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 14; d[i] += n; d[i + 1] += n; d[i + 2] += n * 0.8; }
  g.putImageData(img, 0, 0);
  for (let k = 0; k < 1400; k++) {           // fibres
    const x = r() * S, y = r() * S, a = r() * Math.PI, l = 6 + r() * 34;
    g.strokeStyle = r() < 0.5 ? 'rgba(120,96,60,0.10)' : 'rgba(255,250,235,0.16)';
    g.lineWidth = 0.6 + r() * 0.8;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + (r() - 0.5) * 6, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  for (let k = 0; k < 60; k++) {             // faint age spots
    const x = r() * S, y = r() * S, rad = 20 + r() * 90;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, 'rgba(150,115,70,0.05)'); gr.addColorStop(1, 'rgba(150,115,70,0)');
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  return c;
}
function makeNight() {
  const c = canvas(W, H), g = c.getContext('2d'), r = rng(11);
  g.fillStyle = C.night; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 40; k++) {
    const x = r() * W, y = r() * H, rad = 120 + r() * 420;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(${60 + r() * 30},${44 + r() * 20},${30},0.10)`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  const img = g.getImageData(0, 0, W, H), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 6; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(img, 0, 0);
  const v = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 1.05);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.65)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
  return c;
}
const PAPER = makePaper(), NIGHT = makeNight();
const paperPat = ctx.createPattern(PAPER, 'repeat');
function fillPaper(x, y, w, h, shift = 0) {
  paperPat.setTransform(new DOMMatrix().translate(shift, 0));
  ctx.fillStyle = paperPat; ctx.fillRect(x, y, w, h);
}

// ------------------------------------------------------------------ pictures
const IMG = {}, SOFT = {};
async function loadArt() {
  await Promise.all(Object.entries(ART).map(async ([id, a]) => {
    const im = new Image(); im.src = a.src; await im.decode(); IMG[id] = im;
    const s = canvas(48, Math.max(8, Math.round(48 * a.h / a.w)));   // a tiny copy: drawn large, it is a soft blur
    s.getContext('2d').drawImage(im, 0, 0, s.width, s.height); SOFT[id] = s;
  }));
}

// A picture filling the frame (cover), or, if that would enlarge it too much, mounted in the middle of the frame
// on a soft, dark copy of itself. (cx, cy) is the picture point at the centre of the frame, z the zoom.
function drawArt(id, cx, cy, z, alpha = 1) {
  const a = ART[id], im = IMG[id];
  const cover = Math.max(W / a.w, H / a.h);
  ctx.save(); ctx.globalAlpha = alpha;
  if (cover * z <= 2.05) {
    const s = cover * z, dw = a.w * s, dh = a.h * s;
    const x0 = clamp(W / 2 - cx * dw, W - dw, 0), y0 = clamp(H / 2 - cy * dh, H - dh, 0);
    ctx.drawImage(im, x0, y0, dw, dh);
  } else {
    ctx.drawImage(NIGHT, 0, 0);
    ctx.globalAlpha = alpha * 0.55; ctx.imageSmoothingQuality = 'high';
    const sb = cover * 1.08, bw = a.w * sb, bh = a.h * sb;
    ctx.drawImage(SOFT[id], W / 2 - bw / 2, H / 2 - bh / 2, bw, bh);
    ctx.fillStyle = 'rgba(8,6,4,0.55)'; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = alpha;
    const fit = Math.min(W * 0.78 / a.w, H * 0.80 / a.h) * (1 + (z - 1) * 0.22);
    const s = Math.min(fit, 1.35), dw = a.w * s, dh = a.h * s;
    const x0 = W / 2 - dw / 2 + (0.5 - cx) * dw * 0.12, y0 = H / 2 - dh / 2 - 20 + (0.5 - cy) * dh * 0.12;
    ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 12;
    ctx.drawImage(im, x0, y0, dw, dh);
  }
  ctx.restore();
}

// ------------------------------------------------------------------ type helpers
function vtext(str, x, y, size, step, color, font = KAI, alpha = 1) {   // one vertical column, top at y
  ctx.save(); ctx.font = `${size}px ${font}`; ctx.fillStyle = color; ctx.globalAlpha = alpha;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  [...str].forEach((ch, i) => ctx.fillText(ch, x, y + i * step + size / 2));
  ctx.restore();
}
function seal(x, y, w, h, chars, alpha = 1, size) {   // a vermilion seal, characters cut out in white (阴文)
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.fillStyle = C.red; ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.min(w, h) * 0.08); ctx.fill();
  const r = rng(chars.charCodeAt(0));
  ctx.fillStyle = 'rgba(255,240,220,0.18)';
  for (let k = 0; k < 40; k++) ctx.fillRect(x + r() * w, y + r() * h, 1 + r() * 3, 1 + r() * 2);
  ctx.font = `${size || Math.min(w, h / chars.length) * 0.82}px ${KAI}`; ctx.fillStyle = '#f6e9d8';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const n = chars.length, cols = n > 2 && w > h * 0.8 ? 2 : 1, rows = Math.ceil(n / cols);
  [...chars].forEach((ch, i) => {
    const c = Math.floor(i / rows), rr = i % rows;
    ctx.fillText(ch, x + w - (c + 0.5) * w / cols, y + (rr + 0.5) * h / rows + 2);
  });
  ctx.restore();
}
function wrap(str, maxW) {   // Chinese wraps between any two characters; no line may begin with closing punctuation
  const out = []; let cur = '';
  for (const ch of str) {
    if (ctx.measureText(cur + ch).width > maxW && cur) {
      if ('，。、；：！？”）》'.includes(ch)) { cur += ch; continue; }
      out.push(cur); cur = ch;
    } else cur += ch;
  }
  if (cur) out.push(cur);
  return out;
}
function shadowText(str, x, y, color, blur = 10) {
  ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = blur; ctx.shadowOffsetY = 2;
  ctx.fillStyle = color; ctx.fillText(str, x, y);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
}

// ------------------------------------------------------------------ subtitles and credits (story)
function subtitle(t, sc) {
  for (const ln of sc.lines) for (const c of ln.chunks) {
    if (t < c.s - 0.05 || t > c.e) continue;
    const a = smooth(c.s - 0.05, c.s + 0.18, t) * (1 - smooth(c.e - 0.18, c.e, t));
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    let size = 40; ctx.font = `500 ${size}px ${SERIF}`;
    while (ctx.measureText(c.text).width > 1640 && size > 30) { size -= 1; ctx.font = `500 ${size}px ${SERIF}`; }
    shadowText(c.text, W / 2, 1020, C.white, 12);
    ctx.restore();
  }
}
function credit(id, alpha) {
  const a = ART[id]; if (!a || alpha <= 0) return;
  ctx.save(); ctx.globalAlpha = alpha * 0.85; ctx.textAlign = 'right'; ctx.textBaseline = 'top';
  ctx.font = `26px ${KAI}`; shadowText(a.label, W - 48, 40, C.white, 8);
  ctx.font = `18px ${SERIF}`; shadowText([a.where, a.credit].filter(Boolean).join(' · '), W - 48, 76, 'rgba(236,224,200,0.85)', 6);
  ctx.restore();
}

// ------------------------------------------------------------------ cards
function inkMist(t, alpha = 1) {     // slow ink drifting in dark water
  ctx.drawImage(NIGHT, 0, 0);
  const r = rng(3);
  ctx.save(); ctx.globalAlpha = alpha;
  for (let k = 0; k < 9; k++) {
    const sx = r() * W, sy = r() * H, ph = r() * 6.28, sp = 0.02 + r() * 0.03, rad = 260 + r() * 380;
    const x = sx + Math.sin(t * sp + ph) * 140, y = sy + Math.cos(t * sp * 0.8 + ph) * 90;
    const gr = ctx.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, 'rgba(70,58,46,0.16)'); gr.addColorStop(0.6, 'rgba(40,32,26,0.07)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  ctx.restore();
}
function inkIn(t, t0, dur = 0.45) { return smooth(t0 - 0.05, t0 + dur, t); }

function chapterCard(sc, t, alpha) {
  if (alpha <= 0) return;
  ctx.save(); ctx.globalAlpha = alpha;
  inkMist(t);
  const title = sc.chapter.title, n = [...title].length, size = 120, step = 138;
  const top = H / 2 - (n * step) / 2;
  [...title].forEach((ch, i) => {
    const a = inkIn(t, sc.start + 0.5 + i * 0.28, 0.6);
    vtext(ch, W / 2 + 40, top + i * step + (1 - a) * 8, size, step, C.white, KAI, a * alpha);
  });
  if (sc.chapter.num) seal(W / 2 - 120, top + 6, 76, 76, sc.chapter.num, alpha * inkIn(t, sc.start + 0.3, 0.3), 56);
  ctx.restore();
}

function quoteColumns(text) {   // break a quotation into columns after its punctuation marks
  const cols = []; let cur = '';
  for (const ch of text) { cur += ch; if ('，。；！？'.includes(ch)) { cols.push(cur); cur = ''; } }
  if (cur) cols.push(cur);
  return cols;
}
// Vertical classical text, right to left, centred; each character appears at its time in `times`.
function drawQuote(text, times, t, size, color, cx, cy, alpha = 1) {
  const cols = quoteColumns(text), step = size * 1.12, pitch = size * 1.55;
  const maxLen = Math.max(...cols.map(c => [...c].length));
  let k = 0;
  const x0 = cx + (cols.length - 1) * pitch / 2, y0 = cy - (maxLen * step) / 2;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  cols.forEach((col, ci) => {
    [...col].forEach((ch, i) => {
      const a = inkIn(t, times[k++], 0.5) * alpha;
      if (a <= 0) return;
      const punct = '，。；！？、：'.includes(ch);
      ctx.globalAlpha = a;
      ctx.font = `${punct ? size * 0.7 : size}px ${KAI}`;
      ctx.fillStyle = punct ? C.redSoft : color;
      const x = x0 - ci * pitch + (punct ? size * 0.32 : 0), y = y0 + i * step + step / 2 - (punct ? size * 0.3 : 0);
      ctx.fillText(ch, x, y);
    });
  });
  ctx.restore();
}
function spread(ln, n) {   // character times spread over a story line's spoken span
  return Array.from({ length: n }, (_, i) => lerp(ln.start, ln.end - 0.3, i / Math.max(1, n - 1)));
}

function card(shot, ln, t, alpha) {
  ctx.save(); ctx.globalAlpha = alpha;
  if (shot.card === 'title') {
    inkMist(t);
    const t0 = ln.start - 0.2;
    [...'报任安书'].forEach((ch, i) => vtext(ch, W / 2 + 60, 190 + i * 178, 160, 178, C.white, KAI, inkIn(t, t0 + 0.35 * i, 0.7) * alpha));
    vtext('西汉　司马迁', W / 2 - 110, 330, 40, 50, C.gold, KAI, inkIn(t, t0 + 1.6, 0.8) * alpha);
    seal(W / 2 - 134, 650, 48, 120, '太史公', inkIn(t, t0 + 2.2, 0.25) * alpha, 34);
  } else if (shot.card === 'quote') {
    inkMist(t);
    const n = [...shot.text].length;
    drawQuote(shot.text, spread(ln, n), t, 74, C.white, W / 2 + 40, H / 2 - 40, alpha);
    ctx.globalAlpha = alpha * inkIn(t, ln.end - 0.4, 0.8);
    ctx.font = `30px ${KAI}`; ctx.fillStyle = C.gold; ctx.textAlign = 'right';
    ctx.fillText('—— ' + shot.src, W - 300, H - 150);
  } else if (shot.card === 'word') {
    fillPaper(0, 0, W, H, 0);
    const v = ctx.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 1100);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(40,25,10,0.55)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    const s = 1 + (t - ln.start) * 0.012;
    ctx.translate(W / 2, H / 2 - 40); ctx.scale(s, s);
    [...shot.text].forEach((ch, i) => {
      const a = inkIn(t, ln.start + 0.9 + i * 0.25, 0.35);
      ctx.globalAlpha = a * alpha; ctx.font = `300px ${KAI}`; ctx.fillStyle = C.ink;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(ch, (i - 0.5) * 320, 0);
    });
  } else if (shot.card === 'dark') {
    inkMist(t, 0.9);
  } else if (shot.card === 'numbers') {
    inkMist(t);
    ctx.globalAlpha = alpha * 0.16;              // bamboo slips in the dark
    for (let k = 0; k < 42; k++) {
      const x = 180 + k * 38; ctx.fillStyle = k % 2 ? '#8a7552' : '#7a6646';
      ctx.fillRect(x, 170, 26, 640);
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const c0 = ln.chunks[0].s, c1 = ln.chunks[1] ? ln.chunks[1].s : c0 + 2;
    ctx.globalAlpha = alpha * inkIn(t, c0 + 0.2, 0.6); ctx.font = `150px ${KAI}`; ctx.fillStyle = C.white;
    ctx.fillText('一百三十篇', W / 2, 400);
    ctx.globalAlpha = alpha * inkIn(t, c0 + 1.6, 0.6); ctx.font = `80px ${KAI}`; ctx.fillStyle = C.gold;
    ctx.fillText('五十二万六千五百字', W / 2, 590);
    ctx.globalAlpha = alpha * inkIn(t, c1 + 0.6, 0.6); ctx.font = `44px ${KAI}`; ctx.fillStyle = 'rgba(243,235,219,0.8)';
    ctx.fillText('上起黄帝　下至汉武', W / 2, 720);
  } else if (shot.card === 'scroll') {
    drawLetter(t, alpha);
  }
  ctx.restore();
}

// ------------------------------------------------------------------ story scenes
function shotStart(sc, i) {
  const ln = sc.lines[i];
  if (i === 0) return sc.chapter ? ln.start - 0.9 : sc.start;
  return ln.start - 0.4;
}
function drawShotLayer(sc, i, t, alpha) {
  const ln = sc.lines[i], shot = ln.shot;
  if (!shot) return;
  const s0 = shotStart(sc, i), s1 = i + 1 < sc.lines.length ? shotStart(sc, i + 1) + 1.0 : sc.end;
  if (shot.art) {
    const u = ease((t - s0) / (s1 - s0));
    const f = shot.from, to = shot.to;
    drawArt(shot.art, lerp(f[0], to[0], u), lerp(f[1], to[1], u), lerp(f[2], to[2], u), alpha);
  } else card(shot, ln, t, alpha);
}
function drawStory(sc, t) {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const n = sc.lines.length;
  let i = 0; while (i + 1 < n && t >= shotStart(sc, i + 1)) i++;
  const firstStart = shotStart(sc, 0);
  if (t >= firstStart - 0.01) {
    const fadeIn = sc.chapter ? smooth(firstStart, firstStart + 1.0, t) : 1;
    if (i > 0 && t < shotStart(sc, i) + 1.0) {
      drawShotLayer(sc, i - 1, t, fadeIn);
      drawShotLayer(sc, i, t, smooth(shotStart(sc, i), shotStart(sc, i) + 1.0, t));
    } else drawShotLayer(sc, i, t, fadeIn);
    // grade: warm shadows, a lower band for the subtitles
    const g = ctx.createLinearGradient(0, H * 0.62, 0, H);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = g; ctx.fillRect(0, H * 0.62, W, H * 0.38);
    const shot = sc.lines[i].shot;
    if (shot && shot.art) credit(shot.art, smooth(shotStart(sc, i) + 0.6, shotStart(sc, i) + 1.4, t) * fadeIn);
  }
  if (sc.chapter) chapterCard(sc, t, 1 - smooth(firstStart, firstStart + 1.0, t));
  subtitle(t, sc);
}

// ------------------------------------------------------------------ the scroll
// Positions on the scroll are measured in pixels from its right-hand start, growing to the left (u).
// On screen, x = ANCHOR - (u - cam): the column being written sits at x = ANCHOR.
const DY = 78;   // the scroll sits a little below centre, with the translation under it
const ANCHOR = 760, TOP = 104 + DY, CELL = 49, FONT = 44, ROWS = 12, PITCH = 76;
const PAPER_Y0 = 64 + DY, PAPER_Y1 = 708 + DY, PANEL_H = 452, PANEL_Y = 118 + DY;
const PUNCT = '，。、；：！？「」';
const SCROLL = { items: [], events: [], end: 0 };
function layoutScroll() {
  let u = 70;
  SCROLL.items.push({ type: 'title', u0: u, u1: u + 470, t: LETTER_T0 - 6 });
  SCROLL.events.push([LETTER_T0 - 8, u + 235 - ANCHOR + 1000, u + 520]);
  u += 470 + 60;
  let col = null, used = 0;
  const newCol = (t) => { u += col ? PITCH : PITCH * 0.5; col = { type: 'col', u, chars: [], t }; SCROLL.items.push(col); used = 0; };
  for (const sc of LETTER) {
    if (col) u += 46;
    col = null;
    if (sc.chapter) {
      u += 56;
      SCROLL.items.push({ type: 'head', u, sc });
      SCROLL.events.push([sc.start, u - ANCHOR + 840, u + 90]);
      u += 40;
    }
    sc.lines.forEach((ln, li) => {
      if (ln.img) {
        const a = ART[ln.img], pw = clamp(PANEL_H * a.w / a.h, 200, 980);
        u += (col ? PITCH * 0.5 : 0) + 40;
        const p = { type: 'panel', u0: u, u1: u + pw, img: ln.img, t: ln.start - (li > 0 ? 1.9 : 0.6) };
        SCROLL.items.push(p);
        SCROLL.events.push([p.t, (p.u0 + p.u1) / 2 - ANCHOR + 980, p.u1 + 60]);
        u = p.u1 + 10; col = null;
      }
      [...ln.zh].forEach((ch, k) => {
        const punct = PUNCT.includes(ch), h = punct ? 0.5 : 1;
        if (!col || (used + h > ROWS && !(punct && used + h <= ROWS + 0.5))) {
          newCol(ln.ct[k]);
          SCROLL.events.push([ln.ct[k] - 0.4, u, u + 70]);
        }
        col.chars.push({ ch, y: TOP + used * CELL, h, t: ln.ct[k], line: ln, punct });
        used += h;
      });
    });
  }
  u += PITCH * 0.8;
  SCROLL.sealU = u + 40;
  const tEnd = LETTER[LETTER.length - 1].lines.slice(-1)[0].end;
  SCROLL.events.push([tEnd + 0.8, u + 60 - ANCHOR + 900, u + 260]);
  SCROLL.sealT = tEnd + 1.3;
  SCROLL.end = u + 220;
  SCROLL.events.sort((a, b) => a[0] - b[0]);
  // camera and the roll of unread paper: critically damped springs, simulated once at 120 Hz
  const T0 = LETTER_T0 - 12, T1 = LETTER_T1 + 2, dt = 1 / 120;
  SCROLL.T0 = T0; SCROLL.cam = []; SCROLL.roll = [];
  let cam = SCROLL.events[0][1], vc = 0, roll = 70, vr = 0, e = 0, tgtC = cam, tgtR = 70;
  const w = 1.7;
  for (let t = T0, k = 0; t <= T1; t += dt, k++) {
    while (e < SCROLL.events.length && SCROLL.events[e][0] <= t) {
      tgtC = SCROLL.events[e][1];
      // the paper stays open to near the left edge of the frame, and never past the end of the letter
      tgtR = Math.min(SCROLL.end, Math.max(tgtR, SCROLL.events[e][2], tgtC + ANCHOR - 70));
      e++;
    }
    const ac = w * w * (tgtC - cam) - 2 * w * vc; vc += ac * dt; cam += vc * dt;
    const ar = 2.2 * 2.2 * (tgtR - roll) - 2 * 2.2 * vr; vr += ar * dt; roll += vr * dt;
    if (k % 4 === 0) { SCROLL.cam.push(cam); SCROLL.roll.push(roll); }
  }
}
function scrollState(t) {
  const f = clamp((t - SCROLL.T0) * 30, 0, SCROLL.cam.length - 1), i = Math.floor(f), fr = f - i;
  const j = Math.min(i + 1, SCROLL.cam.length - 1);
  return { cam: lerp(SCROLL.cam[i], SCROLL.cam[j], fr), roll: lerp(SCROLL.roll[i], SCROLL.roll[j], fr) };
}
function currentLetterLine(t) {
  let cur = null, sc0 = null;
  for (const sc of LETTER) for (const ln of sc.lines) if (t >= ln.start - 0.3) { cur = ln; sc0 = sc; }
  return [cur, sc0];
}

function drawPanel(p, x0, x1, t) {
  const a = ART[p.img], im = IMG[p.img], pw = x1 - x0;
  const al = inkIn(t, p.t, 0.9);
  const ar = a.w / a.h, need = pw / PANEL_H;
  let sx = 0, sy = 0, sw = a.w, sh = a.h;
  if (ar > need) { sw = a.h * need; sx = (a.w - sw) / 2; } else { sh = a.w / need; sy = (a.h - sh) * 0.35; }
  ctx.save(); ctx.globalAlpha = al;
  ctx.fillStyle = C.silk; ctx.fillRect(x0 - 10, PANEL_Y - 10, pw + 20, PANEL_H + 20);
  ctx.strokeStyle = 'rgba(214,185,127,0.5)'; ctx.lineWidth = 1.5; ctx.strokeRect(x0 - 5, PANEL_Y - 5, pw + 10, PANEL_H + 10);
  ctx.drawImage(im, sx, sy, sw, sh, x0, PANEL_Y, pw, PANEL_H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillStyle = C.brown;
  ctx.font = `21px ${KAI}`; ctx.fillText(a.label, (x0 + x1) / 2, PANEL_Y + PANEL_H + 26, Math.max(pw, 420));
  ctx.font = `15px ${SERIF}`; ctx.fillStyle = 'rgba(107,88,68,0.85)';
  ctx.fillText([a.where, a.credit].filter(Boolean).join(' · '), (x0 + x1) / 2, PANEL_Y + PANEL_H + 56, Math.max(pw, 460));
  ctx.restore();
}

function drawLetter(t, alpha = 1) {
  const { cam, roll } = scrollState(t);
  const X = u => ANCHOR - (u - cam);
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.drawImage(NIGHT, 0, 0);
  // the paper, from its right-hand start to the roll of paper not yet opened
  const xr = Math.min(W + 40, X(0)), xl = Math.max(-40, X(roll));
  if (xr > xl) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
    ctx.fillStyle = C.paper; ctx.fillRect(xl, PAPER_Y0, xr - xl, PAPER_Y1 - PAPER_Y0);
    ctx.restore();
    fillPaper(xl, PAPER_Y0, xr - xl, PAPER_Y1 - PAPER_Y0, cam);
    ctx.fillStyle = C.silk;                    // silk borders top and bottom, with a thin gold rule
    ctx.fillRect(xl, PAPER_Y0, xr - xl, 16); ctx.fillRect(xl, PAPER_Y1 - 16, xr - xl, 16);
    ctx.fillStyle = 'rgba(214,185,127,0.55)';
    ctx.fillRect(xl, PAPER_Y0 + 16, xr - xl, 1.5); ctx.fillRect(xl, PAPER_Y1 - 17.5, xr - xl, 1.5);
  }
  // the wooden rod at the scroll's start, and the roll of unopened paper
  const rod = (x, wid, h0, h1, col) => {
    const g = ctx.createLinearGradient(x - wid / 2, 0, x + wid / 2, 0);
    g.addColorStop(0, '#2a1c12'); g.addColorStop(0.45, col); g.addColorStop(1, '#1c120b');
    ctx.fillStyle = g; ctx.fillRect(x - wid / 2, h0, wid, h1 - h0);
  };
  if (X(0) < W + 60) rod(X(0) + 12, 26, PAPER_Y0 - 22, PAPER_Y1 + 22, '#6b4a2e');
  if (X(roll) > -80) {
    rod(X(roll) - 18, 48, PAPER_Y0 - 4, PAPER_Y1 + 4, '#d8cbb0');
    ctx.fillStyle = C.silk; ctx.fillRect(X(roll) - 42, PAPER_Y0 - 4, 48, 20); ctx.fillRect(X(roll) - 42, PAPER_Y1 - 16, 48, 20);
    if (roll >= SCROLL.end - 5) rod(X(roll) - 44, 26, PAPER_Y0 - 22, PAPER_Y1 + 22, '#6b4a2e');
  }
  ctx.save();
  ctx.beginPath(); ctx.rect(Math.max(0, X(roll) + 6), PAPER_Y0 + 18, Math.max(0, Math.min(W, xr) - Math.max(0, X(roll) + 6)), PAPER_Y1 - PAPER_Y0 - 36); ctx.clip();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const [curLine] = currentLetterLine(t);
  for (const it of SCROLL.items) {
    if (it.type === 'col') {
      const x = X(it.u);
      if (x < -60 || x > W + 60 || t < it.t - 0.1) continue;
      for (const c of it.chars) {
        const dtc = t - c.t;
        if (dtc < -0.04) continue;
        const a = smooth(-0.04, 0.32, dtc);
        const fresh = c.line === curLine ? 1 : 1 - smooth(c.line.end + 0.4, c.line.end + 2.4, t);
        const yc = c.y + c.h * CELL / 2;
        if (c.punct) {
          ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = C.red; ctx.font = `${FONT * 0.78}px ${KAI}`;
          if ('：；「」'.includes(c.ch)) { ctx.translate(x, yc); ctx.rotate(Math.PI / 2); ctx.fillText(c.ch, 0, 0); }
          else ctx.fillText(c.ch, x + FONT * 0.34, yc - FONT * 0.28);
          ctx.restore();
          continue;
        }
        ctx.globalAlpha = a * lerp(0.86, 1, fresh);
        ctx.fillStyle = fresh > 0.5 ? C.ink : C.inkDry;
        if (dtc < 0.9) { ctx.shadowColor = `rgba(30,18,8,${0.45 * (1 - dtc / 0.9)})`; ctx.shadowBlur = 7; }
        const s = 1.05 - 0.05 * a;
        ctx.font = `${FONT * s}px ${KAI}`;
        ctx.fillText(c.ch, x, yc);
        ctx.shadowBlur = 0;
      }
      ctx.globalAlpha = 1;
    } else if (it.type === 'panel') {
      const x0 = X(it.u1), x1 = X(it.u0);
      if (x1 < -20 || x0 > W + 20 || t < it.t - 0.1) continue;
      drawPanel(it, x0, x1, t);
    } else if (it.type === 'head') {
      const x = X(it.u);
      if (x < -100 || x > W + 100 || t < it.sc.start) continue;
      const a = inkIn(t, it.sc.start + 0.3, 0.8);
      seal(x - 28, TOP + 6, 56, 56, it.sc.chapter.num, a, 40);
      vtext(it.sc.chapter.title, x, TOP + 84, 40, 48, C.red, KAI, a);
    } else if (it.type === 'title') {
      const x0 = X(it.u1), x1 = X(it.u0);
      if (x1 < 0 || x0 > W) continue;
      const cx = (x0 + x1) / 2;
      [...'报任安书'].forEach((ch, i) => vtext(ch, cx + 70, 120 + DY + i * 132, 120, 132, C.ink, KAI, 0.92));
      vtext('太史公牛马走司马迁', cx - 70, 160 + DY, 34, 42, C.brown, KAI, 0.9);
      seal(cx - 96, 560 + DY, 52, 52, '司马', 0.9, 22);
    }
  }
  // the writer's seal, stamped when the letter ends
  if (t > SCROLL.sealT - 0.1) {
    const x = X(SCROLL.sealU), k = smooth(SCROLL.sealT - 0.1, SCROLL.sealT + 0.25, t);
    ctx.save(); ctx.translate(x, 520 + DY); ctx.scale(1.25 - 0.25 * k, 1.25 - 0.25 * k);
    seal(-48, -48, 96, 96, '司马迁印', k * 0.95, 38);
    ctx.restore();
  }
  ctx.restore();
  // above the scroll: what is being read; below: the modern translation
  const [ln, sc] = currentLetterLine(t);
  const chap = sc ? [...LETTER].reverse().find(s => s.start <= sc.start && s.chapter) : null;
  if (t > LETTER_T0 - 0.5) {
    ctx.save(); ctx.textBaseline = 'middle'; ctx.globalAlpha = smooth(LETTER_T0 - 0.5, LETTER_T0 + 1, t) * (1 - smooth(LETTER_T1 - 1.5, LETTER_T1 - 0.2, t));
    ctx.font = `24px ${KAI}`; ctx.fillStyle = C.gold; ctx.textAlign = 'left';
    ctx.fillText('司马迁《报任安书》', 64, 36);
    if (chap) { ctx.textAlign = 'right'; ctx.fillText(`${chap.chapter.num} · ${chap.chapter.title}`, W - 64, 36); }
    ctx.restore();
  }
  for (const sc2 of LETTER) {
    if (sc2.chapter && t >= sc2.start && t < sc2.lines[0].start) {
      const a = smooth(sc2.start + 0.2, sc2.start + 0.9, t) * (1 - smooth(sc2.lines[0].start - 0.5, sc2.lines[0].start - 0.1, t));
      ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `48px ${KAI}`; ctx.fillStyle = C.gold;
      ctx.fillText(`第${sc2.chapter.num}部分 · ${sc2.chapter.title}`, W / 2, 880 + DY * 0.55);
      ctx.restore();
    }
  }
  if (ln && ln.tr) {
    const all = LETTER.flatMap(s => s.lines), idx = all.indexOf(ln), next = all[idx + 1];
    let tOut = next ? next.start - 0.3 : ln.end + 2.5;
    const nsc = next && LETTER.find(s2 => s2.lines.includes(next));
    if (nsc && nsc.chapter && nsc.lines[0] === next) tOut = Math.min(tOut, nsc.start + 0.15);   // clear the way for a chapter heading
    const a = smooth(ln.start - 0.3, ln.start + 0.15, t) * (1 - smooth(tOut - 0.25, tOut, t));
    if (a > 0) {
      ctx.save(); ctx.globalAlpha = a * alpha; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      let size = 36; ctx.font = `500 ${size}px ${SERIF}`;
      let lines = wrap(ln.tr, 1480);
      if (lines.length > 4) { size = 32; ctx.font = `500 ${size}px ${SERIF}`; lines = wrap(ln.tr, 1560); }
      const lh = size * 1.6, y0 = 892 + DY * 0.55 - (lines.length - 1) * lh / 2;
      lines.forEach((l, i) => shadowText(l, W / 2, y0 + i * lh, C.white, 8));
      ctx.restore();
    }
  }
  ctx.restore();
}

// ------------------------------------------------------------------ the opening quotation and the end card
function drawQuoteScene(sc, t) {
  const ln = sc.lines[0];
  const a = smooth(sc.start, sc.start + 1.2, t) * (1 - smooth(sc.end - 1.0, sc.end, t));
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = a; inkMist(t); ctx.restore();
  drawQuote(ln.zh, ln.ct, t, 92, C.white, W / 2, H / 2 - 20, a);
}
function drawEnd(sc, t) {
  const ln = sc.lines[0];
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const a = smooth(sc.start, sc.start + 1.2, t) * (1 - smooth(sc.end - 1.6, sc.end, t));
  ctx.save(); ctx.globalAlpha = a; inkMist(t);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.globalAlpha = a * inkIn(t, ln.chunks[0].s, 0.6); ctx.font = `64px ${KAI}`; ctx.fillStyle = C.white;
  ctx.fillText('本视频由 Uio 与 Claude 制作', W / 2, 400);
  ctx.globalAlpha = a * inkIn(t, ln.chunks[1].s, 0.6); ctx.font = `52px ${KAI}`; ctx.fillStyle = C.gold;
  ctx.fillText('感谢观看', W / 2, 500);
  ctx.globalAlpha = a * inkIn(t, ln.end + 0.8, 1.0);
  seal(W / 2 - 34, 580, 68, 68, '报任', 1, 28);
  ctx.font = `24px ${SERIF}`; ctx.fillStyle = 'rgba(236,224,200,0.8)';
  const cc = Object.values(ART).filter(x => x.cc).map(x => `${x.label}：${x.who}`);
  ctx.fillText('原文：《文选》卷四十一 · 图片：Wikimedia Commons（公有领域及自由许可），详见 CREDITS.md', W / 2, 760);
  ctx.font = `20px ${SERIF}`;
  cc.forEach((s, i) => ctx.fillText(s + '（CC 许可）', W / 2, 806 + i * 32));
  ctx.fillText('旁白：微软神经网络语音 · 字体：霞鹜文楷、思源宋体 · 音乐与画面由代码生成', W / 2, 820 + cc.length * 32);
  ctx.restore();
}

// ------------------------------------------------------------------ frame
function renderFrame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.shadowBlur = 0;
  const sc = sceneAt(t);
  if (sc.kind === 'quote') drawQuoteScene(sc, t);
  else if (sc.kind === 'letter') {
    drawLetter(t);
    if (sc === LETTER[LETTER.length - 1]) {             // fade out into the coda
      ctx.fillStyle = `rgba(0,0,0,${smooth(sc.end - 1.2, sc.end, t)})`; ctx.fillRect(0, 0, W, H);
    }
  } else if (sc.kind === 'end') drawEnd(sc, t);
  else drawStory(sc, t);
  const s0 = SCENES.indexOf(sc);   // the film opens from black
  if (s0 === 0) { ctx.fillStyle = `rgba(0,0,0,${1 - smooth(0, 1.5, t)})`; ctx.fillRect(0, 0, W, H); }
}

// ------------------------------------------------------------------ covers
// renderCover('h') draws the 1920x1080 cover, renderCover('v') the 1080x1920 one: Sima Qian's portrait from the
// Palace Museum album, the title written in a vertical column, and the letter's most famous sentence.
function renderCover(o) {
  const w = o === 'h' ? 1920 : 1080, h = o === 'h' ? 1080 : 1920;
  cv.width = w; cv.height = h;
  Object.assign(cv.style, { width: '100vw', height: '100vh', maxWidth: 'none', maxHeight: 'none' });
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  ctx.drawImage(NIGHT, 0, 0, w, h);
  const a = ART.sima_album, im = IMG.sima_album;
  const pw = o === 'h' ? 1250 : w, ph = o === 'h' ? h : 1400;          // the portrait's area
  const cut = 0.08 * a.w;                                             // trim the album's pale mount on the left
  const s = Math.max(pw / (a.w - cut), ph / a.h) * (o === 'h' ? 1.7 : 1.75);
  const fx = (0.30 * a.w - cut) / (a.w - cut), fy = 0.56;                                          // the face, as a fraction of the picture
  const dw = (a.w - cut) * s, dh = a.h * s;
  const x0 = clamp(pw * (o === 'h' ? 0.46 : 0.5) - fx * dw, pw - dw, 0), y0 = clamp(ph * (o === 'h' ? 0.5 : 0.52) - fy * dh, ph - dh, 0);
  const layer = canvas(pw, ph), lg = layer.getContext('2d');       // the portrait, fading out into the dark ground
  lg.drawImage(im, cut, 0, a.w - cut, a.h, x0, y0, dw, dh);
  const g = o === 'h' ? lg.createLinearGradient(pw * 0.45, 0, pw, 0) : lg.createLinearGradient(0, ph * 0.42, 0, ph);
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  lg.globalCompositeOperation = 'destination-in'; lg.fillStyle = g; lg.fillRect(0, 0, pw, ph);
  ctx.drawImage(layer, 0, 0);
  const v = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.4, w / 2, h / 2, Math.max(w, h) * 0.75);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
  const T = o === 'h' ? { x: 1560, y: 120, size: 190, step: 205 } : { x: 860, y: 860, size: 200, step: 215 };
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 24;
  vtext('报任安书', T.x, T.y, T.size, T.step, C.white);
  vtext('西汉　司马迁', T.x - T.size * 0.95, T.y + 30, 46, 56, C.gold);
  ctx.restore();
  seal(T.x - T.size * 0.95 - 30, T.y + 30 + 6 * 56 + 30, 60, 150, '太史公', 1, 42);
  const q = ['人固有一死，', '死或重于泰山，', '或轻于鸿毛。'];
  const qx = o === 'h' ? 1250 : 430, qy = o === 'h' ? 260 : 1260;
  q.forEach((col, i) => vtext(col.replace(/[，。]/g, ''), qx - i * 58, qy, 40, 48, 'rgba(236,224,200,0.85)'));
}
window.renderCover = renderCover;

// ------------------------------------------------------------------ start-up and live preview
window.DURATION = TL.duration;
window.renderFrame = renderFrame;
(async () => {
  layoutScroll();
  const kaiText = new Set(), serifText = new Set();
  for (const sc of SCENES) for (const ln of sc.lines) {
    for (const ch of ln.zh) (sc.kind === 'story' ? serifText : kaiText).add(ch);
    for (const ch of (ln.tr || '')) serifText.add(ch);
    if (ln.shot && ln.shot.text) for (const ch of ln.shot.text + ln.shot.src) kaiText.add(ch);
    if (sc.chapter) for (const ch of sc.chapter.title + sc.chapter.num) kaiText.add(ch);
  }
  for (const a of Object.values(ART)) for (const ch of a.label + a.where + a.credit + a.who) { kaiText.add(ch); serifText.add(ch); }
  for (const ch of '报任安书〔〕汉司马迁太史公牛马走一百三十篇五十二万六千五百字上起黄帝下至武本视频由与制作感谢观看第部分原文选卷四十图片公有领域及自由许可详见旁白微软神经网络语音字体霞鹜楷思源宋乐画面代码生成印·：（）《》—') { kaiText.add(ch); serifText.add(ch); }
  await Promise.all([
    document.fonts.load(`44px 'LXGW WenKai'`, [...kaiText].join('')),
    document.fonts.load(`500 36px 'Noto Serif SC'`, [...serifText].join('')),
    loadArt(),
  ]);
  await document.fonts.ready;
  renderFrame(0);
  window.READY = true;
  if (new URLSearchParams(location.search).get('render')) return;
  // live preview with sound: open through a local web server; ?t=600 starts at 10:00; arrow keys skip 10 s
  const audio = new Audio('../build/preview_mix.m4a');
  const q = parseFloat(new URLSearchParams(location.search).get('t') || '0');
  audio.currentTime = q;
  const ctl = document.getElementById('controls');
  document.addEventListener('keydown', e => {
    if (e.key === ' ') { audio.paused ? audio.play() : audio.pause(); }
    if (e.key === 'ArrowRight') audio.currentTime += 10;
    if (e.key === 'ArrowLeft') audio.currentTime -= 10;
  });
  cv.addEventListener('click', () => audio.paused ? audio.play() : audio.pause());
  const loop = () => { renderFrame(audio.currentTime); ctl.textContent = `${audio.currentTime.toFixed(1)} s · space / click: play · arrows: ±10 s`; requestAnimationFrame(loop); };
  loop();
})();
