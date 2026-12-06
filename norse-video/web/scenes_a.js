/* Opening and chapters I-IV. (Engine test scene; replaced in Task 4.) */
'use strict';
const K = (t, u, v, z, r = 0, lin = false) => [t, { u, v, z, r, lin }];
SCENES.opening = {
  draw(ctx, S, T) {
    drawArt(ctx, 'volva', { u: 0.5, v: 0.5, z: fitZ('volva', 0.55) });
    grade(ctx, 'fire', 0.8, S.t);
    nameTag(ctx, 'Óðinn', 'Odin', '奥丁', 120, 300, 1);
    worldMap(ctx, 1380, 470, 300, 1, (S.t % 20) / 20, S.t);
    refrain(ctx, S.t > 50 && S.t < 60 ? 1 : 0);
    credit(ctx, 'volva', 1);
  },
};
SCENES.void = {
  draw(ctx, S) {
    drawArt(ctx, 'eismeer', { u: 0.5, v: 0.5, z: 1.1 });
    grade(ctx, 'cold', 1, S.t);
    chapterCard(ctx, S, 1 - sstep(4, 5, S.t));
  },
};
