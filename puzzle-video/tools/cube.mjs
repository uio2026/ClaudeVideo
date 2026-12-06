// Beginner layer-by-layer solver for the 3x3 cube, written to follow the film step by step.
// Every step is checked in the simulator before the next one starts.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const PUZ = require('../web/puzzle.js');

export const C = PUZ.cube();
const [U, D, F, B, R, L] = ['U', 'D', 'F', 'B', 'R', 'L'].map(n => C.axis[n]);
const SIDES = [F, R, B, L];                   // around the cube, clockwise seen from above
const face = p => C.pos[p].face;              // face (= colour) a position belongs to
const col = (S, p) => C.pos[S[p]].face;       // colour of the sticker at position p
const pieceOf = p => C.pieces[C.piece[p]];

// ---- notation in a "frame": frame k = the cube turned so that SIDES[k] faces you
export function rel(frame, letter) {
  if (letter === 'U' || letter === 'D') return C.axis[letter];
  const i = { F: 0, R: 1, B: 2, L: 3 }[letter];
  return SIDES[(i + frame) % 4];
}
const LETTER = ['U', 'D', 'F', 'B', 'R', 'L'];
export function label(frame, ax, k) {
  let name = LETTER[ax];
  if (ax !== U && ax !== D) name = 'FRBL'[(SIDES.indexOf(ax) - frame + 4) % 4];
  return name + (k === 1 ? '' : k === 2 ? '2' : "'");
}
export function parse(frame, alg) {
  return alg.trim().split(/\s+/).map(t => [rel(frame, t[0]), t.endsWith("'") ? 3 : t.endsWith('2') ? 2 : 1]);
}

// ---- solver state: a cube state plus a log of named steps
export function makeSolver(S0) {
  let S = S0;
  const steps = [];
  let cur = null;
  const api = {
    get S() { return S; },
    steps,
    begin(name, info = {}) { cur = { name, frame: 0, groups: [], ...info }; steps.push(cur); },
    group(name, info = {}) { cur.groups.push({ name, moves: [], ...info }); },
    frame(k) { cur.groups.push({ name: 'frame', frame: k, moves: [] }); cur.frame = k; },
    play(moves, frame = cur.frame) {
      const g = cur.groups[cur.groups.length - 1];
      for (const [ax, k] of moves) { S = PUZ.turn(C, S, ax, k); g.moves.push([ax, k, label(frame, ax, k)]); }
    },
    alg(text, frame = cur.frame) { api.play(parse(frame, text), frame); },
  };
  return api;
}

// ---- small helpers
const centerPos = f => C.pos.findIndex(p => p.face === f && Math.abs(PUZ.vec.dot(p.c, p.n) - 1.5) < 1e-6 && PUZ.vec.len(p.c) < 1.51);
const CENTER = [0, 1, 2, 3, 4, 5].map(centerPos);
const edges = C.pieces.filter(p => p.length === 2), corners = C.pieces.filter(p => p.length === 3);
// a piece is identified by its sticker ids (its solved positions)
const locate = (S, ids) => ids.map(id => PUZ.where(S, id));
const pieceSolved = (S, ids) => ids.every(id => S[id] === id);
const whiteEdges = edges.filter(e => e.some(p => face(p) === D));
const whiteCorners = corners.filter(c => c.some(p => face(p) === D));
const middleEdges = edges.filter(e => e.every(p => face(p) !== D && face(p) !== U));
const yellowEdges = edges.filter(e => e.some(p => face(p) === U));
const yellowCorners = corners.filter(c => c.some(p => face(p) === U));
const posFaces = p => pieceOf(p).map(face).sort().join(',');     // which faces a position's piece touches
const slotOf = ids => ids.map(face).sort().join(',');            // home of a piece (by its colours)

const isPetal = (S, e) => { const w = e.find(p => face(p) === D); const at = PUZ.where(S, w); return face(at) === U; };
function search(S, ok, keep, moves, maxDepth) {
  const path = [];
  const rec = (S, depth, last) => {
    if (depth === 0) return ok(S) && keep(S);
    for (const [ax, k] of moves) {
      if (ax === last) continue;
      path.push([ax, k]);
      if (rec(PUZ.turn(C, S, ax, k), depth - 1, ax)) return true;
      path.pop();
    }
    return false;
  };
  for (let d = 0; d <= maxDepth; d++) if (rec(S, d, -1)) return path.slice();
  return null;
}
const ALL = [U, D, F, B, R, L].flatMap(ax => [[ax, 1], [ax, 3], [ax, 2]]);

