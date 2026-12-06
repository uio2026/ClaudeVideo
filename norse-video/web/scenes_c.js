/* Chapters IX-XI and the end card: Ragnarök, the world rises, where the stories live. */
'use strict';

const black = (ctx, a) => { if (a > 0.003) { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H); ctx.restore(); } };

// ================================================================== IX · Ragnarök
SCENES.ragnarok = chapterScene(S => {
  const w = (i, x, k) => S.w(i, x, k);
  return [
    shot('eismeer', 0, [[0, 0.5, 0.5, 1.0], [S.e(0), 0.45, 0.5, 1.2]], { xf: 0.01 }),
    shot('battlemen', S.s(1) - 0.4, [[S.s(1) - 0.4, 0.5, 0.5, 0.9], [w(1, 'brothers'), 0.3, 0.6, 1.15], [S.e(1), 0.6, 0.55, 1.2]], { xf: 1.2 }),
    shot('wolves', S.s(2) - 0.4, [[S.s(2) - 0.4, 0.4, 0.3, 1.0], [w(2, 'swallows'), 0.5, 0.2, 1.3], [w(2, 'moon'), 0.55, 0.7, 1.3], [S.e(2), 0.5, 0.6, 1.1]], { xf: 1.2 }),
    shot('eismeer', S.s(3) - 0.4, [[S.s(3) - 0.4, 0.55, 0.45, 1.1], [w(3, 'chain'), 0.6, 0.5, 1.25]], { xf: 1.0 }),
    shot('fenrir_hardy', w(3, 'chain') - 0.2, [[w(3, 'chain') - 0.2, 0.45, 0.45, 0.9], [S.e(3), 0.45, 0.42, 1.05]], { xf: 0.8 }),
    shot('lastfight', S.s(4) - 0.4, [[S.s(4) - 0.4, 0.72, 0.55, 1.15], [w(4, 'jaws'), 0.75, 0.6, 1.4], [S.e(4), 0.72, 0.58, 1.3],
      [w(5, 'rises'), 0.62, 0.3, 1.45], [S.e(5), 0.6, 0.3, 1.5]], { xf: 1.2 }),
    shot('ship_stone', S.s(6) - 0.4, [[S.s(6) - 0.4, 0.5, 0.5, 1.0], [S.e(6), 0.5, 0.6, 1.3]], { xf: 1.2 }),
    shot('surtr', S.s(7) - 0.4, [[S.s(7) - 0.4, 0.5, 0.3, 0.52], [w(7, 'bridge'), 0.5, 0.35, 0.6], [S.e(7), 0.5, 0.35, 0.6]], { xf: 1.2 }),
    shot('heimdall', S.s(8) - 0.4, [[S.s(8) - 0.4, 0.25, 0.17, 1.12], [w(8, 'yalla'), 0.35, 0.15, 1.15], [S.e(8), 0.55, 0.17, 1.12]], { xf: 1.2 }),
    shot('ragnarok', S.s(9) - 0.4, [[S.s(9) - 0.4, 0.15, 0.5, 1.1], [S.e(9), 0.85, 0.5, 1.2]], { xf: 1.2 }),
    shot('odin_fenrir', S.s(10) - 0.4, [[S.s(10) - 0.4, 0.5, 0.5, 1.0], [w(10, 'spear'), 0.5, 0.35, 1.2], [w(10, 'wolf'), 0.3, 0.3, 1.25], [S.e(11), 0.25, 0.3, 1.28]], { xf: 1.2 }),
    shot('vidar', S.s(12) - 0.4, [[S.s(12) - 0.4, 0.45, 0.5, 1.0], [w(12, 'tears'), 0.4, 0.5, 1.3]], { xf: 1.0 }),
    shot('gosforth', w(12, 'tears') + 0.6, [[w(12, 'tears') + 0.6, 0.2, 0.5, 0.7], [S.e(12) + 0.6, 0.1, 0.5, 0.75]], { xf: 1.0 }),
    shot('serpent_fuseli', S.s(13) - 0.4, [[S.s(13) - 0.4, 0.5, 0.3, 0.75], [w(13, 'kills'), 0.5, 0.25, 0.95], [w(13, 'walks'), 0.5, 0.55, 0.9], [S.e(13), 0.5, 0.6, 0.85]], { xf: 1.2 }),
    shot('odin_fenrir', S.s(14) - 0.4, [[S.s(14) - 0.4, 0.82, 0.4, 1.25], [w(14, 'tyr'), 0.6, 0.5, 1.0]], { xf: 1.2 }),
    shot('lastfight', w(14, 'tyr') + 0.4, [[w(14, 'tyr') + 0.4, 0.5, 0.5, 1.0], [S.e(14), 0.5, 0.5, 1.15]], { xf: 1.2 }),
    shot('surtfire', S.s(15) - 0.4, [[S.s(15) - 0.4, 0.5, 0.3, 0.8], [w(15, 'burns'), 0.45, 0.25, 1.05]], { xf: 1.2 }),
  ];
}, {
  pre(ctx, S) {   // the earth shakes, and every chain breaks
    const k = win(S, S.s(3) - 0.2, S.e(3), 0.4);
    if (k > 0.003) { ctx.translate(16 * k * vnoise(S.t * 17), 12 * k * vnoise(S.t * 19 + 4)); ctx.rotate(0.008 * k * vnoise(S.t * 13 + 8)); }
  },
  over(ctx, S) {
    const w = (i, x, k) => S.w(i, x, k);
    grade(ctx, 'cold', win(S, 0, S.s(2), 1.0) * 0.8, S.t);
    grade(ctx, 'blaze', win(S, S.s(7) - 0.4, S.s(8)) * 0.6, S.t);
    // Odin swallowed: the frame goes dark for a moment
    black(ctx, win(S, w(11, 'swallows'), S.s(12) - 0.2, 0.5) * 0.85);
    // the end of the worlds: fire, the nine worlds burning, then darkness and the sea
    grade(ctx, 'blaze', win(S, S.s(15) - 0.4, S.dur + 1) * 0.8, S.t);
    const ma = win(S, w(15, 'burns') - 0.3, w(15, 'sinks') + 1.5, 0.8);
    black(ctx, ma * 0.6);
    worldMap(ctx, W / 2, 470, 262, ma, prog2(S, w(15, 'burns'), 5), S.t);
    if (ma > 0.003) ember(ctx, S.t, ma);
    black(ctx, sstep(w(15, 'sinks'), w(15, 'sinks') + 3, S.t));
    tags(ctx, S, [['Fimbulvetr', 'the Fimbulwinter', '芬布尔之冬', 90, 300, w(0, 'fimbul'), S.e(0)],
      ['Naglfar', 'the ship of nails', '纳吉尔法', 90, 300, w(6, 'naglfar'), S.e(6)],
      ['Gjallarhorn', 'Heimdall’s horn', '加拉尔号角', 1830, 760, w(8, 'yalla'), S.e(8), 'right'],
      ['Vígríðr', 'the last battlefield', '维格利德平原', 90, 300, w(9, 'vigrid'), S.e(9) + 0.4],
      ['Víðarr', 'Vidar, Odin’s son', '维达', 90, 300, w(12, 'vidar'), S.e(12)]]);
  },
});

