/* Stage: a puzzle with a timeline of turns and camera moves, drawn at any moment.
 * Turns are scheduled at scene-local times; the state before every turn is cached, so any frame can be drawn alone. */
'use strict';
const CAM = {
  cube: (yaw = 0, pitch = 0) => PUZ.camTilt([1, 0, 0, 0], -0.62 - yaw, 0.46 + pitch),
  pyra: (yaw = 0, pitch = 0) => PUZ.camTilt([1, 0, 0, 0], 0.85 - yaw, 0.35 + pitch),
  mega: (yaw = 0, pitch = 0) => PUZ.camTilt([1, 0, 0, 0], 0.18 - yaw, 0.40 + pitch),
};
class Stage {
  constructor(P, S0, cam0) {
    this.P = P; this.S0 = S0; this.ev = []; this.cams = [{ t: -1e9, q: cam0, dur: 0 }];
    this.warn = [];
  }
  // one turn starting at t lasting dur; info is attached for the HUD (group, index in group...)
  turn(t, ax, k, dur, info = {}) { this.ev.push({ t, dur, ax, k, info }); return t + dur; }
  // a run of moves at a steady tempo (seconds per move); returns the end time
  seq(t, moves, tempo, info = {}, dutyCycle = 0.82) {
    moves.forEach((m, i) => this.turn(t + i * tempo, m[0], m[1], tempo * dutyCycle, { ...info, i, label: m[2], n: moves.length }));
    return t + moves.length * tempo;
  }
  // one move per cue time (spoken move letters); returns the end time
  cued(times, moves, dur, info = {}) {
    if (times.length < moves.length) this.warn.push(`only ${times.length} cues for ${moves.length} moves (${info.group || ''})`);
    let t = times[0] ?? 0;
    moves.forEach((m, i) => {
      t = Math.max(times[i] ?? t, i ? this.ev[this.ev.length - 1].t + this.ev[this.ev.length - 1].dur + 0.02 : -1e9);
      this.turn(t, m[0], m[1], dur, { ...info, i, label: m[2], n: moves.length });
      t += dur;
    });
    return t;
  }
  // a window [t0, t1] filled by these moves at a fitted tempo (clamped); warns when it does not fit
  fit(t0, t1, moves, info = {}, min = 0.16, max = 0.75) {
    const tempo = clamp((t1 - t0) / Math.max(1, moves.length), min, max);
    if ((t1 - t0) / Math.max(1, moves.length) < min) this.warn.push(`${info.group || 'run'}: ${moves.length} moves need ${(moves.length * min).toFixed(1)}s, window ${(t1 - t0).toFixed(1)}s`);
    return this.seq(t0, moves, tempo, info);
  }
  // replace the whole state at time t (an instant event, e.g. revealing a scramble)
  jump(t, S) { this.ev.push({ t, dur: 0, jump: S, info: {} }); }
  cam(t, q, dur = 1.0) { this.cams.push({ t, q, dur }); }
  finalize() {
    this.ev.sort((a, b) => a.t - b.t);
    this.cams.sort((a, b) => a.t - b.t);
    // after[i] = state once event i has finished
    this.after = []; let S = this.S0;
    for (const e of this.ev) { S = e.jump ? e.jump : PUZ.turn(this.P, S, e.ax, e.k); this.after.push(S); }
    this.final = S;
    for (const w of this.warn) console.warn('stage:', w);
    return this;
  }
  stateAt(t) {
    // last event that has started
    let lo = 0, hi = this.ev.length - 1, i = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (this.ev[m].t <= t) { i = m; lo = m + 1; } else hi = m - 1; }
    if (i < 0) return { S: this.S0, anim: null, cur: null, i, next: this.ev[0] };
    const e = this.ev[i];
    const before = i ? this.after[i - 1] : this.S0;
    if (!e.jump && t < e.t + e.dur) return { S: before, anim: { ax: e.ax, k: e.k, f: eio((t - e.t) / e.dur) }, cur: e, i, next: this.ev[i + 1] };
    return { S: this.after[i], anim: null, cur: e, i, next: this.ev[i + 1] };
  }
  camAt(t) {
    let q = this.cams[0].q;
    for (const c of this.cams) {
      if (c.t > t) break;
      const f = c.dur > 0 ? eio((t - c.t) / c.dur) : 1;
      q = PUZ.qSlerp(q, c.q, f);
    }
    return q;
  }
  draw(ctx, t, o) {
    const st = this.stateAt(t);
    const cam = o.cam || this.camAt(t);
    const opts = { ...o, cam, anim: st.anim };
    PUZ.draw(ctx, this.P, st.S, opts);
    if (o.arrows) {
      // arrow for the move being made (and a short preview just before it starts)
      let e = null, a = 0;
      if (st.anim) { e = st.cur; a = 1 - sstep(0.55, 1, (t - e.t) / e.dur); }
      else if (st.next && st.next.t - t < 0.3 && st.next.t - t >= 0) { e = st.next; a = 1 - (st.next.t - t) / 0.3; }
      if (e && !e.jump && a > 0.01) moveArrow(ctx, this.P, e.ax, e.k, opts, a * (o.arrows === true ? 1 : o.arrows));
    }
    return st;
  }
}

