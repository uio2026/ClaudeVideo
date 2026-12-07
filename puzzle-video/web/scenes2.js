/* Scenes 2: the Pyraminx, the Megaminx, the outro and the end card. */
'use strict';
const pyrGroups = name => SOL.pyraminx.steps.find(s => s.name === name).groups.filter(g => g.moves.length);
const PYR_SCR = PUZ.apply(PYR, PUZ.solved(PYR), SOL.pyraminx.scramble);
const PYR_AT = {};
{ let S = PYR_SCR; for (const st of SOL.pyraminx.steps) { PYR_AT[st.name] = S; for (const g of st.groups) for (const m of g.moves) S = PUZ.turn(PYR, S, m[0], m[1]); } PYR_AT.solved = S; }
const pyrKind = id => {
  const pc = PYR.pieces[PYR.piece[id]];
  if (pc.length === 2) return 'edge';
  return ['u', 'l', 'r', 'b'].some(t => PYR.axes[PYR.axis[t]].inLayer[pc[0]]) ? 'tip' : 'centre';
};

// ================================================================== IX · PYRAMINX
SCENES.pyra = (() => {
  const T = new SceneTime(TL('pyra'));
  const st = new Stage(PYR, PUZ.solved(PYR), CAM.pyra());
  const ax = n => PYR.axis[n];
  // the notation demo: R (two layers), then r (only the tip); undo; scramble
  const tCap = T.w(2, 'capital'), tSmall = T.w(2, 'small');
  st.turn(tCap + 0.1, ax('R'), 1, 0.8, { row: 'demo', label: 'R', i: 0 });
  st.turn(tSmall + 0.1, ax('r'), 1, 0.7, { row: 'demo', label: 'r', i: 1 });
  let t = st.seq(T.e(2) + 0.3, [[ax('r'), 2, "r'"], [ax('R'), 2, "R'"]], 0.3, { row: 'undo' });
  const scr = SOL.pyraminx.scramble.map(([a, k]) => [a, k, PYR.axes[a].name + (k === 2 ? "'" : '')]);
  st.fit(t + 0.2, T.s(3) - 0.3, scr, { row: 'scramble' }, 0.12, 0.22);
  // the solve
  const tips = pyrGroups('tips'), cent = pyrGroups('centres'), bottom = pyrGroups('bottom'), top = pyrGroups('top');
  st.seq(T.w(3, 'turn') + 0.2, flat(tips), 0.75, { row: 'tips' });
  st.cam(T.s(4) - 0.2, CAM.pyra(0, -0.95), 1.4);
  st.seq(T.w(4, 'turn') + 0.3, flat(cent), 0.75, { row: 'centres' });
  st.cued(T.cues(5), bottom[0].moves, 0.6, { row: 'edge', gi: 0 });
  st.cued(T.cues(6), bottom[1].moves, 0.6, { row: 'edge', gi: 1 });
  st.cued(T.cues(7), bottom[2].moves, 0.6, { row: 'edge', gi: 2 });
  st.cam(T.s(8) - 0.3, CAM.pyra(0, 0.2), 1.3);
  const cyc = top.find(g => g.name.startsWith('cycle')), flip = top.find(g => g.name === 'flip');
  st.cued(T.cues(8), cyc.moves, 0.5, { row: 'cycle' });
  st.cued(T.cues(9), flip.moves, 0.5, { row: 'flip' });
  const tDone = T.s(10);
  st.cam(tDone, CAM.pyra(-TAU, 0.3), 5.5);
  st.finalize();
  const tTips = T.w(1, 'tips'), tCen = T.w(1, 'centres'), tEdg = T.w(1, 'edges');
  return {
    draw(ctx, S) {
      const t = S.t;
      const cur = current(st, t);
      const k = S.fade(tTips - 0.3, T.s(2), 0.4);
      const grey = id => {
        if (k <= 0) return 0;
        const want = t < tCen ? 'tip' : t < tEdg ? 'centre' : 'edge';
        return pyrKind(id) === want ? 0 : 0.8 * k;
      };
      st.draw(ctx, t, { cx: PX, cy: PY + 40, scale: 150, grey, arrows: (st.stateAt(t).cur || {}).dur > 0.36 });
      sparkle(ctx, PX, PY + 40, tDone + 0.2, t, 11, C.teal);
      // vertex names during the notation line
      const na = S.fade(T.s(2) - 0.2, T.e(2) + 0.2, 0.4);
      if (na > 0) {
        const o = { cam: st.camAt(t), cx: PX, cy: PY + 40, scale: 150 };
        for (const v of ['U', 'L', 'R', 'B']) {
          const p = PUZ.project(o, PUZ.vec.mul(PYR.vertex[v], 1.18));
          const a = na * S.o(T.w(2, { U: 'up', L: 'left', R: 'right', B: 'back' }[v]) - 0.2, T.w(2, { U: 'up', L: 'left', R: 'right', B: 'back' }[v]) + 0.4);
          dot(ctx, p[0], p[1], 26, 'rgba(10,8,24,0.75)', 0, a);
          text(ctx, v, p[0], p[1] + 1, { size: 30, font: F.sans, weight: 700, alpha: a });
        }
      }
      const steps = { tips: ['STEP 1', 'Tips', '小顶角', 'Match each tip to its centre', '小顶角与下方中心块对齐'],
        centres: ['STEP 2', 'Centres', '中心块', 'Yellow faces down on all three', '三个角的黄色都朝下'],
        edge: ['STEP 3', 'Bottom edges', '底面棱块', 'Lift a corner, turn the top, put it back', '转开一个角，转顶层，再转回来'],
        cycle: ['STEP 4', 'Last three edges', '最后三个棱块', 'All three move round', '三个棱块轮换'],
        flip: ['STEP 4', 'Last three edges', '最后三个棱块', 'Two edges flipped: hold them in front', '两个棱块方向反了：放在前面'] };
      const row = cur && steps[cur.info.row] ? cur.info.row : (t > T.s(9) ? 'flip' : t > T.s(8) ? 'cycle' : t > T.s(5) ? 'edge' : t > T.s(4) ? 'centres' : t > T.s(3) ? 'tips' : null);
      const pa = S.fade(T.s(3) - 0.2, tDone - 0.2, 0.6);
      if (row && pa > 0) {
        const s = steps[row];
        const labels = cur && cur.info.row === row ? st.ev.filter(e => e.info.row === row && (e.info.gi ?? 0) === (cur.info.gi ?? 0)).map(e => e.info.label) : [];
        panel(ctx, pa, { kicker: `PYRAMINX · ${s[0]}`, title: s[1], zh: s[2], note: s[3], noteZh: s[4], color: C.teal,
          rows: [{ key: row, label: 'MOVES · 动作', labels: labels.length ? labels : (row === 'cycle' ? T2("R U R' U R U R'") : row === 'flip' ? T2("R U' R' U R' L R L'") : []), size: 30 }] }, cur && cur.info.row === row ? { info: { ...cur.info, i: cur.info.i }, frac: cur.frac } : null);
      }
      // the notation demo card
      const da = S.fade(tCap - 0.3, T.e(2) + 0.6, 0.5);
      if (da > 0) {
        card(ctx, 1290, 400, 480, 220, C.teal, da);
        text(ctx, 'NOTATION · 符号', 1324, 444, { size: 16, font: F.sans, weight: 600, color: C.teal, align: 'left', ls: 3, alpha: da });
        chips(ctx, 1324, 514, ['R', 'r'], cur && cur.info.row === 'demo' ? cur.info.i : -1, cur ? cur.frac : 0, { size: 42, align: 'left', alpha: da });
        text(ctx, 'R = two layers · r = just the tip', 1324, 580, { size: 20, font: F.sans, color: 'rgba(240,238,255,0.75)', align: 'left', alpha: da });
      }
      const ca = S.o(tDone + 0.4, tDone + 1.4) * S.fade(0, T.dur - 0.8, 0.5);
      if (ca > 0) {
        text(ctx, 'SOLVED', 1500, 500, { size: 80, font: F.serif, weight: 500, color: '#f0fff8', ls: 12, alpha: ca, glow: 24, glowColor: C.teal });
        const n = SOL.pyraminx.steps.reduce((a, s) => a + s.groups.reduce((b, g) => b + g.moves.length, 0), 0);
        text(ctx, `${n} moves · 完成`, 1500, 580, { size: 26, font: F.sans, color: 'rgba(240,238,255,0.85)', alpha: ca });
      }
    },
  };
})();

