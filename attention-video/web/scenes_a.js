/* Engine test scene (replaced by the real scenes in Task 5): every component at a sane size. */
'use strict';
SCENES.opening = {
  draw(ctx, S) {
    if (S.t < 12) {
      const T = EX.tokens.en;
      const bx = grid(ctx, EX.X, 200, 150, { kind: 'x', label: 'X', shape: '[4 × 4]', cell: 52, rows: T });
      const bw = grid(ctx, EX.Wq, 500, 150, { kind: 'w', label: 'W_Q', shape: '[4 × 4]', cell: 52 });
      matmul(ctx, EX.X, EX.Wq, EX.Q, { a: bx, b: bw }, [800, 150], 0.6, { kind: 'q', label: 'Q', shape: '[4 × 4]', cell: 52 });
      rowBars(ctx, EX.A[1], 140, 500, 400, 140, { labels: T, title: 'weights of “cat”', hi: 2 });
      slab(ctx, 620, 520, 220, 80, { kind: 'q', shape: '[n × 512]', depth: 3, label: 'Q' });
      const s = Array.from({ length: 100 }, (_, i) => i + 1);
      plot(ctx, { x: 960, y: 480, w: 300, h: 170 }, [{ fn: x => 512 ** -0.5 * Math.min(Math.max(x, 1) ** -0.5, Math.max(x, 1) * 4000 ** -1.5), color: C.gold, p: 1 }],
        { xmin: 0, xmax: 20000, ymin: 0, ymax: 0.0008, xticks: [[0, '0'], [4000, '4k'], [20000, '20k']], yticks: [[0, '0'], [0.0007, '7e-4']], xlabel: 'step', ylabel: 'learning rate', label: 'lr' });
      splitHeads(ctx, 140, 720, 0.7, { w: 640, h: 90 });
      const PE = Array.from({ length: 40 }, (_, p) => Array.from({ length: 128 }, (_, j) => { const i = Math.floor(j / 2), w = 1 / 10000 ** (2 * i / 128); return j % 2 ? Math.cos(p * w) : Math.sin(p * w); }));
      heat(ctx, PE, 900, 720, 360, 130, { key: 'pe-test', label: 'pe' });
      ARCH.draw(ctx, 1340, 90, 0.6, { built: 'all', lit: ['enc-mha'] });
    } else {
      paperFig(ctx, 'fig1', { u: 0.5, v: 0.5, z: 1 }, 1, { box: { x: 100, y: 70, w: 760, h: 770 } });
      ARCH.draw(ctx, 1000, 60, 0.78, { built: 'all', zh: true, lit: ['enc-mha', 'dec-cross'] });
    }
  },
};
