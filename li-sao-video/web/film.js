// 离骚 — the film: which scene is painted when, the poem written column by column as it is read, the modern
// rendering and the subtitles, the chapter cards, the typographic cards, the covers. window.renderFrame(t) draws
// the frame at t seconds; window.READY turns true once the pictures and fonts are loaded.
'use strict';
const SCENES = TL.scenes;
const OFF = canvas(W, H), og = OFF.getContext('2d');
const CARD = canvas(W, H), cg = CARD.getContext('2d');
const XF = 1.1;                                         // crossfade between scenes, seconds

// ------------------------------------------------------------------ the visual track: one segment per "look"
const SEGS = [];
for (const sc of SCENES) {
  if (sc.kind === 'card') { SEGS.push({ t0: sc.start, look: { p: 'title' }, sc }); continue; }
  sc.lines.forEach((ln, i) => {
    if (!ln.look) return;
    let t0 = ln.start - 0.8;
    if (i === 0) t0 = sc.kind === 'quote' ? sc.start : ln.start - 1.5;
    SEGS.push({ t0, look: ln.look, line: ln, sc });
  });
}
SEGS.sort((a, b) => a.t0 - b.t0);
SEGS.forEach((s, i) => { s.dur = (i + 1 < SEGS.length ? SEGS[i + 1].t0 : TL.duration) - s.t0; s.i = i; });
function segAt(t) { let lo = 0, hi = SEGS.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (SEGS[m].t0 <= t) lo = m; else hi = m - 1; } return SEGS[lo]; }
function paintSeg(g, seg, t) {
  const p = seg.look.p, u = t - seg.t0;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.shadowBlur = 0; g.filter = 'none';
  (PAINT[p] || PAINT.clouds)(g, u, seg.look, t, seg);
  g.restore();
}
const toneOf = seg => ((TONE[seg.look.p] || (() => 'dark'))(seg.look) === 'dark' ? 1 : 0);
function darkness(t) {                                  // 1 on lacquer and night, 0 on light silk, blended through fades
  const s = segAt(t), d = toneOf(s);
  if (s.i > 0 && t - s.t0 < XF) return lerp(toneOf(SEGS[s.i - 1]), d, ease((t - s.t0) / XF));
  return d;
}