// ================================================================== X · MEGAMINX
const MEG_SCR = PUZ.apply(MEG, PUZ.solved(MEG), SOL.megaminx.scramble);
const megGroups = name => SOL.megaminx.steps.find(s => s.name === name).groups.filter(g => g.moves.length);
const megFrameCam = fr => PUZ.camTilt(PUZ.camLook(PUZ.vec.unit(PUZ.vec.add(MEG.normals[fr.F], PUZ.vec.mul(MEG.normals[fr.U], 0.62))), MEG.normals[fr.U]), 0, 0);
SCENES.mega = (() => {
  const T = new SceneTime(TL('mega'));
  const st = new Stage(MEG, PUZ.solved(MEG), CAM.mega());
  const ax = f => f;
  // a turn is a fifth: demo one 72-degree turn and one 144-degree turn of the front face, then undo and scramble
  const tFifth = T.w(2, 'fifth'), tTwo = T.w(2, 'two');
  st.turn(tFifth - 0.2, 1, 1, 0.8, { row: 'demo', i: 0, label: 'F' });
  st.turn(tTwo + 0.4, 1, 2, 1.0, { row: 'demo', i: 1, label: 'F2' });
  st.turn(T.e(2) + 0.4, 1, 2, 0.5, { row: 'undo' });
  const tScr = T.e(2) + 1.3;
  st.jump(tScr + 0.6, MEG_SCR);
  st.cam(tScr - 0.1, CAM.mega(-PI, -0.2), 1.4);
  // white star and corners, seen from below
  const star = megGroups('star'), corners = megGroups('corners'), e2 = megGroups('edges2'), t3 = megGroups('tier3'), t4 = megGroups('tier4');
  const below = CAM.mega(0.3, -0.95);
  st.cam(T.s(3) - 0.4, below, 1.3);
  const info = (row, g) => ({ row, frame: g.frame });
  let t = T.w(3, 'bring') + 0.2;
  t = st.seq(t, star[0].moves, 0.75, info('star', star[0]));
  t = st.fit(t + 0.2, T.e(3) + 3.6, flat(star.slice(1)), info('star', star[1]), 0.2, 0.45);
  // first corner slowly, in its own frame so the notation matches what you see
  const fc = megFrameCam(corners[0].frame);
  st.cam(T.s(4) - 0.2, fc, 1.2);
  t = st.seq(T.w(4, 'r') - 0.1, corners[0].moves, 0.55, info('trigger', corners[0]));
  st.cam(t + 0.1, below, 1.0);
  t = st.fit(t + 1.2, T.s(5) - 0.3, flat(corners.slice(1)), info('trigger-fast', corners[1]), 0.14, 0.32);
  // second-layer edges: first one in its frame, the rest fast
  st.cam(T.s(5) - 0.2, megFrameCam(e2[0].frame), 1.2);
  t = st.seq(T.s(5) + 1.0, e2[0].moves, 0.45, info(e2[0].name, e2[0]));
  st.cam(t + 0.1, CAM.mega(0.6, -0.55), 1.0);
  st.fit(t + 1.2, T.s(6) - 0.3, flat(e2.slice(1)), info('edges-fast', e2[1]), 0.12, 0.3);
  // middle tiers: time-lapse while the camera circles
  const midStart = T.s(6) + 0.2, midEnd = T.s(8) - 0.6;
  st.cam(midStart - 0.3, CAM.mega(-1.2, -0.15), 2.0);
  st.fit(midStart, midEnd, flat([...t3, ...t4]), { row: 'pairs' }, 0.08, 0.3);
  st.cam(midStart + 3, CAM.mega(-3.6, 0.1), (midEnd - midStart) - 3);
  // last layer, from above, in the frame of the moves
  const ll = ['ll-star', 'll-edges', 'll-corners', 'll-twist'].map(megGroups);
  st.cam(T.s(8) + 0.2, megFrameCam(ll[0][0].frame), 1.4);
  const llRow = ['ll-star', 'll-edges', 'll-corners', 'll-twist'];
  const windows = [[T.s(9) + 0.3, T.s(10) - 0.3], [T.s(10) + 0.3, T.s(11) - 0.3], [T.s(11) + 0.3, T.s(12) - 0.3], [T.s(12) + 0.3, T.s(13) - 0.3]];
  ll.forEach((gs, j) => {
    const fr = gs.find(g => g.name !== 'next' && g.name !== 'finish').frame;
    if (j === 2) st.cam(windows[j][0] - 0.9, megFrameCam(fr), 0.8);
    if (j === 3) st.cam(windows[j][0] - 0.9, megFrameCam(fr), 0.8);
    st.fit(windows[j][0], windows[j][1], flat(gs), { row: llRow[j], frame: fr }, 0.16, 0.5);
  });
  const tDone = T.s(13);
  st.cam(tDone - 0.1, CAM.mega(-TAU, 0.3), 5.0);
  st.finalize();
  const LLALG = { 'll-star': ["F R U R' U' F'", 'Grey star', '灰色星形'], 'll-edges': ["R U R' U R U2' R'", 'Edges in place', '棱块归位'],
    'll-corners': ["U L U' R' U L' U' R", 'Corners in place', '角块归位'], 'll-twist': ["R' D' R D", 'Twist the corners', '角块翻转'] };
  return {
    draw(ctx, S) {
      const t = S.t;
      const cur = current(st, t, 1.5);
      const s = st.stateAt(t);
      const spinIn = S.fade(0, T.s(3), 0.6);
      const cam = t < T.s(2) ? PUZ.camTilt(st.camAt(t), 0.25 * Math.sin(t * 0.3), 0) : st.camAt(t);
      // during the scramble reveal, a quick spin
      const shake = sstep(tScr - 0.1, tScr + 0.6, t) * (1 - sstep(tScr + 0.6, tScr + 1.4, t));
      st.draw(ctx, t, { cam: shake > 0 ? PUZ.camTilt(cam, shake * 1.4, 0) : cam, cx: PX, cy: PY + 10, scale: 214, arrows: (s.cur || {}).dur > 0.36 });
      sparkle(ctx, PX, PY, tDone + 0.2, t, 13, C.rose);
      // 10^68
      const na = S.fade(T.w(0, 'sixtyeighth') - 1.2, T.e(1), 0.5);
      if (na > 0) {
        text(ctx, '≈ 1.0 × 10⁶⁸', 1500, 440, { size: 64, font: F.sans, weight: 600, color: '#ffe0ef', alpha: na, glow: 20, glowColor: C.rose });
        text(ctx, 'positions · 种状态', 1500, 510, { size: 24, font: F.sans, color: 'rgba(240,238,255,0.75)', alpha: na });
      }
      // panel
      const row = cur ? cur.info.row : null;
      const kick = 'MEGAMINX · 五魔方';
      const pa = S.fade(T.s(2) - 0.4, tDone - 0.2, 0.6);
      if (pa > 0) {
        let o;
        if (row === 'demo' || (!row && t < T.s(3))) o = { kicker: kick, title: 'A fifth of a turn', zh: '五分之一圈', note: 'F = 72°  ·  F2 = 144°', noteZh: '转一下是 72°，转两下是 144°', rows: [{ key: 'demo', label: 'NOTATION · 符号', labels: ['F', 'F2'] }] };
        else if (row === 'star' || (!row && t < T.s(4))) o = { kicker: kick + ' · 1', title: 'White star', zh: '白色星形', note: 'Each white edge to its own face, then down', noteZh: '每个白色棱块先转到同色面，再转下来', rows: [] };
        else if (row === 'trigger' || row === 'trigger-fast' || (!row && t < T.s(5))) o = { kicker: kick + ' · 2', title: 'White corners', zh: '白色角块', note: 'The same trigger as on the cube', noteZh: '和三阶魔方一样的公式', rows: [{ key: 'trigger', label: 'REPEAT · 重复', labels: T2("R U R' U'"), counter: false }] };
        else if (row === 'edge-right' || row === 'edge-left' || row === 'edges-fast' || (!row && t < T.s(6))) o = { kicker: kick + ' · 3', title: 'Second-layer edges', zh: '第二层棱块', note: 'Same moves as the cube\'s middle layer', noteZh: '和三阶魔方第二层相同', rows: [{ key: 'edge-right', label: 'RIGHT · 右', labels: T2("U R U' R' U' F' U F"), size: 26 }, { key: 'edge-left', label: 'LEFT · 左', labels: T2("U' L' U L U F U' F'"), size: 26 }] };
        else if (row === 'pairs' || (!row && t < T.s(8))) o = { kicker: kick + ' · 4', title: 'Middle layers', zh: '中间几层', note: 'One pair at a time: lift, turn, put back', noteZh: '一次一对：转开、转动、转回', rows: [{ key: 'pairs', label: 'SHORT MOVES · 短动作', labels: T2("R U R'") }] };
        else {
          const r = LLALG[row] ? row : (t < T.s(10) ? 'll-star' : t < T.s(11) ? 'll-edges' : t < T.s(12) ? 'll-corners' : 'll-twist');
          o = { kicker: kick + ' · LAST LAYER', title: LLALG[r][1], zh: LLALG[r][2], note: 'Exactly the cube\'s last-layer moves', noteZh: '正是三阶魔方最后一层的公式', rows: [{ key: r, label: 'THE MOVES · 公式', labels: T2(LLALG[r][0]), size: 30 }] };
        }
        o.color = C.rose;
        // highlight a chip only when the moves on screen are exactly that algorithm, at a readable speed
        const show = cur && s.cur && s.cur.dur > 0.3 && o.rows.length && o.rows.some(r => r.key === row) ? cur : null;
        panel(ctx, pa, o, show && (row === 'trigger' || row === 'edge-right' || row === 'edge-left') ? { info: { ...show.info, i: show.info.i - (show.info.n - o.rows.find(r => r.key === row).labels.length) }, frac: show.frac } : null);
        if (row && /fast|pairs/.test(row)) {
          const sp = Math.round(0.6 / Math.max(0.05, s.cur ? s.cur.dur / 0.82 : 0.6));
          if (sp >= 2) { card(ctx, 1236, 210, 150, 54, C.rose, pa); text(ctx, `▶▶ ×${sp}`, 1311, 237, { size: 26, font: F.sans, weight: 700, color: '#ffe0ef', alpha: pa }); }
        }
      }
      const ca = S.o(tDone + 0.4, tDone + 1.4) * S.fade(0, T.dur - 0.8, 0.5);
      if (ca > 0) {
        text(ctx, 'SOLVED', 1500, 500, { size: 80, font: F.serif, weight: 500, color: '#fff0f6', ls: 12, alpha: ca, glow: 24, glowColor: C.rose });
        text(ctx, `${SOL.megaminx.steps.reduce((a, s) => a + s.groups.reduce((b, g) => b + g.moves.length, 0), 0)} moves · 完成`, 1500, 580, { size: 26, font: F.sans, color: 'rgba(240,238,255,0.85)', alpha: ca });
      }
    },
  };
})();

