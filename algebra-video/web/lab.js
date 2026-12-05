window.LAB = () => {
  let st = CUBE.solved();
  for (const m of ["R'", "D'", 'R', 'U', "R'", 'D', 'R', "U'"]) st = CUBE.apply(st, m, 1);
  const mv = CUBE.moved(st);
  const s0 = CUBE.solved();
  const cubies = new Set([...mv].map(i => s0[i].p.join()));
  document.title = JSON.stringify({ n: mv.size, cubies: [...cubies] });
  let st2 = CUBE.solved();
  for (const m of ['R', 'U', "R'", "U'"]) st2 = CUBE.apply(st2, m, 1);
  const c2 = new Set([...CUBE.moved(st2)].map(i => s0[i].p.join()));
  let st3 = CUBE.solved(); for (let k = 0; k < 4; k++) st3 = CUBE.apply(st3, 'R', 1);
  document.title += ' | sexy ' + c2.size + ' | R4 ' + CUBE.moved(st3).size;
  const ctx = document.getElementById('c').getContext('2d');
  ctx.fillStyle = '#05040d'; ctx.fillRect(0, 0, W, H);
  CUBE.draw(ctx, 500, 540, 300, st, { yaw: 0.62, pitch: 0.5, highlight: mv, dim: 0.5 });
  CUBE.draw(ctx, 1400, 540, 300, CUBE.solved(), { yaw: 0.62, pitch: 0.5 });
};
