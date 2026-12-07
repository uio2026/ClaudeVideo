/* Scenes 1: shared helpers, intro, the cube's basics and the seven 3x3 steps. */
'use strict';
const SOL = window.SOLVES;
const CUBE = PUZ.cube(), PYR = PUZ.pyraminx(), MEG = PUZ.megaminx();
const TL = id => TIMELINE.scenes.find(s => s.id === id);
const flat = groups => groups.flatMap(g => g.moves);
const PX = 690, PY = 520, CS = 134;                    // where the cube sits, pixels per unit

// ---- the 3x3 solve: state at the start of every step
const CUBE_SCR = PUZ.apply(CUBE, PUZ.solved(CUBE), SOL.cube.scramble);
const CUBE_AT = {};
{ let S = CUBE_SCR; for (const st of SOL.cube.steps) { CUBE_AT[st.name] = S; for (const g of st.groups) for (const m of g.moves) S = PUZ.turn(CUBE, S, m[0], m[1]); } CUBE_AT.solved = S; }
const cubeGroups = name => SOL.cube.steps.find(s => s.name === name).groups;
const cubeFrameCam = (k, pitch = 0) => CAM.cube(k * PI / 2, pitch);

// ---- sticker classification helpers (by sticker id = home position)
const pieceIdsOf = (P, id) => P.pieces[P.piece[id]];
const homeFaces = (P, id) => pieceIdsOf(P, id).map(i => P.pos[i].face);
const cubeIs = {
  centre: id => pieceIdsOf(CUBE, id).length === 1,
  white: id => homeFaces(CUBE, id).includes(CUBE.axis.D),
  yellow: id => homeFaces(CUBE, id).includes(CUBE.axis.U),
  edge: id => pieceIdsOf(CUBE, id).length === 2,
  corner: id => pieceIdsOf(CUBE, id).length === 3,
};
const pieceSet = ids => { const s = new Set(); for (const id of ids || []) for (const j of pieceIdsOf(CUBE, id)) s.add(j); return s; };

// ---- scheduling a list of groups: frame changes turn the camera, moves follow a plan
// plan entries, consumed one per move group: { cue: [times] } | { fit: [t0, t1] } | { at: t, tempo }
function schedule(st, groups, plan, o = {}) {
  let p = 0, gi = 0, pendingFrame = null, t = 0;
  const camFor = o.camFor || (k => cubeFrameCam(k, o.pitch || 0));
  for (const g of groups) {
    if (g.name === 'frame') { pendingFrame = g.frame; continue; }
    if (!g.moves.length) continue;
    const e = plan[p++] || { at: t + 0.4, tempo: 0.4 };
    const info = { group: g.name, gi: gi++, reps: g.reps, piece: g.piece, row: o.rowOf ? o.rowOf(g) : g.name };
    const start = e.cue ? e.cue[0] : e.fit ? e.fit[0] : e.at;
    if (pendingFrame !== null && pendingFrame !== o.frameNow) {
      st.cam(start - 1.05, camFor(pendingFrame), 0.95);
      o.frameNow = pendingFrame;
    }
    pendingFrame = null;
    if (e.cue) t = st.cued(e.cue, g.moves, e.dur || 0.5, info);
    else if (e.fit) t = st.fit(e.fit[0], e.fit[1], g.moves, info, e.min || 0.16, e.max || 0.6);
    else t = st.seq(e.at, g.moves, e.tempo, info);
  }
  if (p < plan.length) console.warn('schedule: unused plan entries', p, plan.length);
  return t;
}

