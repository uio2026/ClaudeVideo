/* Core engine: helpers, scene timing, background, HUD, KaTeX overlays, WebGL. */
'use strict';
const W = 1920, H = 1080;
const PI = Math.PI, TAU = Math.PI * 2;
const PHI = (1 + Math.sqrt(5)) / 2;

const C = {
  gold: '#f4c76b', gold2: '#ffdf9e', amber: '#e89a3c', cyan: '#62d9ff', teal: '#3fe0c5',
  rose: '#ff7aa8', violet: '#a98bff', mint: '#6ef0c2', white: '#eef2fa', red: '#ff5d5d',
  dim: 'rgba(200,215,255,0.35)', faint: 'rgba(200,215,255,0.12)', ink: '#0b1022',
};
const F = {
  serif: '"Cormorant Garamond", "Noto Serif SC", serif',
  sans: 'Inter, "Noto Sans SC", sans-serif',
  zhSerif: '"Noto Serif SC", "Cormorant Garamond", serif',
  zhSans: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
  math: 'KaTeX_Math, "Cambria Math", serif',
  mathR: 'KaTeX_Main, "Cambria Math", serif',
  num: 'KaTeX_Main, "Cormorant Garamond", serif',
};

// ------------------------------------------------------------------ math helpers
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const eio = t => (t = clamp(t), t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eout = t => (t = clamp(t), 1 - Math.pow(1 - t, 3));
const ein = t => (t = clamp(t), t * t * t);
const eback = t => { t = clamp(t); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const eexp = t => (t = clamp(t), t === 1 ? 1 : 1 - Math.pow(2, -10 * t));
function mulberry(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function gauss(r) { let u = 0, v = 0; while (u === 0) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); }
const rotY = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; };
const rotX = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c]; };
const rotZ = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; };
function proj(p, cx, cy, f = 1100) { const k = f / (f + p[2]); return [cx + p[0] * k, cy + p[1] * k, k]; }
function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
}
function mixHex(h1, h2, t) {
  const a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16);
  const r = Math.round(lerp(a >> 16 & 255, b >> 16 & 255, t)), g = Math.round(lerp(a >> 8 & 255, b >> 8 & 255, t)), bl = Math.round(lerp(a & 255, b & 255, t));
  return `rgb(${r},${g},${bl})`;
}

