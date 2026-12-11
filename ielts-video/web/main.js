// Frame engine: background, header, chapter cards, shot cross-fades and captions.
(function () {
  const { W, H, C, SKILL, clamp, ease, mix, hexA, txt, rr, line, icon, chip, alpha, at, measure } = K;
  const TL = window.TIMELINE;
  const canvas = document.getElementById('frame');
  const main = canvas.getContext('2d');
  const mkLayer = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const layers = [mkLayer(), mkLayer()];
  const enEl = document.querySelector('#subs .en'), zhEl = document.querySelector('#subs .zh'), subBox = document.getElementById('subs');
  const SCENE_SKILL = { listening: 'L', reading: 'R', writing: 'W', speaking: 'S' };
  window.MISSES = [];

  // One visual state per narrated line, plus a chapter card before each chapter's first line.
  const states = [];
  for (const sc of TL.scenes) {
    if (sc.chapter) states.push({ type: 'chapter', scene: sc, start: sc.start });
    sc.lines.forEach((ln, i) => states.push({ type: 'shot', scene: sc, line: ln, start: (i === 0 && !sc.chapter) ? sc.start : ln.start }));
  }
  for (const s of TL.scenes.flatMap(sc => sc.lines)) if (!window.SHOTS[s.shot]) window.MISSES.push(s.shot);

  function background(t, skill) {
    const X = main; K.X = X;
    const g = X.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#101b29'); g.addColorStop(.55, '#0c1520'); g.addColorStop(1, '#0a1019'); X.fillStyle = g; X.fillRect(0, 0, W, H);
    const col = skill ? SKILL[skill].c : '#5aa9ff';
    const gx = 1380 + 160 * Math.sin(t * .05), gy = 420 + 60 * Math.cos(t * .043);
    const rg = X.createRadialGradient(gx, gy, 0, gx, gy, 900); rg.addColorStop(0, hexA(col, .13)); rg.addColorStop(1, hexA(col, 0)); X.fillStyle = rg; X.fillRect(0, 0, W, H);
    const rg2 = X.createRadialGradient(360, 760, 0, 360, 760, 700); rg2.addColorStop(0, 'rgba(240,200,140,.06)'); rg2.addColorStop(1, 'rgba(240,200,140,0)'); X.fillStyle = rg2; X.fillRect(0, 0, W, H);
    // faint ruled lines, like an answer sheet seen in the dark
    X.save(); X.globalAlpha = .05; const off = (t * 5) % 54;
    for (let y = 130 - off; y < H; y += 54) { X.fillStyle = '#9fc3ff'; X.fillRect(0, y, W, 1); }
    X.fillStyle = '#ff8a7a'; X.fillRect(96, 120, 1.5, H); X.restore();
    const sh = X.createLinearGradient(0, H * .72, 0, H); sh.addColorStop(0, 'rgba(6,10,16,0)'); sh.addColorStop(1, 'rgba(6,10,16,.78)'); X.fillStyle = sh; X.fillRect(0, H * .72, W, H * .28);
  }

  function header(t, scene) {
    K.X = main;
    txt('IELTS, EXPLAINED', 60, 58, { size: 20, weight: 700, color: C.ink, spacing: 4 });
    txt('雅思考试全解析', 60 + measure('IELTS, EXPLAINED', 20, 700) + 4 * 16 + 26, 58, { size: 19, weight: 500, color: C.muted });
    const active = SCENE_SKILL[scene.id];
    let x = W - 60;
    for (const k of ['S', 'W', 'R', 'L']) {
      const s = SKILL[k]; const on = active === k; const dim = active && !on;
      const w = measure(s.en, 18, 650) + 64;
      x -= w;
      main.save(); main.globalAlpha = dim ? .38 : (scene.id === 'day' ? .95 : .75);
      rr(x, 36, w, 44, 22, on ? hexA(s.c, .22) : 'rgba(255,255,255,.04)', on ? s.c : 'rgba(255,255,255,.14)', 1.5);
      icon(s.icon, x + 24, 58, 22, on ? s.c : C.muted, 9);
      txt(s.en, x + 42, 59, { size: 18, weight: 650, color: on ? C.ink : C.muted });
      main.restore();
      x -= 12;
    }
    rr(60, 100, W - 120, 2, 1, 'rgba(255,255,255,.08)');
    rr(60, 100, (W - 120) * clamp(t / TL.duration), 2, 1, active ? SKILL[active].c : '#e8dcc0');
  }

  function cueStarts(ln) { return (ln.chunks || []).map((c, i) => i === 0 ? ln.start - .05 : c.s + .1); }

  function drawChapter(X, st, t) {
    const sc = st.scene, ch = sc.chapter, lt = t - st.start;
    const sk = SCENE_SKILL[sc.id]; const col = sk ? SKILL[sk].c : '#e8c98a';
    const a = ease(lt / .8), b = ease((lt - .25) / .8), c2 = ease((lt - .5) / .8);
    K.X = X;
    alpha(a, () => { txt(ch.num, 260 - (1 - a) * 40, 470, { size: 230, weight: 400, family: 'serif', color: hexA(col, .9), align: 'left' }); });
    line(260, 600, 260 + 1100 * b, 600, hexA(col, .7), 3);
    alpha(b, () => txt(ch.en, 262, 680 + (1 - b) * 20, { size: 84, weight: 400, family: 'serif', color: C.ink }));
    alpha(c2, () => txt(ch.zh, 266, 770 + (1 - c2) * 16, { size: 42, weight: 500, color: hexA(col, .95), spacing: 6 }));
    if (sk) alpha(c2, () => { K.X.save(); K.X.globalAlpha *= .9; icon(SKILL[sk].icon, 1560, 520, 220 + 20 * c2, col, 5); K.X.restore(); });
    else alpha(c2, () => icon(sc.id === 'day' ? 'clock' : sc.id === 'scores' ? 'target' : sc.id === 'prepare' ? 'calendar' : sc.id === 'testday' ? 'id' : 'globe', 1560, 520, 230, col, 5));
  }

  function drawShot(X, st, t) {
    const ln = st.line, shot = window.SHOTS[ln.shot]; K.X = X;
    if (!shot) { txt('missing shot ' + ln.shot, 200, 400, { size: 40, color: '#f55' }); return; }
    const starts = cueStarts(ln);
    const lt = t - st.start;
    const p = clamp((t - ln.start) / Math.max(.01, ln.end - ln.start));
    const k = {
      t, lt, p, n: starts.length, line: ln,
      A: (i, d = .6, off = 0) => i >= starts.length ? 0 : ease((t - starts[i] - off) / d),
      S: i => t - (starts[Math.min(i, starts.length - 1)]),
      step: starts.reduce((acc, s, i) => t >= s ? i : acc, 0),
    };
    const sk = shot.skill || SCENE_SKILL[st.scene.id];
    const col = sk ? SKILL[sk].c : (shot.accent || '#e8c98a');
    X.save();
    const push = 1 + .014 * ease(p);
    X.translate(W / 2, 560); X.scale(push, push); X.translate(-W / 2, -560);
    if (!shot.bare) {
      const e = ease(lt / .6);
      alpha(e, () => {
        if (shot.kicker) chip(shot.kicker, 120, 176, col, { size: 17 });
        txt(shot.title, 120, 246 + (1 - e) * 14, { size: 52, weight: 400, family: 'serif', color: C.ink });
      });
    }
    shot.draw(k, col);
    X.restore();
  }

  function drawState(X, st, t) {
    X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, W, H); X.globalAlpha = 1;
    if (st.type === 'chapter') drawChapter(X, st, t); else drawShot(X, st, t);
  }

  function stateAt(t) { let i = 0; for (let j = 0; j < states.length; j++) if (states[j].start <= t) i = j; return i; }

  function subtitle(t) {
    let cue = null, ln = null;
    for (const sc of TL.scenes) for (const l of sc.lines) if (t >= l.chunks[0].s && t < l.chunks[l.chunks.length - 1].e) { ln = l; cue = l.chunks.find(c => t >= c.s && t < c.e); }
    if (!cue) { subBox.style.opacity = '0'; return; }
    if (enEl.textContent !== cue.en) { enEl.textContent = cue.en; zhEl.textContent = cue.zh; }
    const first = ln.chunks[0].s, last = ln.chunks[ln.chunks.length - 1].e;
    const fi = clamp((t - first) / .2), fo = clamp((last - t) / .25);
    // a gentle dip between phrases of the same statement
    const inner = ln.chunks.map(c => c.s).filter(s => s > first + .01);
    let dip = 1; for (const s of inner) dip = Math.min(dip, clamp(Math.abs(t - s) / .12) * .65 + .35);
    subBox.style.opacity = String(Math.min(ease(fi), ease(fo), dip));
  }

  function renderFrame(t) {
    const i = stateAt(t), st = states[i];
    const sc = st.scene;
    background(t, SCENE_SKILL[sc.id]);
    header(t, sc);
    const FADE = .5;
    const into = t - st.start;
    drawState(layers[0].getContext('2d'), st, t);
    if (i > 0 && into < FADE) {
      const prev = states[i - 1];
      drawState(layers[1].getContext('2d'), prev, Math.max(t, prev.line ? prev.line.end : t));
      // the old shot clears a little before the new one settles, so two titles never sit on top of each other
      main.globalAlpha = 1 - ease(into / (FADE * .6)); main.drawImage(layers[1], 0, 0);
      main.globalAlpha = ease((into - FADE * .2) / (FADE * .8)); main.drawImage(layers[0], 0, 0);
      main.globalAlpha = 1;
    } else main.drawImage(layers[0], 0, 0);
    subtitle(t);
  }

  window.DURATION = TL.duration;
  window.renderFrame = renderFrame;
  document.fonts.ready.then(() => { window.READY = true; renderFrame(0); });
})();
