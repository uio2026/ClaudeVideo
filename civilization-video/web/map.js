/* The world map: Equal Earth projection, a camera, terrain, coastlines, rivers, routes, markers and regions. */
'use strict';

const MAP = (() => {
  const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M = Math.sqrt(3) / 2;
  const XM = ASSETS.proj.xmax, YM = ASSETS.proj.ymax;
  function fwd(lon, lat) {
    const lam = lon * PI / 180, th = Math.asin(M * Math.sin(lat * PI / 180));
    const t2 = th * th, t6 = t2 * t2 * t2;
    return [2 * Math.sqrt(3) * lam * Math.cos(th) / (3 * (9 * A4 * t6 * t2 + 7 * A3 * t6 + 3 * A2 * t2 + A1)), th * (A1 + A2 * t2 + t6 * (A3 + A4 * t2))];
  }
  const S1 = 0.95 * W / (2 * XM);           // px per unit at zoom 1 (the whole world fits)
  let landPath = null, riverPath = null, edgePath = null;
  const riverNamed = {};
  const cache = {};

  function flatPath(flat, close, into) {
    const p = into || new Path2D();
    p.moveTo(flat[0], -flat[1]);
    for (let k = 2; k < flat.length; k += 2) p.lineTo(flat[k], -flat[k + 1]);
    if (close) p.closePath();
    return p;
  }
  function setup() {
    landPath = new Path2D(); GEO.land.forEach(r => flatPath(r, true, landPath));
    riverPath = new Path2D(); GEO.rivers.all.forEach(r => flatPath(r, false, riverPath));
    for (const [k, list] of Object.entries(GEO.rivers.named)) { const p = new Path2D(); list.forEach(r => flatPath(r, false, p)); riverNamed[k] = p; }
    edgePath = new Path2D();
    for (let i = 0; i <= 180; i++) { const [x, y] = fwd(180, -90 + i); i ? edgePath.lineTo(x, -y) : edgePath.moveTo(x, -y); }
    for (let i = 0; i <= 180; i++) { const [x, y] = fwd(-180, 90 - i); edgePath.lineTo(x, -y); }
    edgePath.closePath();
  }

  // camera: {lon, lat, zoom} -> {cx, cy, s}
  function cam(lon, lat, zoom) { const [cx, cy] = fwd(lon, lat); return { cx, cy, s: S1 * zoom, lon, lat, zoom }; }
  function camAt(t, keys) {           // keys: [[t, lon, lat, zoom], ...]
    if (t <= keys[0][0]) return cam(keys[0][1], keys[0][2], keys[0][3]);
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i], b = keys[i + 1];
      if (t <= b[0]) {
        const e = s5((t - a[0]) / (b[0] - a[0]));
        const A = cam(a[1], a[2], a[3]), B = cam(b[1], b[2], b[3]);
        // zoom out and back in on long moves, so the eye keeps its bearings
        const z = Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), e));
        return { cx: lerp(A.cx, B.cx, e), cy: lerp(A.cy, B.cy, e), s: S1 * z, zoom: z };
      }
    }
    const k = keys[keys.length - 1]; return cam(k[1], k[2], k[3]);
  }
  const X = (c, x) => W / 2 + (x - c.cx) * c.s;
  const Y = (c, y) => H / 2 - (y - c.cy) * c.s;
  function pt(c, lon, lat) { const [x, y] = fwd(lon, lat); return [X(c, x), Y(c, y)]; }
  function withCam(ctx, c, fn) { ctx.save(); ctx.transform(c.s, 0, 0, c.s, W / 2 - c.cx * c.s, H / 2 + c.cy * c.s); fn(); ctx.restore(); }

  // o: {terrain, bright, coast, rivers, edge, sepia}
  function draw(ctx, c, o = {}) {
    const T = IMG.terrain, ta = o.terrain ?? 1;
    ctx.fillStyle = '#0c0a08'; ctx.fillRect(0, 0, W, H);
    if (ta > 0.003) {
      const x0 = X(c, -XM), y0 = Y(c, YM), w = 2 * XM * c.s, h = 2 * YM * c.s;
      // only the visible part of the source
      const sx0 = clamp((0 - x0) / w * T.w, 0, T.w), sy0 = clamp((0 - y0) / h * T.h, 0, T.h);
      const sx1 = clamp((W - x0) / w * T.w, 0, T.w), sy1 = clamp((H - y0) / h * T.h, 0, T.h);
      if (sx1 > sx0 && sy1 > sy0) {
        ctx.save(); ctx.globalAlpha *= ta;
        if (o.filter) ctx.filter = o.filter;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(T.img, sx0, sy0, sx1 - sx0, sy1 - sy0, x0 + sx0 / T.w * w, y0 + sy0 / T.h * h, (sx1 - sx0) / T.w * w, (sy1 - sy0) / T.h * h);
        ctx.restore();
      }
      if ((o.bright ?? 1) < 1) { ctx.save(); ctx.globalAlpha = 1 - (o.bright ?? 1); ctx.fillStyle = '#060504'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    }
    if ((o.edge ?? 0.5) > 0.003) withCam(ctx, c, () => { ctx.strokeStyle = hexA(C.gold, 0.22 * (o.edge ?? 0.5)); ctx.lineWidth = 1.2 / c.s; ctx.stroke(edgePath); });
    if ((o.rivers ?? 0.35) > 0.003) withCam(ctx, c, () => { ctx.strokeStyle = `rgba(120,160,200,${0.28 * (o.rivers ?? 0.35)})`; ctx.lineWidth = Math.min(1.4, 0.5 * Math.sqrt(c.zoom)) / c.s; ctx.stroke(riverPath); });
    if ((o.coast ?? 0.6) > 0.003) withCam(ctx, c, () => { ctx.strokeStyle = `rgba(236,213,156,${0.45 * (o.coast ?? 0.6)})`; ctx.lineWidth = Math.min(1.6, 0.7 + 0.25 * c.zoom) / c.s; ctx.stroke(landPath); });
  }
  // a named river, lit up (p: 0..1 drawn from its source, approximately)
  function river(ctx, c, name, a, o = {}) {
    if (a <= 0.003 || !riverNamed[name]) return;
    withCam(ctx, c, () => {
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.globalAlpha *= a;
      ctx.strokeStyle = o.glowColor || 'rgba(120,190,255,0.35)'; ctx.lineWidth = (o.w || 3) * 3.2 / c.s; ctx.stroke(riverNamed[name]);
      ctx.strokeStyle = o.color || 'rgba(170,215,255,0.95)'; ctx.lineWidth = (o.w || 3) / c.s; ctx.stroke(riverNamed[name]);
    });
  }
  // land-only fill of a lon/lat polygon (regions, ice sheets, empires): o: {fill, stroke, scale: [k, lon, lat], clipLand}
  function region(ctx, c, poly, a, o = {}) {
    if (a <= 0.003) return;
    const key = 'r' + poly.length + ':' + poly[0].join(',') + poly[poly.length - 1].join(',');
    if (!cache[key]) { const p = new Path2D(); poly.forEach(([lo, la], i) => { const [x, y] = fwd(lo, la); i ? p.lineTo(x, -y) : p.moveTo(x, -y); }); p.closePath(); cache[key] = p; }
    withCam(ctx, c, () => {
      ctx.globalAlpha *= a;
      if (o.clipLand !== false) ctx.clip(landPath);
      if (o.scale) { const [k, lo, la] = o.scale, [x, y] = fwd(lo, la); ctx.translate(x, -y); ctx.scale(k, k); ctx.translate(-x, y); }
      if (o.fill) { ctx.fillStyle = o.fill; if (o.blur) ctx.filter = `blur(${o.blur}px)`; ctx.fill(cache[key]); ctx.filter = 'none'; }
      if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = (o.lw || 2) / c.s / (o.scale ? o.scale[0] : 1); if (o.dash) ctx.setLineDash(o.dash.map(d => d / c.s)); ctx.stroke(cache[key]); }
    });
  }
  // dim the map everywhere except near a point (or nowhere: hole 0)
  function spotlight(ctx, c, lon, lat, r, a, dark = 0.75) {
    if (a <= 0.003) return;
    const [x, y] = pt(c, lon, lat);
    const g = ctx.createRadialGradient(x, y, r * 0.35, x, y, r);
    g.addColorStop(0, 'rgba(6,5,4,0)'); g.addColorStop(1, `rgba(6,5,4,${dark})`);
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  // a smooth path through lon/lat points (Catmull-Rom in projected space); cached by key
  function curve(key, pts, seg = 14) {
    if (cache[key]) return cache[key];
    const P = pts.map(([lo, la]) => fwd(lo, la)), out = [];
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      for (let k = 0; k < seg; k++) {
        const t = k / seg, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
      }
    }
    out.push(P[P.length - 1]);
    const L = [0]; for (let i = 1; i < out.length; i++) L.push(L[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
    return (cache[key] = { pts: out, L, total: L[L.length - 1] });
  }
  // an arc between two points, bowed to one side (sea voyages): returns lon/lat control points
  function arcPts(a, b, bow = 0.25, n = 5) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, lo = lerp(a[0], b[0], t), la = lerp(a[1], b[1], t);
      const dx = b[0] - a[0], dy = b[1] - a[1], s = Math.sin(t * PI) * bow;
      out.push([lo - dy * s, la + dx * s]);
    }
    return out;
  }
  // draw a route up to fraction p (0..1); o: {color, w, glow, head, dash, from (0..1 tail), alpha}
  function route(ctx, c, key, pts, p, o = {}) {
    const a = o.alpha ?? 1; if (a <= 0.003 || p <= 0) return null;
    const cv = curve(key, pts, o.seg), end = cv.total * clamp(p), start = cv.total * clamp(o.from || 0);
    const sp = cv.pts.map(([x, y]) => [X(c, x), Y(c, y)]);
    ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const path = new Path2D(); let head = sp[0], started = false, ang = 0;
    for (let i = 1; i < sp.length; i++) {
      const l0 = cv.L[i - 1], l1 = cv.L[i];
      if (l1 < start) continue;
      if (l0 > end) break;
      const f0 = clamp((start - l0) / (l1 - l0 || 1)), f1 = clamp((end - l0) / (l1 - l0 || 1));
      const ax = lerp(sp[i - 1][0], sp[i][0], f0), ay = lerp(sp[i - 1][1], sp[i][1], f0);
      const bx = lerp(sp[i - 1][0], sp[i][0], f1), by = lerp(sp[i - 1][1], sp[i][1], f1);
      if (!started) { path.moveTo(ax, ay); started = true; }
      path.lineTo(bx, by); head = [bx, by]; ang = Math.atan2(sp[i][1] - sp[i - 1][1], sp[i][0] - sp[i - 1][0]);
    }
    const col = o.color || C.emberL;
    if (o.dash) ctx.setLineDash(o.dash);
    ctx.strokeStyle = hexA(col, 0.25); ctx.lineWidth = (o.w || 3) * 3.5; ctx.stroke(path);
    ctx.strokeStyle = col; ctx.lineWidth = o.w || 3; ctx.stroke(path);
    ctx.setLineDash([]);
    if (o.head !== false && p < 0.999) glow(ctx, head[0], head[1], (o.w || 3) * 8, 1, 'rgba(255,248,230,1)', hexA(col, 0.5));
    if (o.arrow && p > 0.02) arrowHead(ctx, head[0], head[1], ang, (o.w || 3) * 3.2, col);
    ctx.restore();
    return head;
  }
  // a point travelling along a route at fraction p
  function along(c, key, pts, p) {
    const cv = curve(key, pts), d = cv.total * clamp(p);
    let i = 1; while (i < cv.L.length - 1 && cv.L[i] < d) i++;
    const f = clamp((d - cv.L[i - 1]) / (cv.L[i] - cv.L[i - 1] || 1));
    const x = lerp(cv.pts[i - 1][0], cv.pts[i][0], f), y = lerp(cv.pts[i - 1][1], cv.pts[i][1], f);
    return [X(c, x), Y(c, y), Math.atan2(-(cv.pts[i][1] - cv.pts[i - 1][1]), cv.pts[i][0] - cv.pts[i - 1][0])];
  }
  // a glowing site marker with a pulsing ring
  function dot(ctx, c, lon, lat, a, o = {}) {
    if (a <= 0.003) return [0, 0];
    const [x, y] = pt(c, lon, lat), r = o.r || 6, col = o.color || C.emberL;
    glow(ctx, x, y, r * 6, a * 0.8, 'rgba(255,246,225,1)', hexA(col, 0.4));
    ctx.save(); ctx.globalAlpha *= a;
    if (o.ring !== false) {
      const ph = ((o.t || 0) * 0.6 + (o.ph || 0)) % 1;
      ctx.strokeStyle = hexA(col, 0.7 * (1 - ph)); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r + ph * r * 4, 0, TAU); ctx.stroke();
    }
    ctx.fillStyle = '#fff6e4'; ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, TAU); ctx.fill();
    ctx.restore();
    return [x, y];
  }
  // label next to a point: o {dx, dy, align, size}
  function label(ctx, c, lon, lat, en, zh, a, o = {}) {
    if (a <= 0.003) return;
    const [x, y] = pt(c, lon, lat), dx = o.dx ?? 18, dy = o.dy ?? -18;
    if (o.leader !== false && (Math.abs(dx) > 30 || Math.abs(dy) > 30)) {
      ctx.save(); ctx.globalAlpha *= a * 0.8; ctx.strokeStyle = C.goldL; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx * 0.92, y + dy * 0.92); ctx.stroke(); ctx.restore();
    }
    tag(ctx, en, zh, x + dx, y + dy, a, { align: o.align || (dx >= 0 ? 'left' : 'right'), size: o.size || 22, accent: o.accent });
  }
  return { setup, fwd, cam, camAt, pt, X, Y, draw, river, region, spotlight, route, along, arcPts, dot, label, withCam, get land() { return landPath; } };
})();