// ------------------------------------------------------------------ cards drawn by the "card" painter
function lineChars(ln) { return [...ln.zh].map((ch, i) => ({ ch, t: ln.ct ? ln.ct[i] : ln.start })); }
const PUNCT = /[，。、；：！？“”《》—…\s|]/;
function writeColumn(g, cells, x, y, size, step, col, t, glow = 'rgba(0,0,0,0.7)', special = null) {
  g.save(); g.font = `500 ${size}px ${KAI}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  cells.forEach((c, i) => {
    const a = smooth(c.t - 0.08, c.t + 0.42, t); if (a <= 0) return;
    const yy = y + i * step + size / 2, sc = 1 + (1 - a) * 0.18;
    g.globalAlpha = a; g.shadowColor = glow; g.shadowBlur = 14 + (1 - a) * 20;
    g.fillStyle = special && special(c.ch) ? special(c.ch) : col;
    g.save(); g.translate(x, yy); g.scale(sc, sc); g.fillText(c.ch, 0, 0); g.restore();
  });
  g.restore();
}
function splitCols(cells) {                             // break a line into columns at its punctuation
  const cols = []; let cur = [];
  for (const c of cells) { if (PUNCT.test(c.ch)) { if (cur.length) cols.push(cur); cur = []; } else cur.push(c); }
  if (cur.length) cols.push(cur);
  return cols;
}
function chunkTimes(ln) { return ln.chunks.map(c => c.s + 0.1); }

PAINT.card = (g, u, P, t, seg) => {
  const ln = seg.line, k = P.card;
  g.drawImage(LACQUER, 0, 0);
  cloudLayer(g, u, 201, 6, 0.9, 10, 0.22);
  const ct = chunkTimes(ln);
  if (k === 'xi') {
    const a0 = smooth(ct[0], ct[0] + 0.8, t) * (1 - smooth(ct[2] - 0.2, ct[2] + 0.6, t));
    g.save(); g.globalAlpha = a0; g.font = `500 190px ${KAI}`; g.fillStyle = C.goldHi; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 30; g.fillText('楚辞', W * 0.4, H * 0.45); g.restore();
    const four = ['书楚语', '作楚声', '纪楚地', '名楚物'], d = (ct[2] - ct[1]) / 4;
    four.forEach((s, i) => {
      const cells = [...s].map((ch, j) => ({ ch, t: ct[1] + 0.9 + i * d * 0.8 + j * 0.18 }));
      writeColumn(g, cells, 1640 - i * 110, 300, 72, 84, C.goldHi, t);
    });
    const r = smooth(ct[2] + 1.6, ct[2] + 3.2, t);       // 兮, brushed in from the top
    if (r > 0) {
      g.save(); g.beginPath(); g.rect(0, 0, W, 120 + r * 800); g.clip();
      g.font = `620px ${BRUSH}`; g.fillStyle = C.redHi; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.shadowColor = 'rgba(212,72,44,0.5)'; g.shadowBlur = 40; g.fillText('兮', W * 0.4, H * 0.5); g.restore();
    }
  } else if (k === 'sima' || k === 'wangyi') {
    const cells = lineChars(ln);
    const head = k === 'sima' ? cells.slice([...ln.zh].indexOf('“')) : cells;
    let cols = splitCols(head);
    const size = k === 'sima' ? 62 : 60, step = size * 1.16, gap = k === 'sima' ? 118 : 128;
    const x0 = W / 2 + (cols.length - 1) * gap / 2;
    if (k === 'wangyi') {                               // six pairs: an image and what it stands for, in one column each
      const pairs = []; for (let i = 0; i < cols.length; i += 2) pairs.push([cols[i], cols[i + 1] || []]);
      const px0 = W / 2 + (pairs.length - 1) * 150 / 2;
      pairs.forEach(([a, b], i) => {
        writeColumn(g, a, px0 - i * 150, 170, 66, 78, C.goldHi, t);
        g.save(); g.globalAlpha = smooth(b.length ? b[0].t - 0.2 : 1e9, (b.length ? b[0].t : 1e9) + 0.3, t);
        g.fillStyle = C.red; g.fillRect(px0 - i * 150 - 3, 170 + 4 * 78 + 10, 6, 26); g.restore();
        writeColumn(g, b, px0 - i * 150, 170 + 4 * 78 + 56, 52, 62, C.cream, t);
      });
      g.save(); g.globalAlpha = smooth(ln.start, ln.start + 1, t) * 0.85; vtext(g, '王逸楚辞章句', 260, 560, 34, 40, C.goldHi); g.restore();
      seal(g, 236, 500, 50, 50, '注', 30, smooth(ln.start, ln.start + 1, t));
    } else {
      cols.forEach((c, i) => writeColumn(g, c, x0 - i * gap, 220, size, step, C.goldHi, t));
      g.save(); g.globalAlpha = smooth(ln.start, ln.start + 1, t) * 0.9;
      vtext(g, '司马迁', 300, 640, 40, 48, C.goldHi); g.restore();
      seal(g, 276, 520, 50, 100, '史记', 30, smooth(ln.start, ln.start + 1, t));
    }
  } else if (k === 'meaning') {
    const a = smooth(ln.start, ln.start + 1, t);
    g.save(); g.globalAlpha = a; g.font = `200px ${BRUSH}`; g.fillStyle = C.goldHi; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 30; g.fillText('离骚', W / 2, 190); g.restore();
    const panels = [['司马迁', ['离骚者', '犹离忧也']], ['班固', ['离犹遭也', '骚忧也']], ['王逸', ['离别也', '骚愁也']]];
    panels.forEach(([who, cols], i) => {
      const tt = ct[i + 1], x = W / 2 + (1 - i) * 470, pa = smooth(tt - 0.2, tt + 0.6, t);
      seal(g, x - 40, 360, 80, 80 * Math.max(1, who.length) * 0.62 + 30, who, 34, pa);
      cols.forEach((c, j) => writeColumn(g, [...c].map((ch, m) => ({ ch, t: tt + 0.6 + j * 0.9 + m * 0.15 })), x + 30 - j * 92 - 110, 360, 64, 74, C.goldHi, t));
    });
  } else if (k === 'numbers') {
    const a = smooth(ct[0], ct[0] + 0.8, t), b = smooth(ct[1], ct[1] + 0.8, t);
    g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 24;
    g.globalAlpha = a; g.font = `500 112px ${KAI}`; g.fillStyle = C.goldHi; g.fillText('二千四百八十六字', W / 2, 410);
    g.font = `500 44px ${KAI}`; g.fillStyle = C.cream; g.fillText('一百八十八行 · 据洪兴祖《楚辞补注》', W / 2, 520);
    g.globalAlpha = b; g.font = `500 64px ${KAI}`; g.fillStyle = C.redHi; g.fillText('中国古代最长的抒情诗', W / 2, 660);
    g.restore();
  } else if (k === 'end') {
    const a = smooth(ln.start - 0.3, ln.start + 1.0, t);
    g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 20;
    g.font = `500 56px ${KAI}`; g.fillStyle = C.cream; g.fillText('本视频由 Uio 与 Claude 制作', W / 2, 330);
    g.globalAlpha = smooth(ct[1] - 0.2, ct[1] + 0.8, t); g.font = `150px ${BRUSH}`; g.fillStyle = C.goldHi; g.fillText('感谢观看', W / 2, 500);
    g.globalAlpha = smooth(ln.end, ln.end + 1.2, t) * 0.85; g.font = `500 25px ${SERIF}`; g.fillStyle = C.cream; g.shadowBlur = 6;
    g.fillText('原文：洪兴祖《楚辞补注》卷第一　·　白话译文、旁白与章题为本片所写', W / 2, 700);
    g.fillText('图片：Wikimedia Commons（公有领域及 CC0），详见 CREDITS.md　·　其余画面与音乐均由代码绘制、合成', W / 2, 746);
    g.fillText('旁白：微软神经网络语音（云健）　·　字体：霞鹜文楷 GB、思源宋体、志莽行书', W / 2, 792);
    g.restore();
    seal(g, W / 2 - 40, 860, 80, 80, '离骚', 30, smooth(ln.end + 1, ln.end + 2, t));
  }
};
TONE.card = () => 'dark';

// The film's title, drawn as the "title" painter during the card scene.
PAINT.title = (g, u) => {
  PAINT.clouds(g, u);
  const r = smooth(0.6, 2.6, u);
  g.save(); g.beginPath(); g.rect(0, 0, W, 120 + r * 760); g.clip();
  g.font = `330px ${BRUSH}`; g.fillStyle = C.goldHi; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 40;
  g.fillText('离', W / 2 + 40, 330); g.fillText('骚', W / 2 + 40, 680);
  g.restore();
  const a = smooth(2.4, 3.6, u);
  g.save(); g.globalAlpha = a; vtext(g, '屈原', W / 2 - 210, 380, 60, 72, C.cream); g.restore();
  seal(g, W / 2 - 240, 560, 60, 60, '楚辞', 24, a);
  g.save(); g.globalAlpha = smooth(3.2, 4.4, u) * 0.9; g.font = `500 36px ${KAI}`; g.fillStyle = C.cream; g.textAlign = 'center';
  g.fillText('导读　·　全文诵读', W / 2 + 40, 960); g.restore();
};
TONE.title = () => 'dark';

// ------------------------------------------------------------------ chapter cards
function chapterCard(g, sc, t) {
  const first = sc.lines[0].start, u = t - sc.start;
  PAINT.clouds(g, u + sc.start * 0.1);
  const poem = sc.kind === 'poem', title = sc.chapter.title;
  const r = smooth(0.3, 1.5, u);
  g.save(); g.beginPath(); g.rect(0, 0, W, 140 + r * 820); g.clip();
  const size = title.length <= 2 ? 230 : title.length <= 4 ? 170 : 150;
  const step = size * 1.02, top = H / 2 - title.length * step / 2;
  vtext(g, title, W / 2 + 60, top, size, step, C.goldHi, BRUSH, 400);
  g.restore();
  const a = smooth(0.9, 1.8, u);
  if (sc.chapter.num) seal(g, W / 2 - size * 0.62 - 30, H / 2 - 90, 74, sc.chapter.num.length > 1 ? 130 : 74, sc.chapter.num, 46, a);
  g.save(); g.globalAlpha = a * 0.85; vtext(g, poem ? '离骚全文' : '导读', W / 2 - size * 0.62 + 7, H / 2 + 70, 34, 40, C.cream); g.restore();
}

// ------------------------------------------------------------------ the poem, written in columns as it is read
const POEM_GROUPS = [];                                 // groups of two couplets, laid out once
for (const sc of SCENES) {
  if (sc.kind !== 'poem') continue;
  for (let i = 0; i < sc.lines.length; i += 2) {
    const lines = sc.lines.slice(i, i + 2), cols = [];
    let x = 1792;
    lines.forEach((ln, j) => {
      const cs = splitCols(lineChars(ln));
      cs.forEach((c, m) => { cols.push({ x, cells: c }); x -= 88; });
      x -= 34;
    });
    const next = sc.lines[i + 2];
    POEM_GROUPS.push({ sc, lines, cols, t0: lines[0].start - 0.4, t1: next ? next.start - 0.2 : sc.end - 0.4 });
  }
}
function drawPoem(g, t) {
  const d = darkness(t);
  const ink = mix('#1b130d', '#f0d595', d), xiCol = mix('#a82a18', '#e0563a', d), glow = d > 0.5 ? 'rgba(0,0,0,0.85)' : 'rgba(250,240,215,0.9)';
  for (const gr of POEM_GROUPS) {
    if (t < gr.t0 - 0.5 || t > gr.t1) continue;
    const out = smooth(gr.t1 - 0.75, gr.t1, t), a = 1 - out;     // gone before the next quatrain is written
    if (a <= 0) continue;
    // a soft wash behind the columns, lacquer-dark or silk-light
    const left = gr.cols[gr.cols.length - 1].x - 90;
    const wa = smooth(gr.t0 - 0.5, gr.t0 + 0.3, t) * a;
    const wash = g.createLinearGradient(left - 160, 0, W, 0);
    wash.addColorStop(0, d > 0.5 ? 'rgba(10,5,4,0)' : 'rgba(236,224,196,0)');
    wash.addColorStop(0.35, d > 0.5 ? `rgba(10,5,4,${0.55 * wa})` : `rgba(236,224,196,${0.62 * wa})`);
    wash.addColorStop(1, d > 0.5 ? `rgba(10,5,4,${0.62 * wa})` : `rgba(236,224,196,${0.7 * wa})`);
    g.fillStyle = wash; g.fillRect(left - 160, 0, W - left + 160, H);
    g.save(); g.globalAlpha = a; g.translate(-out * 40, 0);
    for (const c of gr.cols) writeColumn(g, c.cells, c.x, 128, 62, 72, ink, t, glow, ch => ch === '兮' ? xiCol : null);
    g.restore();
  }
}

// ------------------------------------------------------------------ subtitles and the modern rendering
function bottomShade(g, a) {
  if (a <= 0) return;
  const gr = g.createLinearGradient(0, H - 230, 0, H);
  gr.addColorStop(0, 'rgba(8,5,4,0)'); gr.addColorStop(1, `rgba(8,5,4,${0.6 * a})`);
  g.fillStyle = gr; g.fillRect(0, H - 230, W, 230);
}
function caption(g, text, a, col, size = 34) {
  if (a <= 0 || !text) return;
  g.save(); g.globalAlpha = a; g.font = `500 ${size}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  let s = size; while (g.measureText(text).width > 1640 && s > 26) { s -= 1; g.font = `500 ${s}px ${SERIF}`; }
  g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 10; g.shadowOffsetY = 2;
  g.fillStyle = col; g.fillText(text, W / 2, H - 62);
  g.restore();
}
function drawCaptions(g, sc, t) {
  if (sc.kind === 'story') {
    for (const ln of sc.lines) {
      if (ln.nosub) continue;
      for (const c of ln.chunks) {
        if (t < c.s - 0.3 || t > c.e + 0.3) continue;
        const a = smooth(c.s - 0.05, c.s + 0.25, t) * (1 - smooth(c.e - 0.05, c.e + 0.25, t));
        bottomShade(g, a); caption(g, c.text.replace(/[，。；：]$/, ''), a, '#f4ecdc');
      }
    }
  } else if (sc.kind === 'poem') {
    sc.lines.forEach((ln, i) => {
      const nx = sc.lines[i + 1], end = nx ? nx.start - 0.3 : sc.end - 0.9;
      if (t < ln.start - 0.4 || t > end + 0.4) return;
      const a = smooth(ln.start - 0.25, ln.start + 0.15, t) * (1 - smooth(end - 0.1, end + 0.3, t));
      bottomShade(g, a); caption(g, ln.tr, a, '#ecd49a', 33);
    });
  }
}
function chapterLabel(g, sc, t) {
  if (!sc.chapter || !sc.lines.length) return;
  const a = smooth(sc.lines[0].start - 0.3, sc.lines[0].start + 0.8, t) * (1 - smooth(sc.end - 1.2, sc.end - 0.3, t));
  if (a <= 0) return;
  const d = darkness(t);
  g.save(); g.globalAlpha = a * 0.8; g.font = `500 28px ${KAI}`; g.textAlign = 'right'; g.textBaseline = 'alphabetic';
  g.fillStyle = mix('#3a2818', '#e8d3a0', d); g.shadowColor = d > 0.5 ? 'rgba(0,0,0,0.8)' : 'rgba(250,240,215,0.8)'; g.shadowBlur = 8;
  const head = sc.kind === 'poem' ? '离骚' : '导读';
  g.fillText(`${head}　${sc.chapter.num ? sc.chapter.num + '　' : ''}${sc.chapter.title}`, W - 64, 72);
  g.restore();
}

