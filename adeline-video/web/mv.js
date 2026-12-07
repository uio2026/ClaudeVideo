/* The film: Julie Manet grows up through her mother's paintings, cut and moved to the recording.
   One shot per slot of TIMELINE (film order = catalog order); slow cross-dissolves centred on the slot boundaries,
   which lie on beats; one continuous camera move per painting whose travel and easing follow the phrase's loudness;
   the title over the opening portrait of Berthe Morisot, a year-and-age caption on every painting of Julie,
   a one-line epilogue over the last painting as the music fades, and the end card as the last note dies away. */
'use strict';
(function () {
  const TL = TIMELINE, SL = TL.slots, N = SL.length, BEATS = TL.beats;
  const OPEN = TL.opening, FADE = TL.fade, END = TL.end_note;
  const XF_SOFT = 2.5, XF = 1.8, XF_END = 1.0;      // dissolves: opening and fade / body / into the end card
  const CARD = END - 2.0;                            // the end card comes in during the last note's decay, to be read for 5 s
  const BORN = 1879;                                  // Julie was born in November 1878: a painting of year Y shows her at Y - 1879
  const EPI = Math.max(FADE[0], SL[N - 1].t0);        // the epilogue sits over the last painting, never over the one before it

  // ---------------------------------------------------------------- beats
  const beatIdx = t => { let k = 0; for (let i = 1; i < BEATS.length; i++) if (Math.abs(BEATS[i] - t) < Math.abs(BEATS[k] - t)) k = i; return k; };
  const SPB = 60 / TL.bpm;
  const beat = i => i < 0 ? BEATS[0] + i * SPB : i < BEATS.length ? BEATS[i] : BEATS[BEATS.length - 1] + (i - BEATS.length + 1) * SPB;
  const snap = t => BEATS[beatIdx(t)];

  // ---------------------------------------------------------------- loudness of each slot (power mean of the 0.1 s envelope)
  const slotDb = SL.map(s => {
    let p = 0, n = 0;
    for (let i = Math.floor(s.t0 * 10); i < Math.min(TL.loud.length, Math.ceil(s.t1 * 10)); i++) {
      const d = TL.loud[i]; if (d > -60) { p += Math.pow(10, d / 10); n++; }
    }
    return n ? 10 * Math.log10(p / n) : -60;
  });
  const dbLo = Math.min(...slotDb), dbHi = Math.max(...slotDb);
  const slotQ = slotDb.map(d => dbHi - dbLo > 0.1 ? (d - dbLo) / (dbHi - dbLo) : 0.5);   // 0 = the quietest phrase, 1 = the fullest

  // ---------------------------------------------------------------- camera: from move.from to move.to, paced by the phrase
  // Quiet phrases travel the last 80 % of the move with calm ends; full ones travel all of it, more evenly, so the
  // camera is still drifting through the dissolves. Unhurried: a push never averages more than ZOOM_RATE in log-zoom
  // per second (a short slot with a deep push starts closer in). The camera always comes to rest on move.to, and its
  // zoom stays between move.from.z and move.to.z, both of which tools/check_art.py holds within the 1.5x guard.
  const ZOOM_RATE = 0.05;
  function camKeys(m, va, vb, q) {
    const a = m.from, b = m.to, lz = Math.log, depth = Math.abs(lz(b.z / a.z));
    const f = Math.min(0.8 + 0.2 * q, depth > 1e-6 ? ZOOM_RATE * (vb - va) / depth : 1), k = 0.72 - 0.27 * q;
    const s0 = 1 - f;
    const at = p => {
      const s = lerp(s0, 1, p);
      return { u: lerp(a.u, b.u, s), v: lerp(a.v, b.v, s), z: Math.exp(lerp(lz(a.z), lz(b.z), s)), lin: true };
    };
    const keys = [], n = 60;
    for (let j = 0; j <= n; j++) { const x = j / n; keys.push([lerp(va, vb, x), at(lerp(x, s5(x), k))]); }
    return keys;
  }

  // ---------------------------------------------------------------- caption, bottom left (house style: gold rule, dark wash)
  // three short lines, a museum label in miniature: year and age; the painter and the title; the same in Chinese
  const CAP = {
    year: { size: 34, italic: true, weight: 500, color: C.goldL },
    en: { size: 34, italic: true, weight: 400, color: C.ivory },
    zh: { size: 24, font: F.zhKai, color: C.goldL },
    by: { size: 14, font: F.sans, weight: 400, color: 'rgba(247,240,226,0.8)', ls: 0.3 },
    title: { size: 17, italic: true, weight: 500, color: 'rgba(247,240,226,0.9)' },
    byZh: { size: 14, font: F.zhSans, weight: 400, color: 'rgba(236,213,156,0.8)', ls: 0.5 },
  };
  const SH = { shadow: 'rgba(0,0,0,0.85)', shadowBlur: 10, base: 'alphabetic', align: 'left' };
  const CAP_Y = [958, 988, 1012];
  function caption(ctx, lines, a) {
    if (a <= 0.003) return;
    const k = eout(a), dx = -14 * (1 - k), x = 64;
    const w = Math.max(...lines.map(l => l.reduce((s, [str, o]) => s + measure(ctx, str, o), 0))) + 40;
    ctx.save(); ctx.globalAlpha *= a;
    const g = ctx.createLinearGradient(x, 0, x + w + 50, 0);
    g.addColorStop(0, 'rgba(14,10,7,0.6)'); g.addColorStop(0.75, 'rgba(14,10,7,0.34)'); g.addColorStop(1, 'rgba(14,10,7,0)');
    ctx.fillStyle = g; ctx.fillRect(x + dx, CAP_Y[0] - 44, w + 50, CAP_Y[2] - CAP_Y[0] + 58);
    ctx.fillStyle = C.gold; ctx.fillRect(x + dx, CAP_Y[0] - 40, 2, (CAP_Y[2] - CAP_Y[0] + 50) * k);
    lines.forEach((line, i) => {
      let cx = x + 20 + dx;
      for (const [str, o] of line) { text(ctx, str, cx, CAP_Y[i], { ...o, ...SH }); cx += measure(ctx, str, o); }
    });
    ctx.restore();
  }
  const ZH_SITTER = { 'Berthe Morisot': '贝尔特·莫里索', 'Julie Manet': '朱莉·马奈' };
  function captionLines(id) {
    const A = ART[id], L = A.label;
    const by = [[`${L.artist.en}, `, CAP.by], [L.title.en, CAP.title]];
    const byZh = [[`${L.artist.zh}《${L.title.zh}》`, CAP.byZh]];
    if (!A.julie)    // the opening portrait: who she is
      return [[[String(A.year), CAP.year], [` · ${A.sitter} · `, CAP.en], [ZH_SITTER[A.sitter] || A.sitter, CAP.zh]], by, byZh];
    const age = A.year - BORN;
    return [[[String(A.year), CAP.year], [` · Julie, ${age} · `, CAP.en], [`朱莉，${age} 岁`, CAP.zh]], by, byZh];
  }

  // ---------------------------------------------------------------- the title over the opening
  const L0 = OPEN[1] - OPEN[0];
  const TT = { in1: snap(OPEN[0] + 0.15 * L0), in2: snap(OPEN[0] + 0.23 * L0), out: snap(OPEN[0] + 0.62 * L0) };
  TT.cap = snap(OPEN[0] + 0.69 * L0);
  function title(ctx, t) {
    const out = 1 - sstep(TT.out, TT.out + 1.4, t);
    const a1 = sstep(TT.in1, TT.in1 + 1.9, t) * out, a2 = sstep(TT.in2, TT.in2 + 1.9, t) * out;
    if (a1 <= 0.003 && a2 <= 0.003) return;
    const lift = 10 * (1 - eout(a1));
    text(ctx, 'Ballade pour Adeline', W / 2, 744 + lift, { size: 100, italic: true, weight: 400, color: C.ivory, ls: 1, alpha: a1, shadow: 'rgba(10,6,3,0.75)', shadowBlur: 28 });
    text(ctx, '水边的阿狄丽娜', W / 2, 826 + lift, { size: 46, font: F.zhKai, color: C.goldL, ls: 14, alpha: a1, shadow: 'rgba(10,6,3,0.8)', shadowBlur: 18 });
    hairline(ctx, W / 2, 874, 560 * eio((t - TT.in2) / 2.2), a2 * 0.9);
    text(ctx, 'Julie Manet, painted by her mother, Berthe Morisot, 1880–1895', W / 2, 918, { size: 31, weight: 500, color: C.ivory, ls: 0.5, alpha: a2, shadow: 'rgba(10,6,3,0.85)', shadowBlur: 14 });
    text(ctx, '朱莉·马奈，母亲贝尔特·莫里索笔下，1880–1895', W / 2, 962, { size: 24, font: F.zhKai, color: C.goldL, ls: 3, alpha: a2, shadow: 'rgba(10,6,3,0.85)', shadowBlur: 12 });
  }

  // ---------------------------------------------------------------- the epilogue over the last painting
  const EB = beatIdx(EPI);
  const ET = { en1: EPI, en2: beat(EB + 3), zh: beat(EB + 5) };
  function epilogue(ctx, t) {
    const v = sstep(EPI - 1.0, EPI + 3.0, t);
    if (v <= 0.003) return;
    ctx.save();
    ctx.fillStyle = `rgba(26,19,14,${0.2 * v})`; ctx.fillRect(0, 0, W, H);       // the light goes down a little
    const g = ctx.createLinearGradient(0, 600, 0, H);
    g.addColorStop(0, 'rgba(22,16,11,0)'); g.addColorStop(0.45, `rgba(22,16,11,${0.55 * v})`); g.addColorStop(1, `rgba(22,16,11,${0.78 * v})`);
    ctx.fillStyle = g; ctx.fillRect(0, 600, W, H - 600);
    ctx.restore();
    const a1 = sstep(ET.en1, ET.en1 + 1.8, t), a2 = sstep(ET.en2, ET.en2 + 1.6, t), a3 = sstep(ET.zh, ET.zh + 1.8, t);
    const o = { italic: true, weight: 400, color: C.ivory, shadow: 'rgba(8,5,3,0.9)', shadowBlur: 16 };
    text(ctx, 'Berthe Morisot painted her daughter until her death in 1895.', W / 2, 838, { ...o, size: 46, alpha: a1 });
    text(ctx, 'Julie was sixteen.', W / 2, 896, { ...o, size: 46, alpha: a2 });
    text(ctx, '贝尔特·莫里索一直画着女儿，直到 1895 年去世。那年朱莉十六岁。', W / 2, 966, { size: 28, font: F.zhKai, color: C.goldL, ls: 3, alpha: a3, shadow: 'rgba(8,5,3,0.9)', shadowBlur: 12 });
  }

  // ---------------------------------------------------------------- end card
  const ZH_NAMES = { 'Paul de Senneville': '保罗·德·塞内维尔' };
  function painters() {   // the painters, most pictures first
    const n = {}, zh = {};
    for (const s of SL) { const L = ART[s.id].label; n[L.artist.en] = (n[L.artist.en] || 0) + 1; zh[L.artist.en] = L.artist.zh; }
    const names = Object.keys(n).sort((x, y) => n[y] - n[x]);
    const en = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0];
    const src = [...new Set(SL.map(s => ART[s.id].credit))];
    return { en, zh: names.map(x => zh[x]).join('、'), src };
  }
  function centred(ctx, segs, y, alpha) {   // one line in several fonts, centred
    let x = W / 2 - segs.reduce((s, [str, o]) => s + measure(ctx, str, o), 0) / 2;
    for (const [str, o] of segs) { text(ctx, str, x, y, { ...o, align: 'left', base: 'alphabetic', alpha }); x += measure(ctx, str, o); }
  }
  function endCard(ctx, t) {
    const c = TL.credits, P = painters(), s = t - CARD;
    const f = (d, k = 0.8) => sstep(d, d + k, s);   // every line has arrived 0.5 s after the dissolve ends
    BG.wall(ctx);
    const dim = 'rgba(247,240,226,0.62)';
    centred(ctx, [['Ballade pour Adeline', { size: 34, italic: true, weight: 400, color: dim, ls: 1.5 }], ['  ·  ', { size: 34, weight: 400, color: dim }],
      ['水边的阿狄丽娜', { size: 28, font: F.zhKai, color: 'rgba(236,213,156,0.7)', ls: 4 }]], 244, f(0.05));
    hairline(ctx, W / 2, 276, 380 * eio((s - 0.1) / 1.2), f(0.1));
    const comp = ZH_NAMES[c.composer] || c.composer;
    text(ctx, `Piano  ${c.performer}     ·     Music  ${c.composer}, ${c.year}`, W / 2, 330, { size: 24, font: F.sans, weight: 400, color: 'rgba(247,240,226,0.82)', ls: 0.6, alpha: f(0.15) });
    text(ctx, `钢琴：${c.performer}　·　作曲：${comp}（${c.year} 年）`, W / 2, 368, { size: 20, font: F.zhSans, color: 'rgba(236,213,156,0.78)', ls: 1, alpha: f(0.2) });
    text(ctx, 'This video was created by Uio and Claude', W / 2, 486, { size: 54, weight: 500, color: C.ivory, alpha: f(0.25) });
    text(ctx, '本视频由 Uio 与 Claude 创作', W / 2, 552, { size: 30, font: F.zhKai, color: C.goldL, ls: 4, alpha: f(0.35) });
    text(ctx, 'If you enjoyed it, please consider subscribing', W / 2, 646, { size: 42, italic: true, color: C.ivory, alpha: f(0.45) });
    text(ctx, '如果你喜欢这个视频，欢迎订阅', W / 2, 700, { size: 28, font: F.zhKai, color: C.goldL, ls: 4, alpha: f(0.55) });
    const ca = f(0.7) * 0.9;
    text(ctx, `Paintings by ${P.en}   ·   ${P.src.join('  ·  ')}`, W / 2, 806, { size: 18, font: F.sans, weight: 400, color: 'rgba(247,240,226,0.62)', ls: 0.4, alpha: ca });
    const srcZh = P.src.map(x => x.replace('Wikimedia Commons', '维基共享资源').replace('Public domain', '公有领域')).join('　·　');
    text(ctx, `绘画：${P.zh}　·　${srcZh}`, W / 2, 838, { size: 16, font: F.zhSans, color: 'rgba(236,213,156,0.58)', ls: 0.5, alpha: ca });
  }

  // ---------------------------------------------------------------- layers: every shot is painted opaque (wall, picture,
  // its words, its credit) and laid over the one before with the dissolve's alpha, so a dissolve is a true cross-fade:
  // no dip where drawArt's drop shadow would darken a half-transparent picture, and no edge of the old picture left
  // round a narrower new one.
  const LAYER = document.createElement('canvas'); LAYER.width = W; LAYER.height = H;
  const lctx = LAYER.getContext('2d');
  function composite(ctx, a, paint) {
    if (a >= 0.999) { ctx.save(); paint(ctx); ctx.restore(); return; }
    lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.globalAlpha = 1; lctx.globalCompositeOperation = 'source-over'; lctx.filter = 'none';
    lctx.save(); paint(lctx); lctx.restore();
    ctx.save(); ctx.globalAlpha *= a; ctx.drawImage(LAYER, 0, 0); ctx.restore();
  }

  // ---------------------------------------------------------------- shots
  const xfOf = b => (b <= OPEN[1] + 0.05 || b >= FADE[0] - 0.05) ? XF_SOFT : XF;
  const xfIn = SL.map((s, i) => i ? xfOf(s.t0) : 0);
  const shots = SL.map((s, i) => {
    const id = s.id, A = ART[id], last = i === N - 1;
    const t0 = i ? s.t0 - xfIn[i] / 2 : 0;
    const vb = last ? CARD + XF_END : s.t1 + xfIn[i + 1] / 2;          // the last moment this picture is on screen
    const keys = camKeys(A.move, t0, vb, slotQ[i]);
    // caption: in over the first beat after the dissolve, out a beat before the next one (and by beat 9 of a long slot)
    const b0 = beatIdx(s.t0), b1 = beatIdx(s.t1);
    let cin = beat(b0 + 1), cout = Math.min(beat(b1 - 2), beat(b0 + 8));
    if (last) cout = Math.min(cout, beat(beatIdx(EPI) - 2));
    if (i === 0) { cin = TT.cap; cout = 1e9; }                          // the opening portrait: after the title, gone with the dissolve
    const lines = captionLines(id);
    function paint(ctx, t) {
      BG.wall(ctx);
      drawArt(ctx, id, camAt(t, keys));
      if (i === 0) {
        const veil = 0.46 * (1 - sstep(TT.out - 0.6, TT.cap + 1.6, t));   // softly lit under the title, then the light comes up
        if (veil > 0.003) { ctx.fillStyle = `rgba(24,17,12,${veil})`; ctx.fillRect(0, 0, W, H); }
        title(ctx, t);
      }
      caption(ctx, lines, sstep(cin, cin + 0.95, t) * (1 - sstep(cout, cout + 0.9, t)));
      if (last) epilogue(ctx, t);
      credit(ctx, id, 1);
    }
    return { art: id, t0, xf: xfIn[i] || XF_SOFT, keys, bg: false, draw: (ctx, t, a) => composite(ctx, a, c => paint(c, t)) };
  });
  shots.push({ t0: CARD, xf: XF_END, bg: false, draw: (ctx, t, a) => composite(ctx, a, c => endCard(c, t)) });

  SCENES.mv = { draw(ctx, S) { runShots(ctx, S, shots); } };
  window.MV = { shots, slotDb, slotQ, xfIn, EPI, TT, ET };   // for inspection
})();