// ------------------------------------------------------------------ drawing helpers
function text(ctx, s, x, y, o = {}) {
  ctx.save();
  ctx.font = `${o.italic ? 'italic ' : ''}${o.weight || 400} ${o.size || 32}px ${o.font || F.serif}`;
  ctx.textAlign = o.align || 'center';
  ctx.textBaseline = o.base || 'middle';
  ctx.globalAlpha *= (o.alpha ?? 1);
  if (o.ls) ctx.letterSpacing = o.ls + 'px';
  if (o.glow) { ctx.shadowColor = o.glowColor || o.color || '#fff'; ctx.shadowBlur = o.glow; }
  ctx.fillStyle = o.color || C.white;
  if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = o.strokeW || 1; ctx.strokeText(s, x, y); }
  else ctx.fillText(s, x, y);
  ctx.restore();
}
function measure(ctx, s, o = {}) {
  ctx.save();
  ctx.font = `${o.italic ? 'italic ' : ''}${o.weight || 400} ${o.size || 32}px ${o.font || F.serif}`;
  if (o.ls) ctx.letterSpacing = o.ls + 'px';
  const w = ctx.measureText(s).width; ctx.restore(); return w;
}
function glowStroke(ctx, drawPath, color, width, glow = 14, alpha = 1) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (glow) { ctx.shadowColor = color; ctx.shadowBlur = glow; }
  ctx.beginPath(); drawPath(ctx); ctx.stroke();
  ctx.restore();
}
function dot(ctx, x, y, r, color, glow = 0, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = color;
  if (glow) { ctx.shadowColor = color; ctx.shadowBlur = glow; }
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
// soft radial light
function halo(ctx, x, y, r, color, a = 1) {
  if (a <= 0 || r <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= a;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(0.25, hexA(color.startsWith('#') ? color : '#ffffff', 0.35)); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
}
// polyline partially drawn (p in 0..1 by point count)
function polyPartial(ctx, pts, p, close = false) {
  const n = pts.length; if (n < 2) return;
  const m = p * (n - 1 + (close ? 1 : 0));
  ctx.moveTo(pts[0][0], pts[0][1]);
  const full = Math.floor(m);
  for (let i = 1; i <= full && i < n + (close ? 1 : 0); i++) { const q = pts[i % n]; ctx.lineTo(q[0], q[1]); }
  const fr = m - full;
  if (fr > 0 && full + 1 <= n - 1 + (close ? 1 : 0)) {
    const a = pts[full % n], b = pts[(full + 1) % n];
    ctx.lineTo(lerp(a[0], b[0], fr), lerp(a[1], b[1], fr));
  }
}
function line(ctx, x1, y1, x2, y2) { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); }
function partialLine(ctx, x1, y1, x2, y2, p) { ctx.moveTo(x1, y1); ctx.lineTo(lerp(x1, x2, p), lerp(y1, y2, p)); }
function arrowHead(ctx, x, y, ang, size) {
  ctx.moveTo(x, y);
  ctx.lineTo(x - size * Math.cos(ang - 0.4), y - size * Math.sin(ang - 0.4));
  ctx.moveTo(x, y);
  ctx.lineTo(x - size * Math.cos(ang + 0.4), y - size * Math.sin(ang + 0.4));
}

// ------------------------------------------------------------------ KaTeX overlay manager
const TEX = {};
let texReq = {};
let SCENE_ALPHA = 1;
function defTex(id, latex, size = 48, color = C.white, glow = 0) {
  const el = document.createElement('div');
  el.className = 'tex';
  el.style.fontSize = size + 'px';
  el.style.color = color;
  if (glow) el.style.textShadow = `0 0 ${glow}px ${color}, 0 0 ${glow * 2}px ${hexA(color, 0.5)}`;
  katex.render(latex, el, { displayMode: true, throwOnError: false, output: 'html' });
  document.getElementById('tex-layer').appendChild(el);
  TEX[id] = { el, vis: false, last: '' };
}
// request a formula this frame: x,y = centre; o: {alpha, scale, reveal (0..1 left-to-right wipe), blur, color}
function tex(id, x, y, o = {}) {
  const a = (o.alpha ?? 1) * SCENE_ALPHA;
  if (a <= 0.003) return;
  texReq[id] = { x, y, a, s: o.scale ?? 1, reveal: o.reveal ?? 1, blur: o.blur || 0, color: o.color, anchor: o.anchor || 'center' };
}
function flushTex() {
  for (const id in TEX) {
    const t = TEX[id], r = texReq[id];
    if (!r) { if (t.vis) { t.el.style.display = 'none'; t.vis = false; } continue; }
    const ax = r.anchor === 'left' ? '0%' : (r.anchor === 'right' ? '-100%' : '-50%');
    const key = `${r.x.toFixed(2)}|${r.y.toFixed(2)}|${r.a.toFixed(3)}|${r.s.toFixed(4)}|${r.reveal.toFixed(3)}|${r.blur.toFixed(2)}|${r.color}`;
    if (!t.vis) { t.el.style.display = 'block'; t.vis = true; }
    if (key !== t.last) {
      t.el.style.transform = `translate(${r.x}px, ${r.y}px) translate(${ax}, -50%) scale(${r.s})`;
      t.el.style.opacity = r.a;
      t.el.style.clipPath = r.reveal < 1 ? `inset(-20% ${(1 - r.reveal) * 100}% -20% -5%)` : 'none';
      t.el.style.filter = r.blur > 0.05 ? `blur(${r.blur}px)` : 'none';
      if (r.color) t.el.style.color = r.color;
      t.last = key;
    }
  }
  texReq = {};
}

// ------------------------------------------------------------------ scene timing helper
const norm = w => w.toLowerCase().replace(/[^a-z0-9π]/g, '');
class SceneTime {
  constructor(sc) {
    this.id = sc.id; this.start = sc.start; this.end = sc.end; this.dur = sc.end - sc.start;
    this.L = sc.lines.map(l => ({
      s: l.start - sc.start, e: l.end - sc.start,
      words: l.words.map(w => ({ w: norm(w.w), t: w.t - sc.start })),
    }));
    this.t = 0;
  }
  // local time of a word (k-th occurrence) in line i
  w(i, word, k = 0) {
    const L = this.L[i]; if (!L) return 0;
    const n = norm(word); let c = 0;
    for (const x of L.words) if (x.w.startsWith(n)) { if (c === k) return x.t; c++; }
    (window.MISSES = window.MISSES || new Set()).add(this.id + ':' + i + ':' + word);
    return L.s;
  }
  p(a, b) { return clamp((this.t - a) / (b - a)); }
  e(a, b) { return eio(this.p(a, b)); }
  o(a, b) { return eout(this.p(a, b)); }
  // fade in at a over d, fade out at b over d
  fade(a, b = 1e9, d = 0.6) { return sstep(a, a + d, this.t) * (1 - sstep(b, b + d, this.t)); }
}

// ------------------------------------------------------------------ background
const BG = (() => {
  const r = mulberry(7);
  const stars = [];
  for (let i = 0; i < 520; i++) stars.push({ x: r() * W, y: r() * H, z: 0.2 + r() * 0.8, s: 0.4 + r() * 1.3, ph: r() * TAU, sp: 0.5 + r() * 2 });
  const vign = document.createElement('canvas'); vign.width = W; vign.height = H;
  const v = vign.getContext('2d');
  const g = v.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.05);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.72)');
  v.fillStyle = g; v.fillRect(0, 0, W, H);
  // film grain tiles (reduces banding on dark gradients)
  const grains = [];
  for (let k = 0; k < 4; k++) {
    const gc = document.createElement('canvas'); gc.width = 256; gc.height = 256;
    const gx = gc.getContext('2d'); const id = gx.createImageData(256, 256);
    for (let i = 0; i < id.data.length; i += 4) { const n = 128 + gauss(r) * 40; id.data[i] = id.data[i + 1] = id.data[i + 2] = n; id.data[i + 3] = 255; }
    gx.putImageData(id, 0, 0); grains.push(gc);
  }
  const base = document.createElement('canvas'); base.width = W; base.height = H;
  const b = base.getContext('2d');
  const bg = b.createRadialGradient(W / 2, H * 0.48, 0, W / 2, H * 0.48, W * 0.62);
  bg.addColorStop(0, '#0d1530'); bg.addColorStop(0.5, '#070c1c'); bg.addColorStop(1, '#020309');
  b.fillStyle = bg; b.fillRect(0, 0, W, H);
  return {
    draw(ctx, T, starAlpha = 1) {
      ctx.drawImage(base, 0, 0);
      // drifting nebula glows
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const blobs = [[0.25, 0.3, '#2a1f6e', 0.10], [0.78, 0.65, '#0d4a66', 0.11], [0.55, 0.85, '#5a1d4e', 0.06]];
      blobs.forEach(([bx, by, col, a], i) => {
        const x = W * bx + Math.sin(T * 0.03 + i * 2) * 120, y = H * by + Math.cos(T * 0.025 + i) * 80;
        const rr = 700 + 80 * Math.sin(T * 0.05 + i);
        const gg = ctx.createRadialGradient(x, y, 0, x, y, rr);
        gg.addColorStop(0, hexA(col, a * 2.2)); gg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gg; ctx.fillRect(x - rr, y - rr, 2 * rr, 2 * rr);
      });
      ctx.restore();
      // stars
      ctx.save();
      ctx.fillStyle = '#dfe8ff';
      for (const s of stars) {
        const x = ((s.x - T * 6 * s.z) % W + W) % W;
        const tw = 0.55 + 0.45 * Math.sin(T * s.sp + s.ph);
        ctx.globalAlpha = starAlpha * s.z * tw * 0.85;
        ctx.fillRect(x, s.y, s.s * s.z * 1.6, s.s * s.z * 1.6);
      }
      ctx.restore();
    },
    vignette(ctx) { ctx.drawImage(vign, 0, 0); },
    grain(ctx, T) {
      const g = grains[Math.floor(T * 30) % 4];
      ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.07;
      const ox = Math.floor((T * 997) % 256), oy = Math.floor((T * 613) % 256);
      ctx.translate(-ox, -oy);
      for (let x = 0; x < W + 256; x += 256) for (let y = 0; y < H + 256; y += 256) ctx.drawImage(g, x, y);
      ctx.restore();
    },
  };
})();