// ---- right-hand panel: step title, a note, rows of move chips
function panel(ctx, a, o, cur) {
  if (a <= 0.003) return;
  const x = 1236, w = 584, y0 = o.y ?? 286;
  let h = 150 + (o.rows || []).length * 108 + (o.note ? 74 : 0) + (o.extraH || 0);
  card(ctx, x, y0, w, h, o.color || C.gold, a);
  let y = y0 + 44;
  text(ctx, o.kicker, x + 34, y, { size: 16, font: F.sans, weight: 600, color: C.gold, align: 'left', ls: 3, alpha: a });
  y += 50;
  text(ctx, o.title, x + 34, y, { size: 44, font: F.serif, weight: 500, align: 'left', alpha: a });
  const tw = measure(ctx, o.title, { size: 44, font: F.serif, weight: 500 });
  text(ctx, o.zh, x + 34 + tw + 16, y + 3, { size: 28, font: F.zhSerif, weight: 500, color: C.gold2, align: 'left', alpha: a * 0.92 });
  y += 44;
  if (o.note) {
    text(ctx, o.note, x + 34, y + 6, { size: 22, font: F.sans, weight: 400, color: 'rgba(240,238,255,0.85)', align: 'left', alpha: a });
    text(ctx, o.noteZh, x + 34, y + 40, { size: 20, font: F.zhSans, color: 'rgba(255,217,143,0.8)', align: 'left', alpha: a });
    y += 74;
  }
  for (const r of o.rows || []) {
    y += 30;
    const live = cur && cur.info && cur.info.row === r.key;
    text(ctx, r.label, x + 34, y, { size: 15, font: F.sans, weight: 600, color: live ? C.gold : 'rgba(220,216,255,0.6)', align: 'left', ls: 2.5, alpha: a });
    if (r.counter && live && cur.info.reps) {
      const rep = Math.floor(cur.info.i / r.labels.length) + 1;
      text(ctx, `${rep} / ${cur.info.reps}`, x + w - 34, y, { size: 20, font: F.sans, weight: 600, color: C.gold2, align: 'right', alpha: a });
    }
    y += 50;
    let idx = -1, frac = 0;
    if (live) {
      idx = r.counter ? cur.info.i % r.labels.length : cur.info.i;
      frac = cur.frac ?? 1;
    }
    chips(ctx, x + 34, y, r.labels, idx, frac, { size: r.size || 34, align: 'left', alpha: a * (cur && cur.info && !live && o.dimOthers ? 0.55 : 1) });
    y += 28;
  }
}
// what the panel needs to know about the move being made at time t
function current(st, t, hold = 0.9) {
  const s = st.stateAt(t);
  let e = s.cur;
  if (e && !e.jump && t > e.t + e.dur + hold && !(s.next && s.next.t - t < 0.25)) e = null;
  if (!e && s.next && s.next.t - t < 0.25) e = s.next;
  if (!e || e.jump) return null;
  return { info: e.info, frac: clamp((t - e.t) / Math.max(0.05, e.dur)) };
}
const T2 = (labels) => labels.trim().split(/\s+/);

// ---- celebration sparkle
function sparkle(ctx, cx, cy, t0, t, seed = 3, color = C.gold) {
  const r = mulberry(seed), dt = t - t0;
  if (dt < 0 || dt > 2.6) return;
  for (let i = 0; i < 70; i++) {
    const ang = r() * TAU, sp = 220 + r() * 520, life = 1.2 + r() * 1.2;
    const k = dt / life; if (k > 1) continue;
    const d = sp * eout(k);
    dot(ctx, cx + Math.cos(ang) * d, cy + Math.sin(ang) * d * 0.85, 2.4 + r() * 3.2 * (1 - k), r() < 0.5 ? color : '#ffffff', 10, (1 - k) * 0.9);
  }
  halo(ctx, cx, cy, 420, color, 0.35 * Math.exp(-dt * 2));
}

// ================================================================== INTRO
SCENES.intro = (() => {
  const T = new SceneTime(TL('intro'));
  const S = { cube: CUBE_SCR, pyr: PUZ.apply(PYR, PUZ.solved(PYR), SOL.pyraminx.scramble), meg: PUZ.apply(MEG, PUZ.solved(MEG), SOL.megaminx.scramble) };
  const tCube = T.w(3, 'classic'), tPyr = T.w(3, 'pyraminx'), tMeg = T.w(3, 'megaminx'), tSame = T.w(4, 'same');
  const tNum = T.w(1, 'fortythree');
  return {
    draw(ctx, S_) {
      const t = S_.t;
      const tTitle = T.e(4) + 0.6, lift = S_.io(tTitle - 0.2, tTitle + 1.6);
      const y = 560 - 70 * lift;
      const bump = (tt) => 1 + 0.08 * Math.exp(-Math.max(0, t - tt) * 3) * (t >= tt ? 1 : 0);
      const ent = i => S_.o(0.3 + i * 0.35, 1.6 + i * 0.35);
      PUZ.draw(ctx, CUBE, S.cube, { cam: CAM.cube(0.25 * Math.sin(t * 0.22), 0.05), cx: 470, cy: y + 30 * (1 - ent(0)), scale: 102 * bump(tCube), alpha: ent(0) });
      PUZ.draw(ctx, PYR, S.pyr, { cam: CAM.pyra(0.3 * Math.sin(t * 0.2 + 1), 0.05), cx: 960, cy: y + 10 + 30 * (1 - ent(1)), scale: 132 * bump(tPyr), alpha: ent(1) });
      PUZ.draw(ctx, MEG, S.meg, { cam: CAM.mega(0.35 * Math.sin(t * 0.18 + 2), 0), cx: 1450, cy: y + 30 * (1 - ent(2)), scale: 200 * bump(tMeg), alpha: ent(2) });
      // 43,252,003,274,489,856,000
      const na = S_.fade(tNum - 0.2, T.e(1) + 1.2, 0.5);
      if (na > 0) {
        text(ctx, '43,252,003,274,489,856,000', 470, 250, { size: 40, font: F.sans, weight: 600, color: C.gold2, alpha: na, glow: 18, glowColor: C.gold });
        text(ctx, 'positions of the 3×3 · 三阶魔方的状态数', 470, 296, { size: 20, font: F.sans, color: 'rgba(240,238,255,0.75)', alpha: na });
      }
      // the same few ideas: a thread linking the three
      const la = S_.fade(tSame, tTitle - 0.2, 0.6);
      if (la > 0) {
        ctx.save(); ctx.globalAlpha *= la * 0.8; ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.setLineDash([2, 10]); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(600, y - 10); ctx.quadraticCurveTo(715, y - 160, 830, y - 40); ctx.moveTo(1090, y - 40); ctx.quadraticCurveTo(1205, y - 170, 1320, y - 10); ctx.stroke(); ctx.restore();
      }
      // title
      const ta = S_.o(tTitle, tTitle + 1.4);
      if (ta > 0) {
        const ty = 164;
        text(ctx, 'RUBIK\'S CUBE SOLVING TUTORIAL', 960, ty, { size: 58, font: F.serif, weight: 500, color: '#fff8e8', ls: 6 * (0.6 + 0.4 * ta), alpha: ta, glow: 30, glowColor: C.gold });
        text(ctx, '魔 方 复 原 教 程', 960, ty + 72, { size: 40, font: F.zhSerif, weight: 500, color: C.gold2, alpha: S_.o(tTitle + 0.4, tTitle + 1.6), ls: 4 });
        text(ctx, 'Solve the Cube, the Pyraminx and the Megaminx  ·  学会三阶魔方、金字塔魔方与五魔方', 960, ty + 132, { size: 22, font: F.sans, weight: 300, color: 'rgba(240,238,255,0.8)', alpha: S_.o(tTitle + 0.8, tTitle + 2.0), ls: 0.6 });
      }
    },
  };
})();

