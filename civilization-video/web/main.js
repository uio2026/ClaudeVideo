/* Frame compositor, preview player and render hooks. */
'use strict';
(function () {
  const RENDER = QS.has('render');
  if (RENDER) document.body.classList.add('render');
  const canvas = document.getElementById('c'), ctx = canvas.getContext('2d');
  const hud = document.getElementById('hud'), hctx = hud.getContext('2d');
  const buf = document.createElement('canvas'); buf.width = W; buf.height = H; const bctx = buf.getContext('2d');
  const scenes = TIMELINE.scenes.map(sc => ({ sc, S: new SceneTime(sc), mod: SCENES[sc.id] || { draw() {} } }));
  const XF = 0.7;
  const DUR = TIMELINE.duration;

  function reset(c) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; }
  function renderFrame(T) {
    reset(ctx);
    BG.wall(ctx);
    scenes.forEach((o, i) => {
      const xin = o.mod.xin ?? XF, xout = o.mod.xout ?? XF;
      if (T < o.sc.start - xin || T >= o.sc.end + xout) return;
      let a = 1;
      if (i > 0) a *= sstep(o.sc.start - xin, o.sc.start + xin, T);
      if (i < scenes.length - 1) a *= 1 - sstep(o.sc.end - xout, o.sc.end + xout, T);
      if (a <= 0.002) return;
      o.S.t = T - o.sc.start;
      if (a >= 0.998) { ctx.save(); o.mod.draw(ctx, o.S, T); ctx.restore(); reset(ctx); }
      else {
        reset(bctx); bctx.clearRect(0, 0, W, H);
        bctx.save(); o.mod.draw(bctx, o.S, T); bctx.restore();
        ctx.save(); ctx.globalAlpha = a; ctx.drawImage(buf, 0, 0); ctx.restore();
      }
    });
    BG.finish(ctx, T);
    const k = Math.max(1 - sstep(0.0, 1.6, T), sstep(DUR - 2.0, DUR - 0.1, T));
    if (k > 0) { ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    hctx.clearRect(0, 0, W, H);
    const sa = SUBS.update(T);
    if (sa > 0.003) {
      const g = hctx.createLinearGradient(0, 860, 0, H);
      g.addColorStop(0, 'rgba(6,4,2,0)'); g.addColorStop(0.45, `rgba(6,4,2,${0.32 * sa})`); g.addColorStop(1, `rgba(6,4,2,${0.58 * sa})`);
      hctx.fillStyle = g; hctx.fillRect(0, 860, W, H - 860);
    }
  }

  async function ready() {
    const loads = ['400 60px Cinzel', '500 60px Cinzel', '600 60px Cinzel', '700 60px Cinzel',
      '300 60px "Cormorant Garamond"', '400 60px "Cormorant Garamond"', '500 60px "Cormorant Garamond"', '600 60px "Cormorant Garamond"',
      'italic 400 60px "Cormorant Garamond"', 'italic 500 60px "Cormorant Garamond"',
      '300 30px Inter', '400 30px Inter', '500 30px Inter', '600 30px Inter',
      '400 40px "Noto Serif SC"', '500 40px "Noto Serif SC"', '400 30px "Noto Sans SC"', '500 30px "Noto Sans SC"', '40px STKaiti', '40px "Palatino Linotype"'];
    await Promise.all(loads.map(f => document.fonts.load(f, 'Aa薪火文明0123ὁβίος').catch(() => null)));
    await document.fonts.ready;
    await loadAssets();
    BG.setup(); MAP.setup(); GL.setup();
    for (const k in SCENES) if (SCENES[k].setup) SCENES[k].setup();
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
    let T = parseFloat(QS.get('t') || '0'), playing = false, last = 0;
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