// ------------------------------------------------------------------ the two quotations: opening and coda
function drawQuote(g, sc, t) {
  const ln = sc.lines[0], cols = splitCols(lineChars(ln));
  const size = 84, step = 96, gap = 150, x0 = W / 2 + (cols.length - 1) * gap / 2;
  const out = 1 - smooth(sc.end - 1.4, sc.end - 0.2, t);
  g.save(); g.globalAlpha = out;
  const wash = g.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 700); wash.addColorStop(0, 'rgba(8,4,4,0.55)'); wash.addColorStop(1, 'rgba(8,4,4,0)');
  g.fillStyle = wash; g.fillRect(0, 0, W, H);
  cols.forEach((c, i) => writeColumn(g, c, x0 - i * gap, H / 2 - c.length * step / 2, size, step, '#f2d79c', t, 'rgba(0,0,0,0.9)', ch => ch === '兮' ? '#e0563a' : null));
  g.restore();
}

// ------------------------------------------------------------------ frame
function sceneAt(t) { return SCENES.find(s => t < s.end) || SCENES[SCENES.length - 1]; }
function renderFrame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.shadowBlur = 0;
  const seg = segAt(t);
  if (seg.i > 0 && t - seg.t0 < XF) {
    paintSeg(ctx, SEGS[seg.i - 1], t);
    paintSeg(og, seg, t);
    ctx.globalAlpha = ease((t - seg.t0) / XF); ctx.drawImage(OFF, 0, 0); ctx.globalAlpha = 1;
  } else paintSeg(ctx, seg, t);
  const sc = sceneAt(t);
  if (sc.kind === 'poem') drawPoem(ctx, t);
  if (sc.kind === 'quote') drawQuote(ctx, sc, t);
  drawCaptions(ctx, sc, t);
  chapterLabel(ctx, sc, t);
  if (sc.chapter && sc.lines.length) {                    // the chapter card, over everything, fading in and out
    const first = sc.lines[0].start;
    const a = smooth(sc.start - 0.1, sc.start + 0.7, t) * (1 - smooth(first - 1.5, first - 0.4, t));
    if (a > 0) { cg.setTransform(1, 0, 0, 1, 0, 0); cg.globalAlpha = 1; chapterCard(cg, sc, t); ctx.globalAlpha = a; ctx.drawImage(CARD, 0, 0); ctx.globalAlpha = 1; }
  }
  if (t < 1.6) { ctx.fillStyle = `rgba(0,0,0,${1 - smooth(0, 1.6, t)})`; ctx.fillRect(0, 0, W, H); }
  if (t > TL.duration - 3) { ctx.fillStyle = `rgba(0,0,0,${smooth(TL.duration - 3, TL.duration - 0.3, t)})`; ctx.fillRect(0, 0, W, H); }
}