// ================================================================== X · the world rises
SCENES.rising = chapterScene(S => {
  const w = (i, x, k) => S.w(i, x, k);
  return [
    shot('after', 0, [[0, 0.5, 0.55, 1.0], [S.e(0), 0.45, 0.5, 1.12], [w(1, 'eagle'), 0.62, 0.62, 1.3], [S.e(1), 0.65, 0.55, 1.3]], { xf: 0.01 }),
    shot('baldr', S.s(2) - 0.4, [[S.s(2) - 0.4, 0.5, 0.4, 0.6], [S.e(2), 0.5, 0.32, 0.7]], { xf: 1.2 }),
    shot('after', S.s(3) - 0.4, [[S.s(3) - 0.4, 0.12, 0.62, 1.4], [S.e(3), 0.2, 0.58, 1.4]], { xf: 1.2 }),   // the green hills, away from the eagle
    shot('lif', S.s(4) - 0.4, [[S.s(4) - 0.4, 0.5, 0.5, 0.55], [w(4, 'come'), 0.5, 0.55, 0.62], [S.e(4), 0.5, 0.5, 0.64]], { xf: 1.2 }),
    shot('wolves', S.s(5) - 0.4, [[S.s(5) - 0.4, 0.6, 0.25, 1.25], [S.e(5), 0.62, 0.2, 1.35]], { xf: 1.2 }),
    shot('after', S.s(6) - 0.4, [[S.s(6) - 0.4, 0.2, 0.1, 1.38], [S.e(6), 0.12, 0.06, 1.4]], { xf: 1.2 }),   // the sunlit sky
    shot('ygg_bagge', S.s(7) - 0.4, [[S.s(7) - 0.4, 0.5, 0.75, 0.62], [w(7, 'flying'), 0.5, 0.9, 0.62], [S.dur, 0.5, 0.92, 0.6]], { xf: 1.2 }),
  ];
}, {
  over(ctx, S) {
    const w = (i, x, k) => S.w(i, x, k);
    grade(ctx, 'dawn', win(S, 0, S.s(7), 1.0) * 0.9, S.t);
    black(ctx, sstep(w(7, 'sink'), S.dur, S.t) * 0.9);
    tags(ctx, S, [['Víðarr & Váli', 'Vidar and Vali', '维达与瓦利', 90, 300, w(2, 'vidar'), w(2, 'balder')],
      ['Baldr & Höðr', 'Baldr and Hodr', '巴德尔与霍德尔', 90, 300, w(2, 'balder'), S.e(2) + 0.4],
      ['Líf & Lífþrasir', 'the last humans', '利夫与利夫斯拉西尔', 1830, 300, w(4, 'leef'), S.e(4), 'right'],
      ['Gimlé', 'the hall roofed with gold', '金顶之厅', 90, 300, w(6, 'hall'), S.e(6) + 0.4]]);
  },
});