// ================================================================== I · BASICS
SCENES.basics = (() => {
  const T = new SceneTime(TL('basics'));
  const st = new Stage(CUBE, PUZ.solved(CUBE), CAM.cube());
  const ax = n => CUBE.axis[n];
  const c6 = T.cues(6), c7 = T.cues(7);
  st.turn(c6[0], ax('R'), 1, 0.7, { row: 'demo', label: 'R', i: 0 });
  st.turn(c6[1], ax('U'), 1, 0.7, { row: 'demo', label: 'U', i: 1 });
  st.turn(c7[0], ax('R'), 3, 0.7, { row: 'demo', label: "R'", i: 2 });
  st.turn(c7[1], ax('U'), 2, 0.9, { row: 'demo', label: 'U2', i: 3 });
  // undo the demo, then scramble
  const t0 = T.e(8) + 0.5;
  let t = st.seq(t0, [[ax('U'), 2, 'U2'], [ax('R'), 1, 'R'], [ax('U'), 3, "U'"], [ax('R'), 3, "R'"]], 0.26, { row: 'undo' });
  const scr = SOL.cube.scramble.map(([a, k]) => [a, k, 'UDFBRL'[a] + (k === 1 ? '' : k === 2 ? '2' : "'")]);
  const tScr = t + 0.35;
  st.seq(tScr, scr, Math.min(0.17, (T.dur - 0.6 - tScr) / scr.length), { row: 'scramble' });
  st.finalize();
  const tCent = T.w(1, 'centres'), tEdge = T.w(3, 'edges'), tCorn = T.w(3, 'corners'), tPieces = T.w(4, 'pieces');
  const tNames = T.s(5), tHold = T.s(8);
  const OPP = [['Yellow', '黄', '#ffd21f', 'White', '白', '#f6f6f2', 'yellow'], ['Green', '绿', '#18b04a', 'Blue', '蓝', '#1f5fe0', 'green'], ['Orange', '橙', '#ff7a10', 'Red', '红', '#e8202a', 'orange']];
  const demoLabels = ['R', 'U', "R'", 'U2'];
  return {
    draw(ctx, S) {
      const t = S.t;
      const spin = 0.35 * Math.sin(t * 0.25) * (1 - S.io(tNames - 1, tNames)) ;
      const cam = PUZ.qSlerp(CAM.cube(spin, 0), st.camAt(t), 1);
      const focus = id => {
        if (t < tCent - 0.3 || t > tNames - 0.5) return 0;
        const k = S.fade(tCent - 0.3, tNames - 1.0, 0.5);
        if (t < tEdge) return cubeIs.centre(id) ? 0 : 0.8 * k;
        if (t < tCorn) return cubeIs.edge(id) ? 0 : 0.8 * k;
        if (t < tPieces) return cubeIs.corner(id) ? 0 : 0.8 * k;
        return 0.8 * k * (pieceSet([25]).has(id) || cubeIs.centre(id) ? 0 : 1);
      };
      const glow = id => t > tPieces && t < tNames - 0.6 && pieceSet([25]).has(id) ? 0.6 + 0.4 * Math.sin(t * 5) : 0;
      st.draw(ctx, t, { cam, cx: PX, cy: PY, scale: CS, grey: focus, glow, arrows: true });
      // opposite colours
      const oa = S.fade(T.s(2) - 0.2, T.s(3) - 0.6, 0.5);
      OPP.forEach((o, i) => {
        const a = oa * S.o(T.w(2, o[6]) - 0.2, T.w(2, o[6]) + 0.5);
        if (a <= 0) return;
        const y = 380 + i * 92, x = 1320;
        card(ctx, x, y - 36, 420, 72, o[2], a);
        dot(ctx, x + 50, y, 16, o[2], 10, a); dot(ctx, x + 370, y, 16, o[5], 10, a);
        text(ctx, `${o[0]} ${o[1]}`, x + 80, y, { size: 26, font: F.sans, weight: 500, align: 'left', alpha: a });
        text(ctx, `${o[4]} ${o[3]}`, x + 340, y, { size: 26, font: F.sans, weight: 500, align: 'right', alpha: a });
        text(ctx, '↔', x + 210, y, { size: 28, font: F.sans, color: C.gold2, alpha: a });
      });
      // piece types
      const pa = S.fade(tEdge - 0.2, tPieces - 0.2, 0.5);
      if (pa > 0) [['CENTRES · 中心块', '6 × 1 colour', tCent], ['EDGES · 棱块', '12 × 2 colours', tEdge], ['CORNERS · 角块', '8 × 3 colours', tCorn]].forEach(([n, d, tt], i) => {
        const a = pa * S.o(tt - 0.2, tt + 0.5) * (i === 0 ? S.o(tEdge - 0.4, tEdge) : 1);
        text(ctx, n, 1330, 400 + i * 86, { size: 24, font: F.sans, weight: 600, color: t >= tt && (i === 2 || t < [tEdge, tCorn, tPieces][i]) ? C.gold : C.white, align: 'left', alpha: a, ls: 2 });
        text(ctx, d, 1330, 434 + i * 86, { size: 20, font: F.sans, color: 'rgba(240,238,255,0.65)', align: 'left', alpha: a });
      });
      // face names, projected onto the faces
      const fa = S.fade(tNames - 0.2, tHold - 0.4, 0.5);
      if (fa > 0) {
        const o = { cam: st.camAt(t), cx: PX, cy: PY, scale: CS };
        for (const [n, v] of [['F', [0, 0, 1]], ['R', [1, 0, 0]], ['U', [0, 1, 0]], ['L', [-1, 0, 0]], ['B', [0, 0, -1]], ['D', [0, -1, 0]]]) {
          const vis = PUZ.qRot(o.cam, v)[2] > 0.1;
          const p = PUZ.project(o, PUZ.vec.mul(v, vis ? 1.55 : 2.35));
          const ta = fa * S.o(T.w(5, { F: 'front', R: 'right', U: 'up', L: 'left', B: 'back', D: 'down' }[n]) - 0.2, T.w(5, { F: 'front', R: 'right', U: 'up', L: 'left', B: 'back', D: 'down' }[n]) + 0.4);
          if (ta <= 0) continue;
          dot(ctx, p[0], p[1], 30, vis ? 'rgba(10,8,24,0.72)' : 'rgba(10,8,24,0.45)', 0, ta);
          text(ctx, n, p[0], p[1] + 1, { size: 36, font: F.sans, weight: 700, color: vis ? '#ffffff' : 'rgba(255,255,255,0.6)', alpha: ta });
        }
      }
      // notation demo
      const da = S.fade(T.s(6) - 0.2, tHold + 1.5, 0.5);
      const cur = current(st, t);
      if (da > 0) {
        card(ctx, 1290, 380, 480, 250, C.gold, da);
        text(ctx, 'NOTATION · 符号', 1324, 424, { size: 16, font: F.sans, weight: 600, color: C.gold, align: 'left', ls: 3, alpha: da });
        chips(ctx, 1324, 500, demoLabels, cur && cur.info.row === 'demo' ? cur.info.i : -1, cur ? cur.frac : 0, { size: 40, align: 'left', alpha: da });
        text(ctx, "letter = clockwise · ' = counter · 2 = half", 1324, 580, { size: 19, font: F.sans, color: 'rgba(240,238,255,0.72)', align: 'left', alpha: da });
      }
      // hold it like this
      const ha = S.fade(tHold - 0.2, T.dur, 0.5);
      if (ha > 0) {
        const sc = cur && cur.info.row === 'scramble';
        text(ctx, sc ? 'Scramble · 打乱' : 'Yellow on top, green in front', 1530, 700, { size: 26, font: F.sans, weight: 500, color: sc ? C.gold2 : C.white, alpha: ha });
        text(ctx, sc ? SOL.cube.scramble.length + ' random moves' : '黄色朝上，绿色朝前', 1530, 740, { size: 21, font: sc ? F.sans : F.zhSans, color: 'rgba(255,217,143,0.85)', alpha: ha });
      }
    },
  };
})();

