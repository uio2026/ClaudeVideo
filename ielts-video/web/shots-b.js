// Shots: Writing, Speaking, scores, preparation, test day, closing.
(function () {
  const { W, H, C, SKILL, clamp, ease, easeIO, back, mix, hexA, txt, measure, wrap, rr, paper, line, circle, arc, alpha, at, rise, pop, chip, stamp, check, cross, strike, highlight, icon } = K;
  const { def, noise } = window.SHOTKIT;
  const DARK = C.pink, GOLD = '#e8c98a';

  // ---------- Writing ----------
  def('writing-overview', { kicker: 'WRITING · 60 MINUTES', title: 'Two tasks, unequal weight' }, (k, col) => {
    const x0 = 220, w = 1480;
    rise(k.A(0), () => {
      rr(x0, 360, w / 3 - 6, 110, 14, hexA(col, .14), col, 2); txt('Task 1', x0 + 30, 415, { size: 30, weight: 600 }); txt('≈ 20 min', x0 + w / 3 - 36, 415, { size: 28, weight: 400, family: 'serif', color: col, align: 'right' });
      const g = k.A(2);
      rr(x0 + w / 3 + 6, 360, w * 2 / 3 - 6, 110, 14, hexA(col, .22 + .2 * g), col, 2 + 2 * g); txt('Task 2', x0 + w / 3 + 36, 415, { size: 30, weight: 600 }); txt('≈ 40 min', x0 + w - 36, 415, { size: 28, weight: 400, family: 'serif', color: col, align: 'right' });
    });
    rise(k.A(1), () => {
      txt('Weight in your Writing score', x0, 560, { size: 22, weight: 700, color: C.muted, spacing: 1 });
      const bw = 140;
      txt('Task 1', x0, 650, { size: 28, weight: 600 }); pop(k.A(1, .5, .2), x0 + 260, 650, () => rr(-bw / 2 + 70, -40, bw, 80, 10, hexA(col, .5)));
      txt('Task 2', x0, 760, { size: 28, weight: 600 });
      [0, 1].forEach(i => pop(k.A(1, .5, .5 + i * .25), x0 + 260 + i * (bw + 10), 760, () => rr(-bw / 2 + 70, -40, bw, 80, 10, col)));
      txt('×1', x0 + 520, 650, { size: 40, weight: 400, family: 'serif', color: col });
      txt('×2', x0 + 670, 760, { size: 40, weight: 400, family: 'serif', color: col });
    });
  });

  function chartCard(x, y, w, h, p, o = {}) {
    paper(x, y, w, h, {});
    const px = x + 90, py = y + 70, pw = w - 140, ph = h - 160;
    txt(o.title || 'Commuters by transport mode, 2000–2020 (%)', x + 40, y + 36, { size: 20, weight: 700, color: C.pmuted, max: w - 80 });
    line(px, py, px, py + ph, '#8a909c', 2); line(px, py + ph, px + pw, py + ph, '#8a909c', 2);
    for (let i = 0; i <= 4; i++) { const yy = py + ph - i * ph / 4; line(px, yy, px + pw, yy, '#e4dac5', 1); txt(i * 15, px - 16, yy, { size: 16, weight: 600, color: C.pmuted, align: 'right' }); }
    ['2000', '2005', '2010', '2015', '2020'].forEach((l, i) => txt(l, px + i * pw / 4, py + ph + 26, { size: 16, weight: 600, color: C.pmuted, align: 'center' }));
    const series = [[[22, 29, 38, 47, 55], '#c8503e', 'Car'], [[45, 40, 33, 28, 24], '#2f7fb8', 'Rail'], [[12, 13, 12, 14, 13], '#6c9a5a', 'Bus']];
    series.forEach(([v, c, l]) => {
      const X = K.X; X.save(); X.beginPath();
      const n = (v.length - 1) * clamp(p);
      for (let i = 0; i <= Math.floor(n); i++) { const xx = px + i * pw / 4, yy = py + ph - v[i] / 60 * ph; i ? X.lineTo(xx, yy) : X.moveTo(xx, yy); }
      const f = n % 1, i0 = Math.floor(n); if (f > 0 && i0 < v.length - 1) X.lineTo(px + (i0 + f) * pw / 4, py + ph - mix(v[i0], v[i0 + 1], f) / 60 * ph);
      X.strokeStyle = c; X.lineWidth = 5; X.lineJoin = 'round'; X.stroke(); X.restore();
      if (p > .98) txt(l, px + pw + 12, py + ph - v[4] / 60 * ph, { size: 18, weight: 700, color: c });
    });
    if (o.trend) {
      const a = o.trend;
      alpha(a, () => { at(px + pw * .55, py + ph * .3, 1, -.45, () => { line(-140, 0, 120, 0, '#c8503e', 7); K.X.beginPath(); K.X.moveTo(140, 0); K.X.lineTo(110, -16); K.X.lineTo(110, 16); K.X.fillStyle = '#c8503e'; K.X.fill(); });
        at(px + pw * .5, py + ph * .52, 1, .32, () => { line(-140, 0, 120, 0, '#2f7fb8', 7); K.X.beginPath(); K.X.moveTo(140, 0); K.X.lineTo(110, -16); K.X.lineTo(110, 16); K.X.fillStyle = '#2f7fb8'; K.X.fill(); }); });
    }
  }
  function typeTile(x, y, kind, label, a) {
    rise(a, () => {
      rr(x, y, 300, 92, 14, 'rgba(255,255,255,.05)', 'rgba(255,255,255,.18)', 1.5);
      const X = K.X, cx = x + 52, cy = y + 46;
      if (kind === 'line') { X.beginPath(); X.moveTo(cx - 26, cy + 16); X.lineTo(cx - 8, cy - 2); X.lineTo(cx + 6, cy + 6); X.lineTo(cx + 26, cy - 18); X.strokeStyle = C.Wr; X.lineWidth = 5; X.stroke(); }
      if (kind === 'table') { for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) rr(cx - 27 + c * 19, cy - 22 + r * 15, 16, 12, 2, hexA(C.Wr, r === 0 ? .9 : .45)); }
      if (kind === 'bar') { [20, 34, 14, 28].forEach((h, i) => rr(cx - 26 + i * 14, cy + 20 - h, 10, h, 2, C.Wr)); }
      if (kind === 'map') { rr(cx - 26, cy - 22, 52, 44, 4, null, C.Wr, 4); line(cx - 26, cy, cx + 26, cy, C.Wr, 3); line(cx, cy - 22, cx, cy + 22, C.Wr, 3); }
      if (kind === 'process') { [-18, 0, 18].forEach(d => circle(cx + d, cy, 7, C.Wr)); line(cx - 11, cy, cx - 7, cy, C.Wr, 3); line(cx + 7, cy, cx + 11, cy, C.Wr, 3); }
      txt(label, x + 100, y + 47, { size: 26, weight: 600 });
    });
  }
  def('task1-academic', { kicker: 'WRITING · ACADEMIC TASK 1', title: 'Describe visual information' }, (k, col) => {
    rise(k.A(0), () => chartCard(160, 320, 900, 540, ease(k.S(0) / 2.4)));
    [['line', 'Graph', 0, 0], ['table', 'Table', 0, .25], ['bar', 'Chart', 0, .5], ['map', 'Map', 1, 0], ['process', 'Process', 1, .3]].forEach(([kd, l, ci, off], i) => typeTile(1140, 320 + i * 104, kd, l, k.A(ci, .5, off)));
    pop(k.A(2), 1610, 500, () => { circle(0, 0, 100, hexA(col, .18), col, 4); txt('150+', 0, -10, { size: 50, weight: 400, family: 'serif', align: 'center' }); txt('words', 0, 36, { size: 20, weight: 700, color: C.muted, align: 'center' }); });
  });

  def('task1-overview', { kicker: 'WRITING · ACADEMIC TASK 1', title: 'Start with an overview' }, (k, col) => {
    chartCard(160, 320, 820, 520, 1, { trend: k.A(1) });
    rise(k.A(0), () => {
      paper(1040, 320, 720, 520, {});
      txt('Your answer', 1080, 360, { size: 20, weight: 700, color: C.pmuted, spacing: 1 });
      const hl = k.A(1);
      highlight(1074, 392, 652, 110, '#f2d27a', hl);
      wrap('Overall, travel by car rose steadily, while rail use fell, and bus travel stayed level.', 1084, 420, 620, 40, { size: 27, weight: 500, family: 'serif', color: DARK });
      const d = k.A(2);
      alpha(.35 + .65 * d, () => {
        wrap('In 2000, 22% of commuters drove to work. By 2020 this figure had risen to 55%…', 1084, 600, 620, 38, { size: 24, weight: 500, family: 'serif', color: d > .5 ? DARK : C.pmuted });
        for (let r = 0; r < 4; r++) line(1084, 700 + r * 34, 1700 - noise(r) * 160, 700 + r * 34, '#b4b8c0', 4);
      });
      alpha(hl, () => chip('Overview', 1600, 360, C.Wr, { size: 18, solid: true, textColor: '#fff' }));
      alpha(d, () => chip('Details', 1084, 548, '#8a909c', { size: 18 }));
    });
  });

  def('task1-letter', { kicker: 'WRITING · GENERAL TRAINING TASK 1', title: 'Write a letter' }, (k, col) => {
    const tone = ease(k.S(2) / 1.2) * (k.A(2) > 0 ? 1 : 0), formal = Math.sin(k.S(2) * 1.4) > 0 || k.A(2) === 0;
    rise(k.A(0), () => {
      at(620, 600, 1, -.02, () => {
        paper(-330, -270, 660, 540, {});
        txt(k.A(2) > .3 && !formal ? 'Hi Sam,' : 'Dear Ms Patel,', -280, -200, { size: 34, weight: 500, family: 'serif', color: DARK });
        for (let r = 0; r < 8; r++) line(-280, -130 + r * 40, 280 - (r % 3 === 2 ? 180 : noise(r) * 60), -130 + r * 40, '#a8adb6', 4);
        txt(k.A(2) > .3 && !formal ? 'Speak soon,' : 'Yours sincerely,', -280, 220, { size: 28, weight: 500, family: 'serif', color: DARK });
      });
    });
    rise(k.A(1), () => {
      rr(1060, 330, 680, 300, 18, 'rgba(255,255,255,.05)', hexA(col, .6), 2);
      txt('In your letter:', 1100, 380, { size: 26, weight: 700, color: col });
      ['explain what happened', 'describe the problem', 'say what you would like done'].forEach((b, i) => { txt('•  ' + b, 1110, 445 + i * 56, { size: 28, weight: 500 }); check(1690, 445 + i * 56, 34, C.green, ease((k.S(1) - .5 - i * .45) / .4), 5); });
    });
    rise(k.A(2), () => {
      txt('Tone', 1100, 700, { size: 24, weight: 700, color: C.muted });
      line(1110, 760, 1690, 760, 'rgba(255,255,255,.3)', 6);
      txt('formal', 1110, 800, { size: 22, weight: 600, color: formal ? C.ink : C.muted }); txt('friendly', 1690, 800, { size: 22, weight: 600, color: !formal ? C.ink : C.muted, align: 'right' });
      const kx = formal ? 1150 : 1650; circle(mix(1400, kx, tone), 760, 18, col);
    });
  });

  def('task2', { kicker: 'WRITING · TASK 2', title: 'Write an essay' }, (k, col) => {
    rise(k.A(0), () => {
      paper(200, 320, 640, 540, {});
      txt('Essay', 240, 370, { size: 22, weight: 700, color: C.pmuted, spacing: 1 });
      for (let r = 0; r < 11; r++) line(240, 420 + r * 36, 800 - (r % 4 === 3 ? 260 : noise(r + 3) * 70), 420 + r * 36, '#a8adb6', 4);
      const n = Math.round(260 * ease(k.S(0) / 2.5));
      rr(600, 800, 210, 44, 22, n >= 250 ? hexA(C.green, .25) : '#ece3cf', n >= 250 ? C.green : C.rule, 2);
      txt(`${n} words`, 705, 823, { size: 20, weight: 700, color: DARK, align: 'center' });
    });
    const types = [['Give and support an opinion', 'To what extent do you agree?', 1, 0], ['Discuss two views', 'Discuss both views and give your opinion.', 2, .3], ['Explore a problem', 'What are the causes? What can be done?', 2, .9]];
    types.forEach(([h, q, ci, off], i) => rise(k.A(ci, .5, off), () => {
      const y = 330 + i * 180; rr(940, y, 800, 150, 18, 'rgba(255,255,255,.05)', hexA(col, .6), 2);
      txt(h, 980, y + 52, { size: 32, weight: 400, family: 'serif' }); txt(q, 980, y + 102, { size: 23, weight: 500, color: C.muted });
    }));
  });

  function criteria(k, col, items, offset = 0) {
    items.forEach(([name, plain], i) => {
      const x = 170 + i * 405, a = k.A(i + offset);
      rise(a, () => {
        rr(x, 360, 370, 420, 22, 'rgba(255,255,255,.05)', hexA(col, .55), 2);
        const cx = x + 185, cy = 490;
        circle(cx, cy, 70, null, 'rgba(255,255,255,.1)', 16);
        arc(cx, cy, 70, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * .25 * ease((k.S(i + offset) - .1) / .6), col, 16);
        txt('25%', cx, cy + 2, { size: 34, weight: 400, family: 'serif', align: 'center' });
        txt(plain, cx, 620, { size: 30, weight: 600, align: 'center', max: 330 });
        wrap(name, cx, 676, 320, 30, { size: 20, weight: 500, color: C.muted, align: 'center' });
      });
    });
  }
  def('writing-criteria', { kicker: 'WRITING · HOW IT IS MARKED', title: 'Four criteria, equal weight' }, (k, col) => {
    alpha(k.A(0) * (1 - k.A(1)), () => txt('Four criteria for each task', 960, 560, { size: 44, weight: 400, family: 'serif', align: 'center', color: C.muted }));
    criteria(k, col, [['Task Achievement / Task Response', 'Answer the task'], ['Coherence & Cohesion', 'Organise ideas'], ['Lexical Resource', 'Vocabulary'], ['Grammatical Range & Accuracy', 'Grammar']], 1);
  });

  def('essay-plan', { kicker: 'WRITING TIP', title: 'Plan before you write' }, (k, col) => {
    const blocks = [['Introduction', 'state your position', 90, 1, 0], ['Body paragraph 1', 'one main idea + support', 120, 2, 0], ['Body paragraph 2', 'one main idea + support', 120, 2, .3], ['Body paragraph 3', 'optional', 80, 2, .6], ['Conclusion', 'sum up briefly', 80, 3, 0]];
    let y = 330;
    blocks.forEach(([h, s, bh, ci, off], i) => {
      const a = k.A(ci, .5, off), opt = i === 3;
      rise(a, () => {
        rr(500, y, 920, bh - 12, 14, opt ? 'rgba(255,255,255,.03)' : hexA(col, .12 + (i === 0 || i === 4 ? .1 : 0)), hexA(col, opt ? .4 : .8), 2);
        if (opt) { K.X.save(); K.X.setLineDash([8, 8]); rr(500, y, 920, bh - 12, 14, null, hexA(col, .5), 2); K.X.restore(); }
        txt(h, 540, y + (bh - 12) / 2, { size: 30, weight: 600, color: opt ? C.muted : C.ink });
        txt(s, 1380, y + (bh - 12) / 2, { size: 23, weight: 500, color: C.muted, align: 'right' });
      }, 18);
      y += bh;
    });
  });

  def('word-count', { kicker: 'WRITING TIP', title: 'Aim for the right length' }, (k, col) => {
    const x0 = 260, w = 1400, max = 500, X = v => x0 + w * v / max;
    rise(k.A(0), () => {
      rr(X(0), 520, X(250) - X(0), 50, [25, 0, 0, 25], hexA(C.red, .5)); rr(X(250), 520, X(340) - X(250), 50, 0, hexA(C.green, .6)); rr(X(340), 520, X(500) - X(340), 50, [0, 25, 25, 0], hexA(C.R, .45));
      [0, 100, 200, 250, 300, 400, 500].forEach(v => txt(v, X(v), 610, { size: 20, weight: 600, color: v === 250 ? C.ink : C.muted, align: 'center' }));
      txt('Task 2 words', x0, 480, { size: 22, weight: 700, color: C.muted });
    });
    alpha(k.A(0), () => txt('Under 250: penalised', X(125), 680, { size: 26, weight: 600, align: 'center', color: '#f39a90' }));
    alpha(k.A(1), () => txt('Far too long: lost time', X(420), 680, { size: 26, weight: 600, align: 'center', color: C.R }));
    alpha(k.A(2), () => { for (let i = 0; i < 9; i++) { const a = ease((k.S(2) - i * .12) / .3); circle(X(360 + noise(i) * 130), 740 + noise(i + 4) * 60, 8 * a, C.red); } txt('more chances for mistakes', X(420), 830, { size: 22, weight: 600, align: 'center', color: C.muted }); });
    const v = k.A(2) > 0 && k.S(2) > 1.3 ? mix(470, 290, ease((k.S(2) - 1.3) / .9)) : k.A(1) > 0 ? mix(190, 470, ease(k.S(1) / .9)) : 190 * ease(k.S(0) / 1.2);
    alpha(k.A(0), () => { const x = X(v); K.X.beginPath(); K.X.moveTo(x, 510); K.X.lineTo(x - 16, 480); K.X.lineTo(x + 16, 480); K.X.fillStyle = C.ink; K.X.fill(); line(x, 510, x, 580, C.ink, 4); });
  });

  // ---------- Speaking ----------
  function partBar(k, on) {
    const parts = [['Part 1', '4–5 min'], ['Part 2', '3–4 min'], ['Part 3', '4–5 min']];
    parts.forEach(([p, m], i) => { const x = 220 + i * 500, act = i === on; rr(x, 320, 480, 70, 14, act ? hexA(C.S, .3) : 'rgba(255,255,255,.04)', act ? C.S : 'rgba(255,255,255,.16)', 2); txt(p, x + 26, 356, { size: 26, weight: 700, color: act ? C.ink : C.muted }); txt(m, x + 456, 356, { size: 22, weight: 600, color: act ? C.ink : C.muted, align: 'right' }); });
  }
  function bubble(x, y, w, s, who, col, a) {
    rise(a, () => { const h = 84; rr(x, y, w, h, 28, who === 'E' ? 'rgba(255,255,255,.07)' : hexA(col, .2), who === 'E' ? 'rgba(255,255,255,.25)' : col, 2); txt(s, x + 30, y + h / 2 + 1, { size: 27, weight: 500, max: w - 60 }); });
  }
  def('speak-part1', { kicker: 'SPEAKING · 11–14 MINUTES', title: 'Part 1: familiar topics' }, (k, col) => {
    rise(k.A(0), () => partBar(k, k.A(1) > .3 ? 0 : -1));
    bubble(220, 460, 680, 'Where is your hometown?', 'E', col, k.A(1, .5, .2));
    bubble(220, 570, 760, 'Do you work, or are you a student?', 'E', col, k.A(2, .5, 0));
    bubble(220, 680, 800, 'What do you enjoy doing at weekends?', 'E', col, k.A(2, .5, .6));
    [['building', 'Home'], ['briefcase', 'Work or studies'], ['speech', 'Interests']].forEach(([ic, l], i) => pop(k.A(2, .5, i * .3), 1340 + (i === 1 ? 0 : 0), 500 + i * 110, () => { rr(-0, -42, 380, 84, 42, hexA(col, .14), hexA(col, .7), 2); icon(ic, 50, 0, 44, col, 9); txt(l, 92, 1, { size: 27, weight: 600 }); }));
  });

  def('cue-card', { kicker: 'SPEAKING · PART 2', title: 'The task card' }, (k, col) => {
    rise(k.A(0), () => {
      partBar(k, 1);
      at(620, 650, 1, -.02, () => {
        paper(-380, -220, 760, 440, { edge: col });
        txt('Describe a place you would like to visit.', -330, -160, { size: 30, weight: 700, color: DARK });
        txt('You should say:', -330, -100, { size: 24, weight: 500, color: C.pmuted });
        ['where it is', 'how you would get there', 'what you would do there'].forEach((s, i) => txt('•  ' + s, -310, -46 + i * 46, { size: 26, weight: 500, color: DARK }));
        txt('and explain why you would like to go there.', -330, 110, { size: 26, weight: 500, color: DARK });
      });
    });
    rise(k.A(1), () => {
      const cx = 1300, cy = 560, s = k.S(1), f = clamp(s / 3.2);
      circle(cx, cy, 100, 'rgba(255,255,255,.04)', 'rgba(255,255,255,.18)', 3);
      arc(cx, cy, 82, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - f), col, 14);
      const sec = Math.round(60 * (1 - f)); txt(`0:${String(sec).padStart(2, '0')}`, cx, cy - 4, { size: 44, weight: 400, family: 'serif', align: 'center' });
      txt('prepare', cx, cy + 40, { size: 18, weight: 700, color: C.muted, align: 'center' });
      txt('1 minute to make notes', cx, cy + 150, { size: 24, weight: 600, align: 'center' });
    });
    rise(k.A(2), () => {
      const cx = 1610, cy = 560, f = clamp(k.S(2) / 3.5);
      circle(cx, cy, 100, hexA(col, .1), col, 3);
      arc(cx, cy, 82, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * f, C.ink, 14);
      icon('mic', cx, cy - 2, 70, C.ink, 8);
      txt('up to 2 minutes', cx, cy + 150, { size: 24, weight: 600, align: 'center' });
    });
  });

  def('speak-part3', { kicker: 'SPEAKING · PART 3', title: 'A deeper discussion' }, (k, col) => {
    rise(k.A(0), () => {
      partBar(k, 2);
      rr(220, 470, 400, 90, 16, 'rgba(255,255,255,.05)', 'rgba(255,255,255,.2)', 2); txt('A place to visit', 260, 516, { size: 28, weight: 600, color: C.muted });
    });
    const qs = ['Why do people travel more than in the past?', 'How does tourism change a place?', 'Should famous sites limit their visitors?'];
    qs.forEach((q, i) => {
      const a = k.A(1, .6, i * .4), y = 450 + i * 130;
      alpha(a, () => { K.X.save(); K.X.setLineDash([6, 8]); line(620, 515, 780, y + 45, hexA(col, .6), 2); K.X.restore(); });
      bubble(780, y, 920, q, 'E', col, a);
    });
  });

  def('speaking-criteria', { kicker: 'SPEAKING · HOW IT IS MARKED', title: 'Four criteria, equal weight' }, (k, col) => {
    criteria(k, col, [['Fluency & Coherence', 'Fluency'], ['Lexical Resource', 'Vocabulary'], ['Grammatical Range & Accuracy', 'Grammar'], ['Pronunciation', 'Pronunciation']], 0);
  });

  def('speaking-tips', { kicker: 'SPEAKING TIPS', title: 'What the examiner listens for' }, (k, col) => {
    rise(k.A(0), () => {
      rr(160, 340, 500, 460, 22, 'rgba(255,255,255,.05)', hexA(C.red, .55), 2);
      icon('book', 410, 470, 120, C.muted, 6); cross(410, 470, 150, C.red, ease((k.S(0) - .4) / .6), 8);
      txt('Not a knowledge test', 410, 640, { size: 30, weight: 600, align: 'center' });
      txt('no right or wrong opinions', 410, 690, { size: 23, weight: 500, color: C.muted, align: 'center' });
    });
    rise(k.A(1), () => {
      rr(710, 340, 520, 460, 22, 'rgba(255,255,255,.05)', hexA(col, .6), 2);
      txt('Extend your answers', 970, 390, { size: 30, weight: 600, align: 'center' });
      const s = k.S(1);
      [['Yes, I do.', 'rgba(255,255,255,.1)', 0], ['+ a reason: it helps me relax…', hexA(col, .25), .7], ['+ an example: last week I…', hexA(col, .4), 1.4]].forEach(([l, f, d], i) => rise(ease((s - d) / .5), () => { rr(750, 450 + i * 100, 440, 76, 38, f); txt(l, 780, 489 + i * 100, { size: 24, weight: 500, max: 390 }); }, 12));
    });
    rise(k.A(2), () => {
      rr(1280, 340, 480, 460, 22, 'rgba(255,255,255,.05)', hexA(C.green, .55), 2);
      [['Accent', 'is fine'], ['Clarity', 'is what counts']].forEach(([a, b], i) => { const y = 470 + i * 170; check(1360, y, 56, C.green, ease((k.S(2) - .3 - i * .6) / .5)); txt(a, 1410, y - 14, { size: 36, weight: 400, family: 'serif' }); txt(b, 1410, y + 30, { size: 24, weight: 500, color: C.muted }); });
    });
  });

  // ---------- Scores ----------
  def('band-scale', { kicker: 'SCORES', title: 'The nine-band scale', accent: GOLD }, (k) => {
    const x0 = 220, w = 1480, y = 600, bw = w / 9;
    const names = ['Did not attempt', 'Non-user', 'Intermittent', 'Extremely limited', 'Limited', 'Modest', 'Competent', 'Good', 'Very good', 'Expert'];
    const g = k.A(0, 1.2);
    for (let b = 0; b <= 9; b++) {
      const x = x0 + b * bw, a = clamp(g * 10 - b);
      alpha(a, () => {
        circle(x, y, 26, hexA(GOLD, .1 + b * .07), GOLD, 2);
        txt(b, x, y + 2, { size: 28, weight: 400, family: 'serif', align: 'center' });
        if (b < 9) { line(x + 28, y, x + bw - 28, y, 'rgba(255,255,255,.25)', 2); line(x + bw / 2, y - 10, x + bw / 2, y + 10, C.muted, 2); }
        const lab = names[b]; const up = b % 2 === 0;
        txt(lab, x, up ? y - 62 : y + 64, { size: 19, weight: 600, color: C.muted, align: 'center', max: bw * 1.7 });
      });
    }
    alpha(g, () => txt('half bands in between, e.g. 6.5', x0 + 6.5 * bw, y + 120, { size: 20, weight: 600, color: C.muted, align: 'center' }));
    [[9, 1], [6, 2]].forEach(([b, ci]) => {
      const a = k.A(ci); if (a <= 0) return; const x = x0 + b * bw;
      circle(x, y, 26 + 14 * a, null, hexA('#ffd98a', a), 4);
      pop(a, x, y - 170, () => { const l = b === 9 ? 'Expert user' : 'Competent user'; const ww = measure(l, 30, 400, 'serif') + 50; rr(-ww / 2, -34, ww, 68, 34, '#ffd98a'); txt(l, 0, 2, { size: 30, weight: 400, family: 'serif', color: '#2a1d05', align: 'center' }); });
    });
  });

  def('raw-to-band', { kicker: 'SCORES · LISTENING & READING', title: 'Correct answers become a band', accent: GOLD }, (k) => {
    const x0 = 260, y0 = 820, w = 920, h = 450, X = r => x0 + w * r / 40, Y = b => y0 - h * (b - 3) / 6;
    const tab = [[6, 3], [8, 3.5], [10, 4], [13, 4.5], [16, 5], [18, 5.5], [23, 6], [26, 6.5], [30, 7], [32, 7.5], [35, 8], [37, 8.5], [39, 9]];
    rise(k.A(0), () => {
      line(x0, y0, x0 + w, y0, C.muted, 2); line(x0, y0, x0, y0 - h - 20, C.muted, 2);
      [0, 10, 20, 30, 40].forEach(r => txt(r, X(r), y0 + 28, { size: 18, weight: 600, color: C.muted, align: 'center' }));
      [3, 5, 7, 9].forEach(b => txt(b, x0 - 20, Y(b), { size: 18, weight: 600, color: C.muted, align: 'right' }));
      txt('correct answers (out of 40)', x0 + w / 2, y0 + 64, { size: 20, weight: 600, color: C.muted, align: 'center' });
      txt('band', x0 - 20, y0 - h - 40, { size: 20, weight: 600, color: C.muted, align: 'right' });
      const g = ease(k.S(0) / 2); const X2 = K.X; X2.save(); X2.beginPath(); X2.rect(x0, y0 - h - 30, w * g, h + 30); X2.clip();
      X2.beginPath(); X2.moveTo(X(0), Y(3));
      tab.forEach(([r, b], i) => { X2.lineTo(X(r), Y(i ? tab[i - 1][1] : 3)); X2.lineTo(X(r), Y(b)); }); X2.lineTo(X(40), Y(9));
      X2.strokeStyle = GOLD; X2.lineWidth = 5; X2.stroke(); X2.restore();
    });
    const a = k.A(1, .8, .6);
    alpha(a, () => { K.X.save(); K.X.setLineDash([8, 8]); line(X(30), y0, X(30), Y(7), '#ffd98a', 3); line(x0, Y(7), X(30), Y(7), '#ffd98a', 3); K.X.restore(); circle(X(30), Y(7), 12, '#ffd98a'); });
    rise(k.A(2), () => {
      rr(1300, 420, 420, 260, 22, 'rgba(255,255,255,.05)', '#ffd98a', 2);
      txt('30 / 40', 1510, 500, { size: 60, weight: 400, family: 'serif', align: 'center' });
      txt('≈ band 7', 1510, 590, { size: 50, weight: 400, family: 'serif', align: 'center', color: '#ffd98a' });
      txt('Listening, approximate', 1510, 720, { size: 22, weight: 600, color: C.muted, align: 'center' });
    });
  });

  function tiles(k, vals, y, a, changed) {
    const ks = ['L', 'R', 'W', 'S'];
    ks.forEach((s, i) => {
      const x = 260 + i * 240, sk = SKILL[s];
      rise(a > 0 ? ease(a * 1.4 - i * .12) : 0, () => {
        const hot = changed && changed.i === i ? changed.a : 0;
        rr(x, y, 210, 170, 18, hexA(sk.c, .14 + .2 * hot), sk.c, 2 + 2 * hot);
        icon(sk.icon, x + 40, y + 40, 36, sk.c, 9); txt(sk.en, x + 70, y + 41, { size: 20, weight: 700, color: C.muted });
        const v = changed && changed.i === i ? (hot > .5 ? changed.to : vals[i]) : vals[i];
        txt(v.toFixed(1), x + 105, y + 112, { size: 58, weight: 400, family: 'serif', align: 'center' });
      });
    });
  }
  function numberLine(avg, snapTo, a, snapA) {
    const x0 = 1260, w = 480, lo = 5.5, hi = 7, X = v => x0 + w * (v - lo) / (hi - lo), y = 700;
    alpha(a, () => {
      line(x0, y, x0 + w, y, 'rgba(255,255,255,.35)', 3);
      [5.5, 6, 6.5, 7].forEach(v => { line(X(v), y - 14, X(v), y + 14, C.ink, 3); txt(v.toFixed(1), X(v), y + 44, { size: 22, weight: 700, align: 'center' }); });
      [5.75, 6.25, 6.75].forEach(v => { line(X(v), y - 8, X(v), y + 8, C.muted, 2); txt(v.toFixed(2), X(v), y - 34, { size: 16, weight: 600, color: C.muted, align: 'center' }); });
      const px = mix(X(avg), X(snapTo), easeIO(snapA));
      circle(px, y, 14, '#ffd98a'); if (snapA < .99) circle(X(avg), y, 7, null, '#ffd98a', 2);
    });
  }
  def('overall', { kicker: 'SCORES', title: 'Your overall band', accent: GOLD }, (k) => {
    const vals = [7, 6.5, 6, 7];
    tiles(k, vals, 360, k.A(0));
    alpha(k.A(0, .6, .8), () => {
      txt('7.0 + 6.5 + 6.0 + 7.0  =  26.5', 260, 640, { size: 36, weight: 400, family: 'serif' });
      txt('26.5 ÷ 4  =  6.625', 260, 710, { size: 36, weight: 400, family: 'serif' });
    });
    rise(k.A(1), () => { txt('rounded to the nearest half band', 260, 790, { size: 26, weight: 600, color: C.muted }); });
    numberLine(6.625, 6.5, k.A(1), ease((k.S(1) - .8) / .8));
    pop(ease((k.S(1) - 1.4) / .6) * (k.A(1) > 0 ? 1 : 0), 1500, 450, () => { rr(-140, -80, 280, 160, 24, '#ffd98a'); txt('Overall', 0, -38, { size: 20, weight: 700, color: '#2a1d05', align: 'center' }); txt('6.5', 0, 22, { size: 70, weight: 400, family: 'serif', color: '#2a1d05', align: 'center' }); });
  });

  function roundingShot(k, vals, change, sum, avg, out) {
    tiles(k, vals, 360, k.A(0), change ? { i: 2, to: change, a: ease((k.S(0) - .4) / .6) } : null);
    rise(k.A(1), () => { txt(`${sum.toFixed(1)} ÷ 4  =  ${avg}`, 260, 660, { size: 44, weight: 400, family: 'serif' }); });
    numberLine(avg, out, k.A(1), ease((k.S(2) - .2) / .8));
    pop(ease((k.S(2) - .8) / .6) * (k.A(2) > 0 ? 1 : 0), 1500, 450, () => { rr(-140, -80, 280, 160, 24, '#ffd98a'); txt('Overall', 0, -38, { size: 20, weight: 700, color: '#2a1d05', align: 'center' }); txt(out.toFixed(1), 0, 22, { size: 70, weight: 400, family: 'serif', color: '#2a1d05', align: 'center' }); });
    alpha(k.A(2), () => txt(avg < 6.25 ? 'below .25: round down' : '.25 or more: round up to .5', 1500, 800, { size: 22, weight: 600, color: C.muted, align: 'center' }));
  }
  def('rounding-a', { kicker: 'SCORES · AN EXAMPLE', title: 'Averaging and rounding', accent: GOLD }, (k) => roundingShot(k, [6.5, 6.5, 5.5, 6], null, 24.5, 6.125, 6));
  def('rounding-b', { kicker: 'SCORES · AN EXAMPLE', title: 'Half a band can matter', accent: GOLD }, (k) => roundingShot(k, [6.5, 6.5, 5.5, 6], 6, 25, 6.25, 6.5));

  def('results', { kicker: 'SCORES', title: 'Results and validity', accent: GOLD }, (k) => {
    rise(k.A(0), () => {
      icon('monitor', 300, 470, 140, C.blue, 5);
      for (let d = 0; d < 5; d++) { const x = 440 + d * 110, on = d < 2 && k.S(0) > .6 + d * .4; rr(x, 420, 92, 100, 12, on ? hexA(C.green, .2) : 'rgba(255,255,255,.04)', on ? C.green : 'rgba(255,255,255,.18)', 2); txt('Day ' + (d + 1), x + 46, 450, { size: 18, weight: 700, color: C.muted, align: 'center' }); }
      check(631, 488, 34, C.green, ease((k.S(0) - 1.3) / .4), 5);
      txt('usually within a few days', 660, 580, { size: 26, weight: 600, align: 'center' });
    });
    rise(k.A(1), () => {
      paper(1100, 330, 600, 330, { edge: GOLD });
      txt('Test Report', 1140, 380, { size: 26, weight: 700, color: DARK });
      ['L', 'R', 'W', 'S'].forEach((s, i) => { rr(1140 + i * 110, 420, 96, 96, 10, '#ece3cf'); txt(SKILL[s].en.slice(0, 1), 1188 + i * 110, 445, { size: 18, weight: 700, color: C.pmuted, align: 'center' }); txt(['7.0', '6.5', '6.5', '7.0'][i], 1188 + i * 110, 485, { size: 28, weight: 400, family: 'serif', color: DARK, align: 'center' }); });
      rr(1590, 420, 80, 96, 10, GOLD); txt('6.5', 1630, 470, { size: 30, weight: 400, family: 'serif', color: '#2a1d05', align: 'center' });
      txt('Overall', 1630, 540, { size: 16, weight: 700, color: C.pmuted, align: 'center' }); for (let r = 0; r < 3; r++) line(1140, 570 + r * 26, 1500 - r * 90, 570 + r * 26, '#cfc5ae', 4);
      const g = ease((k.S(1) - .3) / 1.5);
      line(260, 760, 1700, 760, 'rgba(255,255,255,.15)', 6); line(260, 760, mix(260, 1700, g), 760, GOLD, 6);
      txt('Most organisations accept results for 2 years', 980, 810, { size: 26, weight: 600, align: 'center' });
      [0, 1, 2].forEach(y => txt(y === 0 ? 'Test' : `Year ${y}`, 260 + y * 720, 728, { size: 18, weight: 700, color: C.muted, align: 'center' }));
    });
  });

  def('retake', { kicker: 'SCORES', title: 'One Skill Retake', accent: GOLD }, (k) => {
    const s = k.S(2), up = k.A(2) > 0 ? ease((s - 1) / .6) : 0;
    tiles(k, [7, 7, 5.5, 6.5], 340, k.A(0), { i: 2, to: 6.5, a: up });
    alpha(k.A(0) * (1 - up), () => { txt('↓', 885, 560, { size: 50, weight: 700, color: C.red, align: 'center' }); });
    rise(k.A(1), () => {
      txt('Retake just one skill', 1260, 380, { size: 36, weight: 400, family: 'serif' });
      txt('within 60 days, where centres offer it', 1260, 430, { size: 24, weight: 500, color: C.muted });
      const x0 = 1260, w = 440;
      for (let d = 0; d < 60; d++) rr(x0 + (d % 15) * (w / 15), 480 + Math.floor(d / 15) * 30, w / 15 - 5, 24, 4, d < 60 * ease(k.S(1) / 1.4) ? hexA(GOLD, .5) : 'rgba(255,255,255,.08)');
    });
    alpha(k.A(2), () => {
      const g = ease(s / .9); const X = K.X; X.save(); X.beginPath(); X.moveTo(865, 520); X.bezierCurveTo(865, 700, 1260, 720, 1300 + 140 * g, 640); X.strokeStyle = GOLD; X.lineWidth = 4; X.setLineDash([10, 8]); X.stroke(); X.restore();
      pop(up, 1500, 700, () => { rr(-150, -40, 300, 80, 40, hexA(C.Wr, .25), C.Wr, 2); icon('pen', -100, 0, 40, C.Wr, 9); txt('Writing: 6.5', 20, 2, { size: 26, weight: 700, align: 'center' }); });
    });
  });

  // ---------- Preparation ----------
  def('target', { kicker: 'PREPARE · STEP 1', title: 'Start with your target', accent: C.green }, (k) => {
    rise(k.A(0), () => {
      const cx = 500, cy = 600, s = ease(k.S(0) / .9);
      [180, 130, 80, 32].forEach((r, i) => circle(cx, cy, r, i % 2 ? 'rgba(255,255,255,.05)' : hexA(C.green, .14), hexA(C.green, .6), 2));
      const ax = mix(cx + 420, cx + 6, s), ay = mix(cy - 300, cy - 4, s);
      line(ax, ay, ax + 150, ay - 110, C.ink, 6); circle(ax, ay, 8, C.ink);
    });
    rise(k.A(1), () => {
      paper(900, 340, 820, 470, { edge: C.green });
      txt('Entry requirement', 950, 395, { size: 22, weight: 700, color: C.pmuted, spacing: 1 });
      txt('Overall band 6.5', 950, 470, { size: 50, weight: 400, family: 'serif', color: DARK });
      const a = k.A(2);
      alpha(.25 + .75 * a, () => {
        txt('and no skill below 6.0', 950, 540, { size: 32, weight: 500, family: 'serif', color: a > .5 ? '#a8331f' : C.pmuted });
        ['L', 'R', 'W', 'S'].forEach((sk, i) => { const x = 960 + i * 180; rr(x, 600, 150, 150, 12, '#ece3cf'); const hh = 110 * ease((k.S(2) - i * .15) / .6); rr(x + 45, 740 - hh, 60, hh, 6, SKILL[sk].c); txt(SKILL[sk].en, x + 75, 780, { size: 18, weight: 700, color: C.pmuted, align: 'center' }); });
        K.X.save(); K.X.setLineDash([10, 8]); line(950, 670, 1690, 670, '#a8331f', 3); K.X.restore(); txt('min 6.0', 1690, 650, { size: 18, weight: 700, color: '#a8331f', align: 'right' });
      });
    });
  });

  def('diagnostic', { kicker: 'PREPARE · STEP 2', title: 'Find your starting point', accent: C.green }, (k) => {
    rise(k.A(0), () => {
      paper(180, 340, 460, 480, {});
      txt('Full practice test', 220, 395, { size: 26, weight: 700, color: DARK });
      ['Listening', 'Reading', 'Writing', 'Speaking'].forEach((l, i) => { txt(l, 230, 470 + i * 70, { size: 26, weight: 500, color: DARK }); check(580, 470 + i * 70, 34, C.green, ease((k.S(0) - .4 - i * .35) / .4), 5); });
      txt('2 h 45 min, timed', 410, 780, { size: 22, weight: 600, color: C.pmuted, align: 'center' });
    });
    const vals = [6.5, 6, 5.5, 6], tgt = 6.5, x0 = 800, base = 820, sc = 110;
    alpha(k.A(1), () => {
      line(x0 - 20, base, x0 + 900, base, C.muted, 2);
      ['L', 'R', 'W', 'S'].forEach((s, i) => { const x = x0 + 40 + i * 220, hh = (vals[i] - 3) * sc * ease((k.S(1) - i * .15) / .7); rr(x, base - hh, 140, hh, [10, 10, 0, 0], hexA(SKILL[s].c, .8)); alpha(clamp(hh / 60), () => txt(vals[i].toFixed(1), x + 70, base - hh + 34, { size: 32, weight: 400, family: 'serif', align: 'center', color: '#0d1520' })); txt(SKILL[s].en, x + 70, base + 30, { size: 20, weight: 600, color: C.muted, align: 'center' }); });
    });
    alpha(k.A(2), () => {
      const ty = base - (tgt - 3) * sc; K.X.save(); K.X.setLineDash([12, 8]); line(x0 - 20, ty, x0 + 900, ty, '#ffd98a', 3); K.X.restore(); txt('target 6.5', x0 + 900, ty - 24, { size: 22, weight: 700, color: '#ffd98a', align: 'right' }); txt('the gaps to close', x0 - 20, ty - 24, { size: 22, weight: 700, color: '#ff9d92' });
      vals.forEach((v, i) => { if (v >= tgt) return; const x = x0 + 40 + i * 220 + 70, y1 = base - (v - 3) * sc; const g = ease((k.S(2) - .3 - i * .2) / .5); rr(x - 70, ty, 140, (y1 - ty) * g, 0, hexA(C.red, .45)); });
    });
  });

  def('time-needed', { kicker: 'PREPARE', title: 'Give yourself time', accent: C.green }, (k) => {
    const x0 = 220, w = 1480, y = 620;
    rise(k.A(0), () => {
      for (let m = 0; m < 6; m++) { rr(x0 + m * w / 6 + 4, y - 40, w / 6 - 8, 80, 12, 'rgba(255,255,255,.05)', 'rgba(255,255,255,.15)', 1.5); txt('Month ' + (m + 1), x0 + m * w / 6 + w / 12, y, { size: 22, weight: 600, color: C.muted, align: 'center' }); for (let wk = 0; wk < 4; wk++) circle(x0 + m * w / 6 + 40 + wk * ((w / 6 - 80) / 3), y + 64, 5, 'rgba(255,255,255,.25)'); }
      const g = ease(k.S(0) / 3.4); const X = K.X; X.save(); X.beginPath();
      for (let i = 0; i <= 60; i++) { const f = i / 60 * g, xx = x0 + w * .8 * f, yy = 470 - 110 * (1 - Math.exp(-3.2 * f)) - 6 * Math.sin(f * 30) * (1 - f); i ? X.lineTo(xx, yy) : X.moveTo(xx, yy); }
      X.strokeStyle = C.green; X.lineWidth = 6; X.stroke(); X.restore();
      txt('+1 band', x0 + w * .8 * g + 20, 360, { size: 34, weight: 400, family: 'serif', color: C.green, alpha: g });
      txt('months, not weeks', x0, 380, { size: 30, weight: 400, family: 'serif', color: C.muted });
    });
    pop(k.A(1), x0 + w * .92, y - 170, () => { icon('flag', 0, 0, 90, '#ffd98a', 9); txt('Test date', 0, 66, { size: 22, weight: 700, color: '#ffd98a', align: 'center' }); });
  });

  def('plan', { kicker: 'PREPARE · A SIMPLE PLAN', title: 'Three stages', accent: C.green }, (k) => {
    const st = [['Learn the format', ['every question type', 'timings and rules'], C.blue], ['Train your weakest skill', ['a little every day', 'with feedback'], C.Wr], ['Full mock tests', ['real timing', 'review every error'], '#ffd98a']];
    alpha(k.A(0), () => line(260, 470, 1660, 470, 'rgba(255,255,255,.12)', 4));
    st.forEach(([h, sub, c], i) => {
      const x = 240 + i * 500, a = k.A(i + 1);
      rise(a, () => {
        circle(x + 210, 470, 36, '#0d1520', c, 5); txt(i + 1, x + 210, 472, { size: 36, weight: 400, family: 'serif', align: 'center' });
        rr(x, 540, 420, 260, 20, hexA(c, .1), hexA(c, .7), 2);
        txt(h, x + 210, 600, { size: 31, weight: 400, family: 'serif', align: 'center', max: 390 });
        sub.forEach((s, j) => txt('·  ' + s, x + 50, 670 + j * 48, { size: 24, weight: 500, color: C.muted }));
      });
    });
  });

  def('daily-input', { kicker: 'PREPARE · EVERY DAY', title: 'Feed your English', accent: C.green }, (k) => {
    rise(k.A(0), () => {
      ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach((d, i) => { const on = k.S(0) > .3 + i * .22; circle(560 + i * 130, 370, 38, on ? hexA(C.green, .35) : 'rgba(255,255,255,.05)', on ? C.green : 'rgba(255,255,255,.2)', 2); txt(d, 560 + i * 130, 372, { size: 22, weight: 700, color: on ? C.ink : C.muted, align: 'center' }); });
    });
    rise(k.A(1), () => {
      rr(220, 470, 860, 340, 22, hexA(C.L, .08), hexA(C.L, .6), 2);
      txt('For listening', 260, 520, { size: 24, weight: 700, color: C.L });
      [['podcast', 'Podcasts'], ['speech', 'Talks & lectures'], ['news', 'News']].forEach(([ic, l], i) => { const x = 360 + i * 270; pop(k.A(1, .5, .2 + i * .2), x, 660, () => { icon(ic, 0, -30, 90, C.ink, 6); txt(l, 0, 60, { size: 24, weight: 600, align: 'center' }); }); });
    });
    rise(k.A(2), () => {
      rr(1130, 470, 580, 340, 22, hexA(C.R, .08), hexA(C.R, .6), 2);
      txt('For reading', 1170, 520, { size: 24, weight: 700, color: C.R });
      paper(1250, 560, 340, 210, {}); txt('Science & society', 1280, 600, { size: 22, weight: 800, color: DARK }); for (let r = 0; r < 4; r++) line(1280, 640 + r * 30, 1560 - noise(r) * 60, 640 + r * 30, '#a8adb6', 4);
      txt('Quality articles', 1420, 790, { size: 22, weight: 600, align: 'center', color: C.muted });
    });
  });

  def('feedback', { kicker: 'PREPARE · WRITING & SPEAKING', title: 'Get feedback', accent: C.green }, (k) => {
    alpha(k.A(0) * (1 - k.A(1)), () => txt('Practice alone is not enough', 960, 560, { size: 44, weight: 400, family: 'serif', align: 'center', color: C.muted }));
    rise(k.A(1), () => {
      rr(160, 340, 500, 460, 22, hexA(C.S, .08), hexA(C.S, .6), 2);
      icon('mic', 410, 460, 110, C.S, 6);
      for (let b = 0; b < 30; b++) { const hh = 8 + 60 * noise(b + Math.floor(k.t * 6) * 3); rr(250 + b * 11, 610 - hh / 2, 6, hh, 3, hexA(C.S, .8)); }
      circle(300, 700, 10, C.red); txt('Record yourself', 410, 740, { size: 28, weight: 600, align: 'center' });
    });
    rise(k.A(2), () => {
      rr(710, 340, 500, 460, 22, hexA(C.Wr, .08), hexA(C.Wr, .6), 2);
      paper(760, 380, 400, 260, {}); for (let r = 0; r < 6; r++) line(790, 420 + r * 34, 1120 - noise(r + 7) * 80, 420 + r * 34, '#a8adb6', 4);
      ['Task response', 'Coherence', 'Vocabulary', 'Grammar'].forEach((l, i) => { check(780, 680 + i * 30, 20, C.green, ease((k.S(2) - .4 - i * .25) / .3), 3); txt(l, 800, 680 + i * 30, { size: 18, weight: 600 }); });
      txt('Band descriptors', 1040, 680, { size: 20, weight: 700, color: C.muted });
      txt('(public, free)', 1040, 710, { size: 18, weight: 500, color: C.muted });
    });
    rise(k.A(3), () => {
      rr(1260, 340, 500, 460, 22, hexA(C.R, .08), hexA(C.R, .6), 2);
      paper(1310, 380, 400, 300, {}); for (let r = 0; r < 7; r++) line(1340, 420 + r * 34, 1670 - noise(r + 2) * 80, 420 + r * 34, '#a8adb6', 4);
      const g = ease((k.S(3) - .3) / .8);
      K.X.save(); K.X.beginPath(); K.X.ellipse(1460, 454, 70, 22, -.05, 0, Math.PI * 2 * g); K.X.strokeStyle = '#c62f24'; K.X.lineWidth = 4; K.X.stroke(); K.X.restore();
      strike(1350, 1350 + 200 * g, 522, '#c62f24', 1, 4); alpha(g, () => txt('✓ good link', 1560, 590, { size: 22, weight: 700, color: '#c62f24' }));
      txt('A teacher marks it', 1510, 740, { size: 28, weight: 600, align: 'center' });
    });
  });

  def('vocab', { kicker: 'PREPARE · VOCABULARY', title: 'Learn words in topics and phrases', accent: C.green }, (k) => {
    ['Education', 'Environment', 'Technology', 'Health', 'Work', 'Cities'].forEach((t, i) => rise(k.A(0, .5, i * .12), () => chip(t, 220 + i * 255, 360, [C.blue, C.green, C.S, C.Wr, C.R, C.L][i], { size: 24 })));
    const ph = [['make a decision', 'not “do a decision”'], ['a sharp rise', 'for graphs and trends'], ['play a key role', 'in essays'], ['a growing number of', 'people, cities…']];
    ph.forEach(([p, n], i) => rise(i < 2 ? k.A(1, .5, i * .6) : k.A(1, .5, 1.6 + (i - 2) * .3), () => { const x = 220 + (i % 2) * 520, y = 450 + Math.floor(i / 2) * 170; paper(x, y, 480, 140, { edge: C.green }); txt(p, x + 40, y + 55, { size: 34, weight: 400, family: 'serif', color: DARK }); txt(n, x + 40, y + 102, { size: 21, weight: 500, color: C.pmuted }); }));
    ['perspicacious', 'sesquipedalian', 'obfuscatory'].forEach((w, i) => {
      const a = k.A(2, .5, i * .2), y = 490 + i * 110;
      alpha(a * .8, () => { txt(w, 1330, y, { size: 36, weight: 400, family: 'serif', color: C.muted }); strike(1320, 1340 + measure(w, 36, 400, 'serif'), y + 2, C.red, ease((k.S(2) - .4 - i * .2) / .5), 4); });
    });
    alpha(k.A(2), () => txt('rare words you can’t use well', 1330, 830, { size: 22, weight: 600, color: C.muted }));
  });

  def('error-log', { kicker: 'PREPARE', title: 'Keep an error log', accent: C.green }, (k) => {
    rise(k.A(0), () => {
      paper(300, 330, 1320, 520, { fill: '#f7f2e6' });
      for (let r = 0; r < 9; r++) line(300, 420 + r * 50, 1620, 420 + r * 50, '#cfdbe8', 2);
      line(380, 330, 380, 850, '#e8a0a0', 2);
      [['Mistake', 420], ['Correction', 860], ['Why', 1300]].forEach(([h, x]) => txt(h, x, 385, { size: 24, weight: 800, color: '#3a4a66' }));
    });
    const rows = [['He have lived here', 'He has lived here', 'subject–verb'], ['accomodation', 'accommodation', 'spelling'], ['in 2010 it increase', 'in 2010 it increased', 'past tense'], ['discuss about', 'discuss', 'collocation']];
    rows.forEach((r, i) => {
      const s = i < 2 ? k.S(1) - i * .6 : k.S(2) - (i - 2) * .6, on = (i < 2 ? k.A(1) : k.A(2)) > 0;
      if (!on) return;
      const y = 445 + i * 100;
      const n0 = Math.floor(clamp(s / .5) * r[0].length), n1 = Math.floor(clamp((s - .5) / .5) * r[1].length);
      txt(r[0].slice(0, n0), 420, y, { size: 30, weight: 500, family: 'serif', color: '#a8331f' });
      txt(r[1].slice(0, n1), 860, y, { size: 30, weight: 500, family: 'serif', color: '#1d6b3c' });
      alpha(ease((s - 1) / .4), () => chip(r[2], 1300, y, '#3a4a66', { size: 18 }));
    });
  });

  def('materials', { kicker: 'PREPARE', title: 'Use official materials', accent: C.green }, (k) => {
    pop(k.A(0), 960, 340, () => { chip('Official', 0, 0, '#ffd98a', { size: 24, align: 'center', solid: true }); });
    rise(k.A(1), () => {
      icon('monitor', 560, 560, 300, C.blue, 3);
      txt('Free practice tests', 560, 560, { size: 28, weight: 600, align: 'center' });
      txt('from the IELTS partners', 560, 600, { size: 22, weight: 500, color: C.muted, align: 'center' });
      txt('Online, at no cost', 560, 790, { size: 26, weight: 600, align: 'center' });
    });
    rise(k.A(2), () => {
      const cols = ['#b8432f', '#2f6fa8', '#3b8a5c', '#7a4fa8', '#c08a2a'];
      cols.forEach((c, i) => { const y = 700 - i * 66; rr(1180 + (i % 2) * 14, y, 480, 58, 6, c); rr(1180 + (i % 2) * 14 + 24, y + 10, 8, 38, 2, 'rgba(255,255,255,.4)'); txt('Practice Tests ' + (i + 1), 1430 + (i % 2) * 14, y + 30, { size: 22, weight: 700, color: '#fff', align: 'center' }); });
      txt('Books of authentic practice tests', 1420, 790, { size: 26, weight: 600, align: 'center' });
    });
  });

  // ---------- Test day ----------
  def('checklist', { kicker: 'THE DAY BEFORE', title: 'Check three things', accent: '#ffd98a' }, (k) => {
    rise(k.A(0), () => {
      paper(220, 340, 640, 480, {});
      [['clock', 'Time'], ['building', 'Venue'], ['id', 'Your ID']].forEach(([ic, l], i) => {
        const y = 430 + i * 130, a = i < 2 ? ease((k.S(0) - .3 - i * .6) / .4) : ease((k.S(1) - .2) / .4);
        rr(270, y - 36, 72, 72, 10, '#fff', C.rule, 3); check(306, y, 44, C.green, a, 6);
        icon(ic, 420, y, 60, DARK, 8); txt(l, 480, y + 2, { size: 36, weight: 500, family: 'serif', color: DARK });
      });
    });
    rise(k.A(2), () => {
      paper(1000, 380, 300, 200, {}); txt('Registration', 1150, 420, { size: 20, weight: 700, color: C.pmuted, align: 'center' }); txt('Passport', 1150, 470, { size: 30, weight: 600, color: DARK, align: 'center' }); txt('No. •••• 4821', 1150, 520, { size: 22, weight: 600, color: C.pmuted, align: 'center' });
      txt('=', 1365, 480, { size: 70, weight: 300, color: C.ink, align: 'center' });
      K.X.save(); K.X.shadowColor = 'rgba(0,0,0,.5)'; K.X.shadowBlur = 24; rr(1430, 380, 300, 200, 16, '#1d2f55'); K.X.restore();
      icon('id', 1580, 450, 90, '#e8c98a', 6); txt('•••• 4821', 1580, 535, { size: 22, weight: 700, color: '#e8c98a', align: 'center' });
      txt('Bring the same document you registered with', 1365, 680, { size: 28, weight: 600, align: 'center' });
    });
  });

  def('on-the-day', { kicker: 'ON THE DAY', title: 'Calm and prepared', accent: '#ffd98a' }, (k) => {
    rise(k.A(0), () => {
      rr(160, 340, 500, 460, 22, 'rgba(255,255,255,.05)', 'rgba(255,255,255,.2)', 2);
      const cx = 410, cy = 520, a = -Math.PI / 2 + Math.PI * 2 * (8.5 / 12) - .3 * ease(k.S(0) / 1.2);
      circle(cx, cy, 100, null, C.ink, 5); line(cx, cy, cx + Math.cos(a) * 55, cy + Math.sin(a) * 55, C.ink, 7); line(cx, cy, cx + Math.cos(-Math.PI / 2 + .1) * 80, cy + Math.sin(-Math.PI / 2 + .1) * 80, C.ink, 4);
      txt('Arrive early', 410, 700, { size: 32, weight: 600, align: 'center' });
    });
    rise(k.A(1), () => {
      rr(710, 340, 500, 460, 22, 'rgba(255,255,255,.05)', 'rgba(255,255,255,.2)', 2);
      icon('phone', 880, 510, 110, C.ink, 6); icon('bag', 1050, 520, 120, C.ink, 6);
      rr(800, 420, 320, 200, 16, null, C.red, 4); line(820, 610, 1100, 430, C.red, 5);
      txt('Phones and bags', 960, 680, { size: 30, weight: 600, align: 'center' });
      txt('stay outside the room', 960, 722, { size: 24, weight: 500, color: C.muted, align: 'center' });
    });
    rise(k.A(2), () => {
      rr(1260, 340, 500, 460, 22, 'rgba(255,255,255,.05)', 'rgba(255,255,255,.2)', 2);
      paper(1340, 390, 340, 200, {}); txt('INSTRUCTIONS', 1510, 425, { size: 18, weight: 800, color: C.pmuted, align: 'center', spacing: 2 }); for (let r = 0; r < 4; r++) line(1370, 465 + r * 30, 1650 - noise(r + 9) * 50, 465 + r * 30, '#a8adb6', 4);
      highlight(1364, 452, 290, 26, '#f2d27a', ease((k.S(2) - .3) / .8));
      txt('Read every instruction', 1510, 680, { size: 28, weight: 600, align: 'center' });
      txt('and watch the clock', 1510, 722, { size: 24, weight: 500, color: C.muted, align: 'center' });
    });
  });

  // ---------- Closing ----------
  def('closing', { bare: true }, (k) => {
    rise(k.A(0), () => {
      txt('IELTS doesn’t measure', 960, 330, { size: 34, weight: 500, color: C.muted, align: 'center' });
      txt('how clever you are.', 960, 420, { size: 74, weight: 400, family: 'serif', align: 'center' });
      const w = measure('how clever you are.', 74, 400, 'serif');
      strike(960 - w / 2 - 10, 960 + w / 2 + 10, 422, C.red, ease((k.S(0) - 1.4) / .6), 6);
    });
    rise(k.A(1), () => txt('It measures how well you use English,', 960, 560, { size: 58, weight: 400, family: 'serif', align: 'center', color: '#ffd98a' }));
    rise(k.A(2), () => {
      txt('and that is a skill you can train.', 960, 680, { size: 58, weight: 400, family: 'serif', align: 'center' });
      for (let i = 0; i < 6; i++) { const a = ease((k.S(2) - .5 - i * .15) / .4); rr(700 + i * 90, 840 - (i + 1) * 18 * a, 70, (i + 1) * 18 * a, 6, hexA(C.green, .35 + i * .1)); }
    });
  });

  def('closing-2', { bare: true }, (k) => {
    const words = [['Know the test.', C.L], ['Practise with purpose.', C.Wr], ['Walk in ready.', '#ffd98a']];
    words.forEach(([w, c], i) => {
      const a = k.A(i, .7);
      rise(a, () => { txt(w, 960, 380 + i * 150, { size: 90, weight: 400, family: 'serif', align: 'center' }); const mw = measure(w, 90, 400, 'serif'); line(960 - mw / 2, 430 + i * 150, 960 - mw / 2 + mw * ease((k.S(i) - .3) / .8), 430 + i * 150, c, 5); });
    });
  });

  def('credit', { bare: true }, (k) => {
    rise(k.A(0, .9), () => {
      txt('IELTS, Explained', 960, 400, { size: 110, weight: 400, family: 'serif', align: 'center' });
      txt('雅思考试全解析', 960, 500, { size: 46, weight: 500, align: 'center', color: '#e8c98a', spacing: 8 });
      line(760, 570, 1160, 570, 'rgba(255,255,255,.25)', 2);
      txt('Created by Uio and Claude', 960, 630, { size: 32, weight: 500, align: 'center', color: C.muted });
    });
    ['L', 'R', 'W', 'S'].forEach((s, i) => pop(k.A(1, .5, i * .15), 780 + i * 120, 760, () => { circle(0, 0, 40, hexA(SKILL[s].c, .14), SKILL[s].c, 2); icon(SKILL[s].icon, 0, 0, 40, SKILL[s].c, 9); }));
  });
})();