// ================================================================== OUTRO
SCENES.outro = (() => {
  const T = new SceneTime(TL('outro'));
  return {
    draw(ctx, S) {
      const t = S.t;
      const a = i => S.o(0.2 + i * 0.3, 1.4 + i * 0.3) * S.fade(0, T.dur - 0.6, 0.6);
      const y = 520;
      PUZ.draw(ctx, CUBE, PUZ.solved(CUBE), { cam: CAM.cube(0.4 * Math.sin(t * 0.3), 0.05), cx: 480, cy: y, scale: 100, alpha: a(0) });
      PUZ.draw(ctx, PYR, PUZ.solved(PYR), { cam: CAM.pyra(0.4 * Math.sin(t * 0.3 + 1), 0.1), cx: 960, cy: y + 20, scale: 130, alpha: a(1) });
      PUZ.draw(ctx, MEG, PUZ.solved(MEG), { cam: CAM.mega(0.4 * Math.sin(t * 0.3 + 2), 0.1), cx: 1440, cy: y, scale: 196, alpha: a(2) });
      const ta = S.o(T.e(2) + 0.3, T.e(2) + 1.5) * S.fade(0, T.dur - 0.4, 0.5);
      if (ta > 0) {
        text(ctx, 'RUBIK\'S CUBE SOLVING TUTORIAL', 960, 196, { size: 50, font: F.serif, weight: 500, color: '#fff8e8', ls: 5, alpha: ta, glow: 26, glowColor: C.gold });
        text(ctx, '魔 方 复 原 教 程', 960, 260, { size: 34, font: F.zhSerif, weight: 500, color: C.gold2, alpha: ta, ls: 4 });
      }
      const ka = S.fade(T.s(0) + 0.3, T.e(1) + 0.4, 0.6);
      if (ka > 0) {
        text(ctx, 'Solve a little at a time.  Never break what you\'ve built.', 960, 830, { size: 30, font: F.serif, italic: true, color: 'rgba(240,238,255,0.9)', alpha: ka * S.o(T.w(0, 'solve'), T.w(0, 'solve') + 0.8) });
      }
    },
  };
})();

