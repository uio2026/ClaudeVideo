// 离骚 — painted scenes, part two: the chariot frieze, the court, the bronze ding, the sun, the journey through the
// sky (dragons, phoenixes, the lands of the west), the gate of heaven, divination, the old home, the water, the map.
'use strict';

// ------------------------------------------------------------------ creatures
// A horse in the manner of Chu lacquer painting, galloping (phase in radians); feet line at y.
function drawHorse(g, x, y, s, ph, col, edge, lookBack = 0) {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.strokeStyle = col; g.lineCap = 'round';
  const leg = (hx, hy, a1, a2, L1, L2, w) => {
    const kx = hx + Math.sin(a1) * L1, ky = hy + Math.cos(a1) * L1, fx = kx + Math.sin(a2) * L2, fy = ky + Math.cos(a2) * L2;
    g.lineWidth = w; g.beginPath(); g.moveTo(hx, hy); g.lineTo(kx, ky); g.lineTo(fx, fy); g.stroke();
  };
  const sw = Math.sin(ph), cw = Math.cos(ph);
  leg(-48, -78, 0.6 * sw - 0.1, 0.3 * sw + 0.5 + 0.4 * Math.max(0, cw), 34, 36, 9);   // far legs
  leg(40, -80, -0.6 * sw + 0.1, -0.3 * sw - 0.4 * Math.max(0, -cw), 34, 36, 9);
  g.beginPath();                                       // body
  g.moveTo(-70, -96); g.bezierCurveTo(-60, -126, 30, -128, 56, -110); g.bezierCurveTo(70, -96, 60, -72, 40, -70);
  g.bezierCurveTo(0, -64, -40, -64, -62, -72); g.closePath(); g.fill();
  const hb = lookBack;                                // neck and head (turned back when lookBack -> 1)
  g.save(); g.translate(48, -108); g.rotate(-0.25 - hb * 2.1 + Math.sin(ph) * 0.05);
  g.beginPath(); g.moveTo(-10, 10); g.bezierCurveTo(-4, -30, 10, -52, 30, -62); g.lineTo(58, -46); g.lineTo(56, -36);
  g.lineTo(34, -40); g.bezierCurveTo(24, -22, 22, 0, 18, 14); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(26, -62); g.lineTo(30, -78); g.lineTo(36, -62); g.fill();     // ear
  if (edge) { g.fillStyle = edge; g.beginPath(); g.arc(40, -54, 2.6, 0, TAU); g.fill(); g.fillStyle = col; }
  g.strokeStyle = edge || col; g.lineWidth = 3;                                         // mane
  for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(4 + i * 5, -14 - i * 10); g.quadraticCurveTo(-14 + i * 4, -20 - i * 10 + Math.sin(ph + i) * 3, -22 + i * 3, -10 - i * 9); g.stroke(); }
  g.restore();
  g.strokeStyle = col; g.lineWidth = 5;                                                 // tail
  g.beginPath(); g.moveTo(-68, -96); g.bezierCurveTo(-96, -100, -110, -80 + Math.sin(ph * 1.3) * 8, -128, -70 + Math.sin(ph) * 10); g.stroke();
  leg(-52, -80, -0.7 * sw, -0.2 * sw + 0.5 * Math.max(0, -cw), 34, 36, 10);           // near legs
  leg(44, -82, 0.7 * sw, 0.3 * sw - 0.5 * Math.max(0, cw), 34, 36, 10);
  if (edge) {
    g.strokeStyle = edge; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-58, -110); g.bezierCurveTo(-40, -120, 20, -120, 46, -106); g.stroke();
    g.beginPath(); g.arc(-30, -96, 9, 0, TAU); g.stroke();
  }
  g.restore();
}
function drawChariot(g, x, y, s, ph, col, edge, people = 2) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 5;
  g.beginPath(); g.moveTo(-60, -66); g.lineTo(60, -66); g.lineTo(52, -34); g.lineTo(-56, -34); g.closePath(); g.fill();    // box
  g.lineWidth = 4; g.beginPath(); g.moveTo(52, -50); g.quadraticCurveTo(140, -58, 190, -90); g.stroke();                       // shaft
  g.beginPath(); g.arc(-4, -34, 34, 0, TAU); g.stroke();                                                                      // wheel
  for (let k = 0; k < 8; k++) { const a = ph * 0.6 + k / 8 * TAU; g.lineWidth = 2; g.beginPath(); g.moveTo(-4, -34); g.lineTo(-4 + Math.cos(a) * 34, -34 + Math.sin(a) * 34); g.stroke(); }
  g.lineWidth = 3; g.beginPath(); g.moveTo(-10, -66); g.lineTo(-10, -170); g.stroke();                                         // canopy pole
  g.beginPath(); g.moveTo(-86, -150); g.quadraticCurveTo(-10, -196, 66, -150); g.quadraticCurveTo(-10, -174, -86, -150); g.fill();
  if (edge) { g.strokeStyle = edge; g.lineWidth = 2; g.beginPath(); g.moveTo(-80, -152); g.quadraticCurveTo(-10, -190, 60, -152); g.stroke(); }
  for (let p = 0; p < people; p++) {
    const px = -36 + p * 40;
    g.fillStyle = col; g.beginPath(); g.arc(px, -112, 10, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(px - 14, -66); g.lineTo(px - 10, -100); g.lineTo(px + 10, -100); g.lineTo(px + 16, -66); g.fill();
    g.fillRect(px - 4, -136, 8, 16);
  }
  g.restore();
}
// A dragon: spine is a list of points from the head to the tip of the tail.
function drawDragon(g, spine, w, body, edge, ph = 0, riderCol = null) {
  const n = spine.length;
  const wf = t => (0.55 + 0.45 * smooth(0, 0.16, t)) * (1 - 0.92 * smooth(0.45, 1, t));
  const nrm = i => { const a = spine[Math.max(0, i - 1)], b = spine[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; };
  // legs first, behind the body
  for (const [ti, side] of [[0.2, 1], [0.24, -1], [0.52, 1], [0.56, -1]]) {
    const i = Math.round(ti * (n - 1)), p = spine[i], [dx, dy] = nrm(i);
    const nx = -dy, ny = dx, sw = Math.sin(ph * 2 + ti * 10) * 0.5;
    const k = [p[0] + nx * w * 0.9 * side + dx * w * 0.3, p[1] + Math.abs(ny) * w * 0.9 + w * 0.5];
    const f = [k[0] - dx * w * (0.8 + sw), k[1] + w * 0.7];
    g.strokeStyle = body; g.lineWidth = w * 0.22; g.lineCap = 'round';
    g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(k[0], k[1]); g.lineTo(f[0], f[1]); g.stroke();
    g.strokeStyle = edge; g.lineWidth = 2;
    for (let c = -1; c <= 1; c++) { g.beginPath(); g.moveTo(f[0], f[1]); g.lineTo(f[0] - dx * w * 0.35 + c * w * 0.15, f[1] + w * 0.22); g.stroke(); }
  }
  g.fillStyle = body; ribbon(g, spine, w * 2, wf);
  // dorsal flames
  g.fillStyle = edge;
  for (let i = 4; i < n * 0.8; i += 3) {
    const p = spine[i], [dx, dy] = nrm(i), ww = w * wf(i / (n - 1));
    const bx = p[0] + dy * ww, by = p[1] - dx * ww;
    g.beginPath(); g.moveTo(bx - dx * 6, by - dy * 6); g.lineTo(bx + dy * ww * 0.6 - dx * 10, by - dx * ww * 0.6 - dy * 10); g.lineTo(bx + dx * 6, by + dy * 6); g.closePath(); g.fill();
  }
  // scales along the body
  g.strokeStyle = edge; g.lineWidth = 1.6;
  for (let i = 3; i < n - 3; i += 2) {
    const p = spine[i], [dx, dy] = nrm(i), ww = w * wf(i / (n - 1)) * 0.6;
    g.beginPath(); g.arc(p[0], p[1], ww, Math.atan2(dy, dx) + Math.PI * 0.5, Math.atan2(dy, dx) + Math.PI * 1.5); g.stroke();
  }
  // the head
  const h = spine[0], [hx, hy] = nrm(0), ang = Math.atan2(-hy, -hx);
  g.save(); g.translate(h[0], h[1]); g.rotate(ang);
  g.fillStyle = body; g.beginPath(); g.moveTo(-w * 0.6, -w * 0.55); g.quadraticCurveTo(w * 0.8, -w * 0.9, w * 1.9, -w * 0.25);
  g.lineTo(w * 1.7, w * 0.05); g.lineTo(w * 1.1, w * 0.05); g.lineTo(w * 1.8, w * 0.45); g.quadraticCurveTo(w * 0.6, w * 0.7, -w * 0.6, w * 0.55); g.closePath(); g.fill();
  g.strokeStyle = edge; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(w * 0.2, -w * 0.6); g.quadraticCurveTo(-w * 0.6, -w * 1.5, -w * 1.5, -w * 1.3); g.stroke();      // horns
  g.beginPath(); g.moveTo(w * 0.5, -w * 0.6); g.quadraticCurveTo(-w * 0.2, -w * 1.7, -w * 1.1, -w * 1.75); g.stroke();
  g.lineWidth = 2;                                                                                                       // whiskers
  g.beginPath(); g.moveTo(w * 1.8, -w * 0.15); g.bezierCurveTo(w * 2.6, -w * 0.6 + Math.sin(ph) * 4, w * 2.2, -w * 1.2, w * 2.9, -w * 1.4); g.stroke();
  g.beginPath(); g.moveTo(w * 1.7, w * 0.3); g.bezierCurveTo(w * 2.4, w * 0.9, w * 1.9, w * 1.3 + Math.sin(ph + 1) * 4, w * 2.7, w * 1.6); g.stroke();
  g.fillStyle = edge; g.beginPath(); g.arc(w * 0.8, -w * 0.3, w * 0.13, 0, TAU); g.fill();
  g.fillStyle = C.red; g.beginPath(); g.moveTo(-w * 0.5, -w * 0.4);                                                      // mane
  for (let k = 0; k < 5; k++) g.lineTo(-w * (0.9 + k * 0.25), -w * 0.6 + k * w * 0.3 + Math.sin(ph + k) * 3);
  g.lineTo(-w * 0.5, w * 0.4); g.closePath(); g.fill();
  g.restore();
  if (riderCol) {                                                                                                        // the poet riding
    const i = Math.round(n * 0.3), p = spine[i];
    drawPoet(g, p[0], p[1] - w * 0.6, w * 3.2, ph * 0.5, riderCol, hx > 0 ? 1 : -1);
  }
}
function dragonSpine(x, y, len, dir, ph, amp, n = 60) {    // a flying dragon's spine: a travelling wave behind the head
  const pts = [];
  for (let i = 0; i < n; i++) {
    const s = i / (n - 1);
    pts.push([x - dir * s * len, y + Math.sin(ph - s * 7) * amp * (0.3 + s) + Math.sin(ph * 0.5 - s * 3) * amp * 0.4]);
  }
  return pts;
}
function drawPhoenix(g, x, y, s, ph, dir, body = C.red, edge = C.goldHi) {
  g.save(); g.translate(x, y); g.scale(dir * s, s);
  const flap = Math.sin(ph * 2.2);
  g.fillStyle = body; g.strokeStyle = body;
  for (let k = 0; k < 4; k++) {                        // long tail plumes
    const pts = []; for (let i = 0; i <= 30; i++) { const t = i / 30; pts.push([-20 - t * (220 + k * 40), 10 + Math.sin(ph * 1.5 - t * 5 + k) * 16 * t + k * 12 * t + t * t * 40]); }
    ribbon(g, pts, 10 - k, t => 0.4 + 0.6 * Math.sin(Math.PI * t));
    const e = pts[pts.length - 3]; g.fillStyle = edge; g.beginPath(); g.ellipse(e[0], e[1], 9, 6, 0, 0, TAU); g.fill(); g.fillStyle = body;
  }
  g.beginPath(); g.ellipse(0, 0, 46, 20, -0.15, 0, TAU); g.fill();                   // body
  g.beginPath(); g.moveTo(30, -10); g.quadraticCurveTo(50, -40, 62, -52); g.lineTo(72, -46); g.quadraticCurveTo(56, -30, 44, 4); g.fill();   // neck
  g.beginPath(); g.moveTo(70, -52); g.lineTo(92, -46); g.lineTo(72, -42); g.fill();  // beak
  g.strokeStyle = edge; g.lineWidth = 2;
  for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(64, -52); g.quadraticCurveTo(50 - k * 6, -72 - k * 4, 34 - k * 8, -68 - k * 6); g.stroke(); }   // crest
  g.fillStyle = edge; g.beginPath(); g.arc(70, -48, 2.4, 0, TAU); g.fill();
  for (let side = 0; side < 2; side++) {               // wings
    g.save(); g.rotate(-0.4 - flap * 0.7 * (side ? 0.8 : 1)); g.fillStyle = side ? rgba(body.length === 7 ? body : C.red, 0.85) : body;
    for (let f = 0; f < 6; f++) {
      g.save(); g.rotate(-f * 0.16); g.beginPath(); g.ellipse(-10, -60 - f * 4, 10, 60 - f * 3, 0.2, 0, TAU); g.fill(); g.restore();
    }
    g.strokeStyle = edge; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -10); g.quadraticCurveTo(-10, -70, -30, -120); g.stroke();
    g.restore();
  }
  g.restore();
}

