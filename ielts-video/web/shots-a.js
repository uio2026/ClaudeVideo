// Shots: opening, what IELTS is, test day, Listening, Reading.
(function () {
  const S = window.SHOTS = window.SHOTS || {};
  const { W, H, C, SKILL, clamp, ease, easeIO, back, mix, hexA, txt, measure, wrap, rr, paper, line, circle, arc, alpha, at, rise, pop, chip, stamp, check, cross, strike, highlight, icon } = K;
  const def = (id, meta, draw) => { S[id] = Object.assign({}, meta, { draw }); };
  const noise = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const DARK = C.pink;
  window.SHOTKIT = { def, noise };

  // ---------- intro ----------
  def('cold-open', { bare: true }, (k) => {
    const a0 = k.A(0), a1 = k.A(1), a2 = k.A(2);
    // the clock
    rise(a0, () => {
      const cx = 440, cy = 520, r = 170, sweep = (165 / 180) * ease(k.S(0) / 2.2);
      circle(cx, cy, r, 'rgba(255,255,255,.03)', 'rgba(255,255,255,.16)', 3);
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2; line(cx + Math.cos(a) * (r - 18), cy + Math.sin(a) * (r - 18), cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6), C.muted, 3); }
      arc(cx, cy, r - 34, -Math.PI / 2, -Math.PI / 2 + sweep * Math.PI * 2, '#e8c98a', 14);
      txt('2:45', cx, cy - 6, { size: 86, weight: 400, family: 'serif', align: 'center' });
      txt('HOURS', cx, cy + 58, { size: 18, weight: 700, color: C.muted, align: 'center', spacing: 4 });
      txt('Two hours, forty-five minutes', cx, 770, { size: 26, weight: 500, color: C.muted, align: 'center' });
    });
    // four skills
    const keys = ['L', 'R', 'W', 'S'];
    keys.forEach((s, i) => {
      const a = k.A(1, .5, i * .18); const x = 880 + (i % 2) * 180, y = 430 + Math.floor(i / 2) * 180;
      pop(a, x, y, () => { circle(0, 0, 72, hexA(SKILL[s].c, .14), SKILL[s].c, 3); icon(SKILL[s].icon, 0, -6, 64, SKILL[s].c, 8); txt(SKILL[s].en, 0, 48, { size: 17, weight: 700, color: C.ink, align: 'center' }); });
    });
    alpha(a1, () => txt('Four skills', 970, 770, { size: 26, weight: 500, color: C.muted, align: 'center' }));
    // the band number
    rise(a2, () => {
      const cx = 1490, cy = 520, sp = k.S(2);
      const settle = ease(sp / 1.8);
      const roll = sp * (14 - 12 * settle);
      const digit = Math.floor(roll) % 10;
      rr(cx - 150, cy - 170, 300, 340, 24, 'rgba(255,255,255,.04)', 'rgba(255,255,255,.16)', 2);
      if (settle < .98) alpha(1 - settle, () => txt(String(digit), cx, cy + 4, { size: 210, weight: 400, family: 'serif', align: 'center', color: C.ink }));
      alpha(settle, () => txt('?', cx, cy + 4, { size: 210, weight: 400, family: 'serif', align: 'center', color: '#e8c98a' }));
      for (let i = 0; i <= 9; i++) { const x = 1300 + i * 42; const on = settle > .98; circle(x, 732, 6, on ? '#e8c98a' : 'rgba(255,255,255,.25)'); txt(i, x, 708, { size: 15, weight: 600, color: C.muted, align: 'center' }); }
      txt('One band, 0 to 9', cx, 780, { size: 26, weight: 500, color: C.muted, align: 'center' });
    });
  });

  def('doors', { kicker: 'WHY IT MATTERS', title: 'A number that opens doors', accent: '#e8c98a' }, (k) => {
    const doors = [{ x: 620, ic: 'cap', l: 'University', zh: '大学' }, { x: 1040, ic: 'briefcase', l: 'A new job', zh: '工作' }, { x: 1460, ic: 'plane', l: 'A new country', zh: '新的国家' }];
    // people flowing in from the left
    alpha(k.A(0), () => {
      for (let i = 0; i < 46; i++) {
        const sp = 40 + noise(i) * 40, ph = (k.t * sp / 360 + noise(i + 9)) % 1;
        const target = doors[i % 3].x, x = mix(130, target - 40, ph), y = 880 + (noise(i + 3) - .5) * 30;
        circle(x, y, 5 + noise(i + 5) * 3, hexA('#e8dcc0', .55 * Math.sin(ph * Math.PI)));
      }
    });
    doors.forEach((d, i) => {
      const a = k.A(Math.min(i + 1, 3)), open = easeIO(k.S(Math.min(i + 1, 3)) / 1.1);
      const x0 = d.x - 130, y0 = 360, w = 260, h = 400;
      alpha(.35 + .65 * Math.max(k.A(0), a), () => {
        const lg = K.X.createLinearGradient(0, y0, 0, y0 + h); lg.addColorStop(0, hexA('#ffd98a', .9 * open)); lg.addColorStop(1, hexA('#ff9e6b', .55 * open));
        rr(x0, y0, w, h, 6, '#121c2a', 'rgba(255,255,255,.22)', 3);
        rr(x0 + 6, y0 + 6, w - 12, h - 6, 4, lg);
        alpha(open, () => { icon(d.ic, d.x, y0 + 170, 120, '#3a2410', 8); });
        // the door leaf swings open (drawn in perspective)
        const leaf = (w - 12) * Math.cos(open * Math.PI * .46);
        K.X.save(); K.X.beginPath(); K.X.moveTo(x0 + 6, y0 + 6); K.X.lineTo(x0 + 6 + leaf, y0 + 6 + 22 * open); K.X.lineTo(x0 + 6 + leaf, y0 + h - 22 * open); K.X.lineTo(x0 + 6, y0 + h); K.X.closePath();
        K.X.fillStyle = '#2b3a52'; K.X.fill(); K.X.strokeStyle = 'rgba(255,255,255,.18)'; K.X.lineWidth = 2; K.X.stroke(); K.X.restore();
        circle(x0 + 6 + leaf - 22, y0 + h / 2 + 10, 7, '#e8c98a');
        txt(d.l, d.x, y0 + h + 50, { size: 30, weight: 600, align: 'center', color: a > .5 ? C.ink : C.muted });
      });
    });
  });

  def('roadmap', { kicker: 'IN THIS VIDEO', title: 'Three questions, step by step', accent: '#e8c98a' }, (k) => {
    const st = [{ x: 420, l: 'How it works', s: 'Versions · four skills · test day', c: C.L }, { x: 960, l: 'How it is scored', s: 'Bands · averages · retakes', c: C.R }, { x: 1500, l: 'How to prepare', s: 'Targets · plan · practice', c: C.Wr }];
    line(260, 560, 1660, 560, 'rgba(255,255,255,.12)', 4);
    st.forEach((s, i) => {
      const a = k.A(i), g = ease(k.S(i) / .8);
      if (i > 0) line(st[i - 1].x, 560, mix(st[i - 1].x, s.x, g), 560, s.c, 5);
      pop(a, s.x, 560, () => { circle(0, 0, 46, '#0d1520', s.c, 5); txt(i + 1, 0, 2, { size: 40, weight: 400, family: 'serif', align: 'center' }); });
      rise(a, () => { txt(s.l, s.x, 670, { size: 36, weight: 400, family: 'serif', align: 'center' }); txt(s.s, s.x, 718, { size: 21, weight: 500, color: C.muted, align: 'center' }); });
    });
  });

  // ---------- what IELTS is ----------
  def('owners', { kicker: 'WHAT IT IS', title: 'Who runs the test', accent: '#e8c98a' }, (k) => {
    const words = ['International', 'English', 'Language', 'Testing', 'System'];
    words.forEach((w, i) => {
      const x = 330 + i * 315, a = k.A(0, .6, i * .12), b = ease((k.S(0) - .9 - i * .14) / .6);
      alpha(a, () => {
        txt(w[0], x, 410, { size: 120, weight: 400, family: 'serif', align: 'center', color: '#e8c98a' });
        alpha(b, () => txt(w, x, 500 + (1 - b) * 10, { size: 30, weight: 600, align: 'center', color: C.ink }));
      });
    });
    const partners = [['British Council', 1, 0], ['IDP', 1, .35], ['Cambridge University Press & Assessment', 2, 0]];
    const xs = [[200, 420], [660, 300], [1000, 720]];
    partners.forEach(([n, ci, off], i) => {
      const a = k.A(ci, .6, off);
      rise(a, () => { paper(xs[i][0], 620, xs[i][1], 150, { edge: '#e8c98a' }); txt(n, xs[i][0] + xs[i][1] / 2 + 4, 695, { size: n.length > 20 ? 30 : 36, weight: 600, color: DARK, align: 'center', max: xs[i][1] - 40 }); });
    });
    alpha(k.A(1), () => txt('jointly owned by', 200, 590, { size: 20, weight: 600, color: C.muted, spacing: 2 }));
  });

  def('recognition', { kicker: 'WHO ACCEPTS IT', title: 'Recognised around the world', accent: C.blue }, (k) => {
    const cx = 540, cy = 590, R = 240, rot = k.t * .12;
    const proj = (la, lo) => { la *= Math.PI / 180; lo = lo * Math.PI / 180 + rot; return [cx + R * Math.cos(la) * Math.sin(lo), cy - R * Math.sin(la), Math.cos(la) * Math.cos(lo)]; };
    alpha(k.A(0), () => {
      circle(cx, cy, R, 'rgba(90,169,255,.05)', 'rgba(90,169,255,.3)', 2);
      for (let la = -75; la <= 75; la += 15) for (let lo = 0; lo < 360; lo += 9) { const [x, y, z] = proj(la, lo); if (z > 0) circle(x, y, 2.2, hexA('#9cc8ff', .15 + .5 * z)); }
      const cities = [[51, 0], [-34, 151], [43, -79], [40, 116], [28, 77], [6, 3], [-23, -46], [25, 55], [-37, 175], [41, -74], [14, 121], [-1, 37], [52, 13], [1, 104], [35, 139], [19, -99], [-26, 28], [60, 25], [37, 127], [30, 31]];
      cities.forEach((c, i) => { const [x, y, z] = proj(c[0], c[1]); const a = ease((k.S(0) - .2 - i * .08) / .4); if (z > 0) { circle(x, y, 7 * a, hexA('#e8c98a', .9 * z)); circle(x, y, 16 * a, null, hexA('#e8c98a', .35 * z), 2); } });
    });
    const n1 = Math.round(12500 * ease(k.S(0) / 1.8)), n2 = Math.round(140 * ease(k.S(0) / 1.8));
    rise(k.A(0), () => {
      txt(n1.toLocaleString('en-US') + '+', 900, 400, { size: 92, weight: 400, family: 'serif', color: C.ink });
      txt('organisations', 900, 462, { size: 26, weight: 600, color: C.muted });
      txt(n2 + '+', 1420, 400, { size: 92, weight: 400, family: 'serif', color: C.ink });
      txt('countries', 1420, 462, { size: 26, weight: 600, color: C.muted });
    });
    const cats = [['cap', 'Universities', 1, 0], ['briefcase', 'Employers', 1, .35], ['id', 'Professional bodies', 1, .7], ['building', 'Immigration authorities', 2, 0]];
    cats.forEach(([ic, l, ci, off], i) => {
      const x = 900 + (i % 2) * 450, y = 600 + Math.floor(i / 2) * 120;
      rise(k.A(ci, .5, off), () => { rr(x, y - 44, 410, 88, 16, 'rgba(255,255,255,.05)', 'rgba(255,255,255,.14)', 1.5); icon(ic, x + 52, y, 50, '#e8c98a', 8); txt(l, x + 100, y + 1, { size: 27, weight: 600 }); });
    });
  });

  function versionCard(x, y, w, h, head, ic, col, items, a, b) {
    alpha(.35 + .65 * a, () => {
      paper(x, y, w, h, { edge: col });
      icon(ic, x + 80, y + 78, 70, col, 8);
      txt(head[0], x + 140, y + 62, { size: 22, weight: 700, color: K.C.pmuted, spacing: 2 });
      txt(head[1], x + 140, y + 100, { size: 42, weight: 400, family: 'serif', color: DARK });
      line(x + 40, y + 150, x + w - 40, y + 150, K.C.rule, 2);
      items.forEach((it, i) => rise(ease(b * 1.6 - i * .3), () => { circle(x + 60, y + 210 + i * 70, 9, col); txt(it, x + 86, y + 212 + i * 70, { size: 30, weight: 500, color: DARK }); }, 14));
    });
  }
  def('versions', { kicker: 'TWO VERSIONS', title: 'Academic or General Training?', accent: '#e8c98a' }, (k) => {
    const a = k.A(0);
    rise(a, () => {
      versionCard(200, 330, 720, 480, ['IELTS', 'Academic'], 'cap', C.blue, ['University study', 'Professional registration'], Math.max(.25, k.A(1)), k.A(1, 1.2));
      versionCard(1000, 330, 720, 480, ['IELTS', 'General Training'], 'briefcase', C.green, ['Work', 'Vocational training', 'Migration'], Math.max(.25, k.A(2)), k.A(2, 1.2));
    });
  });

  def('same-different', { kicker: 'TWO VERSIONS', title: 'What changes between them', accent: '#e8c98a' }, (k) => {
    const rows = [['L', 'same', 'Same test'], ['R', 'diff', 'Academic texts', 'Everyday & workplace texts'], ['W', 'diff', 'Graph or process + essay', 'Letter + essay'], ['S', 'same', 'Same test']];
    const a0 = k.A(0), a1 = k.A(1);
    txt('Academic', 880, 345, { size: 24, weight: 700, color: C.blue, align: 'center' });
    txt('General Training', 1430, 345, { size: 24, weight: 700, color: C.green, align: 'center' });
    rows.forEach((r, i) => {
      const y = 400 + i * 112, sk = SKILL[r[0]], same = r[1] === 'same';
      const on = same ? a0 : a1;
      alpha(.3 + .7 * Math.max(on, .0), () => {
        icon(sk.icon, 250, y + 46, 44, sk.c, 9); txt(sk.en, 300, y + 48, { size: 30, weight: 600 });
        if (same) {
          rr(600, y + 6, 1110, 84, 14, hexA(sk.c, .1 + .12 * on), hexA(sk.c, .6), 2);
          txt('=', 640, y + 48, { size: 40, weight: 300, color: sk.c });
          txt(r[2] + ' for both', 1155, y + 49, { size: 30, weight: 600, align: 'center' });
        } else {
          rr(600, y + 6, 545, 84, 14, hexA(C.blue, .08 + .12 * on), hexA(C.blue, .55), 2);
          rr(1165, y + 6, 545, 84, 14, hexA(C.green, .08 + .12 * on), hexA(C.green, .55), 2);
          txt(r[2], 872, y + 49, { size: 26, weight: 600, align: 'center' });
          txt(r[3], 1437, y + 49, { size: 26, weight: 600, align: 'center' });
        }
      });
    });
  });

  def('ukvi', { kicker: 'UK VISAS', title: 'IELTS for UKVI', accent: C.blue }, (k) => {
    rise(k.A(0), () => {
      const x = 200, y = 360;
      K.X.save(); K.X.shadowColor = 'rgba(0,0,0,.5)'; K.X.shadowBlur = 30; rr(x, y, 300, 420, 18, '#1d2f55'); K.X.restore();
      rr(x + 16, y + 16, 268, 388, 12, null, 'rgba(232,201,138,.5)', 2);
      icon('globe', x + 150, y + 190, 130, '#e8c98a', 5);
      txt('VISA', x + 150, y + 330, { size: 34, weight: 700, color: '#e8c98a', align: 'center', spacing: 8 });
    });
    rise(k.A(1), () => {
      paper(640, 420, 400, 240, { edge: '#e8c98a' }); txt('IELTS', 840, 520, { size: 54, weight: 400, family: 'serif', color: DARK, align: 'center' }); txt('Academic · General Training', 840, 582, { size: 22, weight: 600, color: C.pmuted, align: 'center' });
      txt('=', 1110, 540, { size: 80, weight: 300, color: C.ink, align: 'center' });
      paper(1180, 420, 470, 240, { edge: C.blue }); txt('IELTS for UKVI', 1415, 520, { size: 50, weight: 400, family: 'serif', color: DARK, align: 'center' }); txt('Academic · General Training', 1415, 582, { size: 22, weight: 600, color: C.pmuted, align: 'center' });
      stamp('UKVI', 1600, 410, C.blue, .12, .8, k.A(1, .6, .6));
    });
    const cs = ['Same content', 'Same scoring', 'Approved centres'];
    cs.forEach((c, i) => rise(k.A(2, .5, i * .25), () => { chip(c, 640 + i * 360, 760, i === 2 ? C.blue : '#e8c98a', { size: 24 }); }));
  });

  def('computer', { kicker: 'HOW IT IS DELIVERED', title: 'A test on computer', accent: C.blue }, (k) => {
    rise(k.A(0), () => {
      const x = 180, y = 330, w = 980, h = 500;
      K.X.save(); K.X.shadowColor = 'rgba(0,0,0,.5)'; K.X.shadowBlur = 40; rr(x, y, w, h, 18, '#1a2433'); K.X.restore();
      rr(x + 18, y + 18, w - 36, h - 36, 8, '#f3f5f8');
      rr(x + 18, y + 18, w - 36, 54, [8, 8, 0, 0], '#26354d');
      txt('Listening  ·  Part 1  ·  Questions 1–10', x + 44, y + 46, { size: 20, weight: 600, color: '#e6ecf5' });
      txt('29:12', x + w - 44, y + 46, { size: 20, weight: 700, color: '#e8c98a', align: 'right' });
      const rows = ['Name of guest', 'Number of nights', 'Arrival date', 'Room type'];
      const answers = ['Daniel Ortiz', '3', '14 May', 'double'];
      rows.forEach((r, i) => {
        const yy = y + 130 + i * 82;
        txt(`${i + 1}.  ${r}:`, x + 60, yy, { size: 26, weight: 500, color: '#2a3240' });
        rr(x + 470, yy - 26, 380, 52, 8, '#fff', '#b8c2d1', 2);
        const typed = Math.floor(clamp((k.S(1) - i * .55) / .5) * answers[i].length);
        txt(answers[i].slice(0, typed), x + 490, yy + 1, { size: 26, weight: 500, color: '#1b2a44' });
        if (typed > 0 && typed < answers[i].length) line(x + 492 + measure(answers[i].slice(0, typed), 26, 500), yy - 15, x + 492 + measure(answers[i].slice(0, typed), 26, 500), yy + 15, '#1b2a44', 2);
      });
      K.X.fillStyle = '#1a2433'; K.X.fillRect(x + w / 2 - 70, y + h, 140, 40); rr(x + w / 2 - 170, y + h + 36, 340, 16, 8, '#1a2433');
    });
    rise(k.A(0, .6, .4), () => chip('From mid-2026: computer-delivered', 1260, 380, C.blue, { size: 22 }));
    rise(k.A(2), () => {
      at(1480, 640, 1, .06, () => {
        paper(-190, -180, 380, 360, {});
        for (let i = 0; i < 7; i++) line(-150, -120 + i * 42, 150 - (i === 6 ? 120 : noise(i) * 60), -120 + i * 42, '#7a8394', 3);
        at(150, 130, 1, -.6, () => { rr(-10, -90, 20, 150, 4, '#e8b04a'); K.X.beginPath(); K.X.moveTo(-10, 60); K.X.lineTo(0, 84); K.X.lineTo(10, 60); K.X.fillStyle = '#f3d6a4'; K.X.fill(); });
      });
      txt('Writing on paper', 1480, 860, { size: 26, weight: 600, align: 'center' });
      txt('at some centres', 1480, 896, { size: 21, weight: 500, color: C.muted, align: 'center' });
    });
  });

  // ---------- test day ----------
  def('day-timeline', { kicker: 'TEST DAY', title: 'One sitting, no breaks', accent: '#e8c98a' }, (k) => {
    const x0 = 220, px = 1480 / 150, y = 500;
    const blocks = [['L', 0, 30], ['R', 30, 60], ['W', 90, 60]];
    blocks.forEach(([s, st, len], i) => {
      const a = k.A(0, .7, i * .35), sk = SKILL[s];
      const w = len * px * ease(a);
      rr(x0 + st * px + 3, y, Math.max(0, w - 6), 130, 14, hexA(sk.c, .22), sk.c, 3);
      alpha(a, () => { icon(sk.icon, x0 + st * px + 50, y + 65, 46, sk.c, 9); txt(sk.en, x0 + st * px + 88, y + 66, { size: 30, weight: 600 }); });
      rise(k.A(2, .5, i * .3), () => txt(`${len} min`, x0 + (st + len / 2) * px, y + 190, { size: 34, weight: 400, family: 'serif', align: 'center', color: sk.c }));
    });
    [30, 90].forEach((m, i) => pop(k.A(1, .5, i * .3), x0 + m * px, y - 34, () => { rr(-62, -22, 124, 44, 22, '#0d1520', '#e8c98a', 2); txt('no break', 0, 1, { size: 18, weight: 700, color: '#e8c98a', align: 'center' }); }));
    alpha(k.A(0), () => {
      line(x0, y + 260, x0 + 150 * px, y + 260, 'rgba(255,255,255,.2)', 2);
      [0, 30, 90, 150].forEach(m => { line(x0 + m * px, y + 250, x0 + m * px, y + 270, C.muted, 2); txt(`${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`, x0 + m * px, y + 296, { size: 18, weight: 600, color: C.muted, align: 'center' }); });
      const ph = clamp(k.lt / Math.max(1, k.line.end - k.line.start));
      circle(x0 + 150 * px * ph, y + 260, 8, '#e8c98a');
    });
  });

  def('speaking-slot', { kicker: 'TEST DAY', title: 'Speaking: a separate appointment', skill: 'S' }, (k) => {
    const col = C.S;
    rise(k.A(0), () => {
      rr(220, 330, 520, 86, 24, 'rgba(255,255,255,.07)', 'rgba(255,255,255,.2)', 2); txt('Examiner: Tell me about your hometown.', 250, 374, { size: 24, weight: 500, max: 470 });
      rr(420, 440, 520, 86, 24, hexA(col, .2), col, 2); txt('You: I grew up in a port city…', 450, 484, { size: 24, weight: 500, max: 470 });
    });
    rise(k.A(1), () => {
      const cx = 1380, cy = 430; circle(cx, cy, 90, 'rgba(255,255,255,.04)', 'rgba(255,255,255,.2)', 3);
      arc(cx, cy, 72, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (14 / 60) * ease(k.S(1) / 1.4), col, 12);
      txt('11–14', cx, cy - 4, { size: 44, weight: 400, family: 'serif', align: 'center' }); txt('minutes', cx, cy + 36, { size: 18, weight: 600, color: C.muted, align: 'center' });
    });
    const y = 640;
    alpha(.3 + .7 * Math.max(k.A(0) * .4, k.A(2)), () => {
      for (let d = -7; d <= 7; d++) {
        const x = 960 + d * 100, inWin = k.A(2) > .2;
        rr(x - 44, y, 88, 110, 10, d === 0 ? 'rgba(232,201,138,.22)' : (inWin ? hexA(col, .08 + .1 * k.A(2)) : 'rgba(255,255,255,.04)'), d === 0 ? '#e8c98a' : 'rgba(255,255,255,.15)', 2);
        txt(d === 0 ? 'Day 0' : (d > 0 ? '+' + d : d), x, y + 36, { size: 20, weight: 700, color: d === 0 ? '#e8c98a' : C.muted, align: 'center' });
      }
      txt('L · R · W', 960, y + 76, { size: 16, weight: 700, color: '#e8c98a', align: 'center' });
    });
    alpha(k.A(2), () => {
      const s = k.S(2), pos = Math.round(Math.sin(s * .9) * 7 * ease(s / 2));
      const x = 960 + pos * 100;
      rr(x - 40, y + 50, 80, 48, 10, col); icon('speech', x, y + 74, 34, '#0d1520', 10);
      line(960 - 700, y + 140, 960 + 700, y + 140, hexA(col, .8), 3);
      txt('Speaking can be on the same day, or up to 7 days either side', 960, y + 176, { size: 22, weight: 600, color: C.muted, align: 'center' });
    });
  });

  // ---------- Listening ----------
  def('listen-parts', { kicker: 'LISTENING · ABOUT 30 MINUTES', title: 'Four recordings, forty questions' }, (k, col) => {
    for (let i = 0; i < 4; i++) {
      const y = 360 + i * 112, a = k.A(0, .5, i * .2);
      rise(a, () => {
        txt('Part ' + (i + 1), 200, y + 40, { size: 28, weight: 600 });
        txt(`Q ${i * 10 + 1}–${i * 10 + 10}`, 1720, y + 40, { size: 24, weight: 600, color: C.muted, align: 'right' });
        const play = clamp((k.lt - i * 1.4) / 1.6);
        for (let b = 0; b < 110; b++) {
          const x = 360 + b * 11.6, hh = 8 + 56 * Math.pow(noise(b * 1.7 + i * 50), 1.6) * (0.6 + 0.4 * Math.sin(b * .3 + i));
          const played = b / 110 < play;
          rr(x, y + 40 - hh / 2, 6, hh, 3, played ? col : 'rgba(255,255,255,.18)');
        }
      });
    }
    pop(k.A(1), 1640, 260, () => { rr(-110, -36, 220, 72, 36, hexA(col, .2), col, 3); txt('1× only', 0, 2, { size: 30, weight: 700, color: col, align: 'center' }); });
  });

  def('listen-ladder', { kicker: 'LISTENING', title: 'Four parts, rising in difficulty' }, (k, col) => {
    const steps = [['speech', 'Everyday', 'conversation'], ['podcast', 'Talk on an', 'everyday topic'], ['cap', 'Discussion in a', 'study setting'], ['building', 'Academic', 'lecture']];
    alpha(k.A(0), () => {
      K.X.save(); K.X.setLineDash([10, 10]); line(240, 800, 1700, 400, hexA(col, .4), 3); K.X.restore();
      txt('harder →', 1700, 380, { size: 22, weight: 700, color: col, align: 'right' });
    });
    steps.forEach((s, i) => {
      const a = k.A(i + 1), x = 240 + i * 370, top = 690 - i * 100;
      rise(a, () => {
        rr(x, top, 340, 840 - top, [16, 16, 0, 0], hexA(col, .08 + i * .05), hexA(col, .7), 2);
        txt('Part ' + (i + 1), x + 24, top + 34, { size: 20, weight: 700, color: col });
        icon(s[0], x + 290, top - 50, 70, col, 8);
        txt(s[1], x + 24, top + 80, { size: 28, weight: 600 }); txt(s[2], x + 24, top + 116, { size: 28, weight: 600 });
      });
    });
  });

  function miniForm(x, y, w, h, k, a) {
    paper(x, y, w, h, {});
    const f = [['Name', 'Kim Lowe'], ['Phone', '0794 2216'], ['Date', '3rd June'], ['Course', 'pottery']];
    f.forEach((r, i) => { txt(r[0] + ':', x + 30, y + 70 + i * 70, { size: 22, weight: 600, color: C.pmuted }); line(x + 150, y + 84 + i * 70, x + w - 30, y + 84 + i * 70, C.rule, 2); const n = Math.floor(clamp(a * 2 - i * .3) * r[1].length); txt(r[1].slice(0, n), x + 156, y + 68 + i * 70, { size: 23, weight: 600, color: '#1b4fa0' }); });
  }
  function miniMap(x, y, w, h, a) {
    paper(x, y, w, h, {});
    rr(x + 40, y + 40, w - 80, h - 80, 8, '#e3ecd9'); rr(x + 40, y + h / 2 - 20, w - 80, 40, 0, '#f6f0e3'); rr(x + w / 2 - 20, y + 40, 40, h - 80, 0, '#f6f0e3');
    rr(x + 70, y + 70, 90, 70, 6, '#c9d6e8'); rr(x + w - 160, y + h - 150, 90, 80, 6, '#e8d3b9');
    [['A', x + 115, y + 105], ['B', x + w - 115, y + 110], ['C', x + 115, y + h - 105], ['D', x + w - 115, y + h - 110]].forEach(([l, cx, cy], i) => { const p = clamp(a * 2.5 - i * .3); circle(cx, cy, 22 * back(p), '#fff', '#1b4fa0', 3); alpha(p, () => txt(l, cx, cy + 1, { size: 22, weight: 700, color: '#1b4fa0', align: 'center' })); });
    txt('★ You are here', x + w / 2, y + h - 22, { size: 18, weight: 700, color: C.pmuted, align: 'center' });
  }
  function miniMC(x, y, w, h, a) {
    paper(x, y, w, h, {});
    txt('7. The tour will start at…', x + 30, y + 60, { size: 23, weight: 600, color: DARK });
    ['A  the museum', 'B  the station', 'C  the harbour'].forEach((o, i) => { circle(x + 52, y + 140 + i * 72, 17, i === 1 && a > .5 ? '#1b4fa0' : '#fff', '#1b4fa0', 3); txt(o, x + 86, y + 141 + i * 72, { size: 24, weight: 500, color: DARK }); });
  }
  function miniMatch(x, y, w, h, a) {
    paper(x, y, w, h, {});
    const L = ['1', '2', '3'], R = ['A', 'B', 'C'], map = [2, 0, 1];
    L.forEach((l, i) => { circle(x + 60, y + 110 + i * 100, 22, '#fff', C.pmuted, 2); txt(l, x + 60, y + 111 + i * 100, { size: 22, weight: 700, color: DARK, align: 'center' }); });
    R.forEach((r, i) => { circle(x + w - 60, y + 110 + i * 100, 22, '#fff', C.pmuted, 2); txt(r, x + w - 60, y + 111 + i * 100, { size: 22, weight: 700, color: DARK, align: 'center' }); });
    map.forEach((j, i) => { const p = clamp(a * 2 - i * .3); if (p > 0) line(x + 84, y + 110 + i * 100, mix(x + 84, x + w - 84, p), mix(y + 110 + i * 100, y + 110 + j * 100, p), '#1b4fa0', 3); });
  }
  def('question-types', { kicker: 'LISTENING', title: 'The question types' }, (k, col) => {
    const xs = [150, 570, 990, 1410], y = 330, w = 380, h = 430;
    const labels = ['Form & note completion', 'Map & plan labelling', 'Multiple choice', 'Matching'];
    const as = [k.A(0), k.A(1), k.A(2), k.A(2, .6, .5)];
    const draws = [() => miniForm(xs[0], y, w, h, k, ease(k.S(0) / 1.6)), () => miniMap(xs[1], y, w, h, ease(k.S(1) / 1.4)), () => miniMC(xs[2], y, w, h, ease(k.S(2) / 1.2)), () => miniMatch(xs[3], y, w, h, ease((k.S(2) - .5) / 1.4))];
    draws.forEach((d, i) => rise(as[i], () => { d(); txt(labels[i], xs[i] + w / 2, y + h + 50, { size: 25, weight: 600, align: 'center' }); }));
  });

  def('read-ahead', { kicker: 'LISTENING TIP', title: 'Read ahead and predict' }, (k, col) => {
    const tags = [['name', 'Abc', C.blue], ['number', '123', C.L], ['date', '14/5', C.R], ['place', 'Map', C.Wr]];
    const qs = ['Name of hotel', 'Number of nights', 'Arrival date', 'Meeting point'];
    rise(k.A(0), () => {
      paper(220, 330, 860, 500, {});
      txt('Questions 1–4', 260, 380, { size: 24, weight: 700, color: C.pmuted });
      qs.forEach((q, i) => { const yy = 460 + i * 90; txt(`${i + 1}.  ${q}:`, 260, yy, { size: 28, weight: 500, color: DARK }); line(640, yy + 16, 920, yy + 16, C.rule, 3); });
      const sc = (k.S(0) * .9) % 4; if (k.A(1) < .5) highlight(250, 430 + Math.floor(sc) * 90, 700 * (sc % 1), 60, '#f2d27a', 1);
      chip('Reading time before each part', 1150, 380, col, { size: 22 });
    });
    const order = [0, 1, 2, 3];
    order.forEach((ti, i) => {
      const a = k.A(2, .45, i * .3), yy = 460 + i * 90;
      pop(a, 1000, yy, () => { rr(-46, -24, 92, 48, 10, tags[ti][2]); txt(tags[ti][1], 0, 1, { size: 22, weight: 800, color: '#0d1520', align: 'center' }); });
    });
    tags.forEach((tg, i) => rise(k.A(1, .5, i * .15), () => { rr(1160, 470 + i * 84, 70, 52, 10, tg[2]); txt(tg[1], 1195, 497 + i * 84, { size: 20, weight: 800, color: '#0d1520', align: 'center' }); txt('a ' + tg[0] + '?', 1256, 497 + i * 84, { size: 28, weight: 600 }); }));
  });

  def('distractor', { kicker: 'LISTENING TIP', title: 'Listen for corrections' }, (k, col) => {
    rise(k.A(0), () => {
      rr(200, 340, 980, 240, 36, 'rgba(255,255,255,.06)', hexA(col, .7), 3);
      K.X.beginPath(); K.X.moveTo(300, 578); K.X.lineTo(270, 640); K.X.lineTo(360, 578); K.X.fillStyle = hexA(col, .7); K.X.fill();
      icon('headphones', 200, 700, 70, col, 8);
      if (k.A(2) < .05) for (let b = 0; b < 60; b++) { const hh = 10 + 60 * noise(b + Math.floor(k.t * 8)); rr(260 + b * 14, 460 - hh / 2, 7, hh, 3, hexA(col, .6)); }
    });
    alpha(k.A(1), () => txt('Speakers change their minds…', 280, 400, { size: 22, weight: 700, color: col }));
    const s2 = k.S(2);
    alpha(k.A(2, .3), () => {
      const full = "It's on Tuesday… oh, sorry, Thursday.";
      const n = Math.floor(clamp(s2 / 2.2) * full.length);
      txt(full.slice(0, n), 260, 480, { size: 46, weight: 400, family: 'serif' });
      const x1 = 260 + measure("It's on ", 46, 400, 'serif'), x2 = x1 + measure('Tuesday', 46, 400, 'serif');
      strike(x1 - 4, x2 + 4, 478, C.red, ease((s2 - 1.0) / .4), 5);
      const x3 = 260 + measure("It's on Tuesday… oh, sorry, ", 46, 400, 'serif'), x4 = x3 + measure('Thursday', 46, 400, 'serif');
      const c = ease((s2 - 2.2) / .5); if (c > 0) { K.X.save(); K.X.beginPath(); K.X.ellipse((x3 + x4) / 2, 480, (x4 - x3) / 2 + 18, 38, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * c); K.X.strokeStyle = C.green; K.X.lineWidth = 4; K.X.stroke(); K.X.restore(); }
    });
    rise(Math.max(k.A(2, .5, 1.2), 0), () => {
      paper(1280, 360, 440, 300, {});
      txt('Day of visit', 1320, 420, { size: 24, weight: 600, color: C.pmuted });
      rr(1320, 460, 360, 70, 10, '#fff', C.rule, 2);
      const fin = k.A(3);
      if (fin < .5) { txt('Tuesday', 1345, 496, { size: 32, weight: 500, color: C.pmuted, alpha: .8 }); }
      alpha(fin, () => { txt('Thursday', 1345, 496, { size: 32, weight: 700, color: '#1b4fa0' }); check(1640, 496, 40, C.green, ease((k.S(3) - .2) / .5)); });
      alpha(fin, () => txt('The final answer counts', 1500, 600, { size: 22, weight: 600, color: DARK, align: 'center' }));
    });
  });

  def('spelling', { kicker: 'LISTENING TIP', title: 'Spelling and word limits count' }, (k, col) => {
    rise(k.A(0), () => {
      paper(180, 340, 700, 440, {});
      txt('Spelling counts', 220, 400, { size: 30, weight: 700, color: DARK });
      [['accomodation', false], ['accommodation', true]].forEach(([w, ok], i) => {
        const yy = 500 + i * 120, a = ease((k.S(0) - .3 - i * .5) / .5);
        rr(220, yy - 40, 520, 80, 10, '#fff', ok ? C.green : C.red, 3);
        txt(w, 250, yy + 1, { size: 36, weight: 500, color: DARK });
        if (ok) check(800, yy, 48, C.green, a); else cross(800, yy, 40, C.red, a);
      });
    });
    rise(k.A(1), () => {
      paper(1000, 340, 740, 440, {});
      txt('Word limits count', 1040, 400, { size: 30, weight: 700, color: DARK });
      alpha(k.A(2), () => { rr(1040, 440, 660, 60, 8, '#fdf3d9', '#e2c472', 2); txt('Write NO MORE THAN TWO WORDS', 1370, 471, { size: 24, weight: 800, color: '#6b4c0f', align: 'center', spacing: 1 }); });
      const rowsA = k.A(2, .5, .6), rowsB = k.A(3);
      alpha(rowsA, () => { rr(1040, 540, 560, 80, 10, '#fff', C.green, 3); txt('city centre', 1070, 581, { size: 34, weight: 500, color: DARK }); check(1660, 580, 48, C.green, rowsA); });
      alpha(rowsB, () => { rr(1040, 650, 560, 80, 10, '#fff', C.red, 3); txt('the city centre', 1070, 691, { size: 34, weight: 500, color: DARK }); cross(1660, 690, 40, C.red, ease((k.S(3) - .3) / .5)); });
    });
  });

  // ---------- Reading ----------
  def('reading-overview', { kicker: 'READING · 60 MINUTES', title: 'Three sections, forty questions' }, (k, col) => {
    [2, 1, 0].forEach(i => rise(k.A(0, .6, (2 - i) * .2), () => at(420 + i * 110, 600 - i * 20, 1, (i - 1) * .05, () => {
      paper(-170, -240, 340, 460, {});
      txt('Section ' + (i + 1), -130, -190, { size: 24, weight: 700, color: col });
      for (let r = 0; r < 9; r++) line(-130, -130 + r * 36, 130 - noise(r + i * 9) * 70, -130 + r * 36, '#9aa1ad', 4);
    })));
    rise(k.A(0, .6, .5), () => { const m = Math.max(0, 60 - Math.floor(k.lt * 2.2)); txt(`${String(m).padStart(2, '0')}:00`, 880, 380, { size: 64, weight: 400, family: 'serif', color: col }); });
    alpha(k.A(1), () => {
      for (let i = 0; i < 40; i++) {
        const x = 1080 + (i % 8) * 80, y = 450 + Math.floor(i / 8) * 80, a = ease((k.S(1) - i * .04) / .3);
        circle(x, y, 26 * back(a), hexA(col, .16), col, 2); alpha(a, () => txt(i + 1, x, y + 1, { size: 18, weight: 700, color: C.ink, align: 'center' }));
      }
    });
  });

  def('reading-versions', { kicker: 'READING', title: 'Different texts for each version' }, (k, col) => {
    rise(k.A(0), () => {
      txt('Academic', 200, 350, { size: 28, weight: 700, color: C.blue });
      [['book', 'Books'], ['news', 'Journals'], ['news', 'Newspapers']].forEach(([ic, l], i) => {
        const x = 200 + i * 230; paper(x, 390, 200, 400, {});
        icon(ic, x + 100, 460, 60, C.blue, 8);
        for (let r = 0; r < 7; r++) line(x + 28, 530 + r * 30, x + 172 - noise(r + i * 7) * 50, 530 + r * 30, '#a0a6b0', 4);
        txt(l, x + 100, 830, { size: 24, weight: 600, align: 'center' });
      });
    });
    txt('General Training', 1000, 350, { size: 28, weight: 700, color: C.green, alpha: Math.max(k.A(1), .0) });
    [['Notice', 0], ['Advert', 1], ['Memo', 2]].forEach(([l, i]) => rise(k.A(1, .5, i * .25), () => {
      const x = 1000 + (i % 2) * 210, y = 390 + Math.floor(i / 2) * 210; at(x + 95, y + 90, 1, (noise(i) - .5) * .1, () => { paper(-95, -90, 190, 180, { fill: i === 1 ? '#fbe6c8' : '#f6f0e3' }); txt(l, 0, -50, { size: 22, weight: 800, color: DARK, align: 'center' }); for (let r = 0; r < 3; r++) line(-60, -6 + r * 26, 60 - noise(r + i) * 30, -6 + r * 26, '#a0a6b0', 4); });
    }));
    rise(k.A(2), () => {
      paper(1450, 390, 260, 400, { edge: C.green });
      for (let r = 0; r < 11; r++) line(1480, 430 + r * 30, 1680 - noise(r + 40) * 50, 430 + r * 30, '#a0a6b0', 4);
      txt('One longer text', 1580, 830, { size: 24, weight: 600, align: 'center' });
    });
  });

  def('tfng', { kicker: 'READING', title: 'True, False or Not Given?' }, (k, col) => {
    const items = [['TRUE', C.green, 'The text says the same'], ['FALSE', C.red, 'The text says the opposite'], ['NOT GIVEN', '#8aa0bf', "The text doesn't say"]];
    items.forEach((it, i) => {
      const x = 450 + i * 510, sa = k.A(1, .5, i * .35);
      stamp(it[0], x, 460, it[1], (i - 1) * .05, 1.3, sa);
      const ea = i === 0 ? k.A(1, .5, 1.2) : k.A(i + 1);
      rise(ea, () => { rr(x - 220, 560, 440, 170, 18, 'rgba(255,255,255,.05)', hexA(it[1], .6), 2); txt(it[2], x, 645, { size: 28, weight: 600, align: 'center', max: 400 }); });
    });
    alpha(k.A(0) * (1 - k.A(1)), () => txt('“The most feared question type”', 960, 470, { size: 40, weight: 400, family: 'serif', align: 'center', color: C.muted }));
  });

  def('tfng-example', { kicker: 'READING · AN EXAMPLE', title: 'Check each statement against the text' }, (k, col) => {
    rise(k.A(0), () => {
      paper(150, 330, 740, 500, {});
      txt('Passage', 190, 380, { size: 22, weight: 700, color: C.pmuted, spacing: 2 });
      const lines = ['The Kestrel Bridge, which links the old town', 'to the harbour, opened to traffic in 1932.', 'Its steel arch was designed by a team of local', 'engineers, and for decades it carried trams', 'as well as cars and bicycles.'];
      highlight(186, 476, measure('to the harbour, opened to traffic in 1932.', 29, 500, 'serif') + 8, 40, '#f2d27a', ease((k.S(0) - .6) / .7));
      highlight(186, 426, 0, 40, '#f2d27a', 0);
      lines.forEach((l, i) => txt(l, 190, 446 + i * 50, { size: 29, weight: 500, family: 'serif', color: DARK }));
    });
    const st = [['It opened before 1940.', 'TRUE', C.green], ['It opened in 1935.', 'FALSE', C.red], ['It was expensive to build.', 'NOT GIVEN', '#8aa0bf']];
    st.forEach((s, i) => {
      const y = 400 + i * 150, a = k.A(i + 1);
      rise(a, () => { rr(960, y - 50, 800, 110, 16, 'rgba(255,255,255,.05)', 'rgba(255,255,255,.16)', 2); txt(s[0], 995, y + 5, { size: 30, weight: 500 }); });
      stamp(s[1], 1640, y + 5, s[2], -.06, .75, ease((k.S(i + 1) - .7) / .5));
    });
  });

  def('skim-scan', { kicker: 'READING TIP', title: 'Skim first, then scan' }, (k, col) => {
    const paras = [[0, 4], [5, 3], [9, 4], [14, 3]];
    rise(k.A(0), () => {
      paper(220, 330, 780, 520, {});
      paras.forEach(([s, n], pi) => { for (let r = 0; r < n; r++) { const y = 370 + (s + r) * 27; const w = r === n - 1 ? 300 + noise(s + r) * 200 : 680; line(260, y, 260 + w, y, '#a0a6b0', 7); } });
    });
    paras.forEach(([s], pi) => highlight(254, 370 + s * 27 - 11, 692, 22, '#f2d27a', ease((k.S(1) - .2 - pi * .35) / .5)));
    const spots = [[520, 2], [760, 6], [380, 11], [640, 15]];
    spots.forEach(([x, r], i) => { const a = ease((k.S(2) - .3 - i * .35) / .3); if (a > 0) rr(x, 370 + r * 27 - 13, 80, 26, 6, hexA(C.blue, .7 * a)); });
    alpha(k.A(2), () => { const s = clamp((k.S(2) - .3) / 1.4), i = Math.min(3, Math.floor(s * 4)), q = (s * 4) % 1; const [x, r] = spots[i]; const [px, pr] = spots[Math.max(0, i - 1)]; const mx = mix(px, x, ease(q * 2)) + 40, my = 370 + mix(pr, r, ease(q * 2)) * 27; circle(mx, my, 54, 'rgba(255,255,255,.08)', C.ink, 5); line(mx + 38, my + 38, mx + 86, my + 86, C.ink, 10); });
    alpha(k.A(0) * (1 - k.A(1) * .7), () => { rr(1120, 380, 560, 110, 18, 'rgba(255,255,255,.04)', hexA(C.red, .6), 2); txt('Every word, line by line', 1170, 436, { size: 28, weight: 600 }); cross(1630, 436, 34, C.red, ease((k.S(0) - .8) / .5)); });
    rise(k.A(1), () => { rr(1120, 520, 560, 130, 18, hexA('#f2d27a', .12), '#f2d27a', 2); txt('Skim', 1160, 562, { size: 34, weight: 400, family: 'serif', color: '#f2d27a' }); txt('the main idea of each paragraph', 1160, 610, { size: 24, weight: 500 }); });
    rise(k.A(2), () => { rr(1120, 680, 560, 130, 18, hexA(C.blue, .12), C.blue, 2); txt('Scan', 1160, 722, { size: 34, weight: 400, family: 'serif', color: C.blue }); txt('names, numbers, key words', 1160, 770, { size: 24, weight: 500 }); });
  });

  def('reading-time', { kicker: 'READING TIP', title: 'Manage the clock' }, (k, col) => {
    const x0 = 220, w = 1480;
    for (let i = 0; i < 3; i++) {
      const a = k.A(0, .5, i * .25);
      rise(a, () => { rr(x0 + i * w / 3 + 4, 360, w / 3 - 8, 100, 14, hexA(col, .14 + i * .06), col, 2); txt(`Section ${i + 1}`, x0 + i * w / 3 + 30, 410, { size: 28, weight: 600 }); txt('≈ 20 min', x0 + (i + 1) * w / 3 - 30, 410, { size: 26, weight: 400, family: 'serif', color: col, align: 'right' }); });
    }
    alpha(k.A(0), () => { const ph = clamp(k.lt / 7); line(x0 + w * ph, 340, x0 + w * ph, 480, C.ink, 3); circle(x0 + w * ph, 340, 7, C.ink); });
    rise(k.A(1), () => {
      paper(220, 540, 760, 260, {});
      txt('23.  Which paragraph mentions…?', 260, 600, { size: 28, weight: 600, color: DARK });
      const s = k.S(1);
      [['Guess', 1.0], ['Flag', 1.5], ['Move on', 2.0]].forEach(([l, d], i) => { const a = ease((s - d) / .4); pop(a, 340 + i * 230, 720, () => { rr(-100, -32, 200, 64, 32, i === 0 ? hexA(col, .25) : i === 1 ? hexA(C.red, .2) : hexA(C.green, .2), i === 0 ? col : i === 1 ? C.red : C.green, 2); txt(l, 0, 2, { size: 24, weight: 700, color: DARK, align: 'center' }); }); });
      alpha(ease((s - 1.5) / .4), () => icon('flag', 920, 600, 50, C.red, 8));
    });
    rise(k.A(2), () => {
      rr(1080, 540, 620, 110, 16, 'rgba(255,255,255,.05)', hexA(C.red, .6), 2); rr(1110, 565, 150, 60, 8, '#fff', C.rule, 2); txt('Blank: never scores', 1300, 596, { size: 26, weight: 600 });
      rr(1080, 690, 620, 110, 16, 'rgba(255,255,255,.05)', hexA(C.green, .6), 2); rr(1110, 715, 150, 60, 8, '#fff', C.rule, 2); txt('B', 1185, 746, { size: 30, weight: 700, color: '#1b4fa0', align: 'center' }); txt('A guess: a chance', 1300, 746, { size: 26, weight: 600 });
    });
  });
})();
