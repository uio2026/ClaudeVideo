// Megaminx helpers shared by the solver and the checks: piece tiers, frames and notation.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
export const PUZ = require('../web/puzzle.js');
export const M = PUZ.megaminx();
const { dot, cross, sub, mul, unit } = PUZ.vec;

export const WHITE = 0, TOP = 6;
export const LOW = [1, 2, 3, 4, 5];                       // faces around the white face
export const UPP = [7, 8, 9, 10, 11];                     // faces around the top face
export const face = p => M.pos[p].face;
export const facesOf = pc => pc.map(face).sort((a, b) => a - b);
const isLow = f => LOW.includes(f), isUpp = f => UPP.includes(f);

// tier of a piece (by its home faces): 1 white layer, 2 vertical edges, 3 upper corners/edges of the lower faces,
// 4 the ring between the upper faces, 5 the last layer (top face)
export function tier(pc) {
  const fs = facesOf(pc);
  if (fs.length === 1) return 0;                                      // centres never move
  if (fs.includes(WHITE)) return 1;
  if (fs.includes(TOP)) return 5;
  const lo = fs.filter(isLow).length, up = fs.filter(isUpp).length;
  if (fs.length === 2) return lo === 2 ? 2 : lo === 1 ? 3 : 4;
  return lo === 2 ? 3 : 4;                                            // corners: two lower faces -> tier 3, one -> tier 4
}
export const PIECES = M.pieces.map((pc, i) => ({ i, pc, tier: tier(pc), kind: pc.length === 3 ? 'corner' : pc.length === 2 ? 'edge' : 'centre' }));

// frame: looking at face F with face U above it (they must be neighbours)
const adjacent = (a, b) => M.adj[a].includes(b);
export function frame(F, U) {
  if (!adjacent(F, U)) throw new Error(`frame: ${F} and ${U} are not neighbours`);
  const nF = M.normals[F], nU = M.normals[U];
  const up = unit(sub(nU, mul(nF, dot(nU, nF))));
  const right = cross(up, nF);
  const common = M.adj[F].filter(f => adjacent(f, U));
  const [L, R] = common.sort((a, b) => dot(M.normals[a], right) - dot(M.normals[b], right));
  const Dn = M.adj[F].find(f => f !== U && f !== L && f !== R && adjacent(f, R));   // below the F-R edge
  const Dl = M.adj[F].find(f => f !== U && f !== L && f !== R && adjacent(f, L));
  return { F, U, R, L, D: Dn, DL: Dl };
}
// notation: R U R' U2 U2' ... in a frame; k counts 72-degree clockwise clicks
export function parse(fr, alg) {
  return alg.trim().split(/\s+/).map(t => {
    const m = t.match(/^([A-Z]+)(2?)('?)$/); if (!m) throw new Error('bad move ' + t);
    const ax = fr[m[1]]; if (ax === undefined) throw new Error('no face ' + m[1] + ' in frame');
    const n = m[2] ? 2 : 1;
    return [ax, m[3] ? 5 - n : n];
  });
}
export function label(fr, ax, k) {
  const name = Object.keys(fr).find(n => fr[n] === ax) || ('?' + ax);
  return name + ({ 1: '', 2: '2', 3: "2'", 4: "'" })[k];
}
// which pieces a move sequence disturbs (as a permutation it is the same from any state)
export function moved(moves) {
  const S = PUZ.apply(M, PUZ.solved(M), moves);
  return PIECES.filter(p => p.pc.some(id => S[id] !== id));
}
export const FRAMES = [];
for (let F = 0; F < 12; F++) for (const U of M.adj[F]) FRAMES.push(frame(F, U));