// ================================================================== II · WHITE CROSS (daisy, then cross)
SCENES.cross = (() => {
  const T = new SceneTime(TL('cross'));
  const st = new Stage(CUBE, CUBE_AT.daisy, CAM.cube());
  const D = cubeGroups('daisy'), X = cubeGroups('cross');
  const tTop = T.w(0, 'daisy'), tDown = T.s(6), tUnder = T.s(9);
  st.cam(tTop, CAM.cube(0, 0.42), 1.4);
  schedule(st, D, [{ cue: T.cues(3), dur: 0.7 }, { cue: T.cues(4), dur: 0.7 }, { cue: T.cues(5), dur: 0.6 }]);
  st.cam(tDown + 0.4, CAM.cube(0, 0.12), 1.2);
  const xs = X.filter(g => g.moves.length);
  schedule(st, xs.slice(0, 1), [{ cue: T.cues(7), dur: 0.75 }]);
  schedule(st, xs.slice(1), [{ fit: [T.s(8) + 0.3, T.s(8) + 2.1] }, { fit: [T.s(8) + 2.3, T.s(8) + 4.1] }, { fit: [T.s(8) + 4.3, T.s(9) - 0.2] }]);
  st.cam(tUnder - 0.2, CAM.cube(0.2, -1.05), 1.5);
  st.cam(T.dur - 1.6, CAM.cube(), 1.4);
  st.finalize();
  return {
    draw(ctx, S) {
      const t = S.t;
      const cur = current(st, t);
      const k = S.fade(tTop - 0.4, T.dur - 1.8, 0.8);
      const live = cur && cur.info.piece ? pieceSet(cur.info.piece) : null;
      const grey = id => (cubeIs.white(id) && cubeIs.edge(id)) || (cubeIs.centre(id) && (t > tDown || id === 4 || homeFaces(CUBE, id)[0] === CUBE.axis.U)) ? 0 : 0.78 * k;
      const glow = id => live && live.has(id) ? 0.55 + 0.35 * Math.sin(t * 6) : 0;
      st.draw(ctx, t, { cx: PX, cy: PY, scale: CS, grey, glow, arrows: true });
      const daisy = t < tDown;
      panel(ctx, S.fade(0.6, T.dur - 1.2, 0.6), {
        kicker: 'STEP 1 · 第一步', title: 'White cross', zh: '白色十字',
        note: daisy ? 'Grow a daisy: white edges round yellow' : 'Match the side colour, turn it down twice',
        noteZh: daisy ? '先拼小雏菊：白色棱块围住黄色中心' : '对齐侧面颜色，再把那一面转两次',
        rows: cur ? [{ key: cur.info.row, label: daisy ? 'PETAL ' + (cur.info.gi + 1) : 'PETAL DOWN', labels: cur.info.label !== undefined ? st.ev.filter(e => e.info.gi === cur.info.gi && e.info.row === cur.info.row).map(e => e.info.label) : [] }] : [],
      }, cur);
    },
  };
})();