// ------------------------------------------------------------------ covers
// The poet on his jade dragon crossing the night sky of the 28 mansions, the title brushed in a column.
function renderCover(o) {
  const w = o === 'h' ? 1920 : 1080, h = o === 'h' ? 1080 : 1920;
  cv.width = w; cv.height = h;
  Object.assign(cv.style, { width: '100vw', height: '100vh', maxWidth: 'none', maxHeight: 'none' });
  const g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#06070f'); sky.addColorStop(0.55, '#1c1630'); sky.addColorStop(0.85, '#6a2a1c'); sky.addColorStop(1, '#2a0d08');
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  for (let oy = 0; oy < h; oy += H) { g.save(); g.translate(0, oy); g.globalAlpha = 0.7; g.drawImage(MILKY, 0, 0); g.globalAlpha = 1; starField(g, 3.7, 0.9, 0); g.restore(); }
  if (o === 'h') mansionRing(g, 1380, 470, 430, 0.3, 0.55, 2.0);
  else mansionRing(g, 540, 1170, 400, 0.3, 0.55, 2.0);
  g.save(); if (o === 'v') { g.translate(0, 1080); } else g.translate(0, 330);
  cloudLayer(g, 20, 301, 10, 1.1, 0, 0.75, [380, o === 'h' ? 760 : 900]);
  g.restore();
  const dx = o === 'h' ? 1700 : 1010, dy = o === 'h' ? 540 : 1260;
  const spine = []; for (let i = 0; i < 80; i++) { const s = i / 79; spine.push([dx - s * (o === 'h' ? 1050 : 900), dy + Math.sin(1.2 - s * 7) * 70 * (0.3 + s) - s * (o === 'h' ? 140 : 300)]); }
  drawDragon(g, spine, o === 'h' ? 40 : 36, '#e6f1ea', C.gold, 1.2, C.ink);
  drawPhoenix(g, o === 'h' ? 1150 : 760, o === 'h' ? 260 : 1000, o === 'h' ? 0.8 : 0.7, 1.5, -1);
  g.save(); g.translate(0, o === 'h' ? 470 : 1420); cloudLayer(g, 33, 302, 7, 1.4, 0, 0.95, [200, 500]); g.restore();
  const vg = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
  const T = o === 'h' ? { x: 290, y: 110, s: 300 } : { x: 800, y: 150, s: 310 };
  const Q = o === 'h' ? { x: 540, y: 140 } : { x: 450, y: 200 };      // the quotation, read right to left
  g.save(); g.shadowColor = 'rgba(0,0,0,0.85)'; g.shadowBlur = 40;
  vtext(g, '离骚', T.x, T.y, T.s, T.s * 1.05, C.goldHi, BRUSH, 400); g.restore();
  g.save(); g.shadowColor = 'rgba(0,0,0,0.8)'; g.shadowBlur = 16;
  const A = o === 'h' ? T.x - T.s * 0.72 : T.x - T.s * 0.7;
  vtext(g, '屈原', A, T.y + 40, 64, 76, C.cream);
  vtext(g, '路曼曼其修远兮', Q.x, Q.y, 40, 48, 'rgba(240,226,190,0.9)');
  vtext(g, '吾将上下而求索', Q.x - 58, Q.y, 40, 48, 'rgba(240,226,190,0.9)');
  g.restore();
  seal(g, A - 32, T.y + 40 + 2 * 76 + 24, 64, 64, '楚辞', 26);
  g.save(); g.shadowColor = 'rgba(0,0,0,0.8)'; g.shadowBlur = 12; g.font = `500 ${o === 'h' ? 38 : 44}px ${KAI}`; g.fillStyle = C.cream; g.textAlign = 'center';
  g.fillText('导读 · 全文诵读', o === 'h' ? T.x : w / 2, o === 'h' ? 1010 : 1830); g.restore();
}
window.renderCover = renderCover;