export function solve(S0) {
  const s = makeSolver(S0);
  // 1. daisy: four white edges around the yellow centre, white side up
  s.begin('daisy');
  let done = [];
  while (done.length < 4) {
    let best = null;
    for (const e of whiteEdges.filter(e => !done.includes(e))) {
      const sol = search(s.S, S => isPetal(S, e), S => done.every(d => isPetal(S, d)), ALL.filter(m => m[0] !== D), 4);
      if (sol && (!best || sol.length < best.sol.length)) best = { e, sol };
    }
    if (!best) throw new Error('daisy: no petal within 4 moves');
    s.group('petal', { piece: best.e });
    s.play(best.sol);
    done.push(best.e);
  }
  // 2. white cross: line each petal up with its centre, then turn that face twice
  s.begin('cross');
  for (const e of whiteEdges) {
    const side = e.find(p => face(p) !== D);               // the edge's non-white colour = its home face
    let k = 0;
    for (; k < 4; k++) {
      const T = PUZ.apply(C, s.S, k ? [[U, k]] : []);
      const at = PUZ.where(T, side);
      if (face(at) === face(side) && isPetal(T, e)) break;
    }
    s.group('petal-down', { piece: e });
    if (k) s.play([[U, k]]);
    s.play([[face(side), 2]]);
  }
  if (!whiteEdges.every(e => pieceSolved(s.S, e))) throw new Error('cross not solved');
  // 3. white corners: bring above the slot, repeat R U R' U'
  s.begin('corners');
  const slotFrame = home => { const fs = home.split(',').map(Number).filter(f => f !== D && f !== U); for (let k = 0; k < 4; k++) if ([SIDES[k], SIDES[(k + 1) % 4]].sort().join(',') === fs.sort().join(',')) return k; throw new Error('no frame'); };
  const sideFacesOfPos = p => pieceOf(p).map(face).filter(f => f !== U && f !== D).sort((a, b) => a - b).join(',');
  for (let guard = 0; guard < 20 && !whiteCorners.every(c => pieceSolved(s.S, c)); guard++) {
    // prefer a corner already in the top layer
    const todo = whiteCorners.filter(c => !pieceSolved(s.S, c));
    let c = todo.find(c => locate(s.S, c).some(p => face(p) === U)) || todo[0];
    const at = locate(s.S, c);
    if (!at.some(p => face(p) === U)) {        // stuck in the bottom layer: lift it out
      const k = slotFrame(posFaces(at[0]));
      s.group('corner-out', { piece: c, frame: k }); s.frame(k); s.group('corner-out', { piece: c });
      s.alg("R U R' U'");
      continue;
    }
    const target = c.map(face).filter(f => f !== D).sort((a, b) => a - b).join(',');
    let u = 0;
    for (; u < 4; u++) { const T = PUZ.apply(C, s.S, u ? [[U, u]] : []); const p = PUZ.where(T, c[0]); if (sideFacesOfPos(p) === target) break; }
    const k = slotFrame(c.map(face).sort().join(','));
    s.group('corner-setup', { piece: c }); if (u) s.play([[U, u]]);
    s.frame(k);
    let reps = 0;
    s.group('corner-trigger', { piece: c });
    while (!pieceSolved(s.S, c)) { s.alg("R U R' U'"); if (++reps > 6) throw new Error('corner did not solve'); }
    s.steps[s.steps.length - 1].groups[s.steps[s.steps.length - 1].groups.length - 1].reps = reps;
  }
  const firstLayer = [...whiteEdges, ...whiteCorners];
  if (!firstLayer.every(p => pieceSolved(s.S, p))) throw new Error('first layer not solved');
  // 4. middle layer edges
  s.begin('middle');
  const RIGHT = "U R U' R' U' F' U F", LEFT = "U' L' U L U F U' F'";
  for (let guard = 0; guard < 20 && !middleEdges.every(e => pieceSolved(s.S, e)); guard++) {
    const todo = middleEdges.filter(e => !pieceSolved(s.S, e));
    const inTop = todo.find(e => locate(s.S, e).some(p => face(p) === U));
    if (!inTop) {                              // all stuck in the middle layer: swap one out
      const e = todo[0], at = locate(s.S, e);
      const k = slotFrame(posFaces(at[0]));
      s.group('edge-out', { piece: e }); s.frame(k); s.group('edge-out', { piece: e });
      s.alg(RIGHT);
      continue;
    }
    const e = inTop;
    // the sticker that is not on top must sit above its own centre
    let u = 0, sideId, topId;
    for (; u < 4; u++) {
      const T = PUZ.apply(C, s.S, u ? [[U, u]] : []);
      const [pa, pb] = locate(T, e);
      const [side, top] = face(pa) === U ? [pb, pa] : [pa, pb];
      sideId = T[side]; topId = T[top];
      if (face(side) === face(sideId)) break;
    }
    const front = face(sideId), k = SIDES.indexOf(front);
    const goRight = face(topId) === SIDES[(k + 1) % 4];
    s.group('edge-setup', { piece: e }); if (u) s.play([[U, u]]);
    s.frame(k);
    s.group(goRight ? 'edge-right' : 'edge-left', { piece: e });
    s.alg(goRight ? RIGHT : LEFT);
    if (!pieceSolved(s.S, e)) throw new Error('middle edge did not solve');
  }
  if (![...firstLayer, ...middleEdges].every(p => pieceSolved(s.S, p))) throw new Error('two layers not solved');
  // 5. yellow cross (edge orientation): F R U R' U' F'
  s.begin('ycross');
  s.frame(0);
  const upE = S => yellowEdges.filter(e => { const y = e.find(p => face(p) === U); return face(PUZ.where(S, y)) === U; }).length;
  const yAt = (S, p) => col(S, p) === U;
  const EP = { UF: null }; // positions of U-layer edge stickers on the U face, by side
  const uEdgePos = side => C.pos.findIndex((p, i) => p.face === U && C.pieces[C.piece[i]].length === 2 && C.pieces[C.piece[i]].some(q => face(q) === side));
  const [uF, uR, uB, uL] = SIDES.map(uEdgePos);
  for (let guard = 0; guard < 6 && upE(s.S) < 4; guard++) {
    const n = upE(s.S);
    let u = 0;
    if (n === 2) {
      for (; u < 4; u++) {
        const T = PUZ.apply(C, s.S, u ? [[U, u]] : []);
        if ((yAt(T, uB) && yAt(T, uL)) || (yAt(T, uL) && yAt(T, uR) && !yAt(T, uF))) break;
      }
    }
    s.group(n === 0 ? 'dot' : n === 2 ? (yAt(PUZ.apply(C, s.S, u ? [[U, u]] : []), uF) || yAt(PUZ.apply(C, s.S, u ? [[U, u]] : []), uB) ? 'L' : (yAt(PUZ.apply(C, s.S, u ? [[U, u]] : []), uL) && yAt(PUZ.apply(C, s.S, u ? [[U, u]] : []), uR) ? 'line' : 'L')) : 'other');
    if (u) s.play([[U, u]]);
    s.alg("F R U R' U' F'");
  }
  if (upE(s.S) !== 4) throw new Error('yellow cross failed');
  // 6. yellow edges: line them up with their centres using the Sune (R U R' U R U2 R')
  s.begin('yedges');
  const SUNE = "R U R' U R U2 R'";
  const edgesOk = S => yellowEdges.every(e => pieceSolved(S, e));
  const keepFL = S => [...firstLayer, ...middleEdges].every(p => pieceSolved(S, p)) && upE(S) === 4;
  {
    let best = null;
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) for (const twice of [false, true]) for (let c = 0; c < 4; c++) {
      if (!twice && c) continue;
      const seq = [];
      if (a) seq.push(['u', a]); seq.push(['sune']); if (b) seq.push(['u', b]); if (twice) { seq.push(['sune']); if (c) seq.push(['u', c]); }
      let T = s.S;
      for (const x of seq) T = x[0] === 'u' ? PUZ.turn(C, T, U, x[1]) : PUZ.apply(C, T, parse(0, SUNE));
      // finish with a U turn to align everything
      for (let z = 0; z < 4; z++) {
        const T2 = z ? PUZ.turn(C, T, U, z) : T;
        if (edgesOk(T2) && keepFL(T2)) { const cost = seq.length + (z ? 1 : 0) + (twice ? 10 : 0); if (!best || cost < best.cost) best = { seq, z, cost }; }
      }
    }
    // already solved after only a U turn?
    for (let z = 0; z < 4; z++) { const T2 = z ? PUZ.turn(C, s.S, U, z) : s.S; if (edgesOk(T2)) best = { seq: [], z, cost: 0 }; }
    if (!best) throw new Error('yellow edges: no Sune solution');
    for (const x of best.seq) { if (x[0] === 'u') { s.group('align'); s.play([[U, x[1]]]); } else { s.group('sune'); s.alg(SUNE); } }
    if (best.z) { s.group('align'); s.play([[U, best.z]]); }
  }
  if (!edgesOk(s.S)) throw new Error('yellow edges failed');
  // 7. yellow corners into place with one 3-cycle
  s.begin('cperm');
  const NIK = "U L U' R' U L' U' R";             // keeps the back-left corner in place and cycles the other three
  const placed = (S, c) => { const p = PUZ.where(S, c[0]); return posFaces(p) === slotOf(c); };
  const allPlaced = S => yellowCorners.every(c => placed(S, c));
  {
    let best = null;
    for (let f1 = 0; f1 < 4; f1++) for (let n1 = 1; n1 <= 2; n1++) for (let f2 = -1; f2 < 4; f2++) for (let n2 = 0; n2 <= 2; n2++) {
      if ((f2 < 0) !== (n2 === 0)) continue;
      let T = s.S;
      for (let i = 0; i < n1; i++) T = PUZ.apply(C, T, parse(f1, NIK));
      for (let i = 0; i < n2; i++) T = PUZ.apply(C, T, parse(f2, NIK));
      if (allPlaced(T) && edgesOk(T) && keepFL(T)) {
        const cost = n1 + n2 + (f1 ? 0.5 : 0) + (f2 > 0 ? 0.5 : 0);
        if (!best || cost < best.cost) best = { f1, n1, f2, n2, cost };
      }
    }
    if (!allPlaced(s.S)) {
      if (!best) throw new Error('corner placement failed');
      s.frame(best.f1); s.group('niklas'); for (let i = 0; i < best.n1; i++) s.alg(NIK);
      if (best.n2) { s.frame(best.f2); s.group('niklas'); for (let i = 0; i < best.n2; i++) s.alg(NIK); }
    }
  }
  if (!allPlaced(s.S)) throw new Error('corners not placed');
  // 8. twist the corners: R' D' R D until yellow is up, then U to the next one
  s.begin('ctwist');
  s.frame(0);
  const ufr = C.pos.findIndex((p, i) => p.face === U && C.pieces[C.piece[i]].length === 3 && posFaces(i) === [U, F, R].sort().join(','));
  for (let i = 0; i < 4; i++) {
    let reps = 0;
    s.group('twist');
    while (col(s.S, ufr) !== U) { s.alg("R' D' R D"); if (++reps > 6) throw new Error('twist failed'); }
    s.steps[s.steps.length - 1].groups[s.steps[s.steps.length - 1].groups.length - 1].reps = reps;
    if (i < 3) { s.group('next'); s.play([[U, 1]]); }
  }
  let z = 0; for (; z < 4; z++) if (PUZ.isSolved(C, z ? PUZ.turn(C, s.S, U, z) : s.S)) break;
  if (z === 4) throw new Error('cube not solved at the end');
  if (z) { s.group('finish'); s.play([[U, z]]); }
  // drop empty groups
  for (const st of s.steps) st.groups = st.groups.filter(g => g.moves.length || g.name === 'frame');
  return { steps: s.steps, S: s.S };
}

export function scramble(seed, n = 22) {
  let x = seed >>> 0 || 1;
  const rnd = () => (x = (Math.imul(x, 48271) % 2147483647 + 2147483647) % 2147483647) / 2147483647;
  const moves = []; let last = -1, prev = -1;
  const opp = a => [D, U, B, F, L, R][a];
  while (moves.length < n) {
    const ax = Math.floor(rnd() * 6);
    if (ax === last || (ax === opp(last) && prev === ax)) continue;
    moves.push([ax, 1 + Math.floor(rnd() * 3)]); prev = last; last = ax;
  }
  return moves;
}
export { PUZ, U, D, F, B, R, L, LETTER };