// ================================================================== III · WHITE CORNERS
SCENES.corners = (() => {
  const T = new SceneTime(TL('corners'));
  const st = new Stage(CUBE, CUBE_AT.corners, CAM.cube());
  const G = cubeGroups('corners');
  const rowOf = g => g.name === 'corner-setup' ? 'setup' : 'trigger';
  const plan = [
    { at: T.s(1) + (T.e(1) - T.s(1)) * 0.62, tempo: 0.8 },              // U2: above its spot
    { cue: T.cues(2), dur: 0.62 },                                       // R U R' U' once
    { at: T.s(4) + 0.2, tempo: 0.7 },                                    // U'
    { fit: [T.s(4) + 2.1, T.s(5) - 0.35], max: 0.5 },                     // five times
    { at: T.s(5) + 0.2, tempo: 0.6 },                                    // U'
    { fit: [T.s(5) + 1.5, T.s(6) - 0.3], max: 0.5 },                      // once
    { fit: [T.e(6) - 0.4, T.s(7) - 0.1], max: 0.6 },                      // lift it out
    { fit: [T.s(7) + 0.3, T.s(8) - 0.4], max: 0.45 },                     // three times
  ];
  schedule(st, G, plan, { rowOf, frameNow: 0 });
  st.cam(T.s(8) + 0.2, CAM.cube(0, -0.35), 1.4);
  st.cam(T.dur - 1.5, CAM.cube(), 1.3);
  st.finalize();
  return {
    draw(ctx, S) {
      const t = S.t;
      const cur = current(st, t);
      const live = cur && cur.info.piece ? pieceSet(cur.info.piece) : null;
      const k = S.fade(0.8, T.s(8), 0.8);
      const grey = id => cubeIs.white(id) || cubeIs.centre(id) ? 0 : 0.72 * k;
      const glow = id => live && live.has(id) ? 0.55 + 0.35 * Math.sin(t * 6) : 0;
      st.draw(ctx, t, { cx: PX, cy: PY, scale: CS, grey, glow, arrows: !cur || (st.stateAt(t).cur || {}).dur > 0.36 });
      const setup = cur && cur.info.row === 'setup';
      panel(ctx, S.fade(0.6, T.dur - 1.2, 0.6), {
        kicker: 'STEP 2 · 第二步', title: 'White corners', zh: '白色角块',
        note: 'Corner above its spot, at the front right', noteZh: '角块位于目标位置上方，放在右前方',
        rows: [
          { key: 'setup', label: 'TURN THE TOP', labels: setup ? [cur.info.label] : ['U'], size: 30 },
          { key: 'trigger', label: 'REPEAT UNTIL IT DROPS IN', labels: T2("R U R' U'"), counter: true },
        ], dimOthers: true,
      }, cur);
    },
  };
})();