// ------------------------------------------------------------------ the chariot frieze (after the Baoshan lacquer box)
function borderBand(g, y, h, u, speed) {
  g.fillStyle = '#0d0605'; g.fillRect(0, y, W, h);
  g.strokeStyle = C.gold; g.lineWidth = 2; g.strokeRect(-10, y + 4, W + 20, h - 8);
  const step = 60, off = (u * speed) % step;
  g.fillStyle = C.red;
  for (let x = -step; x < W + step; x += step) {
    const xx = x - off;
    g.beginPath(); g.moveTo(xx, y + h / 2); g.lineTo(xx + step / 2, y + 8); g.lineTo(xx + step, y + h / 2); g.lineTo(xx + step / 2, y + h - 8); g.closePath(); g.fill();
    g.fillStyle = C.goldHi; g.beginPath(); g.arc(xx + step / 2, y + h / 2, 3, 0, TAU); g.fill(); g.fillStyle = C.red;
  }
}
function willow(g, x, y, h, u, col) {
  g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 7;
  g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 10, y - h * 0.5, x + 6, y - h); g.stroke();
  g.lineWidth = 2;
  for (let k = 0; k < 9; k++) {
    const bx = x + 6 + (k - 4) * 12, by = y - h + Math.abs(k - 4) * 8;
    g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + (k - 4) * 8, by + h * 0.25, bx + (k - 4) * 5 + Math.sin(u + k) * 4, by + h * 0.5); g.stroke();
  }
}
PAINT.chariot = (g, u, P, t) => {
  const dir = P.dir || 1, dark = P.dark;
  g.drawImage(LACQUER, 0, 0);
  const y0 = 250, y1 = 830;
  const band = g.createLinearGradient(0, y0, 0, y1);
  band.addColorStop(0, dark ? '#6a2416' : '#b07c3c'); band.addColorStop(1, dark ? '#3e140c' : '#8e5d2a');
  g.fillStyle = band; g.fillRect(0, y0, W, y1 - y0);
  const speed = 180 * dir;
  for (let k = 0; k < 7; k++) {                          // passing trees
    const x = ((k * 360 - u * speed) % (W + 400) + (W + 400)) % (W + 400) - 200;
    willow(g, x, y1 - 20, 300 + (k % 3) * 60, u, dark ? '#1a0806' : '#2a160c');
  }
  const r = rng(8);
  for (let k = 0; k < 5; k++) {                          // birds
    const bx = ((r() * W - u * (speed * 0.5 + 60 * dir)) % W + W) % W, by = y0 + 60 + r() * 120, f = Math.sin(u * 8 + k) * 10;
    g.strokeStyle = dark ? '#1a0806' : '#2a160c'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(bx - 18, by - f); g.quadraticCurveTo(bx - 8, by - 6, bx, by); g.quadraticCurveTo(bx + 8, by - 6, bx + 18, by - f); g.stroke();
  }
  const cx = W * 0.42 + Math.sin(u * 0.4) * 30, base = y1 - 30, bob = Math.sin(u * 12) * 3;
  const col = dark ? '#140605' : '#1a0d08', edge = dark ? C.redHi : C.red;
  g.save(); if (dir < 0) { g.translate(W, 0); g.scale(-1, 1); }
  const x0 = dir < 0 ? W - cx : cx;
  drawChariot(g, x0 - 150, base + bob, 1.6, u * 12, col, C.goldHi);
  for (let k = 0; k < 4; k++) drawHorse(g, x0 + 160 + (k % 2) * 60 + Math.floor(k / 2) * 10, base - (k % 2) * 8 + bob, 1.45 - (k % 2) * 0.06, u * 11 + k * 0.7, k % 2 ? col : '#2a0e08', edge);
  g.restore();
  borderBand(g, y0 - 50, 50, u, speed * 0.6);
  borderBand(g, y1, 50, u, speed * 0.6);
  if (dark) {                                             // a darkening storm over the road
    const f = Math.max(0, Math.sin(u * 1.7) ** 30);
    g.fillStyle = `rgba(255,200,170,${f * 0.25})`; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 0, W, H);
  }
};
TONE.chariot = () => 'dark';

