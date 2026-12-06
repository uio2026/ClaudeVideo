/* Twisty-puzzle engine shared by the film (browser) and the solvers (Node).
 *
 * A puzzle is built from geometry: the faces of a convex solid are cut by planes, which splits every face
 * into stickers. A turn rotates every sticker on the outer side of a cut plane. From that, the engine derives
 *   - the "facelet" model used for solving: state[p] = id of the sticker sitting at position p,
 *     and for every turn the permutation of positions it causes;
 *   - a renderer that draws any state, with one layer caught part-way through a turn.
 * Positions and sticker ids share one numbering: in the solved state, state[p] = p.
 */
'use strict';
(function (root) {
  // ---------------------------------------------------------------- vectors and quaternions
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = a => Math.hypot(a[0], a[1], a[2]);
  const unit = a => mul(a, 1 / len(a));
  const qAxis = (n, ang) => { const s = Math.sin(ang / 2); return [Math.cos(ang / 2), n[0] * s, n[1] * s, n[2] * s]; };
  const qMul = (a, b) => [
    a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
    a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
    a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
    a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
  const qConj = q => [q[0], -q[1], -q[2], -q[3]];
  function qRot(q, v) {
    const [w, x, y, z] = q;
    const tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]);
    return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
  }
  function qSlerp(a, b, t) {
    let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
    if (d < 0) { b = b.map(x => -x); d = -d; }
    if (d > 0.9995) { const r = a.map((x, i) => x + (b[i] - x) * t); const l = Math.hypot(...r); return r.map(x => x / l); }
    const th = Math.acos(d), s = Math.sin(th);
    const ka = Math.sin((1 - t) * th) / s, kb = Math.sin(t * th) / s;
    return a.map((x, i) => x * ka + b[i] * kb);
  }
  // rotation taking the orthonormal frame (right, up, toward-viewer) to the view axes x, y, z
  function qFromBasis(right, up, back) {
    const m = [right, up, back]; // rows: world vectors that map to view x, y, z
    const tr = m[0][0] + m[1][1] + m[2][2];
    let q;
    if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; q = [0.25 * s, (m[1][2] - m[2][1]) / s, (m[2][0] - m[0][2]) / s, (m[0][1] - m[1][0]) / s]; }
    else if (m[0][0] > m[1][1] && m[0][0] > m[2][2]) { const s = Math.sqrt(1 + m[0][0] - m[1][1] - m[2][2]) * 2; q = [(m[1][2] - m[2][1]) / s, 0.25 * s, (m[1][0] + m[0][1]) / s, (m[2][0] + m[0][2]) / s]; }
    else if (m[1][1] > m[2][2]) { const s = Math.sqrt(1 + m[1][1] - m[0][0] - m[2][2]) * 2; q = [(m[2][0] - m[0][2]) / s, (m[1][0] + m[0][1]) / s, 0.25 * s, (m[2][1] + m[1][2]) / s]; }
    else { const s = Math.sqrt(1 + m[2][2] - m[0][0] - m[1][1]) * 2; q = [(m[0][1] - m[1][0]) / s, (m[2][0] + m[0][2]) / s, (m[2][1] + m[1][2]) / s, 0.25 * s]; }
    const l = Math.hypot(...q);
    return qConj(q.map(x => x / l));   // the formulas above give the inverse (view -> world); we want world -> view
  }
  // camera looking at the puzzle so that world direction `front` points at the viewer and `up` is up
  function camLook(front, up) {
    const b = unit(front), r = unit(cross(up, b)), u = cross(b, r);
    return qFromBasis(r, u, b);
  }
  // tilt a camera: yaw about the view's vertical axis, then pitch about its horizontal axis (radians)
  function camTilt(q, yaw = 0, pitch = 0) { return qMul(qMul(qAxis([1, 0, 0], pitch), qAxis([0, 1, 0], yaw)), q); }

  // ---------------------------------------------------------------- polygon splitting
  function splitPoly(poly, n, d) {
    const A = [], B = [], s = poly.map(v => dot(v, n) - d);
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length], sp = s[i], sq = s[(i + 1) % poly.length];
      const e = 1e-7;                                  // a vertex this close to the plane belongs to both halves
      if (sp > -e) A.push(p); if (sp < e) B.push(p);
      if ((sp > e && sq < -e) || (sp < -e && sq > e)) { const x = add(p, mul(sub(q, p), sp / (sp - sq))); A.push(x); B.push(x); }
    }
    return [A, B];
  }
  function area(poly, n) {
    let a = [0, 0, 0];
    for (let i = 0; i < poly.length; i++) a = add(a, cross(poly[i], poly[(i + 1) % poly.length]));
    return Math.abs(dot(a, n)) / 2;
  }
  const centroid = poly => mul(poly.reduce(add, [0, 0, 0]), 1 / poly.length);

  // ---------------------------------------------------------------- puzzle construction
  // def = { name, faces: [{ n, poly, color }], cuts: [{ n, d }], axes: [{ name, n, d, order }], colors: [hex...] }
  function build(def) {
    const P = { name: def.name, colors: def.colors, faceNames: def.faceNames || [], axes: [], pos: [] };
    for (let f = 0; f < def.faces.length; f++) {
      const F = def.faces[f];
      let cells = [F.poly];
      for (const c of def.cuts) {
        const next = [];
        for (const cell of cells) {
          const s = cell.map(v => dot(v, c.n) - c.d);
          if (Math.max(...s) > 1e-6 && Math.min(...s) < -1e-6) {
            for (const part of splitPoly(cell, c.n, c.d)) if (part.length >= 3 && area(part, F.n) > 1e-6) next.push(part);
          } else next.push(cell);
        }
        cells = next;
      }
      for (const cell of cells) P.pos.push({ poly: cell, c: centroid(cell), n: F.n, face: f });
    }
    const N = P.N = P.pos.length;
    // physical pieces: stickers whose inward-shifted centres lie on the same side of every cut
    const sig = new Map();
    P.piece = new Int16Array(N);
    P.pieces = [];
    P.pos.forEach((p, i) => {
      const inner = sub(p.c, mul(p.n, 0.04));
      const key = def.cuts.map(c => (dot(inner, c.n) > c.d ? 1 : 0)).join('');
      if (!sig.has(key)) { sig.set(key, P.pieces.length); P.pieces.push([]); }
      P.piece[i] = sig.get(key); P.pieces[sig.get(key)].push(i);
    });
    // turns: one permutation per (axis, k) with k = 1 .. order-1
    const at = v => { // the position whose centre is (within rounding) at v
      let best = -1, bd = 1e-5;
      for (let i = 0; i < N; i++) { const e = len(sub(P.pos[i].c, v)); if (e < bd) { bd = e; best = i; } }
      return best < 0 ? undefined : best;
    };
    for (const a of def.axes) {
      const layer = [];
      P.pos.forEach((p, i) => { if (dot(p.c, a.n) > a.d) layer.push(i); });
      const perms = [null];
      for (let k = 1; k < a.order; k++) {
        const q = qAxis(a.n, -k * 2 * Math.PI / a.order); // clockwise seen from outside
        const perm = new Int16Array(N); for (let i = 0; i < N; i++) perm[i] = i;
        for (const i of layer) {
          const j = at(qRot(q, P.pos[i].c));
          if (j === undefined) throw new Error(`${def.name}: turn ${a.name}${k} does not map stickers onto stickers`);
          perm[i] = j;
        }
        perms.push(perm);
      }
      const inLayer = new Uint8Array(N); for (const i of layer) inLayer[i] = 1;
      P.axes.push({ name: a.name, n: a.n, d: a.d, order: a.order, layer, inLayer, perms });
    }
    P.axis = Object.fromEntries(P.axes.map((a, i) => [a.name, i]));
    return P;
  }

  // ---------------------------------------------------------------- the three puzzles
  // held the way the film solves it: yellow on top, white on the bottom, green in front (orange right, red left)
  const CUBE_COLORS = ['#ffd21f', '#f6f6f2', '#18b04a', '#1f5fe0', '#ff7a10', '#e8202a']; // U D F B R L
  function cube() {
    const h = 1.5, faces = [], names = ['U', 'D', 'F', 'B', 'R', 'L'];
    const dirs = [[0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0]];
    dirs.forEach((n, f) => {
      const a = Math.abs(n[1]) > 0.5 ? [1, 0, 0] : [0, 1, 0], b = cross(n, a);
      const c = mul(n, h);
      faces.push({ n, poly: [add(c, add(mul(a, h), mul(b, h))), add(c, add(mul(a, -h), mul(b, h))), add(c, add(mul(a, -h), mul(b, -h))), add(c, add(mul(a, h), mul(b, -h)))], color: f });
    });
    const cuts = [];
    for (const ax of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) for (const d of [0.5, -0.5]) cuts.push({ n: ax, d });
    const axes = dirs.map((n, f) => ({ name: names[f], n, d: 0.5, order: 4 }));
    return build({ name: 'cube', faces, cuts, axes, colors: CUBE_COLORS, faceNames: names });
  }

  // Pyraminx: vertex U on top, L front-left, R front-right, B at the back; faces F (front), L, R, D (bottom)
  const PYRA_COLORS = ['#18b04a', '#e8202a', '#1f5fe0', '#ffd21f']; // F, L, R, D
  function pyraminx() {
    const Rv = 1.9;
    const up = [0, 1, 0];
    const ring = k => { const a = -Math.PI / 2 + k * 2 * Math.PI / 3; return [Math.cos(a), 0, Math.sin(a)]; };
    const lowY = -Rv / 3, rr = Rv * Math.sqrt(8) / 3;
    const V = { U: mul(up, Rv), B: add([0, lowY, 0], mul(ring(0), rr)), R: add([0, lowY, 0], mul(ring(1), rr)), L: add([0, lowY, 0], mul(ring(2), rr)) };
    // faces named by the vertex they do not touch: F opposite B, L opposite R, R opposite L, D opposite U
    const faceDef = [['F', 'B', ['U', 'L', 'R']], ['L', 'R', ['U', 'B', 'L']], ['R', 'L', ['U', 'R', 'B']], ['D', 'U', ['L', 'B', 'R']]];
    const faces = faceDef.map(([nm, opp, vs], f) => {
      const n = unit(mul(V[opp], -1));
      let poly = vs.map(v => V[v]);
      if (dot(cross(sub(poly[1], poly[0]), sub(poly[2], poly[0])), n) < 0) poly = poly.reverse();
      return { n, poly, color: f };
    });
    const cuts = [], axes = [];
    for (const v of ['U', 'L', 'R', 'B']) {
      const a = unit(V[v]);
      cuts.push({ n: a, d: 5 * Rv / 9 }, { n: a, d: Rv / 9 });
      axes.push({ name: v.toLowerCase(), n: a, d: 5 * Rv / 9, order: 3 }); // tip
      axes.push({ name: v, n: a, d: Rv / 9, order: 3 });                    // tip + middle layer
    }
    const P = build({ name: 'pyraminx', faces, cuts, axes, colors: PYRA_COLORS, faceNames: ['F', 'L', 'R', 'D'] });
    P.vertex = V;
    return P;
  }

  // Megaminx: dodecahedron, face 0 on the bottom (white), face 6 on top (grey)
  const MEGA_COLORS = ['#f6f6f2', '#e8202a', '#18b04a', '#8a3fd1', '#ffd21f', '#1f5fe0',
                       '#8c8c94', '#f2e6b8', '#9be05a', '#ff8fc8', '#ff7a10', '#64c8ff'];
  function megaminx() {
    const phi = (1 + Math.sqrt(5)) / 2;
    let normals = [];
    for (const s1 of [1, -1]) for (const s2 of [1, -1]) normals.push([0, s1, s2 * phi], [s1, s2 * phi, 0], [s2 * phi, 0, s1]);
    normals = normals.map(unit);
    // rotate so that one normal points straight down
    const down = normals[0], target = [0, -1, 0];
    const ax = cross(down, target), ang = Math.acos(dot(down, target));
    const qr = len(ax) > 1e-9 ? qAxis(unit(ax), ang) : [1, 0, 0, 0];
    normals = normals.map(n => qRot(qr, n));
    // order: bottom, five around the bottom (by angle), top, five around the top (each opposite one below)
    const bottom = normals.find(n => n[1] < -0.99), top = normals.find(n => n[1] > 0.99);
    const byAng = arr => arr.sort((a, b) => Math.atan2(a[0], a[2]) - Math.atan2(b[0], b[2]));
    const lowRing = byAng(normals.filter(n => n[1] < -0.3 && n[1] > -0.99));
    // turn the whole thing about the vertical so the first lower face looks straight at the viewer (+z)
    const a0 = Math.atan2(lowRing[0][0], lowRing[0][2]);
    const qy = qAxis([0, 1, 0], -a0);
    const R = n => qRot(qy, n);
    const low = lowRing.map(R);
    const upper = low.map(n => mul(n, -1));        // face opposite each lower face
    const order = [R(bottom), ...low, R(top), ...upper];
    const rho = 1.0;
    // dodecahedron vertices = intersections of three adjacent face planes; collect per face
    const cosT = 1 / Math.sqrt(5);
    const adj = order.map(n => order.map((m, j) => j).filter(j => Math.abs(dot(n, order[j]) - cosT) < 1e-6));
    const faces = order.map((n, f) => {
      const vs = [];
      for (let i = 0; i < adj[f].length; i++) for (let j = i + 1; j < adj[f].length; j++) {
        const a = order[adj[f][i]], b = order[adj[f][j]];
        if (Math.abs(dot(a, b) - cosT) > 1e-6) continue;
        // solve n.x = a.x = b.x = rho
        const M = [n, a, b], det = dot(M[0], cross(M[1], M[2]));
        const x = mul(add(add(mul(cross(M[1], M[2]), rho), mul(cross(M[2], M[0]), rho)), mul(cross(M[0], M[1]), rho)), 1 / det);
        vs.push(x);
      }
      const c = mul(n, rho), e1 = unit(sub(vs[0], c)), e2 = cross(n, e1);
      vs.sort((p, q) => Math.atan2(dot(sub(p, c), e2), dot(sub(p, c), e1)) - Math.atan2(dot(sub(q, c), e2), dot(sub(q, c), e1)));
      return { n, poly: vs, color: f };
    });
    const th = Math.acos(cosT), apothem = rho * Math.tan(th / 2);
    const d = rho * Math.cos(th) + 0.52 * apothem * Math.sin(th);
    const cuts = order.map(n => ({ n, d }));
    const names = ['D', 'F', 'R', 'BR', 'BL', 'L', 'U', 'bF', 'bR', 'bBR', 'bBL', 'bL'];
    const axes = order.map((n, f) => ({ name: 'f' + f, n, d, order: 5 }));
    const P = build({ name: 'megaminx', faces, cuts, axes, colors: MEGA_COLORS, faceNames: names });
    P.adj = adj;
    P.normals = order;
    return P;
  }

  // ---------------------------------------------------------------- facelet state and turns
  const solved = P => { const s = new Int16Array(P.N); for (let i = 0; i < P.N; i++) s[i] = i; return s; };
  // a turn is [axisIndex, k] with k in 1..order-1 (k = order-1 is the inverse of k = 1)
  function turn(P, S, ax, k) {
    const A = P.axes[ax]; k = ((k % A.order) + A.order) % A.order;
    if (!k) return S;
    const perm = A.perms[k], out = new Int16Array(P.N);
    for (let i = 0; i < P.N; i++) out[perm[i]] = S[i];
    return out;
  }
  const apply = (P, S, moves) => { for (const [ax, k] of moves) S = turn(P, S, ax, k); return S; };
  const colorOf = (P, id) => P.pos[id].face;
  const isSolved = (P, S, positions) => (positions || P.pos.map((_, i) => i)).every(p => colorOf(P, S[p]) === P.pos[p].face);
  // where is sticker id now?
  function where(S, id) { for (let p = 0; p < S.length; p++) if (S[p] === id) return p; return -1; }
  const inverse = (P, moves) => moves.slice().reverse().map(([ax, k]) => [ax, P.axes[ax].order - (((k % P.axes[ax].order) + P.axes[ax].order) % P.axes[ax].order)]);

  // ---------------------------------------------------------------- rendering
  const L = unit([-0.45, 0.75, 0.55]);
  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    const r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255;
    const k = 0.7 + 0.4 * Math.max(-0.5, f), sp = Math.pow(Math.max(0, f), 18) * 70;
    return `rgb(${Math.min(255, r * k + sp) | 0},${Math.min(255, g * k + sp) | 0},${Math.min(255, b * k + sp) | 0})`;
  }
  function hull(pts) {
    const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (p.length < 3) return p;
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  /* draw(ctx, P, S, o)
   *   o.cam      view quaternion (world -> view), o.cx, o.cy screen centre, o.scale pixels per unit
   *   o.anim     { ax, k, f } : layer of axis ax part-way (f in 0..1) through turn k
   *   o.grey     function(id) -> 0..1 how much to grey a sticker out (by sticker id)
   *   o.glow     function(id) -> 0..1 highlight
   *   o.alpha    overall opacity
   */
  function draw(ctx, P, S, o) {
    const cam = o.cam, sc = o.scale, f = o.persp || 9;
    let qa = null, inL = null;
    if (o.anim && o.anim.f > 0) { const A = P.axes[o.anim.ax]; qa = qAxis(A.n, -o.anim.k * 2 * Math.PI / A.order * o.anim.f); inL = A.inLayer; }
    const proj = v => { const k = f / (f - v[2]); return [o.cx + v[0] * sc * k, o.cy - v[1] * sc * k, v[2]]; };
    const pieceDepth = new Float64Array(P.pieces.length), pieceCnt = new Float64Array(P.pieces.length);
    const st = new Array(P.N), allPts = [];
    for (let p = 0; p < P.N; p++) {
      const pos = P.pos[p];
      let verts = pos.poly, n = pos.n, c = pos.c;
      if (qa && inL[p]) { verts = verts.map(v => qRot(qa, v)); n = qRot(qa, n); c = qRot(qa, c); }
      const vv = verts.map(v => qRot(cam, v)), nv = qRot(cam, n), cv = qRot(cam, c);
      const pts = vv.map(proj);
      for (const q of pts) allPts.push(q);
      // inset sticker (in 3-D, toward its centre)
      const ins = vv.map(v => proj(add(cv, mul(sub(v, cv), o.inset || 0.84))));
      st[p] = { pts, ins, z: cv[2], nz: nv[2], light: dot(nv, L), piece: P.piece[p] };
      pieceDepth[P.piece[p]] += cv[2]; pieceCnt[P.piece[p]]++;
    }
    ctx.save();
    ctx.globalAlpha *= o.alpha ?? 1;
    ctx.lineJoin = 'round';
    // body silhouette
    const H = hull(allPts);
    ctx.fillStyle = o.body || '#0b0b0e';
    ctx.beginPath(); H.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.fill();
    const order = P.pieces.map((_, i) => i).sort((a, b) => pieceDepth[a] / pieceCnt[a] - pieceDepth[b] / pieceCnt[b]);
    const rad = Math.max(1, sc * (o.round ?? (P.name === 'megaminx' ? 0.022 : 0.05)));   // the Megaminx's stickers are small
    // black bodies: pieces that are not turning go first, all at once, so no body is painted over a sticker
    // next to it; a turning piece paints its body just before its own stickers, so it still hides what's behind it
    const moving = pi => !!(inL && inL[P.pieces[pi][0]]);
    const body = pi => {
      const ph = hull(P.pieces[pi].flatMap(p => st[p].pts));
      ctx.fillStyle = o.body || '#0b0b0e';
      ctx.beginPath(); ph.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.fill();
    };
    for (const pi of order) if (!moving(pi)) body(pi);
    for (const pi of order) {
      const ps = P.pieces[pi];
      if (moving(pi)) body(pi);
      for (const p of ps.slice().sort((a, b) => st[a].z - st[b].z)) {
        const s = st[p];
        if (s.nz <= 0.015) continue;
        const id = S[p];
        let hex = P.colors[P.pos[id].face];
        const g = o.grey ? o.grey(id) : 0;
        if (g > 0) hex = mix(hex, '#3a3d47', g);
        const col = shade(hex, s.light);
        ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = rad;
        ctx.beginPath(); s.ins.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // soft sheen toward the light
        if (s.light > 0.2) {
          ctx.save(); ctx.globalAlpha *= 0.10 * s.light * (1 - g * 0.7);
          ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore();
        }
        const gl = o.glow ? o.glow(id) : 0;
        if (gl > 0.01) {
          ctx.save(); ctx.globalAlpha *= gl; ctx.strokeStyle = o.glowColor || '#ffffff'; ctx.lineWidth = Math.max(2, sc * 0.06);
          ctx.shadowColor = o.glowColor || '#ffffff'; ctx.shadowBlur = sc * 0.35; ctx.stroke(); ctx.restore();
        }
      }
    }
    ctx.restore();
    return { hull: H };
  }
  function mix(h1, h2, t) {
    const a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16);
    const ch = (x, s) => x >> s & 255;
    const m = s => Math.round(ch(a, s) + (ch(b, s) - ch(a, s)) * t);
    return '#' + [16, 8, 0].map(s => m(s).toString(16).padStart(2, '0')).join('');
  }
  // project a world point with the same camera as draw()
  function project(o, v) { const w = qRot(o.cam, v), f = o.persp || 9, k = f / (f - w[2]); return [o.cx + w[0] * o.scale * k, o.cy - w[1] * o.scale * k, w[2]]; }

  const API = { build, cube, pyraminx, megaminx, solved, turn, apply, inverse, isSolved, where, colorOf, draw, project,
    qAxis, qMul, qRot, qConj, qSlerp, camLook, camTilt, vec: { add, sub, mul, dot, cross, len, unit } };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.PUZ = API;
})(typeof window !== 'undefined' ? window : globalThis);
