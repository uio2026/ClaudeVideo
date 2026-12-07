/* Engine test scene: three catalog pictures at their catalog moves. Task 4 replaces this file with the film. */
'use strict';
(function () {
  const plan = [['mother', 0, 30], ['nurse', 30, 60], ['garden', 60, 120]];
  const shots = plan.map(([id, t0, t1]) => {
    const m = ART[id].move;
    return { art: id, t0, xf: 1.5, keys: [[t0, m.from], [t1, m.to]] };
  });
  SCENES.mv = { draw(ctx, S) { runShots(ctx, S, shots); } };
})();