// ------------------------------------------------------------------ the court
function courtier(g, x, y, h, col, sway) {
  g.save(); g.translate(x, y); g.scale(h / 200, h / 200); g.fillStyle = col;
  g.beginPath(); g.moveTo(-14, -150); g.bezierCurveTo(-30 + sway, -90, -44, -30, -48, 0); g.lineTo(48, 0); g.bezierCurveTo(44, -30, 30 + sway, -90, 14, -150); g.fill();
  g.beginPath(); g.arc(0, -160, 12, 0, TAU); g.fill();
  g.fillRect(-14, -186, 28, 14); g.fillRect(-4, -200, 8, 16);
  g.restore();
}
PAINT.court = (g, u, P, t) => {
  g.drawImage(LACQUER, 0, 0);
  const m = P.motif;
  if (m === 'shadows') {
    for (let row = 0; row < 4; row++) {
      const n = 9 + row * 2, y = 520 + row * 150, h = 180 + row * 70, col = mix('#2a1210', '#4a1c14', row / 3);
      for (let i = 0; i < n; i++) {
        const x = (i + 0.5) / n * W + (row % 2) * 40 + Math.sin(u * 0.4 + i) * 6;
        if (row === 3 && Math.abs(x - W * 0.36) < 220) continue;
        courtier(g, x, y, h, col, Math.sin(u * 0.8 + i * 1.7 + row) * 6);
      }
      if (row === 1) {                                   // whispers: smoke curling between them
        g.strokeStyle = 'rgba(150,130,120,0.12)'; g.lineWidth = 3;
        for (let k = 0; k < 14; k++) {
          g.beginPath(); const x0 = (k * 157) % W;
          for (let s = 0; s < 30; s++) { const yy = 520 - s * 12, xx = x0 + Math.sin(s * 0.3 + u * 0.8 + k) * 30; s ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }
          g.stroke();
        }
      }
    }
    g.save(); g.shadowColor = 'rgba(240,200,120,0.6)'; g.shadowBlur = 30;
    drawPoet(g, W * 0.36, 1000, 330, u, C.goldHi, 1); g.restore();
  } else if (m === 'storm') {
    for (let k = 0; k < 12; k++) {
      const x = (k * 263 + u * 20) % (W + 600) - 300, y = 120 + (k % 4) * 90, rr = 260 + (k % 3) * 120;
      const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(50,40,40,0.7)'); gr.addColorStop(1, 'rgba(20,10,10,0)');
      g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
    const period = 2.6, ph = (u % period) / period, k = Math.floor(u / period);
    const fl = ph < 0.12 ? (1 - ph / 0.12) : 0;
    if (fl > 0) {
      const r = rng(k + 3); let x = 300 + r() * 1200, y = 0;
      g.strokeStyle = `rgba(240,120,80,${fl})`; g.lineWidth = 5; g.shadowColor = C.redHi; g.shadowBlur = 30;
      g.beginPath(); g.moveTo(x, y); while (y < 900) { x += (r() - 0.5) * 120; y += 40 + r() * 60; g.lineTo(x, y); } g.stroke(); g.shadowBlur = 0;
      g.fillStyle = `rgba(255,170,130,${fl * 0.18})`; g.fillRect(0, 0, W, H);
    }
    g.strokeStyle = 'rgba(160,130,120,0.25)'; g.lineWidth = 1.2; const r = rng(4);
    for (let i = 0; i < 200; i++) { const x = (r() * (W + 300) + u * 200) % (W + 300) - 150, y = (r() * H + u * 900) % H; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 14, y + 40); g.stroke(); }
  } else if (m === 'rules') {
    // 规 and 矩: a compass draws a true circle, the ink line snaps straight; then the crooked lines of the age
    const cx = 760, cy = 520, R = 240, a = smooth(0.3, 3.2, u) * TAU;
    g.strokeStyle = C.goldHi; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + a); g.stroke();
    const px = cx + Math.cos(-Math.PI / 2 + a) * R, py = cy + Math.sin(-Math.PI / 2 + a) * R, top = [cx + (px - cx) * 0.5, cy - 340];
    g.lineWidth = 8; g.strokeStyle = C.gold; g.beginPath(); g.moveTo(cx, cy); g.lineTo(top[0], top[1]); g.lineTo(px, py); g.stroke();
    g.fillStyle = C.goldHi; g.beginPath(); g.arc(top[0], top[1], 12, 0, TAU); g.fill();
    g.save(); g.translate(280, 860); g.rotate(-0.05);                    // the carpenter's square
    g.fillStyle = C.gold; g.fillRect(0, -18, 420, 18); g.fillRect(0, -300, 18, 300); g.restore();
    const snap = smooth(3.4, 3.6, u);                                     // the inked line
    g.strokeStyle = `rgba(20,10,8,1)`; g.lineWidth = 3;
    g.beginPath(); g.moveTo(200, 960); g.quadraticCurveTo(900, 960 - (1 - snap) * 60 + Math.sin(u * 30) * (1 - snap) * 10, 1700, 960); g.stroke();
    g.strokeStyle = C.red; g.lineWidth = 1.5; g.beginPath(); g.moveTo(200, 962); g.lineTo(1700, 962); g.globalAlpha = snap; g.stroke(); g.globalAlpha = 1;
    const cr = smooth(4.5, 9, u);                                         // crooked lines creep in
    g.strokeStyle = rgba(C.redHi, 0.8); g.lineWidth = 3;
    for (let k = 0; k < 7; k++) {
      g.beginPath();
      for (let i = 0; i <= 60 * cr; i++) { const x = 140 + i * 28, y = 300 + k * 90 + Math.sin(i * 0.5 + k) * 40 + noise1(i * 0.3, k) * 60; i ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
    }
  } else if (m === 'hawk') {
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, 'rgba(120,50,20,0.5)'); sky.addColorStop(1, 'rgba(20,8,6,0)');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 120; i++) {                                       // a flock of small birds, wheeling together below
      const a = i * 0.37 + u * 0.6, rr = 120 + (i % 17) * 9;
      const x = 820 + Math.cos(a) * rr * 1.6 + noise1(u * 0.3 + i, 2) * 80, y = 780 + Math.sin(a * 1.3) * rr * 0.4 + noise1(u * 0.3 + i, 5) * 40;
      const f = Math.sin(u * 14 + i) * 5;
      g.strokeStyle = 'rgba(30,14,10,0.9)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x - 8, y - f); g.lineTo(x, y); g.lineTo(x + 8, y - f); g.stroke();
    }
    const ha = u * 0.25, hx = 760 + Math.cos(ha) * 280, hy = 300 + Math.sin(ha) * 70;
    g.save(); g.translate(hx, hy); g.rotate(Math.sin(ha) * 0.2);           // the hawk, alone above them
    g.fillStyle = C.goldHi; g.shadowColor = 'rgba(240,200,120,0.6)'; g.shadowBlur = 24;
    g.beginPath(); g.moveTo(-200, -10); g.quadraticCurveTo(-90, -70, 0, -10); g.quadraticCurveTo(90, -70, 200, -10);
    g.quadraticCurveTo(90, -30, 20, 10); g.lineTo(30, 70); g.lineTo(0, 60); g.lineTo(-30, 70); g.lineTo(-20, 10); g.quadraticCurveTo(-90, -30, -200, -10); g.fill();
    g.beginPath(); g.arc(0, -16, 16, 0, TAU); g.fill();
    g.restore();
  } else if (m === 'fangyuan') {
    const sq = 300, sx = 560, sy = 560;
    g.strokeStyle = C.goldHi; g.lineWidth = 6; g.strokeRect(sx - sq / 2, sy - sq / 2, sq, sq);
    const roll = u * 0.8, cx = 1060 + Math.sin(roll) * 80 - 60, cy = 560;
    g.strokeStyle = C.redHi; g.beginPath(); g.arc(cx, cy, 160, 0, TAU); g.stroke();
    g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(roll * 2) * 160, cy + Math.sin(roll * 2) * 160); g.stroke();
    g.font = `500 64px ${KAI}`; g.fillStyle = rgba(C.goldHi, 0.8); g.textAlign = 'center'; g.fillText('方', sx, sy + 22);
    g.fillStyle = rgba(C.redHi, 0.8); g.fillText('圜', cx, cy + 22);
  }
};
TONE.court = () => 'dark';

