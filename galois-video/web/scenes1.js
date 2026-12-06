/* Chapters I–IV. (Engine test scene; replaced in Task 4.) */
'use strict';
SETUP.push(() => {
  defTex('t-quad', String.raw`x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}`, 64, C.white);
  defTex('t-s1', String.raw`x^2 + \tfrac{b}{a}x = -\tfrac{c}{a}`, 44);
  defTex('t-s2', String.raw`\left(x + \tfrac{b}{2a}\right)^2 = \tfrac{b^2 - 4ac}{4a^2}`, 44);
});
SCENES.intro = {
  draw(ctx, S, T) {
    if (S.t < 30) { PROOF_MAP.draw(ctx, 1800, { x: 60, y: 150, w: 1800, h: 700, alpha: 1 }); return; } const y0 = theorem(ctx, { x: 120, y: 200, w: 820, h: 300, title: 'The quadratic formula', zh: '二次求根公式', kind: 'theorem' }, S.fade(0.5));
    tex('t-quad', 530, y0 + 90, { alpha: S.fade(1) });
    steps(ctx, S, [[0, 't-s1'], [1, 't-s2']], 140, 600);
    PROOF_MAP.draw(ctx, 1800, { x: 60, y: 150, w: 1800, h: 700, alpha: 1 });
  },
};
