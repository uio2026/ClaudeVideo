/* Main: formula definitions, frame compositor, preview player, render hooks. */
'use strict';
(function () {
  const RENDER = new URLSearchParams(location.search).has('render');
  if (RENDER) document.body.classList.add('render');

  // ---------------------------------------------------------------- formulas
  const G = C.gold2, Cy = C.cyan, Ro = C.rose;
  const defs = [
    ['babylon', String.raw`1 + \tfrac{24}{60} + \tfrac{51}{60^2} + \tfrac{10}{60^3}`, 46],
    ['pyth', String.raw`a^2 + b^2 = c^2`, 78, G, 16],
    ['arch', String.raw`\tfrac{223}{71} \;<\; \pi \;<\; \tfrac{22}{7}`, 54, G, 10],
    ['zu', String.raw`\pi \approx \tfrac{355}{113} = 3.1415929\ldots`, 50, G, 10],
    ['brahma', String.raw`a - a = 0`, 66, G, 12],
    ['khw1', String.raw`x^2 + 10x = 39`, 50],
    ['khw2', String.raw`x^2 + 10x + 25 = 39 + 25`, 50],
    ['khw3', String.raw`(x+5)^2 = 64`, 50],
    ['khw4', String.raw`x = 3`, 58, G, 14],
    ['cx0', String.raw`y = \tfrac{1}{4}x^2`, 52, G, 8],
    ['cx1', String.raw`y = \tfrac{1}{12}x^3 - x`, 52, G, 8],
    ['cx2', String.raw`x^2 + y^2 = 9`, 52, G, 8],
    ['cx3', String.raw`y = 2\sin x`, 52, G, 8],
    ['newton', String.raw`\dot{x},\;\; \ddot{x}`, 58, Cy, 8],
    ['leibniz', String.raw`\frac{dy}{dx}, \quad \int y\,dx`, 50, Cy, 8],
    ['deriv', String.raw`f'(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h}`, 40, Ro, 6],
    ['int', String.raw`\int_a^b f(x)\,dx = \lim_{n\to\infty} \sum_{i=1}^{n} f(x_i)\,\Delta x`, 40, Cy, 6],
    ['grav', String.raw`F = G\,\frac{m_1 m_2}{r^2}`, 54, G, 12],
    ['eitheta', String.raw`e^{i\theta} = \cos\theta + i\sin\theta`, 38, '#cfe1ff'],
    ['euler', String.raw`e^{i\pi} + 1 = 0`, 140, G, 26],
    ['gauss', String.raw`f(x) = \frac{1}{\sigma\sqrt{2\pi}}\, e^{-\frac{(x-\mu)^2}{2\sigma^2}}`, 42, Cy, 8],
    ['fourier', String.raw`f(t) = \sum_{n} c_n\, e^{\,i n \omega t}`, 44, G, 8],
    ['hyp', String.raw`\alpha + \beta + \gamma < \pi`, 48, G, 8],
    ['efe', String.raw`G_{\mu\nu} + \Lambda g_{\mu\nu} = \frac{8\pi G}{c^4}\, T_{\mu\nu}`, 50, G, 10],
    ['quintic', String.raw`x^5 - x - 1 = 0`, 64, C.violet, 12],
    ['cantor', String.raw`|\mathbb{N}| = \aleph_0 \;<\; 2^{\aleph_0} = |\mathbb{R}|`, 46, G, 10],
    ['lorenz', String.raw`\begin{aligned} \dot x &= \sigma (y - x) \\ \dot y &= x(\rho - z) - y \\ \dot z &= xy - \beta z \end{aligned}`, 40, '#cfe1ff', 4],
    ['mandel', String.raw`z_{n+1} = z_n^{\,2} + c`, 60, '#ffffff', 14],
    ['fermat', String.raw`x^n + y^n = z^n`, 90, G, 16],
    ['ell', String.raw`y^2 = x^3 - x`, 40, Cy, 8],
    ['zeta', String.raw`\zeta(s) = \sum_{n=1}^{\infty} \frac{1}{n^s} = \prod_{p\ \text{prime}} \frac{1}{1 - p^{-s}}`, 40, '#ffffff', 6],
    ['rh', String.raw`\operatorname{Re}(s) = \tfrac{1}{2}`, 38, Ro, 8],
    ['gps', String.raw`\Delta t \approx 38\ \mu\text{s} / \text{day}`, 52, G, 10],
    ['dft', String.raw`X_k = \sum_{n=0}^{N-1} x_n\, e^{-2\pi i k n / N}`, 36, '#dfe7ff', 4],
    ['maxwell', String.raw`\begin{aligned} \nabla \cdot \mathbf{E} &= \frac{\rho}{\varepsilon_0} \\[2pt] \nabla \cdot \mathbf{B} &= 0 \\[2pt] \nabla \times \mathbf{E} &= -\frac{\partial \mathbf{B}}{\partial t} \\[2pt] \nabla \times \mathbf{B} &= \mu_0 \mathbf{J} + \mu_0 \varepsilon_0 \frac{\partial \mathbf{E}}{\partial t} \end{aligned}`, 40, '#e8eefc', 6],
    ['light', String.raw`c = \frac{1}{\sqrt{\mu_0 \varepsilon_0}}`, 40, G, 8],
    ['gd', String.raw`\theta \;\leftarrow\; \theta - \eta\, \nabla L(\theta)`, 52, G, 10],
  ];
  defs.forEach(d => defTex(d[0], d[1], d[2], d[3] || C.white, d[4] || 0));

  // ---------------------------------------------------------------- compositor
  const canvas = document.getElementById('c'), ctx = canvas.getContext('2d');
  const hud = document.getElementById('hud'), hctx = hud.getContext('2d');
  const buf = document.createElement('canvas'); buf.width = W; buf.height = H; const bctx = buf.getContext('2d');
  const scenes = TIMELINE.scenes.map(sc => ({ sc, S: new SceneTime(sc), mod: SCENES[sc.id] }));
  const XF = 0.6;
  const DUR = TIMELINE.duration;

  function renderFrame(T) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
    BG.draw(ctx, T);
    scenes.forEach((o, i) => {
      if (T < o.sc.start - XF || T >= o.sc.end + XF) return;
      let a = 1;
      if (i > 0) a *= sstep(o.sc.start - XF, o.sc.start + XF, T);
      if (i < scenes.length - 1) a *= 1 - sstep(o.sc.end - XF, o.sc.end + XF, T);
      if (a <= 0.002) return;
      o.S.t = T - o.sc.start;
      SCENE_ALPHA = a;
      if (a >= 0.998) { ctx.save(); o.mod.draw(ctx, o.S); ctx.restore(); }
      else {
        bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.globalAlpha = 1; bctx.clearRect(0, 0, W, H);
        bctx.save(); o.mod.draw(bctx, o.S); bctx.restore();
        ctx.save(); ctx.globalAlpha = a; ctx.drawImage(buf, 0, 0); ctx.restore();
      }
    });
    SCENE_ALPHA = 1;
    BG.vignette(ctx);
    BG.grain(ctx, T);
    // global fade in / out
    const k = Math.max(1 - sstep(0, 1.4, T), sstep(DUR - 2.2, DUR - 0.2, T));
    if (k > 0) { ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    hctx.clearRect(0, 0, W, H);
    HUD.draw(hctx, T);
    flushTex();
    const sa = SUBS.update(T);
    const lg = scenes.find(o => o.sc.id === 'logic').sc;
    const bright = sstep(lg.lines[3].start - 0.6, lg.lines[3].start + 0.2, T) * (1 - sstep(lg.end - 0.4, lg.end + 0.4, T));
    const ga = sa * (0.38 + 0.42 * bright);
    if (ga > 0.003) {
      const g = hctx.createLinearGradient(0, 860, 0, H);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.45, `rgba(0,0,0,${ga * 0.75})`); g.addColorStop(1, `rgba(0,0,0,${ga})`);
      hctx.fillStyle = g; hctx.fillRect(0, 860, W, H - 860);
    }
  }

  async function ready() {
    const loads = ['500 150px "Cormorant Garamond"', '400 40px "Cormorant Garamond"', '600 40px "Cormorant Garamond"', '300 40px "Cormorant Garamond"',
      'italic 400 50px "Cormorant Garamond"', 'italic 500 50px "Cormorant Garamond"',
      '300 30px Inter', '400 30px Inter', '500 30px Inter', '600 30px Inter',
      'italic 40px KaTeX_Math', '40px KaTeX_Main', '40px KaTeX_Size1', '40px KaTeX_Size2', '40px KaTeX_AMS', 'bold 40px KaTeX_Main',
      '500 40px "Noto Serif SC"', '400 30px "Noto Sans SC"', '500 30px "Noto Sans SC"'];
    await Promise.all(loads.map(f => document.fonts.load(f, 'Aaπ数学0123').catch(() => null)));
    await document.fonts.ready;
    renderFrame(0.01); renderFrame(0.02);
    await new Promise(r => setTimeout(r, 300));
    window.READY = true;
  }
  window.renderFrame = renderFrame;
  window.DURATION = DUR;

  // ---------------------------------------------------------------- preview player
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