// ------------------------------------------------------------------ the bronze ding: kingdoms rising and falling
function drawDing(g, x, y, s, glow) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const bronze = g.createLinearGradient(-260, -200, 260, 200); bronze.addColorStop(0, '#5a4a2a'); bronze.addColorStop(0.5, '#2e3a2c'); bronze.addColorStop(1, '#1e1a12');
  g.fillStyle = bronze; g.strokeStyle = C.gold; g.lineWidth = 4;
  for (const lx of [-150, 0, 150]) {                                   // three legs
    g.beginPath(); g.moveTo(lx - 30, 60); g.bezierCurveTo(lx - 50, 140, lx - 20, 220, lx - 40, 280); g.lineTo(lx + 30, 280); g.bezierCurveTo(lx + 20, 220, lx + 40, 140, lx + 30, 60); g.closePath(); g.fill(); g.stroke();
  }
  g.beginPath(); g.moveTo(-250, -120); g.lineTo(250, -120); g.bezierCurveTo(250, 40, 160, 120, 0, 120); g.bezierCurveTo(-160, 120, -250, 40, -250, -120); g.closePath(); g.fill(); g.stroke();
  g.fillRect(-270, -150, 540, 30); g.strokeRect(-270, -150, 540, 30);
  for (const ex of [-190, 190]) { g.beginPath(); g.moveTo(ex - 40, -150); g.lineTo(ex - 40, -250); g.lineTo(ex + 40, -250); g.lineTo(ex + 40, -150); g.lineTo(ex + 20, -150); g.lineTo(ex + 20, -225); g.lineTo(ex - 20, -225); g.lineTo(ex - 20, -150); g.closePath(); g.fill(); g.stroke(); }
  g.lineWidth = 3;                                                     // a taotie mask of spirals
  for (const side of [-1, 1]) {
    for (let k = 0; k < 2; k++) {
      const pts = cloudHookPts(side * (70 + k * 90), -30 + k * 30, 26 - k * 6, 1.6, side, 60, 0);
      g.strokeStyle = glow > 0.5 ? C.goldHi : C.gold; polyline(g, pts); g.stroke();
    }
    g.fillStyle = C.goldHi; g.beginPath(); g.ellipse(side * 50, -60, 16, 10, 0, 0, TAU); g.fill();
  }
  g.restore();
}
PAINT.ding = (g, u, P, t) => {
  g.drawImage(LACQUER, 0, 0);
  const rise = P.mode === 'rise';
  if (P.glyph) { g.save(); g.font = `500 760px ${KAI}`; g.fillStyle = rgba(rise ? C.gold : C.red, 0.1); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(P.glyph, W * 0.38, H * 0.5); g.restore(); }
  if (rise) {
    g.save(); g.translate(W * 0.38, H * 0.48);
    for (let k = 0; k < 36; k++) { g.rotate(TAU / 36); g.fillStyle = `rgba(240,200,120,${0.05 + 0.04 * Math.sin(u + k)})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(-30, -900); g.lineTo(30, -900); g.fill(); }
    g.restore();
    drawDing(g, W * 0.38, H * 0.5 - smooth(0, 10, u) * 30, 1.05, 1);
  } else {
    const tilt = smooth(1, 7, u) * 0.12;
    g.save(); g.translate(W * 0.38, H * 0.5 + smooth(1, 7, u) * 30); g.rotate(tilt); drawDing(g, 0, 0, 1.05, 0);
    const cr = smooth(1.5, 6, u);                                       // a crack running through it
    g.strokeStyle = '#0a0503'; g.lineWidth = 6; g.beginPath(); g.moveTo(-40, -150);
    const rc = rng(6); let x = -40, y = -150; while (y < -150 + 300 * cr) { x += (rc() - 0.5) * 50; y += 24; g.lineTo(x, y); } g.stroke();
    g.restore();
    const r = rng(9);                                                   // ash and embers
    for (let i = 0; i < 80; i++) {
      const x = r() * W, sp = 20 + r() * 40, y = ((u * sp + r() * H) % H);
      g.fillStyle = r() < 0.3 ? `rgba(220,90,40,${0.7})` : 'rgba(120,110,100,0.5)'; g.fillRect(x + Math.sin(u + i) * 20, y, 3, 3);
    }
    g.fillStyle = `rgba(0,0,0,${smooth(0, 9, u) * 0.4})`; g.fillRect(0, 0, W, H);
  }
};
TONE.ding = () => 'dark';

// ------------------------------------------------------------------ the sun: the Fusang tree, the setting sun, sun and moon
function sunDisk(g, x, y, r, crow, glow = 1) {
  const gl = g.createRadialGradient(x, y, r * 0.5, x, y, r * 2.6); gl.addColorStop(0, `rgba(230,90,40,${0.45 * glow})`); gl.addColorStop(1, 'rgba(230,90,40,0)');
  g.fillStyle = gl; g.beginPath(); g.arc(x, y, r * 2.6, 0, TAU); g.fill();
  g.fillStyle = C.redHi; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.strokeStyle = C.goldHi; g.lineWidth = 3; g.stroke();
  if (crow) {                                                            // the three-legged crow in the sun
    g.fillStyle = '#140805'; g.save(); g.translate(x, y); g.scale(r / 100, r / 100);
    g.beginPath(); g.ellipse(0, 6, 40, 26, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(34, -20, 16, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(46, -24); g.lineTo(66, -18); g.lineTo(46, -14); g.fill();
    g.beginPath(); g.moveTo(-34, 0); g.lineTo(-74, -10); g.lineTo(-40, 20); g.fill();
    g.lineWidth = 4; g.strokeStyle = '#140805'; for (const lx of [-10, 4, 18]) { g.beginPath(); g.moveTo(lx, 28); g.lineTo(lx - 4, 52); g.stroke(); }
    g.restore();
  }
}
function moonDisk(g, x, y, r) {
  const gl = g.createRadialGradient(x, y, r * 0.6, x, y, r * 2.4); gl.addColorStop(0, 'rgba(220,230,240,0.35)'); gl.addColorStop(1, 'rgba(220,230,240,0)');
  g.fillStyle = gl; g.beginPath(); g.arc(x, y, r * 2.4, 0, TAU); g.fill();
  g.fillStyle = '#eef0ea'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.fillStyle = 'rgba(120,130,140,0.35)';                               // the toad in the moon, faint
  g.beginPath(); g.ellipse(x - r * 0.1, y + r * 0.1, r * 0.38, r * 0.28, 0, 0, TAU); g.fill();
  g.beginPath(); g.arc(x + r * 0.3, y - r * 0.15, r * 0.14, 0, TAU); g.fill();
}
function fusangTree(g, x, y, s, u) {
  const r = rng(12), suns = [];
  const br = (x0, y0, a, L, w, d) => {
    const pts = []; let px = x0, py = y0, aa = a;
    for (let i = 0; i <= 14; i++) { pts.push([px, py]); aa += Math.sin(i * 0.8 + d) * 0.12; px += Math.cos(aa) * L / 14; py += Math.sin(aa) * L / 14; }
    g.fillStyle = '#1a0a07'; ribbon(g, pts, w, t => 1 - t * 0.6);
    g.strokeStyle = rgba(C.red, 0.8); g.lineWidth = 2; polyline(g, pts.map(p => [p[0] + w * 0.3, p[1]])); g.stroke();
    if (d < 3) { br(px, py, aa - 0.5 - r() * 0.3, L * 0.62, w * 0.6, d + 1); br(px, py, aa + 0.45 + r() * 0.3, L * 0.6, w * 0.6, d + 1); }
    else suns.push([px, py]);
  };
  br(x, y, -Math.PI / 2, 360 * s, 46 * s, 0);
  suns.slice(0, 9).forEach((p, i) => sunDisk(g, p[0], p[1], 26 * s * (0.9 + 0.1 * Math.sin(u * 1.5 + i)), false, 0.6));
  return suns;
}
PAINT.sun = (g, u, P, t) => {
  g.drawImage(LACQUER, 0, 0);
  if (P.phase === 'fusang') {
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, 'rgba(90,24,14,0.7)'); sky.addColorStop(1, 'rgba(20,6,4,0.2)');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    const pool = g.createRadialGradient(W * 0.38, 960, 30, W * 0.38, 960, 560);           // 咸池
    pool.addColorStop(0, 'rgba(60,110,130,0.85)'); pool.addColorStop(1, 'rgba(30,60,80,0)');
    g.fillStyle = pool; g.beginPath(); g.ellipse(W * 0.38, 970, 620, 130, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(200,230,240,0.35)'; g.lineWidth = 2;
    for (let k = 0; k < 6; k++) { const rr = ((u * 30 + k * 60) % 360); g.globalAlpha = 1 - rr / 360; g.beginPath(); g.ellipse(W * 0.38, 970, rr * 1.6, rr * 0.3, 0, 0, TAU); g.stroke(); }
    g.globalAlpha = 1;
    fusangTree(g, W * 0.38, 940, 1.15, u);
    sunDisk(g, W * 0.38 + 40, 170 + Math.sin(u * 0.5) * 6, 78, true);
    const r = rng(14);                                                     // a red leaf here and there
    for (let i = 0; i < 40; i++) { g.fillStyle = rgba(C.red, 0.7); g.beginPath(); g.ellipse(W * 0.38 + (r() - 0.5) * 760, 200 + r() * 500, 12, 6, r() * 3, 0, TAU); g.fill(); }
  } else if (P.phase === 'dusk') {
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#2a0f16'); sky.addColorStop(0.5, '#8a2c18'); sky.addColorStop(0.75, '#d0722e'); sky.addColorStop(1, '#3a1208');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    const sy = 560 + smooth(0, 30, u) * 60;                                // the sun, held back from setting
    sunDisk(g, 520, sy, 120, true, 1.3);
    g.fillStyle = '#12060a';                                               // 崦嵫, the mountain where the sun sets
    g.beginPath(); g.moveTo(0, H); g.lineTo(0, 700);
    for (let x = 0; x <= W; x += 16) g.lineTo(x, 760 - Math.max(0, 260 - Math.abs(x - 380) * 0.7) - Math.abs(fbm1(x * 0.006, 4)) * 90);
    g.lineTo(W, H); g.closePath(); g.fill();
    for (let k = 0; k < 6; k++) {                                          // Xihe's dragons, far off, drawing the sun
      const sp = dragonSpine(700 + k * 70, sy - 60 - k * 14 + Math.sin(u + k) * 8, 90, 1, u * 2 + k, 8, 18);
      drawDragon(g, sp, 7, '#1a0a07', C.goldHi, u * 2 + k);
    }
  } else {
    cloudLayer(g, u, 31, 8, 0.9, 12, 0.55);
    sunDisk(g, 620, 470, 150, true, 1.2);
    moonDisk(g, 1300, 470, 130);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 24; k++) { const a = k / 24 * TAU + u * 0.05; g.strokeStyle = 'rgba(240,190,120,0.08)'; g.lineWidth = 18; g.beginPath(); g.moveTo(620 + Math.cos(a) * 180, 470 + Math.sin(a) * 180); g.lineTo(620 + Math.cos(a) * 520, 470 + Math.sin(a) * 520); g.stroke(); }
    g.restore();
  }
};
TONE.sun = () => 'dark';

// ------------------------------------------------------------------ the journey through the sky
function skyFor(g, time) {
  const s = g.createLinearGradient(0, 0, 0, H);
  if (time === 'night') { s.addColorStop(0, '#05060f'); s.addColorStop(1, '#141a30'); }
  else if (time === 'dusk') { s.addColorStop(0, '#2a1024'); s.addColorStop(0.55, '#a8432a'); s.addColorStop(1, '#e09a50'); }
  else if (time === 'dawn') { s.addColorStop(0, '#2c2a4a'); s.addColorStop(0.55, '#c47a6a'); s.addColorStop(1, '#f0c890'); }
  else { s.addColorStop(0, '#2d4f6e'); s.addColorStop(0.6, '#8fb3b8'); s.addColorStop(1, '#e8d8b0'); }
  g.fillStyle = s; g.fillRect(0, 0, W, H);
}
function softClouds(g, u, seed, n, y0, y1, col, speed, size) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = ((r() * (W + 1200) + u * speed * (0.7 + r() * 0.6)) % (W + 1200)) - 600, y = lerp(y0, y1, r()), rw = size * (0.6 + r() * 0.8);
    const gr = g.createRadialGradient(x, y, 0, x, y, rw); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.save(); g.translate(x, y); g.scale(1, 0.35); g.translate(-x, -y); g.fillStyle = gr; g.fillRect(x - rw, y - rw, rw * 2, rw * 2); g.restore();
  }
}
function landmark(g, kind, u, time) {
  const dk = time === 'night' ? 0.5 : time === 'dusk' ? 0.75 : 1;
  const shade = (c, k = dk) => { const p = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) * k | 0); return `rgb(${p.join(',')})`; };
  const pan = u * 14;
  if (kind === 'kunlun') {                                              // terraced jade mountain, the hanging garden on top
    const cx = 560 - pan * 0.5;
    for (let tier = 0; tier < 5; tier++) {
      const w = 700 - tier * 128, y = 1110 - tier * 120;
      const gr = g.createLinearGradient(0, y - 160, 0, y); gr.addColorStop(0, shade('#5f9a86')); gr.addColorStop(1, shade('#22433a'));
      g.fillStyle = gr; g.beginPath(); g.moveTo(cx - w / 2, y); g.quadraticCurveTo(cx - w * 0.45, y - 115, cx - w * 0.3, y - 125); g.lineTo(cx + w * 0.3, y - 125); g.quadraticCurveTo(cx + w * 0.45, y - 115, cx + w / 2, y); g.closePath(); g.fill();
      g.strokeStyle = rgba(C.goldHi, 0.5 * dk); g.lineWidth = 2; g.stroke();
    }
    const top = 1110 - 5 * 120;
    g.fillStyle = shade('#c0392b'); g.fillRect(cx - 34, top - 44, 68, 44);
    g.fillStyle = shade('#2a1a10'); g.beginPath(); g.moveTo(cx - 60, top - 44); g.lineTo(cx, top - 86); g.lineTo(cx + 60, top - 44); g.fill();
    softClouds(g, u, 61, 8, 700, 1000, 'rgba(240,240,235,0.5)', -30, 380);
  } else if (kind === 'desert') {                                       // 流沙: drifting dunes of sand
    for (let k = 0; k < 4; k++) {
      g.fillStyle = shade(['#d9a85a', '#c48c40', '#a8702c', '#8a5a22'][k]);
      g.beginPath(); g.moveTo(0, H);
      for (let x = 0; x <= W; x += 10) g.lineTo(x, 760 + k * 80 - Math.sin((x + pan * (1 + k)) * (0.004 + k * 0.001) + k) * 50 - Math.sin((x + pan) * 0.011 + k) * 14);
      g.lineTo(W, H); g.closePath(); g.fill();
    }
    g.fillStyle = 'rgba(240,210,150,0.25)'; const r = rng(5);
    for (let i = 0; i < 300; i++) { const x = (r() * W + u * 160) % W, y = 700 + r() * 380; g.fillRect(x, y, 6 + r() * 20, 1.5); }
  } else if (kind === 'redriver') {                                     // 赤水
    g.fillStyle = shade('#3a2416'); g.fillRect(0, 760, W, H - 760);
    g.strokeStyle = shade('#c0392b'); g.lineWidth = 60; g.lineCap = 'round';
    g.beginPath(); for (let x = -100; x <= W + 100; x += 20) { const y = 880 + Math.sin((x + pan) * 0.005) * 90; x === -100 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
    g.strokeStyle = rgba('#f0a070', 0.5); g.lineWidth = 3;
    for (let k = 0; k < 20; k++) { const x = ((k * 110 + u * 60) % (W + 200)) - 100, y = 880 + Math.sin((x + pan) * 0.005) * 90; g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x + 40, y - 6); g.stroke(); }
  } else if (kind === 'buzhou') {                                       // 不周山, broken at the top
    g.fillStyle = shade('#2a2430');
    g.beginPath(); g.moveTo(900 - pan * 0.4, H); g.lineTo(1010 - pan * 0.4, 380); g.lineTo(1060 - pan * 0.4, 300); g.lineTo(1090 - pan * 0.4, 360); g.lineTo(1130 - pan * 0.4, 290); g.lineTo(1160 - pan * 0.4, 400); g.lineTo(1300 - pan * 0.4, H); g.closePath(); g.fill();
    g.strokeStyle = rgba(C.goldHi, 0.4 * dk); g.lineWidth = 2; g.stroke();
    for (let k = 0; k < 3; k++) { g.fillStyle = shade('#3a3440'); g.beginPath(); g.ellipse(0 + k * 500 - pan * 0.2, 1040, 420, 160, 0, Math.PI, 0); g.fill(); }
  } else if (kind === 'sea') {                                          // 西海
    const hy = 720;
    g.fillStyle = shade('#1e3c52'); g.fillRect(0, hy, W, H - hy);
    g.strokeStyle = rgba('#cfe6f0', 0.4 * dk + 0.1); g.lineWidth = 2;
    for (let row = 0; row < 14; row++) {
      const y = hy + 10 + row * row * 2.2, step = 40 + row * 10;
      for (let x = -step; x < W + step; x += step) {
        const xx = x + ((u * (20 + row * 6)) % step);
        g.beginPath(); g.arc(xx, y, step * 0.3, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      }
    }
  }
}
PAINT.flight = (g, u, P, t) => {
  const time = P.time || 'day';
  skyFor(g, time);
  if (time === 'night') { starField(g, t, 1, u * 10); if (P.milky) { g.globalAlpha = 1; g.drawImage(MILKY, 0, 0); } }
  if (P.moon) moonDisk(g, 360, 250, 110);
  if (time === 'dusk') sunDisk(g, 300, 640, 90, false, 0.8);
  if (P.rainbow) {                                                      // 云霓
    const cols = ['#c0392b', '#d98a3a', '#e8c35a', '#7ab89a', '#3d6a8c'];
    g.save(); g.globalAlpha = 0.35 + 0.15 * Math.sin(u * 0.5);
    cols.forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 26; g.beginPath(); g.arc(W * 0.5, 1300, 1000 - i * 26, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); });
    g.restore();
  }
  const ccol = time === 'night' ? 'rgba(160,170,200,0.25)' : time === 'dusk' ? 'rgba(255,190,140,0.4)' : 'rgba(255,250,240,0.55)';
  softClouds(g, u, 51, 10, 150, 700, ccol, 40, 420);
  if (P.land && P.land !== 'none') landmark(g, P.land, u, time);
  cloudLayer(g, u, 52, 6, 0.9, -60, time === 'night' ? 0.35 : 0.5, [120, 900]);
  if (P.wind) {
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2; const r = rng(17);
    for (let i = 0; i < 40; i++) { const y = r() * H, x = ((r() * W - u * 900) % W + W) % W; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 120, y - 10, x + 260, y + 4); g.stroke(); }
  }
  if (P.host) {                                                         // a thousand chariots, far off
    for (let k = 0; k < 18; k++) {
      const x = ((k * 140 - u * 50) % (W + 200) + W + 200) % (W + 200) - 100, y = 560 + (k % 3) * 26;
      drawHorse(g, x + 40, y, 0.28, u * 9 + k, '#1a0a07', null); drawChariot(g, x, y, 0.3, u * 9, '#1a0a07', null, 1);
    }
  }
  const body = time === 'night' ? '#dfe8ee' : '#e6f1ea', edge = C.gold;
  if (P.dragons === 1) {                                                // one jade dragon, the poet on its back, flying west
    const x = lerp(1500, 700, smooth(0, 14, u)) + Math.sin(u * 0.6) * 30, y = 420 + Math.sin(u * 0.8) * 40;
    drawDragon(g, dragonSpine(x, y, 900, -1, u * 2.2, 50, 70), 34, body, edge, u * 2.2, C.ink);
  } else if (P.dragons === 8) {                                         // eight dragons drawing the chariot, banners streaming
    const cx = 900 + Math.sin(u * 0.4) * 40, cy = 470 + Math.sin(u * 0.7) * 20;
    for (let k = 7; k >= 0; k--) {                       // four pairs, in step, each its own height
      const row = k % 2, col = Math.floor(k / 2);
      const hx = cx - 170 - col * 190 - row * 60, hy = cy - 150 + row * 120 - col * 18 + Math.sin(u * 2 + k) * 12;
      drawDragon(g, dragonSpine(hx, hy, 175, -1, u * 2.6 + k * 0.8, 18, 34), 14, row ? '#c9dcd2' : body, edge, u * 2.6 + k);
    }
    for (let b = 0; b < 3; b++) {                                       // cloud banners
      const pts = []; for (let i = 0; i <= 30; i++) { const s = i / 30; pts.push([cx + 40 + s * 420, cy - 150 - b * 26 + Math.sin(u * 3 - s * 6 + b) * 20 * s]); }
      g.fillStyle = [C.red, C.gold, '#7ab89a'][b]; ribbon(g, pts, 30, s => 1 - s * 0.7);
    }
    drawChariot(g, cx + 60, cy + 40, 1.1, u * 6, '#1a0a07', C.goldHi, 2);
    softClouds(g, u, 71, 4, cy + 40, cy + 120, ccol, 80, 260);
  }
  if (P.phoenix) {
    for (let k = 0; k < (P.dragons ? 2 : 3); k++) drawPhoenix(g, 1250 - k * 260 + Math.sin(u * 0.7 + k) * 40 - smooth(0, 14, u) * 200, 230 + k * 120 + Math.sin(u + k) * 20, 0.9 - k * 0.15, u * 2 + k, -1);
  }
  if (P.birds) {                                                        // the go-betweens: the poisonous zhen bird, the dove
    drawPhoenix(g, 1100 - u * 30, 360, 0.5, u * 3, -1, '#2a3a30', '#7ab89a');
    drawPhoenix(g, 1350 - u * 22, 520, 0.42, u * 3 + 1, -1, '#6a6a70', '#d0d0d0');
  }
  if (P.thunder) {
    const ph = (u % 3.1) / 3.1, fl = ph < 0.1 ? 1 - ph / 0.1 : 0;
    if (fl) {
      const r = rng(Math.floor(u / 3.1) + 9); let x = 500 + r() * 900, y = 0;
      g.strokeStyle = `rgba(255,240,210,${fl})`; g.lineWidth = 4; g.shadowColor = '#fff'; g.shadowBlur = 24;
      g.beginPath(); g.moveTo(x, y); while (y < 700) { x += (r() - 0.5) * 140; y += 50 + r() * 50; g.lineTo(x, y); } g.stroke(); g.shadowBlur = 0;
      g.fillStyle = `rgba(255,250,240,${fl * 0.25})`; g.fillRect(0, 0, W, H);
    }
  }
};
TONE.flight = P => 'dark';

// ------------------------------------------------------------------ the gate of heaven, the jade terrace
PAINT.gate = (g, u, P, t) => {
  if (P.mode === 'terrace') {
    skyFor(g, 'night'); starField(g, t, 0.9, u * 3);
    moonDisk(g, 1150, 260, 120);
    softClouds(g, u, 81, 10, 500, 1000, 'rgba(180,190,210,0.35)', 25, 500);
    const cx = 760;
    for (let k = 0; k < 4; k++) {
      const w = 520 - k * 110, y = 1000 - k * 150;
      g.fillStyle = mix('#cfe6dc', '#9cc8b8', k / 3); g.fillRect(cx - w / 2, y - 150, w, 150);
      g.strokeStyle = C.goldHi; g.lineWidth = 2; g.strokeRect(cx - w / 2, y - 150, w, 150);
      g.fillStyle = 'rgba(60,90,90,0.35)'; for (let c = 0; c < 6; c++) g.fillRect(cx - w / 2 + 20 + c * (w - 40) / 6, y - 140, 6, 130);
    }
    g.fillStyle = C.red; g.fillRect(cx - 70, 1000 - 4 * 150 - 80, 140, 80);
    g.fillStyle = '#1a0a07'; g.beginPath(); g.moveTo(cx - 110, 1000 - 600 - 80); g.lineTo(cx, 1000 - 600 - 140); g.lineTo(cx + 110, 1000 - 600 - 80); g.fill();
    drawLady(g, cx + 100, 1000 - 600, 80, u, '#f0e6d8', -1);
    softClouds(g, u, 82, 6, 850, 1080, 'rgba(200,205,220,0.45)', -35, 420);
    return;
  }
  const dim = smooth(4, 26, u);
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, mix('#3a1a20', '#0e0608', dim)); sky.addColorStop(1, mix('#c0603a', '#3a1610', dim));
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  cloudLayer(g, u, 91, 6, 1.0, 10, 0.4, [700, 1050]);
  const gx = 560, gw = 640, gy = 150, gh = 830;
  g.fillStyle = '#140806'; g.fillRect(gx - 90, gy - 40, gw + 180, gh + 40);                    // pillars and lintel
  g.strokeStyle = C.gold; g.lineWidth = 3; g.strokeRect(gx - 90, gy - 40, gw + 180, gh + 40);
  g.fillStyle = '#140806'; g.beginPath(); g.moveTo(gx - 200, gy - 40); g.lineTo(gx + gw / 2, gy - 170); g.lineTo(gx + gw + 200, gy - 40); g.closePath(); g.fill(); g.stroke();
  for (const side of [0, 1]) {                                                                   // the two leaves of the door
    const x = gx + side * gw / 2;
    const dg = g.createLinearGradient(x, 0, x + gw / 2, 0); dg.addColorStop(0, '#8e2418'); dg.addColorStop(1, '#6e1a10');
    g.fillStyle = dg; g.fillRect(x + 4, gy, gw / 2 - 8, gh);
    g.fillStyle = C.goldHi;
    for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) { g.beginPath(); g.arc(x + 50 + c * 72, gy + 60 + r * 86, 9, 0, TAU); g.fill(); }
    const px = x + (side ? 70 : gw / 2 - 70), py = gy + gh * 0.5;                              // bronze masks holding rings
    g.fillStyle = '#3a3a24'; g.beginPath(); g.arc(px, py, 44, 0, TAU); g.fill();
    g.strokeStyle = C.gold; g.lineWidth = 6; g.beginPath(); g.arc(px, py + 50, 34, 0, TAU); g.stroke();
    g.fillStyle = C.goldHi; g.beginPath(); g.arc(px - 14, py - 8, 6, 0, TAU); g.arc(px + 14, py - 8, 6, 0, TAU); g.fill();
  }
  const leak = (1 - dim) * 0.8;                                                                  // light through the crack: it stays shut
  const lg = g.createLinearGradient(gx + gw / 2 - 30, 0, gx + gw / 2 + 30, 0);
  lg.addColorStop(0, 'rgba(255,230,170,0)'); lg.addColorStop(0.5, `rgba(255,235,190,${leak})`); lg.addColorStop(1, 'rgba(255,230,170,0)');
  g.fillStyle = lg; g.fillRect(gx + gw / 2 - 30, gy, 60, gh);
  g.save(); g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 20;                               // the gatekeeper leaning, watching
  courtier(g, gx + gw + 40, gy + gh, 430, '#0a0403', Math.sin(u * 0.5) * 3); g.restore();
  g.fillStyle = `rgba(0,0,0,${dim * 0.35})`; g.fillRect(0, 0, W, H);
};
TONE.gate = () => 'dark';

// ------------------------------------------------------------------ divination, the descent of the spirits
PAINT.divine = (g, u, P, t) => {
  g.drawImage(LACQUER, 0, 0);
  if (P.mode === 'stalks') {
    const r = rng(23);
    const glow = g.createRadialGradient(W * 0.4, H * 0.55, 50, W * 0.4, H * 0.55, 700);
    glow.addColorStop(0, P.dawn ? 'rgba(200,120,60,0.35)' : 'rgba(160,60,30,0.3)'); glow.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = glow; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 49; i++) {                       // the stalks fall, one after another, and come to rest
      const t0 = i * 0.11, fall = smooth(t0, t0 + 1.2, u);
      const x = W * 0.4 + (r() - 0.5) * 760, y = H * 0.55 + (r() - 0.5) * 380, a = r() * Math.PI;
      const yy = lerp(-200, y, fall), aa = a + (1 - fall) * 3;
      g.save(); g.translate(x, yy); g.rotate(aa); g.fillStyle = i % 7 === 0 ? C.redHi : C.goldHi;
      g.fillRect(-170, -3, 340, 6); g.restore();
    }
    for (let k = 0; k < 5; k++) {                          // incense smoke from a censer
      g.strokeStyle = `rgba(220,210,200,${0.12 + k * 0.02})`; g.lineWidth = 6 - k;
      g.beginPath();
      for (let s = 0; s < 60; s++) { const yy = 900 - s * 14, xx = 1300 + Math.sin(s * 0.18 + u * 0.9 + k) * (10 + s * 1.2) + noise1(s * 0.1 + u * 0.2, k) * 30; s ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }
      g.stroke();
    }
    g.fillStyle = '#3a3a24'; g.beginPath(); g.ellipse(1300, 930, 70, 26, 0, 0, TAU); g.fill();
    g.strokeStyle = C.gold; g.lineWidth = 2; g.stroke();
    return;
  }
  skyFor(g, 'night'); starField(g, t, 0.7, u * 2);
  for (let k = 0; k < 9; k++) {                            // the nine peaks of Jiuyi
    g.fillStyle = mix('#1c2a44', '#0a0e1a', k / 8);
    const cx = 120 + k * 210, h = 300 + (k * 97 % 200);
    g.beginPath(); g.moveTo(cx - 260, H); g.quadraticCurveTo(cx - 40, H - h * 1.1, cx, H - h); g.quadraticCurveTo(cx + 40, H - h * 1.1, cx + 260, H); g.fill();
  }
  const pillar = g.createLinearGradient(W * 0.4 - 160, 0, W * 0.4 + 160, 0);   // 皇剡剡其扬灵: a column of light
  pillar.addColorStop(0, 'rgba(255,220,150,0)'); pillar.addColorStop(0.5, `rgba(255,225,160,${0.25 + 0.1 * Math.sin(u * 2)})`); pillar.addColorStop(1, 'rgba(255,220,150,0)');
  g.fillStyle = pillar; g.fillRect(W * 0.4 - 160, 0, 320, H);
  const r = rng(29);
  for (let i = 0; i < 260; i++) {                          // the hundred spirits descending
    const sp = 30 + r() * 60, ph = r() * 40, x0 = r() * W;
    const y = ((u + ph) * sp) % (H + 200) - 100, x = x0 + Math.sin((u + ph) * 0.6) * 60 + (W * 0.4 - x0) * smooth(0, H, y) * 0.4;
    const a = 0.4 + 0.4 * Math.sin(u * 3 + i), rad = 3 + (i % 4) * 2;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad * 4); gr.addColorStop(0, `rgba(255,236,190,${a})`); gr.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad * 4, 0, TAU); g.fill();
  }
  g.save(); g.translate(W * 0.4, 1010);                     // the shaman, sleeves raised
  const sw = Math.sin(u * 1.4) * 20;
  g.fillStyle = '#0a0404';
  g.beginPath(); g.moveTo(-60, 0); g.bezierCurveTo(-50, -150, -30, -260, 0, -300); g.bezierCurveTo(30, -260, 50, -150, 60, 0); g.fill();
  g.beginPath(); g.arc(0, -320, 22, 0, TAU); g.fill();
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -270); g.bezierCurveTo(s * 80, -330, s * (160 + sw), -420, s * (220 + sw), -380); g.bezierCurveTo(s * (170 + sw), -330, s * 90, -280, s * 20, -220); g.fill(); }
  g.restore();
};
TONE.divine = () => 'dark';

// ------------------------------------------------------------------ the old home, seen from the shining height
const HOME_FIELDS = (() => {
  const c = canvas(W, 700), g = c.getContext('2d'), r = rng(55);
  g.fillStyle = '#6f8a52'; g.fillRect(0, 0, W, 700);
  for (let i = 0; i < 900; i++) {                          // a patchwork of fields
    const x = r() * W, y = r() * 700, w = 40 + r() * 120, h = (12 + r() * 30) * (0.4 + y / 700);
    g.fillStyle = ['#7e9a5a', '#a8a65a', '#c8b46a', '#5e7a48', '#8aa86a'][Math.floor(r() * 5)];
    g.globalAlpha = 0.6; g.fillRect(x, y, w, h);
  }
  g.globalAlpha = 1;
  g.strokeStyle = 'rgba(220,230,235,0.9)'; g.lineWidth = 26; g.lineCap = 'round';   // the river
  g.beginPath(); for (let y = -20; y <= 720; y += 20) { const x = W * 0.55 + Math.sin(y * 0.008) * 260 + Math.sin(y * 0.02) * 60; y === -20 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
  for (let i = 0; i < 60; i++) {                           // villages
    const x = r() * W, y = r() * 700, s = 0.6 + y / 700;
    g.fillStyle = '#3a2a20'; g.beginPath(); g.moveTo(x - 10 * s, y); g.lineTo(x, y - 8 * s); g.lineTo(x + 10 * s, y); g.fill();
    g.fillStyle = '#e8dcc0'; g.fillRect(x - 7 * s, y, 14 * s, 6 * s);
  }
  return c;
})();
PAINT.home = (g, u, P, t) => {
  const sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#fff6dc'); sky.addColorStop(0.3, '#f0c47a'); sky.addColorStop(0.5, '#e2a066'); sky.addColorStop(1, '#e2a066');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  g.save(); g.globalCompositeOperation = 'lighter';                    // 赫戏: the blaze of light above
  for (let k = 0; k < 30; k++) { const a = Math.PI * (0.05 + k / 30 * 0.9); g.strokeStyle = 'rgba(255,240,200,0.06)'; g.lineWidth = 40; g.beginPath(); g.moveTo(W * 0.5, -100); g.lineTo(W * 0.5 + Math.cos(a) * 2200, -100 + Math.sin(a) * 2200); g.stroke(); }
  g.restore();
  const tilt = smooth(0, 12, u);
  g.save(); g.translate(0, 470 - tilt * 60);
  g.drawImage(HOME_FIELDS, -u * 4, 0, W + 60, 700);
  g.restore();
  const ft = 470 - tilt * 60;                                          // the horizon melts into haze
  const haze = g.createLinearGradient(0, ft - 140, 0, ft + 280);
  haze.addColorStop(0, 'rgba(234,180,114,0)'); haze.addColorStop(0.33, 'rgba(234,180,114,1)'); haze.addColorStop(1, 'rgba(240,214,170,0)');
  g.fillStyle = haze; g.fillRect(0, ft - 140, W, 420);
  softClouds(g, u, 91, 7, 700, 1050, 'rgba(255,248,235,0.85)', 20, 520);
  const look = smooth(1.5, 4.5, u);                                    // horses turn their heads back; the driver bows
  for (let k = 0; k < 3; k++) drawHorse(g, 1200 + k * 120, 1010 - (k % 2) * 10, 1.25, 0.6 + k * 0.4, '#20140c', C.goldHi, look * (0.8 + k * 0.1));
  drawChariot(g, 1000, 1010, 1.25, 0, '#20140c', C.goldHi, 1);
  softClouds(g, u, 92, 4, 1000, 1080, 'rgba(255,248,235,0.9)', 10, 400);
};
TONE.home = () => 'silk';

// ------------------------------------------------------------------ the water: where Peng Xian went
PAINT.water = (g, u, P, t) => {
  const shallow = P.shallow ? 1 : 0, sink = shallow ? 0 : smooth(0, 30, u);
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, mix('#4f8a86', '#1e3c44', sink)); gr.addColorStop(0.45, mix('#1e4a50', '#0c1e24', sink)); gr.addColorStop(1, mix('#071418', '#020608', sink));
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 9; k++) {                                         // shafts of light from the surface
    const x = 200 + k * 200 + Math.sin(u * 0.3 + k) * 60, w = 60 + (k % 3) * 40;
    const lg = g.createLinearGradient(0, 0, 0, H); lg.addColorStop(0, `rgba(190,230,220,${0.14 * (1 - sink * 0.7)})`); lg.addColorStop(1, 'rgba(190,230,220,0)');
    g.fillStyle = lg; g.beginPath(); g.moveTo(x - w / 2, 0); g.lineTo(x + w / 2, 0); g.lineTo(x + w * 2 + 200, H); g.lineTo(x + w + 160, H); g.closePath(); g.fill();
  }
  g.strokeStyle = `rgba(210,240,230,${0.25 * (1 - sink)})`; g.lineWidth = 2;   // the bright net of the surface
  for (let k = 0; k < 30; k++) {
    g.beginPath(); for (let x = 0; x <= W; x += 30) { const y = 20 + k * 6 + Math.sin(x * 0.01 + u + k) * 8 + Math.sin(x * 0.03 - u * 1.3) * 3; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  }
  g.restore();
  const r = rng(61);
  for (let i = 0; i < 160; i++) {                                       // motes drifting in the water
    const x = (r() * W + Math.sin(u * 0.2 + i) * 30), y = (r() * H + u * (4 + r() * 6)) % H;
    g.fillStyle = `rgba(200,230,220,${0.15 + 0.2 * r()})`; g.beginPath(); g.arc(x, y, 1 + r() * 1.6, 0, TAU); g.fill();
  }
  for (let i = 0; i < 9; i++) {                                         // orchid petals sinking
    const x = 300 + i * 150 + Math.sin(u * 0.5 + i) * 50, y = ((u * (18 + i * 2) + i * 140) % (H + 100)) - 50;
    g.save(); g.translate(x, y); g.rotate(u * 0.4 + i); g.fillStyle = i % 3 ? 'rgba(236,236,214,0.75)' : 'rgba(150,180,130,0.7)';
    g.beginPath(); g.ellipse(0, 0, 6, 18, 0, 0, TAU); g.fill(); g.restore();
  }
};
TONE.water = () => 'dark';

// ------------------------------------------------------------------ the map of the Warring States
const GEO = {
  yangtze: [[104.6, 28.8], [105.4, 28.9], [106.6, 29.6], [107.4, 29.9], [108.4, 30.8], [109.5, 31.0], [110.4, 31.0], [111.3, 30.7], [112.2, 30.3], [112.9, 29.8], [113.2, 29.5], [113.8, 29.9], [114.3, 30.6], [115.0, 30.2], [116.0, 29.7], [117.0, 30.5], [117.8, 31.0], [118.4, 31.4], [118.8, 32.1], [119.4, 32.2], [120.3, 31.9], [121.0, 31.8], [121.8, 31.4]],
  han: [[106.7, 33.0], [107.5, 33.1], [108.5, 32.8], [109.0, 32.7], [110.0, 32.6], [111.0, 32.6], [111.5, 32.5], [112.1, 32.0], [112.4, 31.6], [112.6, 31.2], [113.0, 30.8], [113.6, 30.6], [114.3, 30.6]],
  xiang: [[111.0, 25.7], [111.6, 26.4], [112.2, 26.8], [112.6, 26.9], [113.0, 27.6], [113.1, 27.8], [112.95, 28.2], [112.9, 28.7], [112.95, 29.1], [113.1, 29.4]],
  yuan: [[108.0, 26.5], [108.8, 26.9], [109.6, 27.2], [110.0, 27.6], [110.3, 28.1], [110.4, 28.45], [111.0, 28.8], [111.7, 29.0], [112.3, 29.0]],
  miluo: [[113.9, 28.75], [113.5, 28.8], [113.2, 28.8], [113.0, 28.85], [112.85, 28.9]],
  yellow: [[103.8, 36.1], [105.0, 37.5], [106.4, 39.3], [107.0, 40.3], [109.0, 40.6], [110.6, 40.2], [111.2, 39.4], [110.5, 38.0], [110.4, 36.5], [110.3, 35.0], [110.4, 34.6], [111.2, 34.8], [112.4, 34.9], [113.6, 34.9], [114.4, 34.9], [115.0, 35.6], [115.6, 36.3], [116.2, 37.3], [116.8, 38.1], [117.4, 38.7], [117.8, 39.0]],
  wei: [[106.0, 34.6], [107.1, 34.4], [108.1, 34.3], [108.7, 34.33], [109.5, 34.5], [110.3, 34.6]],
  huai: [[113.5, 32.5], [114.5, 32.4], [115.5, 32.5], [116.5, 32.7], [117.4, 32.9], [118.5, 33.2], [119.5, 33.6], [120.3, 34.0]],
  coast: [[117.8, 39.0], [119.0, 39.3], [119.8, 39.9], [121.0, 40.9], [122.2, 40.5], [121.6, 39.0], [121.2, 38.8], [120.0, 37.9], [118.9, 38.0], [118.5, 37.8], [119.4, 37.2], [120.5, 37.6], [121.5, 37.5], [122.5, 37.0], [121.0, 36.3], [120.2, 36.0], [119.5, 35.3], [119.3, 34.7], [120.3, 34.0], [120.9, 32.6], [121.8, 31.7], [121.9, 30.9], [121.5, 30.2], [122.0, 29.8], [121.6, 28.8], [121.0, 28.0], [120.6, 27.0], [119.8, 26.0], [119.5, 25.4], [118.6, 24.6], [117.5, 23.8]],
};
const CITIES = { 郢: [112.2, 30.4], 咸阳: [108.7, 34.35], 临淄: [118.3, 36.85], 武关: [110.9, 33.6], 汨罗: [113.05, 28.82], 长沙: [112.95, 28.2], 洛阳: [112.45, 34.62] };
const STATES = { 楚: [[112.0, 30.5], [113.6, 29.0], [115.0, 31.0], [116.6, 31.6], [118.6, 31.6], [111.4, 28.0], [113.0, 27.0], [110.6, 30.0], [119.6, 30.4], [116.0, 33.0], [114.0, 32.6]], 秦: [[108.5, 34.3], [106.6, 33.0], [104.6, 30.6], [106.2, 30.0], [107.2, 36.0], [109.6, 35.0]], 齐: [[118.0, 36.3], [119.6, 36.8], [117.0, 36.2], [116.8, 37.4]] };
const MAP_FOCUS = {
  chu: { c: [113.0, 31.0], k: [92, 104] }, qin: { c: [112.6, 33.4], k: [82, 88] }, shangyu: { c: [110.6, 33.0], k: [150, 175] },
  wuguan: { c: [110.6, 32.4], k: [128, 140] }, ying: { c: [112.4, 29.9], k: [150, 168] }, end: { c: [113.0, 32.5], k: [78, 84] },
};
PAINT.map = (g, u, P, t) => {
  g.drawImage(SILK, 0, 0);
  const F = MAP_FOCUS[P.focus] || MAP_FOCUS.chu, k = lerp(F.k[0], F.k[1], smooth(0, 14, u));
  const X = lon => W * 0.45 + (lon - F.c[0]) * k, Y = lat => H * 0.5 - (lat - F.c[1]) * k * 1.18;
  const line = pts => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); };
  g.save();                                                            // the sea
  line(GEO.coast); g.lineTo(X(130), Y(23)); g.lineTo(X(130), Y(42)); g.closePath();
  g.fillStyle = 'rgba(70,110,130,0.25)'; g.fill(); g.strokeStyle = 'rgba(40,60,70,0.5)'; g.lineWidth = 2; line(GEO.coast); g.stroke();
  const wash = (name, col, a) => {
    for (const p of STATES[name]) { const rr = 1.7 * k, gr = g.createRadialGradient(X(p[0]), Y(p[1]), 0, X(p[0]), Y(p[1]), rr); gr.addColorStop(0, rgba(col, a)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.fillRect(X(p[0]) - rr, Y(p[1]) - rr, rr * 2, rr * 2); }
  };
  const fall = P.focus === 'end' ? smooth(1, 8, u) : 0;
  wash('楚', C.red, 0.3 * (1 - fall * 0.8));
  wash('秦', '#1b130d', 0.28 + fall * 0.2);
  if (fall) for (const p of STATES['楚']) { const rr = 1.8 * k * fall, gr = g.createRadialGradient(X(p[0]), Y(p[1]), 0, X(p[0]), Y(p[1]), rr); gr.addColorStop(0, rgba('#1b130d', 0.3)); gr.addColorStop(1, rgba('#1b130d', 0)); g.fillStyle = gr; g.fillRect(X(p[0]) - rr, Y(p[1]) - rr, rr * 2, rr * 2); }
  wash('齐', C.ochre, 0.3);
  g.strokeStyle = 'rgba(50,80,100,0.75)'; g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [name, w] of [['yangtze', 4], ['yellow', 4], ['han', 2.4], ['xiang', 2.4], ['yuan', 2.4], ['wei', 2.2], ['huai', 2.4], ['miluo', 1.8]]) { g.lineWidth = w * Math.sqrt(k / 90); line(GEO[name]); g.stroke(); }
  g.fillStyle = 'rgba(90,140,160,0.35)'; g.beginPath(); g.ellipse(X(112.6), Y(29.15), 0.55 * k, 0.35 * k * 1.18, 0, 0, TAU); g.fill();   // Dongting
  g.restore();
  const label = (txt, lon, lat, size, col, a = 1) => { g.save(); g.globalAlpha = a; g.font = `500 ${size}px ${KAI}`; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, X(lon), Y(lat)); g.restore(); };
  label('楚', 114.4, 29.6, 120, rgba(C.redDeep, 0.85 * (1 - fall * 0.6)));
  label('秦', 107.0, 33.4, 120, rgba(C.ink, 0.85));
  label('齐', 118.6, 36.0, 96, rgba('#7a4a18', 0.85));
  for (const [s, lon, lat] of [['韩', 113.3, 34.2], ['魏', 114.8, 35.3], ['赵', 114.0, 37.3], ['燕', 116.5, 39.4]]) label(s, lon, lat, 56, 'rgba(60,46,34,0.55)');
  for (const [r, lon, lat] of [['长江', 116.4, 29.95], ['汉水', 110.4, 32.85], ['湘水', 112.25, 27.3], ['沅水', 109.3, 27.55], ['黄河', 115.6, 35.6], ['渭水', 107.6, 34.6]]) label(r, lon, lat, 28, 'rgba(40,70,90,0.85)');
  const city = (name, dx = 0, dy = -0.32, a = 1, hot = false) => {
    const [lon, lat] = CITIES[name]; g.save(); g.globalAlpha = a;
    g.fillStyle = hot ? C.redHi : C.ink; g.beginPath(); g.arc(X(lon), Y(lat), hot ? 9 : 6, 0, TAU); g.fill();
    if (hot) { g.strokeStyle = C.redHi; g.lineWidth = 2; g.beginPath(); g.arc(X(lon), Y(lat), 14 + 8 * Math.sin(u * 3), 0, TAU); g.stroke(); }
    g.restore(); label(name, lon + dx, lat + dy, 34, C.ink, a);
  };
  city('郢', 0, 0.34); city('咸阳'); city('临淄');
  const path = (pts, prog, col) => {                                  // a route drawn as it is told
    const segs = pts.length - 1, upto = prog * segs;
    g.strokeStyle = col; g.lineWidth = 5; g.setLineDash([18, 12]); g.beginPath(); g.moveTo(X(pts[0][0]), Y(pts[0][1]));
    for (let i = 1; i <= segs; i++) { const f = clamp(upto - (i - 1), 0, 1); if (f <= 0) break; g.lineTo(X(lerp(pts[i - 1][0], pts[i][0], f)), Y(lerp(pts[i - 1][1], pts[i][1], f))); }
    g.stroke(); g.setLineDash([]);
  };
  if (P.focus === 'qin') {
    path([CITIES['郢'], [114.5, 33.5], CITIES['临淄']], smooth(4, 8, u), rgba(C.gold, 0.9));
    path([CITIES['咸阳'], [110.8, 33.2], [111.8, 31.3]], smooth(1, 4, u), rgba(C.ink, 0.8));
  } else if (P.focus === 'shangyu') {
    const a = smooth(1, 3, u), b = smooth(9, 11, u);
    g.save(); g.globalAlpha = a; g.fillStyle = rgba(C.red, 0.22); g.beginPath(); g.ellipse(X(110.8), Y(33.4), 1.3 * k, 0.6 * k * 1.18, -0.3, 0, TAU); g.fill(); g.restore();
    label('商於', 110.8, 33.4, 46, C.redDeep, a);
    label('六百里', 112.6, 34.3, 64, C.ink, a * (1 - b));
    label('六里', 112.6, 34.3, 64, C.redDeep, b);
    city('武关', 0.35, -0.2, 0.8);
  } else if (P.focus === 'wuguan') {
    city('武关', 0.35, -0.2, 1, u > 5);
    path([CITIES['郢'], [111.6, 32.4], CITIES['武关']], smooth(2, 6, u), rgba(C.redDeep, 0.85));
    path([CITIES['武关'], [109.9, 34.0], CITIES['咸阳']], smooth(8, 11, u), rgba(C.ink, 0.85));
  } else if (P.focus === 'ying') {
    path([CITIES['咸阳'], [109.8, 32.2], [111.6, 30.8], CITIES['郢']], smooth(0.5, 4, u), rgba(C.ink, 0.9));
    if (u > 4) {                                                       // Ying burns
      const r = rng(2); for (let i = 0; i < 30; i++) { const [lon, lat] = CITIES['郢']; const x = X(lon) + (r() - 0.5) * 60, y = Y(lat) - ((u * 40 + r() * 80) % 80); g.fillStyle = `rgba(220,${80 + r() * 80},40,${0.6})`; g.beginPath(); g.arc(x, y, 4 + r() * 6, 0, TAU); g.fill(); }
    }
    city('汨罗', 0.5, 0, smooth(6, 8, u), u > 8); city('长沙', 0.45, -0.05, smooth(6, 8, u) * 0.7);
  } else if (P.focus === 'end') {
    label('前 二二三', 113.0, 31.0, 54, rgba(C.ink, 0.85), smooth(2, 4, u));
  }
};
TONE.map = () => 'silk';

// ------------------------------------------------------------------ a picture, with its label
PAINT.art = (g, u, P, t, seg) => {
  const p = clamp(u / Math.max(1, seg.dur), 0, 1), e = ease(p);
  const [x0, y0, z0] = P.from || [0.5, 0.5, 1], [x1, y1, z1] = P.to || P.from || [0.5, 0.5, 1];
  drawArt(g, P.art, lerp(x0, x1, e), lerp(y0, y1, e), lerp(z0, z1, e), Math.max(z0, z1));
  const a = ART[P.art];
  g.save();
  const lg = g.createLinearGradient(0, 0, 0, 150); lg.addColorStop(0, 'rgba(0,0,0,0.5)'); lg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = lg; g.fillRect(0, 0, W, 150);
  g.globalAlpha = smooth(0.6, 1.6, u) * 0.92; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.shadowColor = 'rgba(0,0,0,0.8)'; g.shadowBlur = 8;
  g.font = `500 30px ${KAI}`; g.fillStyle = C.cream; g.fillText(a.label, 64, 70);
  g.font = `500 21px ${SERIF}`; g.fillStyle = 'rgba(239,225,194,0.8)'; g.fillText(`${a.where}　${a.credit}`, 64, 104);
  g.restore();
};
TONE.art = () => 'dark';