// ------------------------------------------------------------------ start-up and live preview
window.DURATION = TL.duration;
window.renderFrame = renderFrame;
(async () => {
  const kai = new Set(), serif = new Set(), brush = new Set();
  const add = (set, s) => { for (const ch of s || '') set.add(ch); };
  for (const sc of SCENES) {
    if (sc.chapter) { add(brush, sc.chapter.title); add(kai, sc.chapter.num + sc.chapter.title); }
    for (const ln of sc.lines) { add(kai, ln.zh); add(serif, ln.zh); add(serif, ln.tr); if (ln.look) add(kai, ln.look.glyph); }
  }
  for (const a of Object.values(ART)) { add(kai, a.label); add(serif, a.where + a.credit); }
  add(kai, MANSIONS + Object.values(PLANT_NAMES).join('') + '楚秦齐韩魏赵燕长江汉水湘沅黄河渭郢咸阳临淄武关汨罗沙洛商於六百里前二二三方圜导读离骚全文屈原楚辞书语作声纪地名物犹忧也者遭别愁班固王逸司马迁史记注章句二千四百八十六字一百八十八行据洪兴祖补注中国古代最长的抒情诗本视频由与制作路曼其修远兮吾将上下而求索·　');
  add(brush, '离骚兮感谢观看'); add(serif, '原文：洪兴祖《楚辞补注》卷第一·白话译文、旁白与章题为本片所写图片Wikimedia Commons（公有领域及 CC0），详见 CREDITS.md其余画面与音乐均由代码绘制合成旁白：微软神经网络语音（云健）字体：霞鹜文楷 GB思源宋体志莽行书');
  await Promise.all([
    document.fonts.load(`500 60px 'LXGW WenKai GB Medium'`, [...kai].join('')),
    document.fonts.load(`500 34px 'Noto Serif SC'`, [...serif].join('')),
    document.fonts.load(`400 100px 'Zhi Mang Xing'`, [...brush].join('')),
    loadArt(),
  ]);
  await document.fonts.ready;
  renderFrame(0);
  window.READY = true;
  if (new URLSearchParams(location.search).get('render')) return;
  const audio = new Audio('../build/preview_mix.m4a');
  audio.currentTime = parseFloat(new URLSearchParams(location.search).get('t') || '0');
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
