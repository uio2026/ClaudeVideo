window.LAB = () => {
  const ctx = document.getElementById('c').getContext('2d');
  ctx.fillStyle = '#05040d'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.beginPath(); ctx.rect(40, 40, 900, 1000); ctx.clip();
  starCross(ctx, 490, 540, 180, { x0: 40, y0: 40, x1: 940, y1: 1040 });
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.arc(1420, 540, 300, 0, TAU); ctx.clip();
  starCross(ctx, 1420, 540, 120, { rot: 0.2, x0: 1100, y0: 220, x1: 1740, y1: 860 });
  ctx.restore();
};