// ================================================================== END CARD
SCENES.end = (() => {
  const T = new SceneTime(TL('end'));
  return {
    draw(ctx, S) {
      const t = S.t, L = (i, w) => S.w(i, w);
      const tUio = L(0, 'uio'), tClaude = L(0, 'claude'), tEnj = L(1, 'enjoyed'), tSub = L(1, 'subscribing');
      const out = 1 - S.p(S.dur - 1.6, S.dur);
      // three small solved puzzles turning together behind the credit
      const pa = 0.32 * S.o(0, 1.2) * out;
      PUZ.draw(ctx, CUBE, PUZ.solved(CUBE), { cam: CAM.cube(t * 0.4, 0.1), cx: 560, cy: 820, scale: 52, alpha: pa });
      PUZ.draw(ctx, PYR, PUZ.solved(PYR), { cam: CAM.pyra(t * 0.4, 0.1), cx: 960, cy: 830, scale: 66, alpha: pa });
      PUZ.draw(ctx, MEG, PUZ.solved(MEG), { cam: CAM.mega(t * 0.4, 0.1), cx: 1360, cy: 820, scale: 100, alpha: pa });
      text(ctx, 'CREATED BY · 创作', 960, 330, { size: 20, font: F.sans, weight: 600, color: C.gold, alpha: S.o(0.1, 0.9) * out, ls: 6 });
      const nf = { size: 92, font: F.serif, weight: 500 }, af = { size: 62, font: F.serif, italic: true };
      const w1 = measure(ctx, 'Uio', nf), w2 = measure(ctx, ' & ', af), w3 = measure(ctx, 'Claude', nf);
      const x0 = 960 - (w1 + w2 + w3) / 2;
      text(ctx, 'Uio', x0, 420, { ...nf, align: 'left', color: '#fff8e8', alpha: S.o(tUio - 0.3, tUio + 0.4) * out, glow: 22, glowColor: C.gold });
      text(ctx, '&', x0 + w1 + w2 / 2, 424, { ...af, color: C.gold2, alpha: S.o(tUio, tClaude) * out });
      text(ctx, 'Claude', x0 + w1 + w2, 420, { ...nf, align: 'left', color: '#fff8e8', alpha: S.o(tClaude - 0.3, tClaude + 0.4) * out, glow: 22, glowColor: C.gold });
      text(ctx, '由 Uio 与 Claude 创作', 960, 500, { size: 26, font: F.zhSerif, color: C.gold2, alpha: S.o(tClaude, tClaude + 0.6) * out });
      const sA = S.o(tEnj - 0.3, tEnj + 0.4) * out;
      if (sA > 0) {
        const bw = 470, bh = 84, bx = 960 - bw / 2, by = 600;
        const press = S.p(tSub - 0.1, tSub + 0.15) * (1 - S.p(tSub + 0.15, tSub + 0.45));
        const on = S.o(tSub, tSub + 0.3);
        ctx.save(); ctx.globalAlpha *= sA;
        ctx.translate(960, by + bh / 2); ctx.scale(1 - 0.05 * press, 1 - 0.05 * press); ctx.translate(-960, -(by + bh / 2));
        ctx.shadowColor = C.gold; ctx.shadowBlur = 30 + 30 * on;
        const g = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
        g.addColorStop(0, mixHex('#2c2458', '#ffd27a', on)); g.addColorStop(1, mixHex('#1c1a44', '#ffa94d', on));
        ctx.fillStyle = g; ctx.beginPath(); roundRect(ctx, bx, by, bw, bh, bh / 2); ctx.fill();
        ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,231,176,0.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); roundRect(ctx, bx, by, bw, bh, bh / 2); ctx.stroke();
        ctx.restore();
        const bxl = bx + 58, byl = by + bh / 2, ring = Math.sin(t * 18) * 0.25 * on * Math.exp(-Math.max(0, t - tSub) * 1.5);
        ctx.save(); ctx.globalAlpha *= sA; ctx.translate(bxl, byl - 4); ctx.rotate(ring);
        ctx.fillStyle = on > 0.5 ? '#2a1a06' : '#fff6dc';
        ctx.beginPath(); ctx.moveTo(-14, 10); ctx.quadraticCurveTo(-14, -16, 0, -16); ctx.quadraticCurveTo(14, -16, 14, 10); ctx.lineTo(18, 14); ctx.lineTo(-18, 14); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.arc(0, 18, 4, 0, TAU); ctx.fill(); ctx.restore();
        text(ctx, on > 0.5 ? 'Subscribed · 已订阅' : 'Subscribe · 订阅', 960 + 28, by + bh / 2 + 1, { size: 32, font: F.sans, weight: 600, color: on > 0.5 ? '#1a1206' : '#fff8ea', alpha: sA });
        text(ctx, 'Thank you for watching · 感谢观看', 960, 730, { size: 22, font: F.sans, weight: 300, color: 'rgba(240,235,255,0.75)', alpha: S.o(tSub + 0.4, tSub + 1.2) * out, ls: 1 });
      }
    },
  };
})();