// ================================================================== IV · MIDDLE LAYER
SCENES.middle = (() => {
  const T = new SceneTime(TL('middle'));
  const st = new Stage(CUBE, CUBE_AT.middle, CAM.cube());
  const G = cubeGroups('middle');
  const rowOf = g => g.name === 'edge-left' ? 'left' : g.name === 'edge-setup' ? 'setup' : 'right';
  schedule(st, G, [
    { cue: T.cues(3), dur: 0.55 },
    { cue: T.cues(4), dur: 0.55 },
    { fit: [T.e(5) - 2.4, T.e(5) + 2.0], max: 0.42 },
    { at: T.e(5) + 2.2, tempo: 0.7 },
    { fit: [T.e(5) + 3.0, T.s(6) - 0.2], max: 0.4 },
  ], { rowOf, frameNow: 0 });
  st.cam(T.s(6) + 0.1, CAM.cube(0, -0.3), 1.3);
  st.cam(T.dur - 1.4, CAM.cube(), 1.2);
  st.finalize();
  return {
    draw(ctx, S) {
      const t = S.t;
      const cur = current(st, t);
      const live = cur && cur.info.piece ? pieceSet(cur.info.piece) : null;
      const k = S.fade(0.8, T.s(6), 0.8);
      const grey = id => !cubeIs.yellow(id) || cubeIs.centre(id) ? 0 : 0.72 * k;
      const glow = id => live && live.has(id) ? 0.55 + 0.35 * Math.sin(t * 6) : 0;
      st.draw(ctx, t, { cx: PX, cy: PY, scale: CS, grey, glow, arrows: (st.stateAt(t).cur || {}).dur > 0.36 });
      panel(ctx, S.fade(0.6, T.dur - 1.2, 0.6), {
        kicker: 'STEP 3 · 第三步', title: 'Middle layer', zh: '第二层',
        note: 'Front colour matched, then left or right?', noteZh: '先对齐前面的颜色，再判断去左还是去右',
        rows: [
          { key: 'left', label: 'TO THE LEFT · 去左边', labels: T2("U' L' U L U F U' F'"), size: 28 },
          { key: 'right', label: 'TO THE RIGHT · 去右边', labels: T2("U R U' R' U' F' U F"), size: 28 },
        ], dimOthers: true,
      }, cur);
    },
  };
})();

// ================================================================== V · YELLOW CROSS
SCENES.ycross = (() => {
  const T = new SceneTime(TL('ycross'));
  const st = new Stage(CUBE, CUBE_AT.ycross, CAM.cube());
  const G = cubeGroups('ycross').filter(g => g.moves.length);
  st.cam(T.s(0) + 0.6, CAM.cube(0, 0.5), 1.4);
  const tAgain = T.w(4, 'again'), tOnce = T.w(5, 'once');
  st.cued(T.cues(2), G[0].moves, 0.55, { row: 'alg', gi: 0, case: 'dot' });
  st.seq(T.w(4, 'hold') + 0.2, [G[1].moves[0]], 0.9, { row: 'setup', gi: 1, case: 'L' });
  st.fit(tAgain + 0.1, tAgain + 3.4, G[1].moves.slice(1), { row: 'alg', gi: 1, case: 'L' }, 0.3, 0.5);
  st.fit(tOnce + 0.1, tOnce + 3.3, G[2].moves, { row: 'alg', gi: 2, case: 'line' }, 0.3, 0.5);
  st.cam(T.dur - 1.6, CAM.cube(), 1.4);
  st.finalize();
  // little 3x3 icons for the four shapes
  const SHAPES = { dot: [4], L: [1, 3, 4], line: [3, 4, 5], cross: [1, 3, 4, 5, 7] };
  const icon = (ctx, x, y, cells, a, on) => {
    for (let i = 0; i < 9; i++) {
      const cx = x + (i % 3) * 26, cy = y + Math.floor(i / 3) * 26;
      ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = cells.includes(i) ? '#ffd21f' : 'rgba(255,255,255,0.14)';
      if (on && cells.includes(i)) { ctx.shadowColor = '#ffd21f'; ctx.shadowBlur = 12; }
      ctx.beginPath(); roundRect(ctx, cx, cy, 23, 23, 4); ctx.fill(); ctx.restore();
    }
  };
  return {
    draw(ctx, S) {
      const t = S.t;
      const cur = current(st, t);
      const grey = id => cubeIs.yellow(id) ? 0 : 0.45 * S.fade(0.6, T.dur - 1.6, 0.8);
      st.draw(ctx, t, { cx: PX, cy: PY, scale: CS, grey, arrows: (st.stateAt(t).cur || {}).dur > 0.36 });
      const a = S.fade(0.6, T.dur - 1.2, 0.6);
      panel(ctx, a, {
        kicker: 'STEP 4 · 第四步', title: 'Yellow cross', zh: '黄色十字',
        note: 'Dot  →  L  →  line  →  cross', noteZh: '点 → L 形 → 一字 → 十字',
        rows: [{ key: 'alg', label: 'THE MOVE · 公式', labels: T2("F R U R' U' F'") }], extraH: 96,
      }, cur);
      // which shape are we on
      const done = st.stateAt(t).i;
      const caseNow = t >= T.s(5) + 0.5 && t > (st.ev[st.ev.length - 1].t + 0.6) ? 'cross' : (cur && cur.info.case) || (t < T.s(2) ? null : 'dot');
      ['dot', 'L', 'line', 'cross'].forEach((n, i) => {
        const x = 1270 + i * 132, y = 650;
        const on = caseNow === n;
        icon(ctx, x, y, SHAPES[n], a * S.o(T.w(1, n === 'cross' ? 'shapes' : n === 'L' ? 'an' : n) - 0.2, T.w(1, n === 'cross' ? 'shapes' : n === 'L' ? 'an' : n) + 0.4) * (on ? 1 : 0.5), on);
        if (i < 3) text(ctx, '→', x + 104, y + 38, { size: 24, font: F.sans, color: 'rgba(220,216,255,0.5)', alpha: a });
      });
    },
  };
})();

