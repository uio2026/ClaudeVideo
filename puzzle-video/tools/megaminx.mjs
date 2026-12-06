// Megaminx solve for the film, built backwards from the method so that every step is a real method step:
// a chain of method moves is chosen in solving order, each one placing one or two pieces while leaving
// everything placed before it untouched (checked as a permutation, which is the same from any state).
// The scramble is that whole chain undone, so playing the chain from the scramble solves the puzzle,
// tier by tier, exactly as the film teaches.
import { M, PUZ, PIECES, LOW, UPP, TOP, WHITE, FRAMES, frame, parse, label, moved } from './megaminx-lib.mjs';

const permOf = moves => { const S = PUZ.apply(M, PUZ.solved(M), moves); return S; };
const movedSet = moves => new Set(moved(moves).map(p => p.i));
const tiers = t => PIECES.filter(p => p.tier === t).map(p => p.i);

// the method's moves, by stage, with the frames they are used in
const lowerFrames = FRAMES.filter(f => LOW.includes(f.F) && UPP.includes(f.U));               // looking at a lower face
const rightFrames = lowerFrames.filter(f => LOW.includes(f.R) && f.D === WHITE);                // slot to the right is a lower face
const leftFrames = lowerFrames.filter(f => LOW.includes(f.L) && f.DL === WHITE);
const upperFrames = FRAMES.filter(f => UPP.includes(f.F) && f.U === TOP);                       // last layer: an upper face in front
const midFrames = FRAMES.filter(f => f.F !== TOP && f.U !== WHITE && f.F !== WHITE);
export const ALG = {
  trigger: "R U R' U'", right: "U R U' R' U' F' U F", left: "U' L' U L U F U' F'",
  star: "F R U R' U' F'", sune: "R U R' U R U2' R'", cycle: "U L U' R' U L' U' R", twist: "R' D' R D",
};
// middle tiers: lift-turn-replace pairs (A U A'), and commutators (A U A' U'), in every 72/144-degree variant,
// plus the two edge inserts
const POW = ['', "'", '2', "2'"], inv = t => t.endsWith("2'") ? t.slice(0, -1) : t.endsWith('2') ? t + "'" : t.endsWith("'") ? t.slice(0, -1) : t + "'";
const MID = [];
for (const A of ['R', 'L', 'F']) for (const pa of POW) for (const pu of POW) {
  const a = A + pa, u = 'U' + pu;
  MID.push(`${a} ${u} ${inv(a)}`, `${a} ${u} ${inv(a)} ${inv(u)}`);
}
MID.push("U R U' R' U' F' U F", "U' L' U L U F U' F'");

function rng(seed) { let x = seed >>> 0 || 1; return () => (x = (Math.imul(x, 48271) % 2147483647 + 2147483647) % 2147483647) / 2147483647; }

