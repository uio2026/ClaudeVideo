// Build the three example solves the film plays, check every stage in the simulator, write web/solves.js.
//   node tools/solve.mjs
// The solves are deterministic (fixed seeds), so web/solves.js only changes when this file or a solver changes.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cube from './cube.mjs';
import * as pyra from './pyraminx.mjs';
import * as mega from './megaminx.mjs';
import { PIECES as MP } from './megaminx-lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SEEDS = { cube: 2325, pyraminx: 1173, megaminx: 6 };
const check = (ok, msg) => { if (!ok) throw new Error('check failed: ' + msg); console.log('  ok  ' + msg); };
const moveCount = steps => steps.reduce((a, s) => a + s.groups.reduce((b, g) => b + g.moves.length, 0), 0);

// ---------------------------------------------------------------- 3x3
console.log('3x3 cube, scramble seed', SEEDS.cube);
const { C, PUZ } = cube;
const cScr = cube.scramble(SEEDS.cube);
let S = PUZ.apply(C, PUZ.solved(C), cScr);
const cRes = cube.solve(S);
{
  const face = p => C.pos[p].face, D = C.axis.D, U = C.axis.U;
  const pieces = n => C.pieces.filter(pc => pc.length === n);
  const sol = pc => pc.every(id => S[id] === id);
  const white = pc => pc.some(p => face(p) === D), yellow = pc => pc.some(p => face(p) === U);
  for (const st of cRes.steps) {
    for (const g of st.groups) for (const [ax, k] of g.moves) S = PUZ.turn(C, S, ax, k);
    const n = st.groups.reduce((a, g) => a + g.moves.length, 0);
    if (st.name === 'daisy') check(pieces(2).filter(white).every(e => face(PUZ.where(S, e.find(p => face(p) === D))) === U), `daisy (${n} moves): four white edges round the yellow centre`);
    if (st.name === 'cross') check(pieces(2).filter(white).every(sol), `cross (${n}): white cross solved`);
    if (st.name === 'corners') check(C.pieces.filter(white).every(sol), `corners (${n}): white layer solved`);
    if (st.name === 'middle') check(C.pieces.filter(pc => !yellow(pc)).every(sol), `middle (${n}): first two layers solved`);
    if (st.name === 'ycross') check(pieces(2).filter(yellow).every(e => face(PUZ.where(S, e.find(p => face(p) === U))) === U), `yellow cross (${n})`);
    if (st.name === 'yedges') check(pieces(2).filter(yellow).every(sol), `yellow edges (${n}): in place`);
    if (st.name === 'cperm') check(pieces(3).filter(yellow).every(c => { const p = PUZ.where(S, c[0]); return C.pieces[C.piece[p]].map(face).sort().join() === c.map(face).sort().join(); }), `yellow corners (${n}): in their places`);
    if (st.name === 'ctwist') check(PUZ.isSolved(C, S), `twist (${n}): cube solved`);
  }
}
console.log('  total', moveCount(cRes.steps), 'moves');

// ---------------------------------------------------------------- Pyraminx
console.log('Pyraminx, scramble seed', SEEDS.pyraminx);
const P = pyra.P;
const pScr = pyra.scramble(SEEDS.pyraminx);
S = PUZ.apply(P, PUZ.solved(P), pScr);
const pRes = pyra.solve(S);
{
  const face = p => P.pos[p].face;
  const sol = pc => pc.every(id => S[id] === id);
  const kinds = pyra.kinds;
  for (const st of pRes.steps) {
    for (const g of st.groups) for (const [ax, k] of g.moves) S = PUZ.turn(P, S, ax, k);
    const n = st.groups.reduce((a, g) => a + g.moves.length, 0);
    if (st.name === 'tips') check(P.pieces.every((pc, i) => kinds[i] !== 'tip' || pc.every(p => { const ax = P.pieces.findIndex((q, j) => kinds[j] === 'axial' && q.some(x => P.axes.some(A => A.name === A.name.toLowerCase() && A.inLayer[pc[0]] && P.axes[P.axis[A.name.toUpperCase()]].inLayer[x]))); return P.pieces[ax].some(q => face(q) === face(p) && face(S[q]) === face(S[p])); })), `tips (${n}): every tip matches its centre`);
    if (st.name === 'centres') check(P.pieces.every((pc, i) => kinds[i] !== 'axial' || !pc.some(p => face(p) === 3) || sol(pc)), `centres (${n}): the three bottom centres solved`);
    if (st.name === 'bottom') check(P.pieces.every(pc => !pc.some(p => face(p) === 3) || sol(pc)), `bottom (${n}): whole bottom face solved`);
    if (st.name === 'top') check(PUZ.isSolved(P, S), `top (${n}): Pyraminx solved`);
  }
}
console.log('  total', moveCount(pRes.steps), 'moves');

