/* Scratch page for tuning shaders and objects outside the film's timeline.
   node tools/lab.mjs out.jpg [wall | kal | cube]   (writes a 1920x1080 screenshot) */
window.LAB = () => {
  const ctx = document.getElementById('c').getContext('2d');
  ctx.fillStyle = '#05040d'; ctx.fillRect(0, 0, W, H);
  const arg = new URLSearchParams(location.search).get('arg') || 'wall';
  if (arg === 'wall') {
    // all 17 wallpaper groups, from their symmetry operations
    const panels = WALLPAPER.ORDER.map((g, i) => ({ x: 30 + (i % 6) * 315, y: 30 + Math.floor(i / 6) * 345, w: 295, h: 300, group: g, cell: 92, hue: i * 0.05, msize: 0.15, mc: [0.3, 0.22], radius: 14, showCell: 1 }));
    ctx.drawImage(GL.wallpaper(panels), 0, 0);
    WALLPAPER.ORDER.forEach((g, i) => text(ctx, g, 30 + (i % 6) * 315 + 147, 30 + Math.floor(i / 6) * 345 + 318, { size: 24, font: F.sans, color: '#ff0' }));
  } else if (arg === 'kal') {
    const v = [{ N: 6, zoom: 2.0, kc: [0.62, 0.62], mode: 1, hue: 0.3 }, { N: 12, zoom: 1.8, kc: [0.7, 0.75], mode: 1, hue: 0.45 }];
    GL.kaleido({ ...v[0], cx: -9999, cy: -9999, R: 1, bright: 0 });
    v.forEach((o, i) => GL.kaleido({ ...o, cx: 480 + i * 960, cy: 540, R: 470, bright: 1.1 }, false));
    ctx.drawImage(GL.canvas, 0, 0);
  } else if (arg === 'cube') {
    // the commutator [R' D' R, U] moves exactly three corners
    let st = CUBE.solved();
    for (const m of ["R'", "D'", 'R', 'U', "R'", 'D', 'R', "U'"]) st = CUBE.apply(st, m, 1);
    const mv = CUBE.moved(st);
    document.title = 'moved stickers: ' + mv.size;
    CUBE.draw(ctx, 960, 540, 360, st, { yaw: 0.62, pitch: 0.5, highlight: mv, dim: 0.5 });
  }
};