export function build(seed = 1) {
  const rnd = rng(seed), pick = a => a[Math.floor(rnd() * a.length)];
  const steps = []; let cur;
  const done = new Set(PIECES.filter(p => p.tier === 0).map(p => p.i));
  const begin = (name, info = {}) => { cur = { name, groups: [], ...info }; steps.push(cur); };
  const add = (name, fr, alg, info = {}) => {
    const mv = parse(fr, alg);
    cur.groups.push({ name, frame: fr, moves: mv.map(([ax, k]) => [ax, k, label(fr, ax, k)]), ...info });
    return mv;
  };
  const fixesDone = mv => [...movedSet(mv)].every(i => !done.has(i));
  const claimFrom = (mv, targets) => [...movedSet(mv)].filter(i => targets.includes(i) && !done.has(i));

  // 1. star: bring each white edge to the face of its colour (turn an upper face), then turn that face down
  begin('star');
  for (const L of [1, 2, 3, 4, 5].sort(() => rnd() - 0.5)) {
    const fr = pick(lowerFrames.filter(f => f.F === L));
    const k = pick(['F', "F'", 'F2', "F2'"]), a = pick(['', 'U', "U'", 'U2']);
    const alg = (a ? a + ' ' : '') + k;
    const mv = parse(fr, alg);
    if (!fixesDone(mv)) throw new Error('star move disturbs solved pieces');
    const claim = claimFrom(mv, tiers(1).filter(i => PIECES[i].kind === 'edge'));
    add('star-edge', fr, alg, { claim }); claim.forEach(i => done.add(i));
  }
  // 2. white corners: turn the corner above its slot, then R U R' U' until it drops in (1, 3 or 5 times)
  begin('corners');
  const corners1 = tiers(1).filter(i => PIECES[i].kind === 'corner');
  for (const fr of rightFrames.slice().sort(() => rnd() - 0.5)) {
    const reps = pick([1, 1, 3, 3, 5]), a = pick(['', 'U', "U'", 'U2', "U2'"]);
    const alg = [a, ...Array(reps).fill(ALG.trigger)].filter(Boolean).join(' ');
    const mv = parse(fr, alg);
    const claim = claimFrom(mv, corners1);
    if (!fixesDone(mv) || claim.length !== 1) continue;
    add('corner', fr, alg, { claim, reps }); claim.forEach(i => done.add(i));
  }
  if (!corners1.every(i => done.has(i))) throw new Error('white corners incomplete');
  // 3. vertical edges between the lower faces: the 3x3 middle-layer moves
  begin('edges2');
  const t2 = tiers(2);
  for (let guard = 0; guard < 40 && !t2.every(i => done.has(i)); guard++) {
    const right = rnd() < 0.5;
    const fr = pick(right ? rightFrames : leftFrames);
    const a = pick(['', 'U', "U'", 'U2', "U2'"]);
    const alg = (a ? a + ' ' : '') + (right ? ALG.right : ALG.left);
    const mv = parse(fr, alg);
    const claim = claimFrom(mv, t2);
    if (!fixesDone(mv) || claim.length !== 1) continue;
    add(right ? 'edge-right' : 'edge-left', fr, alg, { claim }); claim.forEach(i => done.add(i));
  }
  if (!t2.every(i => done.has(i))) throw new Error('tier 2 incomplete');
  // 4-5. the middle tiers: simple pair moves, each placing as few pieces as possible
  for (const [name, T] of [['tier3', 3], ['tier4', 4]]) {
    const tg = tiers(T);
    const saved = new Set(done);
    for (let attempt = 0; attempt < 60; attempt++) {
    done.clear(); saved.forEach(i => done.add(i));
    if (steps.length && steps[steps.length - 1].name === name) steps.pop();
    begin(name);
    for (let guard = 0; guard < 200 && !tg.every(i => done.has(i)); guard++) {
      let best = null;
      for (let tries = 0; tries < 300; tries++) {
        const fr = pick(midFrames), base = pick(MID);
        const a = pick(['', '', 'U', "U'", 'U2', "U2'"]);
        const alg = (a ? a + ' ' : '') + base;
        let mv; try { mv = parse(fr, alg); } catch { continue; }
        if (!fixesDone(mv)) continue;
        const claim = claimFrom(mv, tg);
        if (!claim.length) continue;
        const cost = claim.length + alg.split(' ').length * 0.05;
        if (!best || cost < best.cost) best = { fr, alg, claim, cost };
        if (claim.length === 1) break;
      }
      if (!best) break;
      add('pair', best.fr, best.alg, { claim: best.claim }); best.claim.forEach(i => done.add(i));
    }
    if (tg.every(i => done.has(i))) break;
    }
    if (!tg.every(i => done.has(i))) throw new Error(name + ' incomplete');
  }
  // 6. last layer, with the top (grey) face up and an upper face in front
  const fr = pick(upperFrames);
  begin('ll-star', { frame: fr });
  add('star', fr, (pick(['', 'U', 'U2']) + ' ' + ALG.star).trim());
  if (rnd() < 0.6) add('star', fr, (pick(['', "U'", "U2'"]) + ' ' + ALG.star).trim());
  begin('ll-edges', { frame: fr });
  add('sune', fr, (pick(['U', "U'", 'U2']) + ' ' + ALG.sune).trim());
  if (rnd() < 0.5) add('sune', fr, (pick(['U', 'U2', "U2'"]) + ' ' + ALG.sune).trim());
  begin('ll-corners', { frame: fr });
  const cfr = pick(upperFrames);
  add('cycle', cfr, ALG.cycle);
  if (rnd() < 0.5) add('cycle', cfr, ALG.cycle);
  begin('ll-twist', { frame: fr });
  // twist counts per corner: 0, 2 or 4 repetitions, adding up to a multiple of 6
  let reps;
  do { reps = [0, 0, 0, 0, 0].map(() => pick([0, 2, 2, 4])); } while (reps.reduce((a, b) => a + b, 0) % 6 || reps.filter(Boolean).length < 3);
  reps.forEach((r, i) => {
    if (r) add('twist', fr, Array(r).fill(ALG.twist).join(' '), { reps: r });
    if (i < 4) add('next', fr, 'U');
  });
  add('finish', fr, 'U');
  // whole chain, its inverse is the scramble
  const chain = steps.flatMap(st => st.groups.flatMap(g => g.moves.map(([ax, k]) => [ax, k])));
  const scramble = PUZ.inverse(M, chain);
  return { steps, scramble, chain };
}

// replay from the scramble and check each stage really leaves its tier solved, and that tiers stay solved
export function verify(r) {
  let S = PUZ.apply(M, PUZ.solved(M), r.scramble);
  const solvedTier = t => PIECES.filter(p => p.tier === t).every(p => p.pc.every(id => S[id] === id));
  const after = { star: [], corners: [1], edges2: [1, 2], tier3: [1, 2, 3], tier4: [1, 2, 3, 4] };
  const report = [];
  for (const st of r.steps) {
    for (const g of st.groups) for (const [ax, k] of g.moves) S = PUZ.turn(M, S, ax, k);
    const need = after[st.name] || [1, 2, 3, 4];
    const ok = need.every(solvedTier);
    report.push(`${st.name}: ${st.groups.reduce((a, g) => a + g.moves.length, 0)} moves, tiers ${need.join('')} solved: ${ok}`);
    if (!ok) throw new Error('stage ' + st.name + ' leaves its tiers unsolved');
  }
  // last-layer stages: edge orientation after the star, edges in place after the Sune, corners in place after the cycle
  if (!PUZ.isSolved(M, S)) throw new Error('megaminx not solved at the end');
  return report;
}
export { M, PUZ, frame };