// ------------------------------------------------------------------ WebGL (Mandelbrot perturbation, hyperbolic tiling)
const GL = (() => {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const gl = cv.getContext('webgl2', { preserveDrawingBuffer: true, premultipliedAlpha: true, antialias: false });
  if (!gl) { console.warn('no webgl2'); return null; }
  const vs = `#version 300 es
  in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
  const HEAD = `#version 300 es
  precision highp float; precision highp int;
  out vec4 o;
  vec2 cmul(vec2 a, vec2 b){ return vec2(a.x*b.x-a.y*b.y, a.x*b.y+a.y*b.x); }
  vec2 cdiv(vec2 a, vec2 b){ float d = dot(b,b); return vec2(a.x*b.x+a.y*b.y, a.y*b.x-a.x*b.y)/d; }
  const float PI = 3.14159265358979;
  `;
  const fsMandel = HEAD + `
  uniform vec2 res; uniform vec2 off; uniform float px; uniform int maxIter; uniform int refLen;
  uniform sampler2D refTex; uniform float phase; uniform float alpha;
  vec2 refAt(int m){ return texelFetch(refTex, ivec2(m % 2048, m / 2048), 0).xy; }
  vec3 pal(float t){
    t = fract(t);
    vec3 c0 = vec3(0.02,0.02,0.07), c1 = vec3(0.05,0.16,0.42), c2 = vec3(0.12,0.62,0.92),
         c3 = vec3(0.98,0.96,0.86), c4 = vec3(1.0,0.72,0.28), c5 = vec3(0.55,0.14,0.32);
    if (t < 0.16) return mix(c0,c1,t/0.16);
    if (t < 0.34) return mix(c1,c2,(t-0.16)/0.18);
    if (t < 0.48) return mix(c2,c3,(t-0.34)/0.14);
    if (t < 0.62) return mix(c3,c4,(t-0.48)/0.14);
    if (t < 0.82) return mix(c4,c5,(t-0.62)/0.20);
    return mix(c5,c0,(t-0.82)/0.18);
  }
  vec3 sample1(vec2 fc){
    vec2 dc = off + (fc - 0.5*res) * px;
    vec2 dz = vec2(0.0); int m = 0; float mu = -1.0; vec2 zz = vec2(0.0);
    for (int i = 0; i < 20000; i++) {
      if (i >= maxIter) break;
      vec2 Z = refAt(m);
      dz = 2.0*cmul(Z,dz) + cmul(dz,dz) + dc;
      m++;
      zz = refAt(m) + dz;
      float r2 = dot(zz,zz);
      if (r2 > 1e6) { mu = float(i) + 1.0 - log2(log(r2)*0.5); break; }
      if (r2 < dot(dz,dz) || m >= refLen-1) { dz = zz; m = 0; }
    }
    if (mu < 0.0) return vec3(0.0);
    float t = log(mu + 1.0) * 0.55 + phase;
    vec3 c = pal(t);
    return c;
  }
  void main(){
    vec2 fc = gl_FragCoord.xy;
    vec3 c = 0.5*(sample1(fc + vec2(0.25,0.25)) + sample1(fc + vec2(-0.25,-0.25)));
    o = vec4(c*alpha, alpha);
  }`;
  const fsHyper = HEAD + `
  uniform vec2 res; uniform vec2 ctr; uniform float R; uniform vec2 mob; uniform float rot;
  uniform float P; uniform float Q; uniform float alpha; uniform float time;
  void main(){
    vec2 fc = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
    vec2 uv = (fc - ctr) / R;
    float r2 = dot(uv,uv);
    if (r2 >= 1.0) { o = vec4(0.0); return; }
    vec2 z = cdiv(uv + mob, vec2(1.0,0.0) + cmul(vec2(mob.x,-mob.y), uv));
    float cr = cos(rot), sr = sin(rot); z = vec2(cr*z.x - sr*z.y, sr*z.x + cr*z.y);
    float A = PI/P, B = PI/Q;
    float cB = cos(B), sA = sin(A);
    float c = cB / sqrt(cB*cB - sA*sA);
    float rr = sqrt(c*c - 1.0);
    vec2 n2 = vec2(-sin(A), cos(A));
    int cnt = 0; int inv = 0;
    for (int i = 0; i < 80; i++) {
      bool ch = false;
      if (z.y < 0.0) { z.y = -z.y; cnt++; ch = true; }
      float d = dot(z, n2);
      if (d > 0.0) { z -= 2.0*d*n2; cnt++; ch = true; }
      vec2 w = z - vec2(c, 0.0);
      float l2 = dot(w,w);
      if (l2 < rr*rr) { z = vec2(c,0.0) + w*(rr*rr/l2); cnt++; inv++; ch = true; }
      if (!ch) break;
    }
    float dEdge = length(z - vec2(c,0.0)) - rr;
    float dSpoke = min(-dot(z,n2), z.y);
    float aaE = fwidth(dEdge) + 1e-6, aaS = fwidth(dSpoke) + 1e-6;
    float edge = 1.0 - smoothstep(0.010, 0.010 + 1.5*aaE, dEdge);
    float spoke = 1.0 - smoothstep(0.003, 0.003 + 1.5*aaS, dSpoke);
    float par = float(cnt % 2);
    float depth = 1.0 - r2;
    vec3 a = vec3(0.07,0.10,0.26), b = vec3(0.03,0.05,0.14);
    vec3 col = mix(a, b, par);
    col += vec3(0.05,0.03,0.10) * float(inv % 3) * 0.6;
    float rad = length(z); col += vec3(0.10,0.22,0.35) * (1.0 - smoothstep(0.0, 0.5, rad)) * 0.35;
    vec3 gold = vec3(1.0, 0.80, 0.45);
    col = mix(col, vec3(0.38,0.55,0.95), spoke*0.35);
    col = mix(col, gold, edge);
    col *= 0.35 + 0.65*smoothstep(0.0, 0.25, depth);
    float rim = smoothstep(0.985, 1.0, sqrt(r2));
    col = mix(col, gold*0.6, rim);
    o = vec4(col*alpha, alpha);
  }`;
  function prog(fs) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }
  const pm = prog(fsMandel), ph = prog(fsHyper);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = (p, n) => gl.getUniformLocation(p, n);

  // Mandelbrot reference orbit at target (float64 in JS, stored as float32)
  const MAXREF = 2048 * 8;
  let refTex = null, refLen = 0;
  function buildRef(cx, cy, n) {
    const data = new Float32Array(2048 * 8 * 2);
    let x = 0, y = 0, k = 0;
    for (; k < Math.min(n, MAXREF - 1); k++) {
      data[2 * k] = x; data[2 * k + 1] = y;
      const nx = x * x - y * y + cx, ny = 2 * x * y + cy;
      x = nx; y = ny;
      if (x * x + y * y > 1e6) { k++; data[2 * k] = x; data[2 * k + 1] = y; break; }
    }
    refLen = k + 1;
    refTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, refTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32F, 2048, 8, 0, gl.RG, gl.FLOAT, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    return refLen;
  }
  return {
    canvas: cv, buildRef,
    mandel(offx, offy, px, maxIter, phase, alpha = 1) {
      gl.viewport(0, 0, W, H); gl.useProgram(pm);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, refTex);
      gl.uniform1i(U(pm, 'refTex'), 0);
      gl.uniform2f(U(pm, 'res'), W, H); gl.uniform2f(U(pm, 'off'), offx, offy);
      gl.uniform1f(U(pm, 'px'), px); gl.uniform1i(U(pm, 'maxIter'), maxIter); gl.uniform1i(U(pm, 'refLen'), refLen);
      gl.uniform1f(U(pm, 'phase'), phase); gl.uniform1f(U(pm, 'alpha'), alpha);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return cv;
    },
    hyper(cx, cy, R, mx, my, rot, p, q, alpha, time) {
      gl.viewport(0, 0, W, H); gl.useProgram(ph);
      gl.uniform2f(U(ph, 'res'), W, H); gl.uniform2f(U(ph, 'ctr'), cx, cy); gl.uniform1f(U(ph, 'R'), R);
      gl.uniform2f(U(ph, 'mob'), mx, my); gl.uniform1f(U(ph, 'rot'), rot);
      gl.uniform1f(U(ph, 'P'), p); gl.uniform1f(U(ph, 'Q'), q); gl.uniform1f(U(ph, 'alpha'), alpha); gl.uniform1f(U(ph, 'time'), time);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return cv;
    },
  };
})();

// ------------------------------------------------------------------ HUD: chapter label, era tag, history timeline
const HUD = (() => {
  // history timeline mapping (non-linear)
  const anchors = [[-20000, 0], [-2000, 0.12], [-500, 0.22], [0, 0.29], [500, 0.37], [1000, 0.44], [1500, 0.52], [1700, 0.63], [1800, 0.72], [1900, 0.83], [2000, 0.95], [2026, 1]];
  const yx = y => { for (let i = 1; i < anchors.length; i++) if (y <= anchors[i][0]) { const [y0, x0] = anchors[i - 1], [y1, x1] = anchors[i]; return lerp(x0, x1, (y - y0) / (y1 - y0)); } return 1; };
  const ticks = [[-20000, '20000 BCE'], [-2000, '2000 BCE'], [0, '0'], [1000, '1000'], [1500, '1500'], [1800, '1800'], [1900, '1900'], [2000, '2000']];
  // year of each narration line (for the marker)
  const lineYear = { 3: -20000, 4: -1800, 5: -500, 6: -530, 7: -300, 8: -250, 9: 480, 10: 628, 11: 820, 12: 1637, 13: 1670, 14: 1680, 15: 1687,
    16: 1748, 17: 1748, 18: 1809, 19: 1822, 20: 1830, 21: 1854, 22: 1832, 23: 1874, 24: 1931, 25: 1936, 26: 1963, 27: 1980, 28: 1994, 29: 2003, 30: 1859, 31: 2026, 32: 2026, 33: 2026, 34: 2026, 35: 2026, 36: 2026, 37: 2026 };
  const allLines = [];
  TIMELINE.scenes.forEach(sc => sc.lines.forEach(l => allLines.push(l)));
  const fmtYear = y => y < 0 ? `${Math.abs(y).toLocaleString('en-US')} BCE` : (y >= 2026 ? 'TODAY' : `${y} CE`);
  function yearAt(T) {
    let prev = null, cur = null;
    for (const l of allLines) { if (lineYear[l.n] === undefined) continue; if (l.start - 0.3 <= T) { prev = cur; cur = l; } }
    if (!cur) return null;
    // smooth move from previous year to current over 1.2 s
    const y1 = lineYear[cur.n]; const y0 = prev ? lineYear[prev.n] : y1;
    const u = eio((T - (cur.start - 0.3)) / 1.2);
    return lerp(yx(y0), yx(y1), u);
  }
  return {
    draw(ctx, T) {
      const sc = TIMELINE.scenes.find(s => T >= s.start && T < s.end) || TIMELINE.scenes[TIMELINE.scenes.length - 1];
      const lt = T - sc.start;
      const out = 1 - sstep(sc.end - 0.9, sc.end - 0.2, T);
      // ---- chapter label (top-left)
      if (sc.chapter) {
        const a = sstep(0.15, 1.0, lt) * out;
        if (a > 0) {
          const x = 92, y = 92;
          const lw = 46 * eout((lt - 0.1) / 1.0);
          ctx.save(); ctx.globalAlpha = a;
          ctx.strokeStyle = C.gold; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y + 32); ctx.lineTo(x + lw, y + 32); ctx.stroke();
          ctx.restore();
          text(ctx, `CHAPTER ${sc.chapter.num}`, x, y, { size: 17, font: F.sans, weight: 600, color: C.gold, align: 'left', ls: 4 + 3 * (1 - eout(lt / 1.2)), alpha: a });
          text(ctx, sc.chapter.en, x, y + 68, { size: 44, font: F.serif, weight: 500, color: C.white, align: 'left', alpha: a, ls: 1 });
          const w = measure(ctx, sc.chapter.en, { size: 44, font: F.serif, weight: 500, ls: 1 });
          text(ctx, sc.chapter.zh, x + w + 18, y + 70, { size: 30, font: F.zhSerif, weight: 500, color: C.gold2, align: 'left', alpha: a * 0.9 });
        }
      }
      // ---- era tag (under chapter)
      let tagLine = null;
      for (const l of sc.lines) if (l.tag && T >= l.start - 0.25) tagLine = l;
      if (tagLine) {
        const a = sstep(tagLine.start - 0.25, tagLine.start + 0.35, T) * out;
        const next = sc.lines.find(l => l.tag && l.start > tagLine.start);
        const fadeNext = next ? 1 - sstep(next.start - 0.55, next.start - 0.25, T) : 1;
        const aa = a * fadeNext;
        if (aa > 0) {
          const x = sc.chapter ? 92 : 92, y = sc.chapter ? 210 : 92;
          const dx = 14 * (1 - eout((T - tagLine.start + 0.25) / 0.6));
          text(ctx, tagLine.tag.en, x + dx, y, { size: 22, font: F.sans, weight: 400, color: 'rgba(235,240,255,0.92)', align: 'left', alpha: aa, ls: 0.5 });
          text(ctx, tagLine.tag.zh, x + dx, y + 34, { size: 20, font: F.zhSans, weight: 400, color: 'rgba(242,220,166,0.85)', align: 'left', alpha: aa, ls: 1 });
        }
      }
      // ---- history timeline (top right)
      const showIdx = ['counting', 'greek', 'east', 'calculus', 'euler', 'worlds', 'logic', 'frontiers', 'world'];
      if (showIdx.includes(sc.id)) {
        const first = TIMELINE.scenes.find(s => s.id === 'counting'), last = TIMELINE.scenes.find(s => s.id === 'world');
        const a = sstep(first.start + 0.4, first.start + 1.6, T) * (1 - sstep(last.end - 1.2, last.end - 0.3, T));
        if (a > 0) {
          const x0 = 1180, x1 = 1830, y = 96;
          ctx.save(); ctx.globalAlpha = a * 0.9;
          ctx.strokeStyle = 'rgba(200,215,255,0.28)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
          for (const [yr, lab] of ticks) {
            const x = lerp(x0, x1, yx(yr));
            ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x, y + 4); ctx.stroke();
            text(ctx, lab, x, y + 20, { size: 12, font: F.sans, color: 'rgba(200,215,255,0.5)', alpha: 1 });
          }
          const fx = yearAt(T);
          if (fx !== null) {
            const x = lerp(x0, x1, fx);
            ctx.strokeStyle = hexA(C.gold, 0.85); ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x, y); ctx.stroke();
            dot(ctx, x, y, 5, C.gold2, 14);
          }
          ctx.restore();
          text(ctx, 'A HISTORY OF MATHEMATICS · 数学简史', x1, y - 24, { size: 12, font: F.sans, weight: 500, color: 'rgba(200,215,255,0.55)', align: 'right', alpha: a, ls: 2 });
        }
      }
    },
  };
})();

// ------------------------------------------------------------------ subtitles (chunked English, full Chinese line)
const SUBS = (() => {
  const enEl = document.querySelector('#subs .en'), zhEl = document.querySelector('#subs .zh');
  const box = document.getElementById('subs');
  const cues = [];
  TIMELINE.scenes.forEach(sc => sc.lines.forEach(l => {
    // split English into chunks <= 72 chars at punctuation, timed by word boundaries
    const words = l.en.split(/\s+/);
    const chunks = [];
    const seg = (a, b) => words.slice(a, b).join(' ');
    const cost = (a, b) => { const s = seg(a, b); const over = Math.max(0, s.length - 70); return over * over * 50 + (/[.,:;!?]$/.test(words[b - 1]) ? 0 : 160) + (s.length < 18 ? 400 : 0); };
    if (l.en.length <= 78) chunks.push({ text: l.en, w0: 0, w1: words.length });
    else {
      const N = Math.ceil(l.en.length / 70);
      let best = null;
      const rec = (start, k, acc, cuts) => {
        if (k === 1) { const c = acc + cost(start, words.length); const tgt = l.en.length / N; const bal = cuts.concat([words.length]).reduce((s, e, i, arr) => s + Math.pow(seg(i ? arr[i - 1] : 0, e).length - tgt, 2) * 0.15, 0); if (!best || c + bal < best.c) best = { c: c + bal, cuts: cuts.concat([words.length]) }; return; }
        for (let e = start + 1; e <= words.length - (k - 1); e++) rec(e, k - 1, acc + cost(start, e), cuts.concat([e]));
      };
      rec(0, N, 0, []);
      let a = 0; best.cuts.forEach(e => { chunks.push({ text: seg(a, e), w0: a, w1: e }); a = e; });
    }
    // map display-word index -> spoken word timing (spoken words may differ slightly; scale by ratio)
    const sw = l.words;
    const ratio = sw.length / words.length;
    chunks.forEach((c, k) => {
      const i0 = Math.min(sw.length - 1, Math.floor(c.w0 * ratio));
      const s = k === 0 ? l.start - 0.12 : sw[i0].t - 0.08;
      const nxt = chunks[k + 1];
      const e = nxt ? sw[Math.min(sw.length - 1, Math.floor(nxt.w0 * ratio))].t - 0.08 : l.end + 0.4;
      cues.push({ s, e, en: c.text, zh: l.zh, line: l.n, last: !nxt, first: k === 0 });
    });
  }));
  let lastKey = '';
  return {
    cues,
    update(T) {
      const c = cues.find(c => T >= c.s && T < c.e);
      let a = 0, en = '', zh = '';
      if (c) {
        en = c.en; zh = c.zh;
        const lineCues = cues.filter(x => x.line === c.line);
        const ls = lineCues[0].s, le = lineCues[lineCues.length - 1].e;
        a = sstep(ls, ls + 0.18, T) * (1 - sstep(le - 0.2, le, T));
      }
      const key = en + '|' + zh;
      if (key !== lastKey) { enEl.textContent = en; zhEl.textContent = zh; lastKey = key; }
      box.style.opacity = a.toFixed(3);
      return a;
    },
  };
})();