// ================================================================== VI · YELLOW EDGES
SCENES.yedges = (() => {
  const T = new SceneTime(TL('yedges'));
  const st = new Stage(CUBE, CUBE_AT.yedges, CAM.cube(0, 0.18));
  const G = cubeGroups('yedges').filter(g => g.moves.length);
  st.seq(T.w(1, 'turn') + 0.3, G[0].moves, 0.9, { row: 'setup' });
  const sune = [...G[1].moves, ...(G[2] ? G[2].moves : [])];
  st.cued(T.cues(2), sune, 0.5, { row: 'alg' });
  st.cam(T.dur - 1.5, CAM.cube(), 1.3);
  st.finalize();
  // the two edges that already match after the first U turn: the back and right top edges
  const topEdge = side => CUBE.pos.findIndex((p, i) => p.face === CUBE.axis.U && CUBE.pieces[CUBE.piece[i]].length === 2 && CUBE.pieces[CUBE.piece[i]].some(q => CUBE.pos[q].face === CUBE.axis[side]));
  const tMatch = T.s(1) + 1.6;
  return {
    draw(ctx, S) {
      const t = S.t;
      const cur = current(st, t);
      const s = st.stateAt(t);
      const matched = new Set(['B', 'R'].map(side => s.S[topEdge(side)]));
      const glow = id => t > T.w(1, 'hold') - 0.2 && t < T.cues(2)[0] && pieceSet([...matched]).has(id) ? 0.6 + 0.35 * Math.sin(t * 6) : 0;
      const grey = id => cubeIs.yellow(id) ? 0 : 0.35 * S.fade(0.6, T.dur - 1.6, 0.8);
      st.draw(ctx, t, { cx: PX, cy: PY, scale: CS, grey, glow, arrows: (s.cur || {}).dur > 0.36 });
      panel(ctx, S.fade(0.6, T.dur - 1.2, 0.6), {
        kicker: 'STEP 5 · 第五步', title: 'Yellow edges', zh: '黄色棱块',
        note: 'Two matching edges at the back and right', noteZh: '对上颜色的两个棱块放在后面和右边',
        rows: [{ key: 'alg', label: 'THE MOVES · 公式', labels: T2("R U R' U R U2 R' U"), size: 30 }],
      }, cur);
    },
  };
})();

