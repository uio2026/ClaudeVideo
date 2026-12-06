// Beginner solver for the Pyraminx, following the film: tips, centres, bottom edges, last three edges.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const PUZ = require('../web/puzzle.js');

export const P = PUZ.pyraminx();
const FN = ['F', 'L', 'R', 'D'];
const D = 3;
const face = p => P.pos[p].face;
const solvedPiece = (S, pc) => pc.every(id => S[id] === id);
const TIPS = ['u', 'l', 'r', 'b'];
const kinds = P.pieces.map(pc => pc.length === 2 ? 'edge' : (TIPS.some(t => P.axes[P.axis[t]].inLayer[pc[0]]) ? 'tip' : 'axial'));
const pieceAt = (vertex, kind) => P.pieces.find((pc, i) => kinds[i] === kind && P.axes[P.axis[vertex]].inLayer[pc[0]]);
const tip = v => pieceAt(v, 'tip'), axial = v => pieceAt(v.toUpperCase(), 'axial');
const edges = P.pieces.filter((pc, i) => kinds[i] === 'edge');
const bottomEdges = edges.filter(e => e.some(p => face(p) === D));
const topEdges = edges.filter(e => e.every(p => face(p) !== D));

// frames: which side face is in front (F, R or L face of the puzzle), and how R / L / U / B are relabelled
const V = P.vertex;
const faceVerts = { 0: ['U', 'L', 'R'], 1: ['U', 'B', 'L'], 2: ['U', 'R', 'B'] };
function frameMap(front) {
  const n = P.pos.find(p => p.face === front).n;
  const right = PUZ.vec.cross([0, 1, 0], n);
  const bottom = faceVerts[front].filter(v => v !== 'U');
  const [l, r] = bottom.sort((a, b) => PUZ.vec.dot(V[a], right) - PUZ.vec.dot(V[b], right));
  const back = ['L', 'R', 'B'].find(v => v !== l && v !== r);
  return { U: 'U', L: l, R: r, B: back };
}
export const FRAMES = [0, 2, 1].map(frameMap);   // front face F, then R, then L (turning the puzzle anticlockwise)
const parse = (frame, alg) => alg.trim().split(/\s+/).map(t => {
  const big = t[0] === t[0].toUpperCase(), v = FRAMES[frame][t[0].toUpperCase()];
  return [P.axis[big ? v : v.toLowerCase()], t.endsWith("'") ? 2 : 1];
});
function label(frame, ax, k) {
  const nm = P.axes[ax].name, big = nm === nm.toUpperCase();
  const rel = Object.entries(FRAMES[frame]).find(([, v]) => v === nm.toUpperCase())[0];
  return (big ? rel : rel.toLowerCase()) + (k === 2 ? "'" : '');
}

