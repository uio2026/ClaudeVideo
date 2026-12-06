/* Frame compositor, preview player and render hooks. */
'use strict';
(function () {
  const RENDER = new URLSearchParams(location.search).has('render');
  if (RENDER) document.body.classList.add('render');

  const canvas = document.getElementById('c'), ctx = canvas.getContext('2d');
  const hud = document.getElementById('hud'), hctx = hud.getContext('2d');
  const buf = document.createElement('canvas'); buf.width = W; buf.height = H; const bctx = buf.getContext('2d');
  const scenes = TIMELINE.scenes.map(sc => ({ sc, S: new SceneTime(sc), mod: SCENES[sc.id] || { draw() {} } }));
  const XF = 0.6;
  const DUR = TIMELINE.duration;

  function renderFrame(T) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
    const vis = [];
    scenes.forEach((o, i) => {
      if (T < o.sc.start - XF || T >= o.sc.end + XF) return;
      let a = 1;
      if (i > 0) a *= sstep(o.sc.start - XF, o.sc.start + XF, T);
      if (i < scenes.length - 1) a *= 1 - sstep(o.sc.end - XF, o.sc.end + XF, T);
      if (a > 0.002) vis.push([o, a]);
    });
    let starA = 0;
    for (const [o, a] of vis) {
      o.S.t = T - o.sc.start;
      const d = typeof o.mod.stars === 'function' ? o.mod.stars(o.S) : (o.mod.stars ?? 1);
      starA += a * d;
    }
    BG.draw(ctx, T, vis.map(([o, a]) => [o.sc.id, a]), starA);
    for (const [o, a] of vis) {
      o.S.t = T - o.sc.start;
      SCENE_ALPHA = a;
      if (a >= 0.998) { ctx.save(); o.mod.draw(ctx, o.S, T); ctx.restore(); }
      else {
        bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.globalAlpha = 1; bctx.globalCompositeOperation = 'source-over'; bctx.clearRect(0, 0, W, H);
        bctx.save(); o.mod.draw(bctx, o.S, T); bctx.restore();
        ctx.save(); ctx.globalAlpha = a; ctx.drawImage(buf, 0, 0); ctx.restore();
      }
    }
    SCENE_ALPHA = 1;
    BG.vignette(ctx);
    BG.grain(ctx, T);
    const k = Math.max(1 - sstep(0.0, 1.6, T), sstep(DUR - 2.0, DUR - 0.1, T));
    if (k > 0) { ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    hctx.clearRect(0, 0, W, H);
    HUD.draw(hctx, T);
    flushTex();
    const sa = SUBS.update(T);
    if (sa > 0.003) {
      const g = hctx.createLinearGradient(0, 850, 0, H);
      g.addColorStop(0, 'rgba(3,2,10,0)'); g.addColorStop(0.45, `rgba(3,2,10,${0.36 * sa})`); g.addColorStop(1, `rgba(3,2,10,${0.62 * sa})`);
      hctx.fillStyle = g; hctx.fillRect(0, 850, W, H - 850);
    }
  }

  async function ready() {
    const loads = ['500 150px "Cormorant Garamond"', '400 40px "Cormorant Garamond"', '600 40px "Cormorant Garamond"', '300 40px "Cormorant Garamond"',
      'italic 400 50px "Cormorant Garamond"', 'italic 500 50px "Cormorant Garamond"',
      '300 30px Inter', '400 30px Inter', '500 30px Inter', '600 30px Inter',
      'italic 40px KaTeX_Math', '40px KaTeX_Main', '40px KaTeX_Size1', '40px KaTeX_Size2', '40px KaTeX_Size3', '40px KaTeX_Size4', '40px KaTeX_AMS', 'bold 40px KaTeX_Main',
      '500 40px "Noto Serif SC"', '400 30px "Noto Sans SC"', '500 30px "Noto Sans SC"'];
    await Promise.all(loads.map(f => document.fonts.load(f, 'Aaπ数学0123').catch(() => null)));
    await document.fonts.ready;
    for (const k in SCENES) if (SCENES[k].setup) SCENES[k].setup();
    if (window.SETUP) for (const f of window.SETUP) f();
    renderFrame(0.01); renderFrame(0.02);
    await new Promise(r => setTimeout(r, 300));
    window.READY = true;
  }
  window.renderFrame = renderFrame;
  window.DURATION = DUR;

  if (!RENDER) {
    const stage = document.getElementById('stage');
    const fit = () => { const s = Math.min(innerWidth / W, (innerHeight - 44) / H); stage.style.transform = `scale(${s})`; };
    addEventListener('resize', fit); fit();
    const audio = document.getElementById('audio');
    audio.src = '../build/preview_mix.m4a';
    const play = document.getElementById('play'), scrub = document.getElementById('scrub'), clock = document.getElementById('clock');
    let T = parseFloat(new URLSearchParams(location.search).get('t') || '0'), playing = false, last = 0;
    const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    play.onclick = () => { playing = !playing; play.textContent = playing ? '❚❚ Pause' : '▶ Play'; if (playing) { audio.currentTime = T; audio.play().catch(() => {}); } else audio.pause(); last = performance.now(); };
    scrub.oninput = () => { T = scrub.value / 1000 * DUR; audio.currentTime = T; };
    addEventListener('keydown', e => { if (e.code === 'Space') play.onclick(); if (e.code === 'ArrowRight') { T += 5; audio.currentTime = T; } if (e.code === 'ArrowLeft') { T = Math.max(0, T - 5); audio.currentTime = T; } });
    const loop = now => {
      if (playing) { if (!audio.paused && audio.readyState >= 2) T = audio.currentTime; else T += (now - last) / 1000; }
      last = now;
      if (T > DUR) { T = DUR; playing = false; play.textContent = '▶ Play'; }
      renderFrame(T); scrub.value = T / DUR * 1000; clock.textContent = `${fmt(T)} / ${fmt(DUR)}`;
      requestAnimationFrame(loop);
    };
    ready().then(() => requestAnimationFrame(loop));
  } else ready();
})();