// ================================================================== VII · PLACING THE CORNERS
SCENES.cplace = (() => {
  const T = new SceneTime(TL('cplace'));
  const st = new Stage(CUBE, CUBE_AT.cperm, CAM.cube(0, 0.18));
  const G = cubeGroups('cperm');
  const frameK = G.find(g => g.name === 'frame').frame;
  st.cam(T.w(2, 'hold') - 0.1, cubeFrameCam(frameK, 0.18), 1.3);
  const nik = G.find(g => g.name === 'niklas');
  st.cued(T.cues(3), nik.moves, 0.5, { row: 'alg' });
  st.cam(T.dur - 1.6, CAM.cube(), 1.4);
  st.finalize();
  // the corner already in place: the back-left top corner in the frame we hold the cube in
  const SIDES = ['F', 'R', 'B', 'L'];
  const backLeft = [CUBE.axis.U, CUBE.axis[SIDES[(2 + frameK) % 4]], CUBE.axis[SIDES[(3 + frameK) % 4]]].sort().join();
  const blPos = CUBE.pos.findIndex((p, i) => p.face === CUBE.axis.U && CUBE.pieces[CUBE.piece[i]].length === 3 && CUBE.pieces[CUBE.piece[i]].map(q => CUBE.pos[q].face).sort().join() === backLeft);
  return {
    draw(ctx, S) {
      const t = S.t;
      const cur = current(st, t);
      const s = st.stateAt(t);
      const keep = pieceSet([s.S[blPos]]);
      const glow = id => t > T.s(1) && t < T.cues(3)[0] && keep.has(id) ? 0.6 + 0.35 * Math.sin(t * 6) : 0;
      const grey = id => cubeIs.yellow(id) ? 0 : 0.35 * S.fade(0.6, T.dur - 1.6, 0.8);
      st.draw(ctx, t, { cx: PX, cy: PY, scale: CS, grey, glow, arrows: (s.cur || {}).dur > 0.36 });
      panel(ctx, S.fade(0.6, T.dur - 1.2, 0.6), {
        kicker: 'STEP 6 · 第六步', title: 'Placing the corners', zh: '角块归位',
        note: 'Keep a correct corner at the back left', noteZh: '把位置正确的角块放在左后方',
        rows: [{ key: 'alg', label: 'THE MOVES · 公式', labels: T2("U L U' R' U L' U' R"), size: 30 }],
      }, cur);
    },
  };
})();

// ================================================================== VIII · TWISTING THE CORNERS
SCENES.twist = (() => {
  const T = new SceneTime(TL('twist'));
  const st = new Stage(CUBE, CUBE_AT.ctwist, CAM.cube(0, 0.18));
  const G = cubeGroups('ctwist').filter(g => g.moves.length);
  // G: next, twist x2, next, twist x4, next, finish
  st.seq(T.w(1, 'turn') + 0.4, G[0].moves, 0.8, { row: 'setup' });
  const c2 = T.cues(2);
  st.cued(c2, G[1].moves.slice(0, 4), 0.5, { row: 'alg', reps: G[1].reps });
  st.seq(c2[3] + 0.6, G[1].moves.slice(4), 0.45, { row: 'alg', reps: G[1].reps });
  st.ev.slice(-4).forEach((e, i) => { e.info.i = 4 + i; });
  st.seq(T.w(4, 'top') + 0.3, G[2].moves, 0.8, { row: 'setup' });
  st.fit(T.w(4, 'repeat') + 0.5, T.s(5) - 0.3, G[3].moves, { row: 'alg', reps: G[3].reps }, 0.24, 0.45);
  st.seq(T.w(5, 'every') + 0.1, G[4].moves, 0.7, { row: 'setup' });
  const tFinish = T.w(5, 'turn') + 0.3;
  st.seq(tFinish, G[5].moves, 0.8, { row: 'setup' });
  const tSolved = T.s(6);
  st.cam(tSolved - 0.2, CAM.cube(-TAU, 0.18), 6.5);
  st.finalize();
  return {
    draw(ctx, S) {
      const t = S.t;
      const cur = current(st, t);
      const s = st.stateAt(t);
      const grey = id => cubeIs.yellow(id) ? 0 : 0.3 * S.fade(0.6, tSolved, 0.8);
      st.draw(ctx, t, { cx: PX, cy: PY, scale: CS * (1 + 0.05 * S.io(tSolved, tSolved + 1.5)), grey, arrows: (s.cur || {}).dur > 0.36 });
      sparkle(ctx, PX, PY, tSolved, t, 7);
      const pa = S.fade(0.6, tSolved - 0.4, 0.6);
      panel(ctx, pa, {
        kicker: 'STEP 7 · 第七步', title: 'Twisting the corners', zh: '角块翻转',
        note: 'Twisted corner at the front right', noteZh: '朝向不对的角块放在右前方',
        rows: [
          { key: 'setup', label: 'ONLY THE TOP · 只转顶层', labels: cur && cur.info.row === 'setup' ? [cur.info.label] : ['U'], size: 30 },
          { key: 'alg', label: '2 OR 4 TIMES · 两次或四次', labels: T2("R' D' R D"), counter: true },
        ], dimOthers: true,
      }, cur);
      const ca = S.o(tSolved + 0.3, tSolved + 1.4) * S.fade(0, T.dur - 1.0, 0.6);
      if (ca > 0) {
        text(ctx, 'SOLVED', 1500, 480, { size: 90, font: F.serif, weight: 500, color: '#fff8e8', ls: 14, alpha: ca, glow: 26, glowColor: C.gold });
        text(ctx, '完 成', 1500, 566, { size: 40, font: F.zhSerif, weight: 500, color: C.gold2, ls: 8, alpha: ca });
        const n = SOL.cube.steps.reduce((a, st) => a + st.groups.reduce((b, g) => b + g.moves.length, 0), 0);
        text(ctx, `${n} moves · 7 steps · 4 algorithms you can remember`, 1500, 640, { size: 22, font: F.sans, color: 'rgba(240,238,255,0.8)', alpha: ca * S.o(tSolved + 1.0, tSolved + 2.0) });
      }
    },
  };
})();