// curved arrow showing which way a layer turns (clockwise seen from outside = negative about the axis)
function moveArrow(ctx, P, ax, k, o, alpha) {
  const A = P.axes[ax];
  const n = A.n, nv = PUZ.qRot(o.cam, n);
  if (nv[2] < 0.12) return;                                         // face turned away from us
  let c, r;
  if (P.name === 'cube') { c = PUZ.vec.mul(n, 1.53); r = 0.95; }
  else if (P.name === 'pyraminx') { const tip = A.name === A.name.toLowerCase(); c = PUZ.vec.mul(n, tip ? 1.3 : 0.62); r = tip ? 0.42 : 0.95; }
  else { c = PUZ.vec.mul(n, 1.03); r = 0.43; }
  const e1 = PUZ.vec.unit(PUZ.vec.cross(n, Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), e2 = PUZ.vec.cross(n, e1);
  const kk = ((k % A.order) + A.order) % A.order;
  const dir = kk <= A.order / 2 ? -1 : 1;                               // clockwise (seen from outside) or counter
  const sweep = Math.min(kk, A.order - kk) / A.order * TAU * 0.8 + 0.6;
  const start = Math.atan2(PUZ.vec.dot([0, 1, 0], e2), PUZ.vec.dot([0, 1, 0], e1)) + 0.9;
  const pts = [];
  for (let i = 0; i <= 28; i++) {
    const th = start + dir * sweep * i / 28;
    const p = PUZ.vec.add(c, PUZ.vec.add(PUZ.vec.mul(e1, r * Math.cos(th)), PUZ.vec.mul(e2, r * Math.sin(th))));
    pts.push(PUZ.project(o, p));
  }
  ctx.save();
  ctx.globalAlpha *= alpha * clamp(nv[2] * 2);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [w, col] of [[11, 'rgba(10,8,24,0.55)'], [5, '#ffffff']]) {
    ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
    const [p1, p0] = [pts[pts.length - 1], pts[pts.length - 3]];
    const ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), hs = w === 5 ? 20 : 25;
    ctx.beginPath(); ctx.moveTo(p1[0] - hs * Math.cos(ang - 0.5), p1[1] - hs * Math.sin(ang - 0.5)); ctx.lineTo(p1[0], p1[1]);
    ctx.lineTo(p1[0] - hs * Math.cos(ang + 0.5), p1[1] - hs * Math.sin(ang + 0.5)); ctx.stroke();
  }
  ctx.restore();
}

// ---- notation chips: a row of moves, the current one lit, the done ones dimmed
function chips(ctx, x, y, labels, cur, frac, o = {}) {
  const size = o.size || 40, padX = size * 0.42, gap = size * 0.24, h = size * 1.45;
  const ws = labels.map(l => Math.max(h, measure(ctx, l, { size, font: F.sans, weight: 600 }) + padX * 2));
  const total = ws.reduce((a, b) => a + b, 0) + gap * (labels.length - 1);
  let cx = o.align === 'left' ? x : x - total / 2;
  const a = o.alpha ?? 1;
  labels.forEach((l, i) => {
    const w = ws[i];
    const on = i === cur, done = cur >= 0 && i < cur;
    const pop = on ? eback(clamp(frac * 3)) : 0;
    ctx.save(); ctx.globalAlpha *= a * (done ? 0.42 : on ? 1 : 0.85);
    const s = 1 + 0.1 * pop;
    ctx.translate(cx + w / 2, y); ctx.scale(s, s); ctx.translate(-(cx + w / 2), -y);
    ctx.fillStyle = on ? C.gold : 'rgba(255,255,255,0.08)';
    if (on) { ctx.shadowColor = C.gold; ctx.shadowBlur = 24; }
    ctx.beginPath(); roundRect(ctx, cx, y - h / 2, w, h, h * 0.28); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = on ? 'rgba(255,240,200,0.9)' : 'rgba(220,216,255,0.28)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
    text(ctx, l, cx + w / 2, y + 1, { size, font: F.sans, weight: 600, color: on ? '#1a1206' : C.white, alpha: a * (done ? 0.5 : 1) });
    cx += w + gap;
  });
  return total;
}
