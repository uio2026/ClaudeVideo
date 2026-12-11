// Shared drawing kit: a dark ink desk, cream exam paper, one colour per skill.
(function () {
  const W = 1920, H = 1080;
  const SANS = '"Segoe UI","Helvetica Neue",Arial,"Microsoft YaHei","PingFang SC",sans-serif';
  const SERIF = 'Georgia,"Times New Roman","Microsoft YaHei",serif';
  const C = {
    bg: '#0d1520', ink: '#f4efe6', muted: '#a7b2c2', faint: '#5d6b80',
    paper: '#f6f0e3', paper2: '#e9dfc9', pink: '#1d2533', pmuted: '#6f7686', rule: '#d8ccb2',
    L: '#2fb9a8', R: '#f2b33d', Wr: '#f0654f', S: '#a48cf5', blue: '#5aa9ff', green: '#43c383', red: '#e5534b',
  };
  const SKILL = { L: { c: C.L, en: 'Listening', zh: '听力', icon: 'headphones' }, R: { c: C.R, en: 'Reading', zh: '阅读', icon: 'book' },
    W: { c: C.Wr, en: 'Writing', zh: '写作', icon: 'pen' }, S: { c: C.S, en: 'Speaking', zh: '口语', icon: 'speech' } };

  const K = { X: null };
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = v => { v = clamp(v); return 1 - Math.pow(1 - v, 3); };
  const easeIO = v => { v = clamp(v); return v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
  const back = v => { v = clamp(v); const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(v - 1, 3) + c1 * Math.pow(v - 1, 2); };
  const mix = (a, b, p) => a + (b - a) * p;
  const hexA = (hex, a) => hex + Math.round(clamp(a) * 255).toString(16).padStart(2, '0');

  function font(size, weight = 600, family = SANS) { K.X.font = `${weight} ${size}px ${family}`; }
  function txt(s, x, y, o = {}) {
    const X = K.X; X.save();
    if (o.alpha !== undefined) X.globalAlpha *= o.alpha;
    font(o.size || 28, o.weight || 600, o.family === 'serif' ? SERIF : SANS);
    X.fillStyle = o.color || C.ink; X.textAlign = o.align || 'left'; X.textBaseline = o.base || 'middle';
    if (o.spacing) X.letterSpacing = o.spacing + 'px';
    if (o.max) X.fillText(String(s), x, y, o.max); else X.fillText(String(s), x, y);
    X.restore();
  }
  function measure(s, size, weight = 600, family) { font(size, weight, family === 'serif' ? SERIF : SANS); return K.X.measureText(s).width; }
  function wrap(s, x, y, maxW, lh, o = {}) {
    font(o.size || 26, o.weight || 500, o.family === 'serif' ? SERIF : SANS);
    const words = String(s).split(' '); const lines = []; let cur = '';
    for (const w of words) { const test = cur ? cur + ' ' + w : w; if (K.X.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test; }
    if (cur) lines.push(cur);
    lines.forEach((l, i) => txt(l, x, y + i * lh, o));
    return lines.length;
  }
  function rr(x, y, w, h, r, fill, stroke, lw = 2) {
    const X = K.X; X.beginPath(); X.roundRect(x, y, w, h, r);
    if (fill) { X.fillStyle = fill; X.fill(); }
    if (stroke) { X.strokeStyle = stroke; X.lineWidth = lw; X.stroke(); }
  }
  function paper(x, y, w, h, o = {}) {
    const X = K.X; X.save();
    X.shadowColor = 'rgba(0,0,0,.42)'; X.shadowBlur = o.blur ?? 34; X.shadowOffsetY = o.lift ?? 14;
    rr(x, y, w, h, o.r ?? 14, o.fill || C.paper);
    X.restore();
    if (o.edge) rr(x, y, 8, h, [o.r ?? 14, 0, 0, o.r ?? 14], o.edge);
  }
  function line(x1, y1, x2, y2, color, w = 2, dash) {
    const X = K.X; X.save(); X.beginPath(); X.moveTo(x1, y1); X.lineTo(x2, y2);
    X.strokeStyle = color; X.lineWidth = w; X.lineCap = 'round'; if (dash) X.setLineDash(dash); X.stroke(); X.restore();
  }
  function circle(x, y, r, fill, stroke, lw = 2) {
    const X = K.X; X.beginPath(); X.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
    if (fill) { X.fillStyle = fill; X.fill(); } if (stroke) { X.strokeStyle = stroke; X.lineWidth = lw; X.stroke(); }
  }
  function arc(x, y, r, a0, a1, color, w) {
    const X = K.X; X.save(); X.beginPath(); X.arc(x, y, r, a0, a1); X.strokeStyle = color; X.lineWidth = w; X.lineCap = 'round'; X.stroke(); X.restore();
  }
  function alpha(a, fn) { const X = K.X; X.save(); X.globalAlpha *= clamp(a); if (a > 0.001) fn(); X.restore(); }
  function at(x, y, s, rot, fn) { const X = K.X; X.save(); X.translate(x, y); if (rot) X.rotate(rot); if (s !== 1) X.scale(s, s); fn(); X.restore(); }
  // Appear: fade + rise. a in 0..1
  function rise(a, fn, dy = 26) { if (a <= 0.001) return; alpha(a, () => { K.X.save(); K.X.translate(0, (1 - a) * dy); fn(); K.X.restore(); }); }
  function pop(a, x, y, fn) { if (a <= 0.001) return; alpha(Math.min(1, a * 1.6), () => at(x, y, .6 + .4 * back(a), 0, fn)); }

  function chip(label, x, y, color, o = {}) {
    const size = o.size || 22; const w = measure(label, size, 700) + size * 1.4; const h = size * 1.9;
    const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
    rr(x0, y - h / 2, w, h, h / 2, o.solid ? color : hexA(color, .16), o.solid ? null : hexA(color, .8), 2);
    txt(label, x0 + w / 2, y + 1, { size, weight: 700, color: o.solid ? (o.textColor || '#0d1520') : (o.textColor || color), align: 'center' });
    return w;
  }
  function stamp(label, x, y, color, rot = -.08, s = 1, a = 1) {
    if (a <= 0) return;
    alpha(Math.min(1, a * 2), () => at(x, y, s * (1.6 - .6 * ease(a)), rot, () => {
      const w = measure(label, 34, 800) + 50;
      rr(-w / 2, -32, w, 64, 10, hexA(color, .12), color, 4);
      txt(label, 0, 2, { size: 34, weight: 800, color, align: 'center', spacing: 2 });
    }));
  }
  function check(x, y, s, color, p = 1, w = 6) {
    const X = K.X; if (p <= 0) return; X.save(); X.beginPath();
    const pts = [[-.5, 0], [-.15, .35], [.55, -.4]]; const L1 = .5, L2 = 1.06, total = L1 + L2, d = p * total;
    X.moveTo(x + pts[0][0] * s, y + pts[0][1] * s);
    if (d <= L1) { const q = d / L1; X.lineTo(x + mix(pts[0][0], pts[1][0], q) * s, y + mix(pts[0][1], pts[1][1], q) * s); }
    else { X.lineTo(x + pts[1][0] * s, y + pts[1][1] * s); const q = (d - L1) / L2; X.lineTo(x + mix(pts[1][0], pts[2][0], q) * s, y + mix(pts[1][1], pts[2][1], q) * s); }
    X.strokeStyle = color; X.lineWidth = w; X.lineCap = 'round'; X.lineJoin = 'round'; X.stroke(); X.restore();
  }
  function cross(x, y, s, color, p = 1, w = 6) {
    if (p <= 0) return; const a = clamp(p * 2), b = clamp(p * 2 - 1);
    line(x - s / 2, y - s / 2, x - s / 2 + s * a, y - s / 2 + s * a, color, w);
    if (b > 0) line(x + s / 2, y - s / 2, x + s / 2 - s * b, y - s / 2 + s * b, color, w);
  }
  function strike(x1, x2, y, color, p, w = 5) { if (p > 0) line(x1, y, mix(x1, x2, clamp(p)), y, color, w); }
  function highlight(x, y, w, h, color, p) { if (p > 0) rr(x, y, w * clamp(p), h, 4, hexA(color, .45)); }

  // Simple line icons, drawn centred at (x, y) in a box of size s.
  function icon(name, x, y, s, color, lw) {
    const X = K.X; X.save(); X.translate(x, y); X.scale(s / 100, s / 100);
    X.strokeStyle = color; X.fillStyle = color; X.lineWidth = lw || 7; X.lineCap = 'round'; X.lineJoin = 'round';
    const P = () => X.beginPath(), St = () => X.stroke(), F = () => X.fill();
    switch (name) {
      case 'headphones': P(); X.arc(0, 5, 36, Math.PI, 0); St(); rr(-44, 2, 18, 36, 7, color); rr(26, 2, 18, 36, 7, color); break;
      case 'book': P(); X.moveTo(0, -26); X.quadraticCurveTo(-22, -36, -44, -30); X.lineTo(-44, 32); X.quadraticCurveTo(-22, 26, 0, 36); X.quadraticCurveTo(22, 26, 44, 32); X.lineTo(44, -30); X.quadraticCurveTo(22, -36, 0, -26); X.lineTo(0, 36); St(); break;
      case 'pen': X.rotate(.7); rr(-9, -44, 18, 70, 4, null, color, X.lineWidth); P(); X.moveTo(-9, 26); X.lineTo(0, 44); X.lineTo(9, 26); St(); P(); X.moveTo(-9, -30); X.lineTo(9, -30); St(); break;
      case 'speech': P(); X.roundRect(-44, -36, 88, 58, 18); St(); P(); X.moveTo(-18, 22); X.lineTo(-28, 40); X.lineTo(2, 22); St(); circle(-18, -7, 5, color); circle(0, -7, 5, color); circle(18, -7, 5, color); break;
      case 'clock': P(); X.arc(0, 0, 40, 0, Math.PI * 2); St(); P(); X.moveTo(0, -24); X.lineTo(0, 0); X.lineTo(17, 12); St(); break;
      case 'cap': P(); X.moveTo(-48, -6); X.lineTo(0, -28); X.lineTo(48, -6); X.lineTo(0, 16); X.closePath(); St(); P(); X.moveTo(-28, 4); X.lineTo(-28, 26); X.quadraticCurveTo(0, 42, 28, 26); X.lineTo(28, 4); St(); P(); X.moveTo(42, -3); X.lineTo(42, 24); St(); break;
      case 'briefcase': P(); X.roundRect(-44, -20, 88, 58, 8); St(); P(); X.roundRect(-16, -36, 32, 16, 5); St(); P(); X.moveTo(-44, 4); X.lineTo(44, 4); St(); break;
      case 'plane': X.rotate(-.5); P(); X.moveTo(-46, 0); X.lineTo(40, 0); X.quadraticCurveTo(52, 0, 40, 6); X.lineTo(-46, 6); St(); P(); X.moveTo(-4, 2); X.lineTo(-22, -34); X.lineTo(-10, -34); X.lineTo(18, 2); St(); P(); X.moveTo(-4, 5); X.lineTo(-22, 38); X.lineTo(-10, 38); X.lineTo(18, 5); St(); P(); X.moveTo(-40, 2); X.lineTo(-48, -16); St(); break;
      case 'globe': P(); X.arc(0, 0, 40, 0, Math.PI * 2); St(); P(); X.ellipse(0, 0, 17, 40, 0, 0, Math.PI * 2); St(); P(); X.moveTo(-40, 0); X.lineTo(40, 0); St(); P(); X.moveTo(-34, -20); X.lineTo(34, -20); X.moveTo(-34, 20); X.lineTo(34, 20); St(); break;
      case 'building': P(); X.moveTo(-46, -12); X.lineTo(0, -40); X.lineTo(46, -12); X.closePath(); St(); for (const cx of [-30, -10, 10, 30]) { P(); X.moveTo(cx, -6); X.lineTo(cx, 26); St(); } P(); X.moveTo(-48, 36); X.lineTo(48, 36); St(); break;
      case 'id': P(); X.roundRect(-46, -30, 92, 60, 8); St(); circle(-22, -6, 10, null, color, X.lineWidth); P(); X.moveTo(-36, 18); X.quadraticCurveTo(-22, 2, -8, 18); St(); P(); X.moveTo(6, -10); X.lineTo(34, -10); X.moveTo(6, 6); X.lineTo(28, 6); St(); break;
      case 'phone': P(); X.roundRect(-22, -42, 44, 84, 9); St(); circle(0, 30, 4, color); break;
      case 'bag': P(); X.roundRect(-38, -16, 76, 54, 10); St(); P(); X.moveTo(-16, -16); X.lineTo(-16, -28); X.quadraticCurveTo(0, -40, 16, -28); X.lineTo(16, -16); St(); break;
      case 'mic': P(); X.roundRect(-14, -42, 28, 52, 14); St(); P(); X.arc(0, -4, 26, .15, Math.PI - .15); St(); P(); X.moveTo(0, 22); X.lineTo(0, 40); X.moveTo(-16, 40); X.lineTo(16, 40); St(); break;
      case 'target': for (const r of [40, 26, 12]) { P(); X.arc(0, 0, r, 0, Math.PI * 2); St(); } break;
      case 'monitor': P(); X.roundRect(-46, -36, 92, 60, 6); St(); P(); X.moveTo(-16, 40); X.lineTo(16, 40); X.moveTo(0, 24); X.lineTo(0, 40); St(); break;
      case 'calendar': P(); X.roundRect(-40, -30, 80, 70, 8); St(); P(); X.moveTo(-40, -10); X.lineTo(40, -10); X.moveTo(-20, -40); X.lineTo(-20, -22); X.moveTo(20, -40); X.lineTo(20, -22); St(); break;
      case 'podcast': P(); X.arc(0, -4, 12, 0, Math.PI * 2); St(); P(); X.arc(0, -4, 28, -2.6, -.54); St(); P(); X.arc(0, -4, 42, -2.5, -.64); St(); P(); X.moveTo(0, 8); X.lineTo(0, 40); St(); break;
      case 'news': P(); X.roundRect(-42, -34, 84, 68, 6); St(); P(); X.moveTo(-30, -18); X.lineTo(30, -18); X.moveTo(-30, 0); X.lineTo(4, 0); X.moveTo(-30, 16); X.lineTo(4, 16); St(); P(); X.roundRect(14, -4, 16, 24, 2); St(); break;
      case 'ear': P(); X.moveTo(-18, -6); X.bezierCurveTo(-18, -44, 30, -44, 28, -8); X.bezierCurveTo(26, 12, 6, 14, 6, 30); X.bezierCurveTo(6, 44, -16, 44, -18, 30); St(); break;
      case 'flag': P(); X.moveTo(-28, 42); X.lineTo(-28, -40); St(); P(); X.moveTo(-28, -38); X.lineTo(34, -24); X.lineTo(-28, -6); X.closePath(); F(); break;
    }
    X.restore();
  }

  window.K = Object.assign(K, { W, H, C, SKILL, SANS, SERIF, clamp, ease, easeIO, back, mix, hexA, font, txt, measure, wrap, rr, paper, line, circle, arc,
    alpha, at, rise, pop, chip, stamp, check, cross, strike, highlight, icon });
})();