export function solve(S0) {
  let S = S0;
  const steps = []; let cur;
  const begin = (name) => { cur = { name, frame: 0, groups: [] }; steps.push(cur); };
  const group = (name, info = {}) => cur.groups.push({ name, moves: [], ...info });
  const play = (moves, frame = cur.frame) => { const g = cur.groups[cur.groups.length - 1]; for (const [ax, k] of moves) { S = PUZ.turn(P, S, ax, k); g.moves.push([ax, k, label(frame, ax, k)]); } };
  // 1. tips: turn each tip until it matches the centre below it
  begin('tips');
  for (const v of TIPS) {
    const t = tip(v), a = axial(v), ax = P.axis[v];
    let k = 0;
    for (; k < 3; k++) {
      const T = k ? PUZ.turn(P, S, ax, k) : S;
      // every tip sticker shows the same colour as the centre sticker on its face
      if (t.every(p => a.some(q => face(q) === face(p) && face(T[q]) === face(T[p])))) break;
    }
    group('tip', { vertex: v });
    if (k) play([[ax, k]]);
  }
  // 2. centres: turn the three bottom corners so their yellow faces down
  begin('centres');
  for (const v of ['L', 'R', 'B']) {
    const a = axial(v), ax = P.axis[v];
    let k = 0;
    for (; k < 3; k++) { const T = k ? PUZ.turn(P, S, ax, k) : S; if (solvedPiece(T, a) && solvedPiece(T, tip(v.toLowerCase()))) break; }
    if (k === 3) throw new Error('centre ' + v + ' cannot be solved by turning it');
    group('centre', { vertex: v });
    if (k) play([[ax, k]]);
  }
  const fixed = ['L', 'R', 'B'].flatMap(v => [axial(v), tip(v.toLowerCase())]);
  // 3. bottom edges, found by a short search that keeps everything already solved
  begin('bottom');
  const MOVES = ['U', 'R', 'L', 'B'].flatMap(n => [[P.axis[n], 1], [P.axis[n], 2]]);
  const done = [];
  while (done.length < 3) {
    let best = null;
    for (const e of bottomEdges.filter(e => !done.includes(e))) {
      const keep = T => fixed.every(pc => solvedPiece(T, pc)) && done.every(pc => solvedPiece(T, pc));
      const path = [];
      const rec = (T, d, last) => {
        if (d === 0) return solvedPiece(T, e) && keep(T);
        for (const [ax, k] of MOVES) { if (ax === last) continue; path.push([ax, k]); if (rec(PUZ.turn(P, T, ax, k), d - 1, ax)) return true; path.pop(); }
        return false;
      };
      for (let d = 0; d <= 7; d++) if (rec(S, d, -1)) { if (!best || path.length < best.sol.length) best = { e, sol: path.slice() }; break; }
    }
    if (!best) throw new Error('bottom edge search failed');
    group('edge', { piece: best.e });
    play(best.sol);
    done.push(best.e);
  }
  // 4. last layer: line the top centre up, then cycle or flip the last three edges
  begin('top');
  const ALGS = { cycleR: "R U R' U R U R'", cycleL: "L' U' L U' L' U' L", flip: "R U' R' U R' L R L'" };
  const ok = T => P.pieces.every(pc => solvedPiece(T, pc));
  let best = null;
  const U = P.axis.U;
  for (let a = 0; a < 3; a++) {
    const T0 = a ? PUZ.turn(P, S, U, a) : S;
    const opts = [[]];
    for (const n1 of Object.keys(ALGS)) for (let f1 = 0; f1 < 3; f1++) { opts.push([[n1, f1]]); for (const n2 of Object.keys(ALGS)) for (let f2 = 0; f2 < 3; f2++) opts.push([[n1, f1], [n2, f2]]); }
    for (const seq of opts) {
      let T = T0;
      for (const [n, f] of seq) T = PUZ.apply(P, T, parse(f, ALGS[n]));
      for (let z = 0; z < 3; z++) {
        const T2 = z ? PUZ.turn(P, T, U, z) : T;
        if (ok(T2)) { const cost = seq.length * 10 + seq.filter(([, f]) => f).length * 2 + (a ? 1 : 0) + (z ? 1 : 0); if (!best || cost < best.cost) best = { a, seq, z, cost }; }
      }
    }
  }
  if (!best) throw new Error('last layer failed');
  if (best.a) { group('align'); play([[U, best.a]]); }
  for (const [n, f] of best.seq) { if (f !== cur.frame) { cur.groups.push({ name: 'frame', frame: f, moves: [] }); cur.frame = f; } group(n); play(parse(f, ALGS[n]), f); }
  if (best.z) { group('finish'); play([[U, best.z]]); }
  if (!PUZ.isSolved(P, S)) throw new Error('pyraminx not solved');
  for (const st of steps) st.groups = st.groups.filter(g => g.moves.length || g.name === 'frame');
  return { steps, S, algs: ALGS };
}

export function scramble(seed) {
  let x = seed >>> 0 || 1;
  const rnd = () => (x = (Math.imul(x, 48271) % 2147483647 + 2147483647) % 2147483647) / 2147483647;
  const moves = []; let last = -1;
  while (moves.length < 11) { const v = 'URLB'[Math.floor(rnd() * 4)]; const ax = P.axis[v]; if (ax === last) continue; moves.push([ax, 1 + Math.floor(rnd() * 2)]); last = ax; }
  for (const t of TIPS) { const k = Math.floor(rnd() * 3); if (k) moves.push([P.axis[t], k]); }
  return moves;
}
export { PUZ, FN, kinds };