// ---------------------------------------------------------------- Megaminx
console.log('Megaminx, chain seed', SEEDS.megaminx);
const M = mega.M;
const mRes = mega.build(SEEDS.megaminx);
mega.verify(mRes);
S = PUZ.apply(M, PUZ.solved(M), mRes.scramble);
{
  const face = p => M.pos[p].face;
  const tierSolved = t => MP.filter(p => p.tier === t).every(p => p.pc.every(id => S[id] === id));
  const ll = MP.filter(p => p.tier === 5);
  for (const st of mRes.steps) {
    for (const g of st.groups) for (const [ax, k] of g.moves) S = PUZ.turn(M, S, ax, k);
    const n = st.groups.reduce((a, g) => a + g.moves.length, 0);
    if (st.name === 'star') check(MP.filter(p => p.tier === 1 && p.kind === 'edge').every(p => p.pc.every(id => S[id] === id)), `star (${n}): white star solved`);
    if (st.name === 'corners') check(tierSolved(1), `corners (${n}): white face solved`);
    if (st.name === 'edges2') check([1, 2].every(tierSolved), `second-layer edges (${n})`);
    if (st.name === 'tier3') check([1, 2, 3].every(tierSolved), `tier 3 (${n})`);
    if (st.name === 'tier4') check([1, 2, 3, 4].every(tierSolved), `tier 4 (${n}): everything but the last layer`);
    if (st.name === 'll-star') check(ll.filter(p => p.kind === 'edge').every(p => face(PUZ.where(S, p.pc.find(id => face(id) === 6))) === 6), `last-layer star (${n}): grey star on top`);
    if (st.name === 'll-edges') check(ll.filter(p => p.kind === 'edge').every(p => p.pc.every(id => S[id] === id)), `last-layer edges (${n}): in place`);
    if (st.name === 'll-corners') check(ll.filter(p => p.kind === 'corner').every(p => { const at = PUZ.where(S, p.pc[0]); return M.pieces[M.piece[at]].map(face).sort().join() === p.pc.map(face).sort().join(); }), `last-layer corners (${n}): in their places`);
    if (st.name === 'll-twist') check(PUZ.isSolved(M, S), `twist (${n}): Megaminx solved`);
  }
}
console.log('  total', mRes.chain.length, 'moves');

// ---------------------------------------------------------------- write
const strip = steps => steps.map(st => ({
  name: st.name,
  groups: st.groups.map(g => {
    const o = { name: g.name, moves: g.moves };
    for (const k of ['reps', 'vertex', 'piece']) if (g[k] !== undefined) o[k] = g[k];
    if (g.frame !== undefined) o.frame = typeof g.frame === 'object' ? { F: g.frame.F, U: g.frame.U, R: g.frame.R, L: g.frame.L, D: g.frame.D } : g.frame;
    if (g.claim) o.claim = g.claim;
    return o;
  }),
}));
const out = {
  cube: { seed: SEEDS.cube, scramble: cScr, steps: strip(cRes.steps) },
  pyraminx: { seed: SEEDS.pyraminx, scramble: pScr, steps: strip(pRes.steps), frames: pyra.FRAMES },
  megaminx: { seed: SEEDS.megaminx, scramble: mRes.scramble, steps: strip(mRes.steps) },
};
fs.writeFileSync(path.join(ROOT, 'web', 'solves.js'), '// generated by tools/solve.mjs: the three example solves, checked stage by stage\nwindow.SOLVES = ' + JSON.stringify(out) + ';\n');
console.log('-> web/solves.js');
