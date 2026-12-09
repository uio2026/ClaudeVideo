const canvas = document.getElementById('frame');
const ctx = canvas.getContext('2d');
const W = 1920, H = 1080, TL = window.TIMELINE;
const C = {
  ink: '#f7f3ed', muted: '#b8c7d9', dim: '#7e91aa', dark: '#07101d',
  teal: '#52ead4', blue: '#79baff', violet: '#c5a0ff',
  coral: '#ff8b75', gold: '#ffd16e', lime: '#b3ee82', pink: '#ff79bd'
};
const robot = new Image(), city = new Image(), rooftop = new Image();
const art = [robot, city, rooftop];
let remainingImages = art.length, finished = false;
function imageFinished() {
  remainingImages--;
  if (remainingImages <= 0 && !finished) {
    finished = true;
    window.READY = true;
    window.renderFrame(0);
  }
}
window.READY = false;
robot.onload = imageFinished; robot.onerror = imageFinished;
city.onload = imageFinished; city.onerror = imageFinished;
rooftop.onload = imageFinished; rooftop.onerror = imageFinished;
robot.src = '../assets/paper-robot-dawn.png';
city.src = '../assets/paper-robot-city.png';
rooftop.src = '../assets/paper-robot-rooftop.png';
const scenes = TL.scenes;

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
function rr(x, y, w, h, r, fill, stroke = null, lw = 1) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); }
}
function ln(x1, y1, x2, y2, color = C.teal, width = 3, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke(); ctx.restore();
}
function circle(x, y, r, fill, stroke = null, lw = 1) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function text(s, x, y, size = 28, color = C.ink, weight = 600, align = 'left', font = 'Inter, Segoe UI, Arial, sans-serif') {
  ctx.font = weight + ' ' + size + 'px ' + font; ctx.fillStyle = color;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(String(s), x, y);
}
function wrap(s, x, y, max, size = 26, color = C.ink, weight = 500, lineH = 1.28, font = 'Inter, Segoe UI, Arial, sans-serif') {
  ctx.font = weight + ' ' + size + 'px ' + font; ctx.fillStyle = color;
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  const words = String(s).split(/\s+/); let row = '', rows = [];
  for (const word of words) {
    const test = row ? row + ' ' + word : word;
    if (ctx.measureText(test).width > max && row) { rows.push(row); row = word; }
    else row = test;
  }
  if (row) rows.push(row);
  rows.forEach((v, i) => ctx.fillText(v, x, y + i * size * lineH));
  return rows.length * size * lineH;
}
function pill(label, x, y, color = C.teal, w = null) {
  ctx.font = '700 18px Inter, Segoe UI, Arial, sans-serif';
  const width = w || ctx.measureText(label).width + 34;
  rr(x, y, width, 40, 20, color + '20', color + '88', 1.3);
  text(label, x + width / 2, y + 20, 17, color, 700, 'center');
  return width;
}
function arrow(x1, y1, x2, y2, color = C.teal, width = 4) {
  ln(x1, y1, x2, y2, color, width);
  const a = Math.atan2(y2 - y1, x2 - x1), n = 14;
  ctx.beginPath(); ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - n * Math.cos(a - .48), y2 - n * Math.sin(a - .48));
  ctx.lineTo(x2 - n * Math.cos(a + .48), y2 - n * Math.sin(a + .48));
  ctx.closePath(); ctx.fillStyle = color; ctx.fill();
}
function photo(x, y, w, h, t, opts = {}) {
  const source = opts.image || robot;
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, opts.radius || 24); ctx.clip();
  if (source.complete && source.naturalWidth > 0) {
    const iw = source.naturalWidth, ih = source.naturalHeight;
    const zoom = (opts.zoom || 1.06) + .025 * Math.sin(t * .28 + (opts.phase || 0));
    const scale = Math.max(w / iw, h / ih) * zoom;
    const sw = w / scale, sh = h / scale;
    const pan = .5 + .055 * Math.sin(t * .21 + (opts.phase || 0));
    const sx = clamp((iw - sw) * pan, 0, iw - sw), sy = clamp((ih - sh) * .5, 0, ih - sh);
    ctx.drawImage(source, sx, sy, sw, sh, x, y, w, h);
  } else {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#193c58'); g.addColorStop(.55, '#bc754b'); g.addColorStop(1, '#10182c');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h); drawRobot(x + w * .7, y + h * .58, Math.min(w, h) * .34, t);
  }
  if (opts.shade !== false) {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#06101d12'); g.addColorStop(.58, '#06101d22'); g.addColorStop(1, '#06101ddd');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
  rr(x, y, w, h, opts.radius || 24, null, '#ffffff55', 1.5);
}
function drawRobot(x, y, s, t) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 5); ctx.rotate(Math.sin(t * 1.4) * .045);
  ctx.shadowColor = '#ffb36a77'; ctx.shadowBlur = 30;
  rr(-s * .26, -s * .42, s * .52, s * .43, s * .1, '#f1dfbd', '#fff4dd', 2);
  ctx.shadowBlur = 0; rr(-s * .34, 0, s * .68, s * .48, s * .12, '#e8d7b7', '#fff0d0', 2);
  circle(-s * .11, -s * .22, s * .045, '#16243a'); circle(s * .11, -s * .22, s * .045, '#16243a');
  rr(-s * .27, s * .08, s * .54, s * .12, s * .06, C.coral);
  rr(-s * .25, s * .43, s * .17, s * .2, s * .06, '#d8c6a7'); rr(s * .08, s * .43, s * .17, s * .2, s * .06, '#d8c6a7');
  ctx.restore();
}
function frameCard(x, y, w, h, t, color, label, mode = 0) {
  rr(x, y, w, h, 18, '#0b1523', '#ffffff35', 1.2);
  const pad = 9, top = 8, ih = h - 48;
  const g = ctx.createLinearGradient(x, y, x + w, y + ih);
  g.addColorStop(0, color + 'bb'); g.addColorStop(.48, mode % 2 ? '#152d45' : '#412c57'); g.addColorStop(1, '#0b1726');
  rr(x + pad, y + top, w - pad * 2, ih, 12, g);
  const mx = x + w * (.25 + .48 * ((mode % 3) / 2)), my = y + 22 + ih * .48;
  if (mode === 0) drawRobot(mx, my, Math.min(w, ih) * .43, t + mode);
  else {
    for (let k = 0; k < 5; k++) {
      const bx = x + 20 + k * (w - 40) / 5, bh = 22 + (k * 17 % Math.max(30, ih - 35));
      rr(bx, y + ih - bh + 4, Math.max(9, (w - 60) / 7), bh, 4, [C.teal, C.gold, C.coral, C.violet, C.blue][(k + mode) % 5] + '99');
    }
  }
  text(label, x + 16, y + h - 18, 14, C.muted, 700);
}
function movingBeam(x, y, w, t, color = C.teal) {
  const p = (t * 180) % w;
  const g = ctx.createLinearGradient(x + p - 120, y, x + p + 90, y);
  g.addColorStop(0, color + '00'); g.addColorStop(.48, color + 'bb'); g.addColorStop(1, color + '00');
  rr(x, y, w, 3, 2, '#ffffff16'); rr(x, y, w, 3, 2, g);
}
function ambient(t) {
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#101b36'); g.addColorStop(.46, '#091321'); g.addColorStop(1, '#180f29');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const glows = [
    [W * (.16 + .04 * Math.sin(t * .17)), H * .26, 420, '#0fbaa9'],
    [W * (.77 + .05 * Math.cos(t * .13)), H * .54, 480, '#a34695'],
    [W * (.5 + .06 * Math.sin(t * .09)), H * .02, 300, '#ee9944']
  ];
  for (const [x, y, r, c] of glows) {
    const g2 = ctx.createRadialGradient(x, y, 10, x, y, r);
    g2.addColorStop(0, c + '25'); g2.addColorStop(1, c + '00');
    ctx.fillStyle = g2; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.globalAlpha = .08; ctx.strokeStyle = '#dceaff'; ctx.lineWidth = 1;
  for (let i = 0; i < 9; i++) {
    const y = 175 + i * 74 + 10 * Math.sin(t * .2 + i);
    ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(490, y + 35, 1250, y - 36, W, y + 12); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
function header(scene, t) {
  rr(48, 30, W - 96, 68, 18, '#07101ddd', '#ffffff1c', 1);
  text('AI VIDEO FIELD GUIDE', 78, 65, 21, C.teal, 800);
  text('PRACTICAL WORKFLOWS · DEC 2026', W - 78, 65, 17, C.muted, 700, 'right');
  rr(62, 118, W - 124, 4, 2, '#ffffff18');
  rr(62, 118, (W - 124) * clamp(t / TL.duration), 4, 2, C.teal);
  if (scene?.chapter) {
    pill(scene.chapter.num, 76, 146, C.gold, 58);
    text(scene.chapter.en.toUpperCase(), 154, 166, 19, C.muted, 700);
  }
}
function subtitle(t, scene) {
  const active = (scene?.lines || []).find(ln => t >= ln.start && t <= ln.end);
  if (!active) return;
  const age = clamp((t - active.start) / .28);
  ctx.save(); ctx.globalAlpha = .94 * ease(age);
  rr(78, 864, W - 156, 174, 22, '#050a13ed', '#ffffff30', 1);
  rr(96, 883, 6, 132, 3, C.teal);
  const enH = wrap(active.en, 128, 886, W - 264, 27, C.ink, 650, 1.22);
  ln(128, 893 + enH + 4, W - 128, 893 + enH + 4, '#ffffff26', 1.2);
  let zhRows = [], row = '';
  ctx.font = '500 25px "Microsoft YaHei", "Noto Sans SC", "PingFang SC", Arial, sans-serif';
  for (const ch of active.zh) {
    if (ctx.measureText(row + ch).width > W - 270 && row) { zhRows.push(row); row = ch; }
    else row += ch;
  }
  if (row) zhRows.push(row);
  zhRows.slice(0, 2).forEach((v, i) => {
    ctx.font = '500 25px "Microsoft YaHei", "Noto Sans SC", "PingFang SC", Arial, sans-serif';
    ctx.fillStyle = C.gold; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(v, 128, 900 + enH + 8 + i * 31);
  });
  ctx.restore();
}
function activeIndex(scene, t) {
  const i = (scene?.lines || []).findIndex(ln => t >= ln.start && t <= ln.end);
  return Math.max(0, i);
}
function labelTitle(kicker, title, x = 126, y = 264, accent = C.teal) {
  text(kicker.toUpperCase(), x, y, 18, accent, 800);
  wrap(title, x, y + 38, 750, 43, C.ink, 750, 1.12);
}
function imageGlow(x, y, w, h, t, color = C.coral, image = robot) {
  photo(x, y, w, h, t, { zoom: 1.08, phase: .7, image });
  const grad = ctx.createLinearGradient(x, y + h * .35, x + w, y + h);
  grad.addColorStop(0, '#06101d00'); grad.addColorStop(1, '#06101d99');
  rr(x, y, w, h, 24, grad);
  circle(x + w * (.18 + .63 * ((.5 + .5 * Math.sin(t * .7)))), y + h * .46, 18, color + 'dd');
  circle(x + w * (.18 + .63 * ((.5 + .5 * Math.sin(t * .7)))), y + h * .46, 34, null, color + '88', 3);
}
function drawIntro(t, sc, i) {
  if (i === 0) {
    photo(80, 222, 1760, 618, t, { zoom: 1.04, phase: 0 });
    const g = ctx.createLinearGradient(90, 220, 1000, 830);
    g.addColorStop(0, '#07101ddd'); g.addColorStop(.62, '#07101d80'); g.addColorStop(1, '#07101d00');
    rr(81, 223, 1758, 617, 24, g);
    text('DIRECT THE', 160, 365, 24, C.gold, 800);
    text('next frame', 154, 448, 80, C.ink, 800);
    text('AI VIDEO TOOLS · A CREATOR’S FIELD GUIDE', 160, 516, 18, C.teal, 800);
    movingBeam(160, 562, 580, t, C.coral);
  } else if (i === 1) {
    imageGlow(1080, 246, 720, 540, t, C.gold, city);
    labelTitle('Our running example', 'One little robot. A whole story to direct.', 150, 300, C.gold);
    const steps = [['WAKE', C.coral], ['TURN', C.teal], ['DISCOVER', C.violet]];
    steps.forEach((v, k) => {
      const x = 165 + k * 268, y = 588 + Math.sin(t * 1.5 + k) * 12;
      rr(x, y, 226, 104, 19, '#10243acc', v[1] + 'aa', 1.5);
      text(v[0], x + 113, y + 52, 20, v[1], 800, 'center');
      if (k < 2) arrow(x + 230, y + 52, x + 257, y + 52, C.gold, 3);
    });
  } else if (i === 2) {
    labelTitle('The goal', 'Make a coherent film from good shots.', 148, 292, C.teal);
    const x0 = 165, y = 574, cw = 300, gap = 36;
    ['IDEA', 'SHOT', 'EDIT', 'FILM'].forEach((v, k) => {
      const x = x0 + k * (cw + gap), h = 130 + (k === 2 ? 32 : 0);
      rr(x, y - (h - 130) / 2, cw, h, 22, ['#17334a', '#203353', '#4c3150', '#15564f'][k], [C.teal, C.blue, C.coral, C.lime][k] + 'cc', 2);
      text(v, x + cw / 2, y + 62, 26, C.ink, 800, 'center');
      if (k < 3) arrow(x + cw + 5, y + 65, x + cw + gap - 4, y + 65, C.gold, 4);
    });
    movingBeam(x0, 768, 1320, t, C.teal);
  } else {
    labelTitle('Checked 09 Dec 2026', 'A dated snapshot—not a promise.', 142, 296, C.gold);
    text('MODEL ACCESS', 176, 500, 17, C.muted, 800);
    text('CREDIT COST', 176, 600, 17, C.muted, 800);
    text('PRODUCT NAME', 176, 700, 17, C.muted, 800);
    [C.teal, C.coral, C.violet].forEach((c, k) => {
      const x = 520 + k * 300, y = 475 + k * 96;
      rr(x, y, 245, 54, 16, c + '25', c + 'aa', 2);
      text(['TODAY', 'CAN CHANGE', 'VERIFY LIVE'][k], x + 122, y + 27, 17, c, 800, 'center');
    });
    arrow(445, 502, 500, 502, C.gold, 3); arrow(445, 602, 800, 602, C.gold, 3); arrow(445, 702, 1100, 702, C.gold, 3);
  }
}
function drawPaths(t, sc, i) {
  if (i === 0) {
    labelTitle('01 · PROMPT → VIDEO', 'Describe a shot. Explore what the model invents.', 140, 270, C.teal);
    rr(150, 485, 720, 210, 22, '#0a1627', '#52ead488', 2);
    wrap('A paper robot wakes on a desk and turns toward a glowing window.', 190, 530, 640, 31, C.ink, 600, 1.25);
    imageGlow(1050, 280, 700, 460, t, C.teal, rooftop);
    arrow(880, 590, 1030, 530, C.teal, 5);
    pill('MODEL INVENTS THE FIRST FRAME', 150, 730, C.teal, 390);
  } else if (i === 1) {
    labelTitle('02 · IMAGE → VIDEO', 'Choose the frame. Direct the movement.', 140, 270, C.violet);
    photo(180, 470, 420, 300, t, { phase: 1 });
    text('REFERENCE', 390, 804, 17, C.violet, 800, 'center');
    arrow(640, 620, 830, 620, C.violet, 5);
    [0, 1, 2].forEach(k => frameCard(860 + k * 240, 450 + 22 * Math.sin(t * 1.5 + k), 205, 304, t + k, [C.violet, C.teal, C.coral][k], ['FIRST', 'MOTION', 'LAST'][k], k));
    pill('SAME SUBJECT · GUIDED START', 866, 795, C.violet, 385);
  } else if (i === 2) {
    labelTitle('03 · CODE → VIDEO', 'Draw exact shapes and timing.', 142, 270, C.gold);
    rr(170, 450, 680, 344, 22, '#0b1626', '#ffd16e88', 1.5);
    text('scene.draw(time)', 210, 502, 24, C.gold, 700, 'left', 'Consolas, monospace');
    ['title  = “Look closer”', 'path   = curve(data)', 'motion = ease(clock)', 'captions = exact text'].forEach((s, k) => text(s, 210, 560 + k * 54, 23, [C.teal, C.violet, C.coral, C.ink][k], 500, 'left', 'Consolas, monospace'));
    rr(1000, 438, 670, 354, 22, '#101d31', '#ffffff30', 1.5);
    const pts = Array.from({ length: 10 }, (_, k) => [1054 + k * 59, 690 - 140 * Math.sin((k + t * 1.2) * .42) - (k * 19 % 55)]);
    ctx.beginPath(); pts.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    ctx.strokeStyle = C.gold; ctx.lineWidth = 5; ctx.stroke();
    pts.forEach((p, k) => circle(p[0], p[1], 5 + (k % 3), [C.teal, C.coral, C.violet][k % 3]));
    text('FRAME 0001  →  FRAME 0002  →  FRAME 0003', 1335, 748, 16, C.muted, 600, 'center', 'Consolas, monospace');
  } else {
    labelTitle('04 · HYBRID', 'Use the right tool for each layer.', 140, 270, C.coral);
    photo(150, 450, 730, 350, t, { phase: .4, image: city });
    text('GENERATED SHOT', 510, 822, 17, C.coral, 800, 'center');
    rr(1025, 450, 670, 350, 26, '#102239', '#52ead477', 2);
    text('TITLE · CHART · SUBTITLES', 1360, 510, 18, C.teal, 800, 'center');
    for (let k = 0; k < 5; k++) {
      const x = 1090 + k * 105, h = 60 + (30 + k * 43 + Math.sin(t + k) * 12) % 145;
      rr(x, 748 - h, 54, h, 10, [C.teal, C.gold, C.violet, C.coral, C.blue][k] + 'cc');
    }
    arrow(900, 624, 1008, 624, C.gold, 5);
  }
}
function drawToolbox(t, sc, i) {
  const names = ['FLOW / VEO', 'RUNWAY', 'KLING', 'ADOBE FIREFLY', 'PIKA', 'LUMA', 'LOOK UNDER THE HOOD', 'SORA · AVAILABILITY'];
  const colors = [C.teal, C.violet, C.coral, C.gold, C.pink, C.blue, C.lime, C.dim];
  labelTitle('WORKSPACE ' + String(i + 1).padStart(2, '0'), names[i], 130, 264, colors[i]);
  if (i === 0) {
    text('SCENE', 1075, 304, 15, C.muted, 800); text('MODEL', 1390, 304, 15, C.muted, 800); text('SOUND', 1655, 304, 15, C.muted, 800);
    [0, 1, 2].forEach(k => frameCard(1050 + k * 255, 360 + 18 * Math.sin(t * 1.1 + k), 220, 240, t, [C.teal, C.blue, C.gold][k], ['CITY', 'WINDOW', 'ROBOT'][k], k));
    arrow(1274, 483, 1295, 483, C.gold, 3); arrow(1530, 483, 1550, 483, C.gold, 3);
    for (let k = 0; k < 16; k++) {
      const h = 14 + 30 * Math.abs(Math.sin(k * .73 + t * 2));
      rr(1080 + k * 39, 704 - h, 18, h, 8, C.teal + 'bb');
    }
    text('A STORYBOARD FEEL', 1388, 772, 17, C.teal, 800, 'center');
  } else if (i === 1) {
    const x = 1032, y = 368, widths = [430, 260, 515, 390], colors2 = [C.violet, C.coral, C.blue, C.gold];
    ['GENERATE', 'TRIM', 'REFINE', 'EXPORT'].forEach((v, k) => {
      const yy = y + k * 88; text(v, x, yy + 20, 15, C.muted, 800);
      rr(x + 150, yy, 590, 40, 10, '#0b1727', '#ffffff18');
      const run = (t * 60 + k * 103) % (590 - widths[k]);
      rr(x + 150 + run, yy, widths[k], 40, 10, colors2[k] + 'c9');
    });
    const px = x + 150 + ((t * 170) % 590); ln(px, 342, px, 735, C.ink, 2, .72);
    text('A SHOT CAN BE ITERATED AND EDITED', 1390, 780, 17, C.violet, 800, 'center');
  } else if (i === 2) {
    rr(1045, 376, 645, 366, 24, '#151629', '#ff8b7566', 1.5);
    const base = 690;
    for (let k = 0; k < 5; k++) {
      const x = 1100 + k * 112, lift = 74 + 94 * Math.abs(Math.sin(t * 1.25 + k * .82));
      ln(x, base - 190, x, base, '#ffffff28', 2);
      const px = x + Math.sin(t * .7 + k) * 19;
      rr(px - 23, base - lift - 38, 46, 76, 19, [C.coral, C.gold, C.teal, C.violet, C.blue][k], '#ffffff99', 2);
      circle(px, base - lift - 28, 19, '#f7dfc1'); ln(px - 40, base - lift + 7, px + 42, base - lift + 24, C.ink, 7);
      ln(px - 26, base - lift + 38, px - 55, base - lift + 82, C.ink, 7);
      ln(px + 24, base - lift + 38, px + 56, base - lift + 73, C.ink, 7);
    }
    ctx.beginPath(); for (let k = 0; k < 5; k++) { const x = 1100 + k * 112, y = base - 110 - 55 * Math.sin(t * 1.25 + k * .82); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.setLineDash([8, 11]); ctx.stroke(); ctx.setLineDash([]);
    text('MOTION · IMAGE · DURATION', 1365, 782, 17, C.coral, 800, 'center');
  } else if (i === 3) {
    text('ADOBE', 1064, 376, 17, C.gold, 800);
    const models = [['ADOBE', C.coral], ['GOOGLE', C.blue], ['OPENAI', C.teal], ['MORE', C.violet]];
    models.forEach((v, k) => {
      const x = 1035 + k * 172, y = 420 + 22 * Math.sin(t * 1.3 + k);
      rr(x, y, 150, 74, 16, '#17233b', v[1] + '99', 1.5); text(v[0], x + 75, y + 37, 16, v[1], 800, 'center');
    });
    arrow(1390, 528, 1515, 528, C.gold, 4);
    rr(1515, 420, 205, 214, 20, '#251d30', '#ffd16eaa', 2);
    text('EDIT', 1618, 466, 20, C.ink, 800, 'center');
    for (let k = 0; k < 3; k++) rr(1545, 506 + k * 38, 145 - k * 14, 18, 6, [C.gold, C.coral, C.teal][k] + 'cc');
    text('MODEL CHOICE + EDITOR', 1385, 741, 17, C.gold, 800, 'center');
  } else if (i === 4) {
    const cx = 1165, cy = 551, size = 136 + 18 * Math.sin(t * 2);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * .18);
    rr(-size, -size, size * 2, size * 2, 28, '#d649a877', '#ff79bd', 3);
    circle(0, 0, size * .52, '#ffc76c'); circle(0, 0, size * .25, '#1a2948');
    ctx.restore();
    const effects = ['MOTION', 'REPLACE', 'CAPTION'];
    effects.forEach((v, k) => {
      const x = 1370, y = 382 + k * 128;
      rr(x, y, 330, 84, 18, '#27172c', [C.pink, C.coral, C.violet][k] + '99', 1.5);
      text(v, x + 28, y + 42, 20, [C.pink, C.coral, C.violet][k], 800);
      arrow(x + 135, y + 42, x + 195, y + 42, C.gold, 3);
      for (let n = 0; n < 4; n++) circle(x + 220 + n * 22, y + 42 + Math.sin(t * 2 + n) * 12, 5, [C.pink, C.coral, C.gold, C.teal][n]);
    });
    text('A TOOLBOX OF QUICK EXPERIMENTS', 1425, 782, 16, C.pink, 800, 'center');
  } else if (i === 5) {
    text('INPUT', 1080, 382, 16, C.muted, 800, 'center');
    photo(1000, 414, 200, 190, t, { phase: 1 });
    arrow(1210, 510, 1325, 510, C.blue, 4);
    rr(1335, 386, 200, 242, 20, '#142440', '#79baffaa', 1.7);
    text('RAY', 1435, 426, 22, C.blue, 800, 'center');
    for (let k = 0; k < 3; k++) {
      const yy = 474 + k * 42; rr(1362, yy, 146, 25, 8, [C.blue, C.teal, C.violet][k] + (k === Math.floor(t % 3) ? 'ee' : '66'));
    }
    arrow(1548, 510, 1605, 510, C.blue, 4);
    [0, 1].forEach(k => frameCard(1612 + k * 10, 414 + k * 12, 128, 190, t + k, [C.blue, C.teal][k], ['A', 'B'][k], k));
    text('MODEL + EDIT TOOLS', 1370, 720, 17, C.blue, 800, 'center');
  } else if (i === 6) {
    const stages = [['WORKSPACE', C.teal], ['MODEL', C.violet], ['MODE + LENGTH', C.coral], ['CREDIT TOTAL', C.gold]];
    stages.forEach((v, k) => {
      const x = 1035 + k * 174, y = 424 - 12 * Math.sin(t * 1.3 + k);
      rr(x, y, 152, 212, 20, '#0e1b2d', v[1] + 'aa', 2);
      text(String(k + 1).padStart(2, '0'), x + 25, y + 34, 19, v[1], 800);
      wrap(v[0], x + 22, y + 74, 120, 20, C.ink, 700, 1.15);
      if (k < stages.length - 1) arrow(x + 154, y + 107, x + 171, y + 107, C.muted, 3);
    });
    text('CHECK THE ACTUAL GENERATION SETTINGS', 1370, 715, 17, C.lime, 800, 'center');
  } else {
    text('2026', 1090, 465, 35, C.dim, 800);
    ln(1170, 465, 1650, 465, '#ffffff55', 4);
    const x = 1225 + ((t * 19) % 360);
    circle(x, 465, 17, C.coral); text('STOPPED', x, 410, 15, C.coral, 800, 'center');
    const dates = [['APR 26', 'WEB + APP'], ['SEP 24', 'API']];
    dates.forEach((v, k) => {
      const xx = 1160 + k * 320; rr(xx, 538, 270, 104, 17, '#121b2b', '#ffffff27');
      text(v[0], xx + 20, 570, 16, C.gold, 800); text(v[1], xx + 20, 610, 19, C.ink, 700);
    });
    text('OPENAI SORA · AVAILABILITY NOTE', 1360, 720, 16, C.muted, 800, 'center');
  }
}
function drawCredits(t, sc, i) {
  const accents = [C.teal, C.gold, C.violet, C.pink, C.blue, C.coral, C.lime, C.muted];
  const titles = ['CREDITS ARE NOT DOLLARS', 'GOOGLE FLOW · VEO LITE', 'RUNWAY · GEN 4.5', 'PIKA · SEEDANCE 2.5', 'LUMA · RAY 3.2', 'KLING · CONFIGURE FIRST', 'RETRIES ADD UP', 'CODE-ONLY OPTION'];
  labelTitle('A COST SNAPSHOT · 09 DEC 2026', titles[i], 130, 264, accents[i]);
  if (i === 0) {
    const units = [['DAILY POOL', C.teal], ['PER SECOND', C.violet], ['PER CLIP', C.pink], ['MODEL + SETTINGS', C.blue]];
    units.forEach((v, k) => {
      const x = 1050 + (k % 2) * 335, y = 398 + Math.floor(k / 2) * 166 + 8 * Math.sin(t * 1.2 + k);
      rr(x, y, 300, 132, 20, '#111c30', v[1] + '88', 1.5);
      text(v[0], x + 20, y + 25, 14, v[1], 800);
      if (k === 0) {
        for (let n = 0; n < 5; n++) rr(x + 24 + n * 48, y + 72, 34, 26, 7, v[1] + (n < 4 ? 'cc' : '44'));
      } else if (k === 1) {
        circle(x + 80, y + 80, 28, null, v[1], 4); ln(x + 80, y + 80, x + 91, y + 60, v[1], 4);
        for (let n = 0; n < 5; n++) rr(x + 142 + n * 22, y + 78, 14, 30 + 12 * Math.sin(t + n), 6, v[1] + 'bb');
      } else if (k === 2) {
        rr(x + 40, y + 55, 120, 60, 12, v[1] + '33', v[1], 2); text('▶', x + 100, y + 85, 24, v[1], 800, 'center');
        arrow(x + 180, y + 85, x + 245, y + 85, C.gold, 3);
      } else {
        ['LENGTH', 'RESOLUTION', 'AUDIO'].forEach((s, n) => {
          text(s, x + 18, y + 58 + n * 23, 11, C.muted, 700);
          ln(x + 110, y + 58 + n * 23, x + 260, y + 58 + n * 23, v[1] + 'aa', 3);
          circle(x + 150 + (40 * Math.sin(t + n)), y + 58 + n * 23, 5, C.ink);
        });
      }
    });
    text('SEPARATE PRODUCTS · DIFFERENT CREDIT SYSTEMS', 1380, 764, 16, C.gold, 800, 'center');
  } else if (i === 1) {
    const x = 1080, y = 392;
    text('50', x, y, 74, C.teal, 800); text('DAILY FLOW CREDITS', x + 4, y + 60, 17, C.muted, 800);
    rr(x, 522, 610, 25, 12, '#ffffff15'); rr(x, 522, 122, 25, 12, C.teal);
    text('VEO 3.1 LITE · PER GENERATION', x, 601, 19, C.ink, 800);
    ['4 SEC', '6 SEC', '8 SEC'].forEach((v, k) => {
      const xx = x + k * 178, yy = 642 + 14 * Math.sin(t * 1.6 + k);
      rr(xx, yy, 148, 77, 17, '#102c34', C.teal + 'aa', 1.6); text(v, xx + 74, yy + 27, 18, C.ink, 700, 'center');
      text('10 CREDITS', xx + 74, yy + 54, 14, C.teal, 800, 'center');
    });
    pill('ULTRA: 5', x + 424, 596, C.gold, 170);
  } else if (i === 2) {
    text('12', 1080, 450, 86, C.violet, 800); text('CREDITS / SEC', 1087, 510, 17, C.muted, 800);
    for (let k = 0; k < 5; k++) {
      const x = 1090 + k * 125;
      rr(x, 595, 88, 68, 14, C.violet + 'cc');
      text('12', x + 44, 629, 20, '#101022', 800, 'center');
    }
    text('5 SECONDS  =  60 CREDITS', 1390, 714, 24, C.ink, 750, 'center');
  } else if (i === 3) {
    pill('5 SEC · 720P', 1070, 392, C.pink, 195);
    for (let k = 0; k < 11; k++) {
      const h = 35 + 9 * Math.sin(t * 1.5 + k * .5);
      rr(1080 + k * 54, 622 - h, 37, h, 8, [C.pink, C.coral, C.gold][k % 3] + 'cc');
    }
    text('116', 1390, 490, 100, C.pink, 800, 'center'); text('CREDITS', 1390, 555, 20, C.muted, 800, 'center');
    text('SEEDANCE 2.5 · PIKA EXAMPLE', 1375, 714, 16, C.pink, 800, 'center');
  } else if (i === 4) {
    pill('RAY 3.2 · SDR · 5 SEC · 720P', 1060, 388, C.blue, 365);
    rr(1080, 516, 590, 44, 20, '#ffffff16'); rr(1080, 516, 300, 44, 20, C.blue + 'cc');
    text('100', 1380, 636, 82, C.blue, 800, 'center'); text('CREDITS · NO KEYFRAMES +30', 1380, 704, 15, C.muted, 800, 'center');
  } else if (i === 5) {
    const opts = [['MODEL', C.coral], ['DURATION', C.gold], ['RESOLUTION', C.teal], ['AUDIO', C.violet], ['MULTI-SHOT', C.blue]];
    opts.forEach((v, k) => {
      const x = 1060 + (k % 3) * 205, y = 406 + Math.floor(k / 3) * 126 + 10 * Math.sin(t * 1.5 + k);
      rr(x, y, 178, 68, 17, '#181a2b', v[1] + '88', 1.5); text(v[0], x + 89, y + 34, 15, v[1], 800, 'center');
    });
    text('CHECK EACH OPTION BEFORE GENERATING', 1390, 707, 17, C.coral, 800, 'center');
  } else if (i === 6) {
    const labels = [['DRAFT A', C.teal], ['DRAFT B', C.violet], ['FINAL', C.gold]];
    labels.forEach((v, k) => {
      const x = 1050 + k * 220, y = 474 + Math.sin(t * 1.5 + k) * 18;
      frameCard(x, y, 182, 210, t + k, v[1], v[0], k);
      if (k < 2) arrow(x + 185, y + 105, x + 215, y + 105, C.coral, 3);
    });
    wrap('MODEL × SETTINGS × RETRIES', 1060, 732, 690, 19, C.lime, 800, 1.1);
  } else {
    text('VIDEO-MODEL', 1080, 436, 20, C.muted, 700);
    text('CLIP FEE', 1080, 497, 28, C.ink, 800);
    text('$0', 1570, 487, 66, C.lime, 800, 'right');
    ln(1075, 542, 1650, 542, '#ffffff30', 2);
    text('TIME · VOICE · MUSIC · COMPUTE', 1080, 598, 20, C.muted, 700);
    text('Still part of the budget', 1080, 676, 23, C.lime, 750);
  }
}
function drawFairTest(t, sc, i) {
  if (i === 0) {
    labelTitle('NO PERMANENT CHAMPION', 'A great frame can fail on the next one.', 140, 274, C.coral);
    frameCard(1080, 378, 248, 320, t, C.lime, 'BEAUTIFUL FRAME', 0);
    arrow(1342, 528, 1422, 528, C.coral, 4);
    frameCard(1440, 378, 248, 320, t + 2, C.coral, 'CONTINUITY?', 4);
    text('QUALITY IS A PROJECT FIT', 1395, 765, 17, C.gold, 800, 'center');
  } else if (i === 1) {
    labelTitle('CONTROL THE COMPARISON', 'Keep the brief and frame size the same.', 140, 274, C.teal);
    rr(1050, 372, 670, 320, 26, '#0b1524', '#ffffff29');
    text('ONE SHOT', 1100, 422, 18, C.gold, 800);
    wrap('Paper robot turns toward the window. Slow push-in. Dawn light.', 1100, 464, 540, 27, C.ink, 650, 1.24);
    const names = ['FLOW', 'RUNWAY', 'KLING'];
    names.forEach((v, k) => {
      const x = 1040 + k * 238;
      frameCard(x, 572 + Math.sin(t * 1.6 + k) * 8, 205, 170, t + k, [C.teal, C.violet, C.coral][k], v, k);
    });
  } else if (i === 2) {
    labelTitle('WATCH THE SAME THINGS', 'Action · identity · editability', 140, 274, C.violet);
    const dims = [['ACTION', .82, C.teal], ['SUBJECT', .67, C.coral], ['CAMERA', .91, C.blue], ['EDIT', .73, C.gold]];
    dims.forEach((v, k) => {
      const y = 422 + k * 82; text(v[0], 1050, y + 16, 17, C.muted, 800);
      rr(1204, y, 480, 34, 15, '#ffffff12'); rr(1204, y, 480 * (v[1] * (.95 + .05 * Math.sin(t + k))), 34, 15, v[2] + 'cc');
    });
    text('A CHECKLIST, NOT A LEADERBOARD', 1390, 790, 17, C.violet, 800, 'center');
  } else {
    labelTitle('MAKE THE PROJECT DECISION', 'Shortlist, test, then choose.', 140, 274, C.lime);
    const cols = [['MOTION', C.coral], ['CONTROL', C.teal], ['EDIT', C.violet]];
    cols.forEach((v, k) => {
      const x = 1050 + k * 220, h = 225 + 28 * Math.sin(t * 1.1 + k);
      rr(x, 462, 184, h, 22, '#112038', v[1] + '99', 2);
      text(v[0], x + 92, 504, 17, v[1], 800, 'center');
      rr(x + 33, 548 + k * 7, 118, 94, 18, v[1] + '28');
      text(['A', 'B', 'C'][k], x + 92, 594 + k * 7, 36, v[1], 800, 'center');
      text('YOUR SHOT', x + 92, 710, 14, C.muted, 700, 'center');
    });
  }
}
function drawBrief(t, sc, i) {
  if (i === 0) {
    labelTitle('START WITH INTENT', 'Four notes make a usable brief.', 140, 272, C.gold);
    const notes = [['AUDIENCE', 'WHO?'], ['FEELING', 'WHY?'], ['LENGTH', 'HOW LONG?'], ['FORMAT', 'WHERE?']];
    notes.forEach((v, k) => {
      const x = 1040 + k * 177, y = 426 + 16 * Math.sin(t * 1.3 + k);
      rr(x, y, 150, 235, 19, '#151d31', [C.teal, C.coral, C.violet, C.gold][k] + 'aa', 1.5);
      text(String(k + 1).padStart(2, '0'), x + 22, y + 32, 17, [C.teal, C.coral, C.violet, C.gold][k], 800);
      wrap(v[0], x + 20, y + 82, 118, 17, C.muted, 700, 1.1);
      wrap(v[1], x + 20, y + 145, 120, 21, C.ink, 800, 1.1);
    });
  } else if (i === 1) {
    labelTitle('TURN IT INTO A SHOT LIST', 'Subject · action · camera', 140, 272, C.teal);
    const cards = [['ROBOT', 'wakes', C.teal], ['HEAD', 'turns', C.coral], ['CAMERA', 'pushes', C.gold], ['CITY', 'reveals', C.violet]];
    cards.forEach((v, k) => {
      const x = 1040 + k * 180, y = 464 + 26 * Math.sin(t * 1.4 + k * .9);
      frameCard(x, y, 158, 230, t + k, v[2], v[0], k);
      text(v[1].toUpperCase(), x + 79, 725, 15, v[2], 800, 'center');
      if (k < 3) arrow(x + 163, y + 111, x + 176, y + 111, C.gold, 3);
    });
  } else if (i === 2) {
    labelTitle('THE PAPER ROBOT STORY', 'Four beats; each one moves the story.', 140, 272, C.coral);
    photo(1045, 390, 660, 340, t, { phase: 2, image: city });
    const beats = ['WAKE', 'NOTICE', 'CROSS', 'DISCOVER'];
    beats.forEach((v, k) => {
      const p = (t * .45) % 4, active = Math.floor(p) === k;
      const x = 1035 + k * 174, y = 752 + (active ? -12 : 0);
      pill(v, x, y, active ? C.gold : C.muted, 156);
    });
  } else {
    labelTitle('ONE SHOT · ONE ACTION', 'Make the direction easy to follow.', 140, 272, C.blue);
    const cameraX = 1080 + 280 * (.5 + .5 * Math.sin(t * .6));
    ln(1080, 535, 1660, 535, '#ffffff24', 4);
    for (let k = 0; k < 5; k++) rr(1095 + k * 134, 505, 82, 60, 12, ['#173447', '#252444', '#17433d', '#432e36', '#173447'][k]);
    circle(cameraX, 535, 45, '#091523', C.gold, 4); text('CAM', cameraX, 535, 15, C.gold, 800, 'center');
    arrow(cameraX + 52, 535, 1650, 535, C.teal, 4);
    text('STEADY PUSH-IN', 1370, 660, 20, C.blue, 800, 'center');
    text('NO EXTRA ACTIONS TO DISTRACT', 1370, 713, 16, C.muted, 700, 'center');
  }
}
function drawReferencePrompt(t, sc, i) {
  if (i === 0) {
    labelTitle('FIRST · DESIGN THE FRAME', 'Original art can set a visual direction.', 140, 272, C.gold);
    photo(1035, 332, 676, 443, t, { phase: 0 });
    pill('REFERENCE FRAME', 1048, 792, C.gold, 215);
    movingBeam(1290, 812, 400, t, C.gold);
  } else if (i === 1) {
    labelTitle('KEEP A CHARACTER ON MODEL', 'Reuse the reference—then inspect the result.', 140, 272, C.violet);
    photo(1080, 390, 280, 255, t, { phase: .2, image: robot });
    arrow(1370, 518, 1480, 518, C.violet, 5);
    photo(1490, 375, 205, 280, t + 1, { phase: 1, image: rooftop });
    text('NEW SHOT', 1592, 674, 14, C.muted, 700, 'center');
    ctx.setLineDash([8, 8]); ln(1235, 670, 1585, 685, C.violet, 2, .8); ctx.setLineDash([]);
    text('GUIDANCE, NOT A GUARANTEE', 1380, 731, 16, C.violet, 800, 'center');
  } else if (i === 2) {
    labelTitle('BUILD THE PROMPT', 'Describe what the camera should see.', 140, 272, C.teal);
    const parts = [['SUBJECT', 'paper robot', C.coral], ['ACTION', 'turns to window', C.teal], ['CAMERA', 'slow push-in', C.violet], ['LIGHT', 'warm dawn', C.gold], ['STYLE', 'stop-motion', C.blue]];
    parts.forEach((v, k) => {
      const x = 1035 + (k % 3) * 226, y = 418 + Math.floor(k / 3) * 128 + 9 * Math.sin(t * 1.4 + k);
      rr(x, y, 202, 95, 17, '#101d30', v[2] + '99', 1.5);
      text(v[0], x + 18, y + 24, 13, v[2], 800); text(v[1], x + 18, y + 62, 17, C.ink, 650);
    });
    arrow(1510, 545, 1655, 545, C.gold, 4);
  } else if (i === 3) {
    labelTitle('A SIMPLE MOTION PROMPT', 'Direct one action, one camera, one style.', 140, 272, C.coral);
    rr(1030, 388, 680, 296, 24, '#0d1728', '#ff8b7588', 1.7);
    wrap('The paper robot turns toward the window. Slow push-in. Warm dawn light. Handcrafted stop-motion. No text.', 1070, 432, 590, 29, C.ink, 600, 1.3);
    movingBeam(1070, 704, 590, t, C.coral);
  } else {
    labelTitle('ADD TEXT IN THE EDIT', 'Make every word crisp and readable.', 140, 272, C.gold);
    photo(1030, 398, 375, 272, t, { phase: 1 });
    arrow(1420, 532, 1502, 532, C.gold, 4);
    rr(1512, 404, 200, 260, 18, '#0b1727', '#ffd16e99', 2);
    text('Aa', 1612, 468, 42, C.gold, 800, 'center');
    rr(1542, 526, 140, 4, 2, C.teal); rr(1557, 548, 110, 4, 2, C.muted);
    rr(1542, 579, 140, 24, 8, '#ffffff18');
    text('SUBTITLE', 1612, 591, 13, C.ink, 700, 'center');
    text('EDITOR / CANVAS', 1608, 708, 15, C.gold, 800, 'center');
  }
}
function drawDraft(t, sc, i) {
  if (i === 0) {
    labelTitle('LOW-COST FIRST PASS', 'Find the idea before polishing it.', 140, 272, C.teal);
    [0, 1, 2].forEach(k => frameCard(1040 + k * 220, 400 + 10 * Math.sin(t * 1.6 + k), 190, 250, t + k, [C.teal, C.violet, C.coral][k], 'DRAFT ' + (k + 1), k));
    text('2–3 SHORT TAKES', 1370, 714, 18, C.teal, 800, 'center');
  } else if (i === 1) {
    labelTitle('REVIEW THE WHOLE CLIP', 'Opening · middle · ending', 140, 272, C.violet);
    const w = 170;
    ['OPEN', 'MIDDLE', 'END'].forEach((v, k) => {
      frameCard(1050 + k * 220, 414 + 17 * Math.sin(t * 1.3 + k), w, 252, t + k * 2, [C.teal, C.violet, C.gold][k], v, k);
      if (k < 2) arrow(1225 + k * 220, 538, 1256 + k * 220, 538, C.gold, 3);
    });
    text('ACTION SHOULD READ FROM START TO FINISH', 1375, 726, 16, C.muted, 800, 'center');
  } else if (i === 2) {
    labelTitle('CHANGE ONE VARIABLE', 'Learn what made the shot improve.', 140, 272, C.coral);
    const knobs = [['CAMERA', .7, C.blue], ['ACTION', .5, C.coral], ['STYLE', .3, C.violet]];
    knobs.forEach((v, k) => {
      const y = 434 + k * 100; text(v[0], 1040, y, 17, C.muted, 800);
      ln(1200, y, 1630, y, '#ffffff25', 6);
      const px = 1200 + 430 * (v[1] + .16 * Math.sin(t * 1.4 + k));
      circle(px, y, 16, v[2], '#ffffffbb', 2);
    });
    text('A / B', 1640, 536, 18, C.gold, 800);
  } else {
    labelTitle('TRACK YOUR BEST TAKE', 'Keep the recipe with the result.', 140, 272, C.lime);
    const recipe = [['MODEL', 'Veo 3.1 Lite'], ['PROMPT', 'Robot turns'], ['LENGTH', '6 seconds'], ['CREDITS', '10']];
    recipe.forEach((v, k) => {
      const x = 1045 + k * 165, y = 432 - 12 * Math.sin(t * 1.2 + k);
      rr(x, y, 145, 178, 18, '#101e30', [C.teal, C.violet, C.coral, C.gold][k] + '88');
      text(v[0], x + 18, y + 34, 14, C.muted, 800); wrap(v[1], x + 18, y + 79, 112, 18, C.ink, 700, 1.18);
    });
    arrow(1050, 680, 1640, 680, C.lime, 4);
    text('FINAL QUALITY ONLY AFTER THE IDEA WORKS', 1344, 732, 16, C.lime, 800, 'center');
  }
}
function drawEditHybrid(t, sc, i) {
  const x = 1035, y = 387, w = 680;
  if (i === 0) {
    labelTitle('CUT FOR MEANING', 'Give every sentence a visual response.', 140, 272, C.teal);
    const tracks = [['SHOT', C.violet], ['VOICE', C.teal], ['MUSIC', C.coral], ['SUBS', C.gold]];
    tracks.forEach((v, r) => {
      const yy = y + r * 78; text(v[0], 1038, yy + 21, 15, C.muted, 800);
      for (let k = 0; k < 6; k++) {
        const xx = 1128 + k * 92 + ((k + r) % 2) * 16, ww = 62 + (k % 3) * 8;
        rr(xx, yy, ww, 40, 8, v[1] + (k % 2 ? 'cc' : '77'));
      }
    });
    const px = 1160 + (t * 42) % 515; ln(px, y - 12, px, y + 294, C.ink, 2, .8);
    text('CUT ON A CHANGE OF IDEA', 1374, 735, 17, C.teal, 800, 'center');
  } else if (i === 1) {
    labelTitle('CODE THE PRECISE PARTS', 'Type · charts · maps · subtitles', 140, 272, C.gold);
    rr(1040, 394, 680, 358, 24, '#0c1728', '#ffd16e77', 1.6);
    for (let k = 0; k < 7; k++) {
      const x1 = 1100 + k * 72, h = 82 + 120 * (0.5 + .5 * Math.sin(k * .72 + t));
      rr(x1, 672 - h, 40, h, 9, [C.teal, C.blue, C.violet, C.coral, C.gold, C.pink, C.lime][k] + 'cc');
    }
    ln(1094, 674, 1640, 674, '#ffffff55', 2);
    text('DATA VIZ STAYS SHARP', 1378, 718, 17, C.gold, 800, 'center');
  } else if (i === 2) {
    labelTitle('SOUND IS PART OF THE CUT', 'Voice first. Music underneath.', 140, 272, C.coral);
    const baselines = [470, 565, 655], colors = [C.teal, C.violet, C.coral], labels = ['VOICE', 'MUSIC', 'SFX'];
    labels.forEach((v, r) => {
      text(v, 1040, baselines[r], 15, colors[r], 800);
      for (let k = 0; k < 36; k++) {
        const h = (r === 0 ? 22 : r === 1 ? 13 : 8) + Math.abs(Math.sin(k * .65 + t * (r + 1))) * (r === 0 ? 44 : 24);
        rr(1128 + k * 15, baselines[r] - h / 2, 7, h, 4, colors[r] + (r === 0 ? 'dd' : '88'));
      }
    });
    text('LEAVE SPACE FOR THE NARRATOR', 1380, 730, 17, C.coral, 800, 'center');
  } else if (i === 3) {
    labelTitle('CODE-ONLY IS A REAL OPTION', 'Render exact visuals, frame by frame.', 140, 272, C.blue);
    ['SCRIPT', 'CANVAS', 'AUDIO', 'FFMPEG'].forEach((v, k) => {
      const xx = 1040 + k * 170, yy = 458 + 26 * Math.sin(t * 1.1 + k);
      rr(xx, yy, 142, 128, 21, '#0f2132', [C.teal, C.violet, C.coral, C.gold][k] + 'aa', 1.5);
      text(v, xx + 71, yy + 65, 17, [C.teal, C.violet, C.coral, C.gold][k], 800, 'center');
      if (k < 3) arrow(xx + 144, yy + 64, xx + 166, yy + 64, C.muted, 3);
    });
    text('NO PER-CLIP VIDEO-MODEL CHARGE', 1370, 697, 17, C.blue, 800, 'center');
    text('Development time still counts.', 1370, 737, 18, C.muted, 600, 'center');
  } else {
    labelTitle('LET EACH METHOD DO ITS JOB', 'Generated atmosphere · precise graphics', 140, 272, C.pink);
    photo(1030, 390, 335, 280, t, { phase: .4 });
    arrow(1377, 530, 1467, 530, C.pink, 4);
    rr(1478, 390, 235, 280, 20, '#112137', C.teal + 'aa', 1.5);
    const pts = [[1510, 590], [1550, 548], [1585, 568], [1634, 457], [1683, 492]];
    ctx.beginPath(); pts.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.strokeStyle = C.teal; ctx.lineWidth = 5; ctx.stroke();
    pts.forEach(p => circle(p[0], p[1], 6, C.gold));
    text('FILM + MOTION DESIGN', 1368, 725, 17, C.pink, 800, 'center');
  }
}
function drawQuality(t, sc, i) {
  if (i === 0) {
    labelTitle('INSPECT THE MOVEMENT', 'Find glitches at scene changes.', 140, 272, C.coral);
    [robot, city, rooftop].forEach((img, k) => {
      const x = 1060 + k * 220, y = 407;
      photo(x, y, 188, 245, t + k * 1.7, { phase: k, image: img });
      rr(x, y + 210, 188, 38, 0, '#07101dcc');
      text(['START', 'CUT', 'END'][k], x + 94, y + 229, 14, [C.teal, C.coral, C.gold][k], 800, 'center');
    });
    text('NO FLICKER · NO WARPED EDGES', 1380, 748, 17, C.coral, 800, 'center');
  } else if (i === 1) {
    labelTitle('CHECK THE STORY HOLDS', 'Same character · world · light', 140, 272, C.violet);
    photo(1060, 390, 610, 338, t, { phase: 0 });
    const ys = [440, 518, 596, 674], labels = ['ROBOT', 'PAPER CITY', 'DAWN LIGHT', 'COLOR'];
    ys.forEach((yy, k) => {
      circle(1612, yy, 14, [C.teal, C.gold, C.coral, C.violet][k]);
      text(labels[k], 1660, yy, 14, C.ink, 800);
    });
  } else if (i === 2) {
    labelTitle('CHECK THE FINISH', 'Subtitles · mix · credits · export', 140, 272, C.lime);
    const list = [['SUBTITLES FIT', C.teal], ['VOICE IS CLEAR', C.violet], ['MUSIC SITS UNDER', C.coral], ['SOURCE + RIGHTS', C.gold]];
    list.forEach((v, k) => {
      const x = 1045 + (k % 2) * 315, y = 420 + Math.floor(k / 2) * 136 + 9 * Math.sin(t * 1.2 + k);
      rr(x, y, 280, 96, 18, '#102035', v[1] + '77', 1.4);
      circle(x + 32, y + 48, 12, v[1]); text('✓', x + 32, y + 48, 14, '#09101a', 800, 'center');
      text(v[0], x + 61, y + 49, 15, C.ink, 750);
    });
  } else {
    labelTitle('FIX THE DISTRACTION', 'Then watch the cut again.', 140, 272, C.gold);
    photo(1100, 400, 560, 340, t, { phase: 1 });
    const px = 1335 + Math.sin(t * 1.2) * 175;
    circle(px, 564, 33, '#07101dbb', C.gold, 3); text('!', px, 564, 28, C.gold, 800, 'center');
    arrow(px + 48, 564, 1640, 564, C.gold, 3);
    text('ONE PRECISE REVISION', 1380, 787, 17, C.gold, 800, 'center');
  }
}
function drawOutro(t, sc, i) {
  if (i === 0) {
    photo(100, 226, 1720, 600, t, { zoom: 1.12, phase: 2, image: city });
    const g = ctx.createLinearGradient(100, 260, 1120, 780);
    g.addColorStop(0, '#06101de9'); g.addColorStop(.7, '#06101d99'); g.addColorStop(1, '#06101d00');
    rr(101, 227, 1718, 598, 24, g);
    text('MAKE THE NEXT', 164, 367, 23, C.gold, 800);
    text('shot count.', 158, 450, 75, C.ink, 800);
    pill('PLAN', 163, 560, C.teal, 130); pill('DIRECT', 313, 560, C.violet, 170); pill('CHECK', 503, 560, C.coral, 160);
    text('Uio  ×  Codex', 164, 689, 23, C.muted, 650);
  } else {
    photo(100, 226, 1720, 600, t, { zoom: 1.15, phase: 2.4, image: rooftop });
    const g = ctx.createLinearGradient(90, 230, 1000, 820);
    g.addColorStop(0, '#06101de9'); g.addColorStop(.7, '#06101d88'); g.addColorStop(1, '#06101d00');
    rr(101, 227, 1718, 598, 24, g);
    text('THANK YOU FOR WATCHING', 164, 405, 29, C.gold, 800);
    text('See you in the next frame.', 160, 472, 46, C.ink, 750);
    movingBeam(164, 538, 540, t, C.teal);
    text('Uio  ×  Codex', 164, 610, 24, C.muted, 650);
  }
}
const visual = {
  intro: drawIntro, paths: drawPaths, toolbox: drawToolbox, credits: drawCredits,
  fair_test: drawFairTest, brief: drawBrief, reference_prompt: drawReferencePrompt,
  draft: drawDraft, edit_hybrid: drawEditHybrid, quality: drawQuality, outro: drawOutro
};
window.renderFrame = t => {
  const idx = scenes.findIndex((s, k) => t >= s.start && t < (scenes[k + 1]?.start ?? TL.duration));
  const scene = scenes[idx < 0 ? scenes.length - 1 : idx];
  ambient(t); header(scene, t);
  const fn = visual[scene.id];
  if (fn) fn(t, scene, activeIndex(scene, t));
  subtitle(t, scene);
};
window.DURATION = TL.duration;
window.renderFrame(0);