// ================================================================== XI · where the stories live
SCENES.epilogue = chapterScene(S => {
  const w = (i, x, k) => S.w(i, x, k);
  return [
    shot('sleipnir_stone', 0, [[0, 0.5, 0.5, 1.0], [S.e(1), 0.5, 0.5, 1.15]], { xf: 0.01 }),
    shot('codex', S.s(2) - 0.4, [[S.s(2) - 0.4, 0.5, 0.5, 0.52], [w(2, 'handbook') - 0.4, 0.5, 0.5, 0.58]], { xf: 1.2 }),
    shot('edda', w(2, 'handbook') - 0.4, [[w(2, 'handbook') - 0.4, 0.5, 0.5, 0.6], [w(2, 'snorri'), 0.5, 0.45, 0.7], [S.e(2), 0.5, 0.45, 0.74]], { xf: 1.2 }),
    shot('ygg_colling', S.s(3) - 0.4, [[S.s(3) - 0.4, 0.5, 0.5, 0.55], [S.dur, 0.5, 0.42, 0.8]], { xf: 1.2 }),
  ];
}, {
  over(ctx, S) {
    const w = (i, x, k) => S.w(i, x, k);
    refrain(ctx, win(S, w(3, 'would') - 0.2, S.s(4) + 0.2, 0.6));
    tags(ctx, S, [['Codex Regius', 'c. 1270', '《皇家手稿》', 1830, 300, w(2, 'codex'), w(2, 'handbook'), 'right'],
      ['Snorri Sturluson', 'the Prose Edda, c. 1220', '斯诺里·斯图鲁松', 1830, 300, w(2, 'snorri'), S.e(2) + 0.4, 'right']]);
  },
});

// ================================================================== end card
SCENES.end = {
  draw(ctx, S) {
    BG.wall(ctx);
    const a = sstep(0.1, 1.0, S.t);
    text(ctx, 'Twilight of the Gods  ·  诸神的黄昏', W / 2, 300, { size: 34, weight: 400, color: 'rgba(242,234,219,0.55)', ls: 2, alpha: a });
    knotRule(ctx, W / 2, 350, 360, eio(S.t / 1.6), a);
    text(ctx, 'This video was created by Uio and Claude', W / 2, 450, { size: 54, weight: 500, color: C.ivory, alpha: sstep(S.s(0) - 0.3, S.s(0) + 0.6, S.t) });
    text(ctx, '本视频由 Uio 与 Claude 创作', W / 2, 516, { size: 30, font: F.zhKai, color: C.goldL, ls: 4, alpha: sstep(S.s(0), S.s(0) + 0.8, S.t) });
    text(ctx, 'If you enjoyed it, please consider subscribing', W / 2, 610, { size: 42, italic: true, color: C.ivory, alpha: sstep(S.s(1) - 0.3, S.s(1) + 0.6, S.t) });
    text(ctx, '如果你喜欢这个视频，欢迎订阅', W / 2, 664, { size: 28, font: F.zhKai, color: C.goldL, ls: 4, alpha: sstep(S.s(1), S.s(1) + 0.8, S.t) });
    // picture credits: everything else is public domain; name the photographers of the free-licence photos
    const photos = [...new Set(Object.values(IMG).map(r => r.credit).filter(c => c.startsWith('Photo:')))].map(c => c.replace(/ · Wikimedia Commons$/, ''));
    const ca = sstep(1.0, 2.0, S.t) * 0.85;
    text(ctx, 'Pictures: public-domain works from Wikimedia Commons  ·  图片：维基共享资源的公有领域作品', W / 2, 760, { size: 18, font: F.sans, weight: 400, color: 'rgba(242,234,219,0.6)', alpha: ca, ls: 0.5 });
    photos.forEach((p, i) => text(ctx, p, W / 2, 790 + i * 26, { size: 16, font: F.sans, weight: 400, color: 'rgba(242,234,219,0.5)', alpha: ca }));
  },
};
