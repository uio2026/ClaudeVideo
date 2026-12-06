/* WebGL 2: kaleidoscope (dihedral fold of a kaliset fractal) and the 17 wallpaper groups. */
'use strict';

// The 17 plane crystallographic groups, as coset representatives of the translation subgroup,
// written in fractional (lattice) coordinates: [a, b, c, d, tx, ty] maps (x, y) -> (a x + b y + tx, c x + d y + ty).
// Source: International Tables for Crystallography, Vol. A (hexagonal axes at 120 degrees for p3 ... p6m).
const WALLPAPER = (() => {
  const I = [1, 0, 0, 1, 0, 0], M = [-1, 0, 0, -1, 0, 0];
  const p2 = [I, M];
  const pmm = [I, M, [-1, 0, 0, 1, 0, 0], [1, 0, 0, -1, 0, 0]];
  const p4 = [I, M, [0, -1, 1, 0, 0, 0], [0, 1, -1, 0, 0, 0]];
  const p3 = [I, [0, -1, 1, -1, 0, 0], [-1, 1, -1, 0, 0, 0]];
  const p6 = p3.concat([M, [0, 1, -1, 1, 0, 0], [1, -1, 1, 0, 0, 0]]);
  const cen = ops => ops.concat(ops.map(o => [o[0], o[1], o[2], o[3], o[4] + 0.5, o[5] + 0.5]));
  const G = {
    p1: ['obl', [I]],
    p2: ['obl', p2],
    pm: ['rect', [I, [-1, 0, 0, 1, 0, 0]]],
    pg: ['rect', [I, [-1, 0, 0, 1, 0, 0.5]]],
    cm: ['crect', cen([I, [-1, 0, 0, 1, 0, 0]])],
    pmm: ['rect', pmm],
    pmg: ['rect', [I, M, [-1, 0, 0, 1, 0.5, 0], [1, 0, 0, -1, 0.5, 0]]],
    pgg: ['rect', [I, M, [-1, 0, 0, 1, 0.5, 0.5], [1, 0, 0, -1, 0.5, 0.5]]],
    cmm: ['crect', cen(pmm)],
    p4: ['sq', p4],
    p4m: ['sq', p4.concat([[-1, 0, 0, 1, 0, 0], [1, 0, 0, -1, 0, 0], [0, 1, 1, 0, 0, 0], [0, -1, -1, 0, 0, 0]])],
    p4g: ['sq', p4.concat([[-1, 0, 0, 1, 0.5, 0.5], [1, 0, 0, -1, 0.5, 0.5], [0, 1, 1, 0, 0.5, 0.5], [0, -1, -1, 0, 0.5, 0.5]])],
    p3: ['hex', p3],
    p3m1: ['hex', p3.concat([[0, -1, -1, 0, 0, 0], [-1, 1, 0, 1, 0, 0], [1, 0, 1, -1, 0, 0]])],
    p31m: ['hex', p3.concat([[0, 1, 1, 0, 0, 0], [1, -1, 0, -1, 0, 0], [-1, 0, -1, 1, 0, 0]])],
    p6: ['hex', p6],
    p6m: ['hex', p6.concat([[0, -1, -1, 0, 0, 0], [-1, 1, 0, 1, 0, 0], [1, 0, 1, -1, 0, 0], [0, 1, 1, 0, 0, 0], [1, -1, 0, -1, 0, 0], [-1, 0, -1, 1, 0, 0]])],
  };
  const BASIS = { obl: [1, 0, 0.3, 0.9], rect: [1, 0, 0, 0.72], crect: [1, 0, 0, 1.25], sq: [1, 0, 0, 1], hex: [1, 0, -0.5, SQ3 / 2] };
  return { G, BASIS, ORDER: ['p1', 'p2', 'pm', 'pg', 'cm', 'pmm', 'pmg', 'pgg', 'cmm', 'p4', 'p4m', 'p4g', 'p3', 'p3m1', 'p31m', 'p6', 'p6m'] };
})();

const GL = (() => {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const gl = cv.getContext('webgl2', { preserveDrawingBuffer: true, premultipliedAlpha: true, antialias: false });
  if (!gl) { console.error('no webgl2'); return null; }
  const vs = `#version 300 es
  in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
  const HEAD = `#version 300 es
  precision highp float; precision highp int;
  out vec4 o;
  const float PI = 3.14159265358979;
  vec3 pal(float t, vec3 d){ return 0.5 + 0.5*cos(6.2831853*(t + d)); }
  `;
  // ---------------------------------------------------------------- kaleidoscope
  const fsKal = HEAD + `
  uniform vec2 res; uniform vec2 ctr; uniform float R; uniform float N; uniform float time; uniform float zoom;
  uniform float alpha; uniform float hue; uniform vec2 kc; uniform float twist; uniform float bright; uniform float sat;
  uniform int mode;
  vec4 kal(vec2 fc){
    vec2 uv = (fc - ctr) / R;
    float r = length(uv);
    float a = atan(uv.y, uv.x) + twist;
    float sec = 2.0*PI / N;
    a = mod(a, sec); a = abs(a - 0.5*sec);
    vec2 p = r * vec2(cos(a), sin(a));
    vec2 z = p * zoom;
    float tmin = 1e9, imin = 0.0, pmin = 1e9, glow = 0.0;
    for (int i = 0; i < 10; i++) {
      z = abs(z) / dot(z, z) - kc;
      float d = mode == 1 ? abs(z.y) : min(abs(z.x), abs(z.y));
      if (d < tmin) { tmin = d; imin = float(i); }
      pmin = min(pmin, length(z - vec2(0.3, 0.2)));
      glow += exp(-6.0 * length(z));
    }
    vec3 c1 = pal(hue + imin * 0.085 + r * 0.25, vec3(0.0, 0.33, 0.67));
    vec3 c2 = pal(hue + 0.5 + pmin * 0.6, vec3(0.0, 0.33, 0.67));
    vec3 col = c1 * (exp(-tmin * 50.0) * 1.6 + exp(-tmin * 9.0) * 0.22) + c2 * exp(-pmin * 7.0) * 0.5;
    col += pal(hue + 0.2, vec3(0.0,0.33,0.67)) * glow * 0.012;
    float lum = dot(col, vec3(0.3,0.5,0.2));
    col = mix(vec3(lum), col, sat);
    float fall = smoothstep(1.0, 0.55, r);
    col *= bright * fall;
    col += vec3(1.0,0.92,0.8) * exp(-r*r*40.0) * 0.6 * bright;
    return vec4(col, fall);
  }
  void main(){
    vec2 fc = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
    vec4 c = 0.25*(kal(fc+vec2(0.25,0.25)) + kal(fc+vec2(-0.25,0.25)) + kal(fc+vec2(0.25,-0.25)) + kal(fc+vec2(-0.25,-0.25)));
    vec3 cc = 1.0 - exp(-c.rgb*1.3);
    o = vec4(cc*alpha, c.a*alpha);
  }`;
  // ---------------------------------------------------------------- wallpaper groups
  const fsWall = HEAD + `
  uniform vec2 res; uniform vec4 rect; uniform float cell; uniform float rot; uniform vec2 off;
  uniform mat2 B; uniform mat2 Binv; uniform int nops; uniform vec4 opA[12]; uniform vec2 opT[12];
  uniform vec2 mc; uniform float msize; uniform float alpha; uniform float hue; uniform int style; uniform float time;
  uniform float radius; uniform float showCell;
  float sdSeg(vec2 p, vec2 a, vec2 b, float ra, float rb){
    vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa,ba)/dot(ba,ba), 0.0, 1.0);
    return length(pa - ba*h) - mix(ra, rb, h);
  }
  float smin(float a, float b, float k){ float h = clamp(0.5 + 0.5*(b-a)/k, 0.0, 1.0); return mix(b, a, h) - k*h*(1.0-h); }
  // an asymmetric "comma" motif: no mirror symmetry, no rotation symmetry
  float motif(vec2 p){
    p /= msize;
    float d = length(p) - 0.42;
    d = smin(d, sdSeg(p, vec2(0.0), vec2(0.62, 0.30), 0.30, 0.04), 0.18);
    d = smin(d, sdSeg(p, vec2(0.62, 0.30), vec2(0.78, 0.68), 0.05, 0.015), 0.1);
    d = max(d, -(length(p - vec2(-0.08, 0.10)) - 0.12));
    return d * msize;
  }
  // strapwork: two crossing straps through the fundamental region (used for the Granada pattern)
  float strap(vec2 p){
    float d1 = sdSeg(p, vec2(-0.30, -0.06), vec2(0.40, 0.17), 0.016, 0.016);
    float d2 = sdSeg(p, vec2(0.05, -0.30), vec2(0.20, 0.36), 0.016, 0.016);
    return min(d1, d2);
  }
  vec4 shade(vec2 fc){
    vec2 q = (fc - rect.xy - 0.5*rect.zw) / cell;
    float c = cos(rot), s = sin(rot); q = vec2(c*q.x - s*q.y, s*q.x + c*q.y) + off;
    vec2 f = Binv * q;
    float best = 1e9; int bi = 0; float det = 1.0;
    for (int k = 0; k < 12; k++) {
      if (k >= nops) break;
      vec4 A = opA[k];
      vec2 g = vec2(A.x*f.x + A.y*f.y, A.z*f.x + A.w*f.y) + opT[k];
      vec2 r = fract(g);
      for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
        vec2 cp = B * (r + vec2(float(i), float(j))) - mc;
        float d = style == 1 ? strap(cp) : motif(cp);
        if (d < best) { best = d; bi = k; det = A.x*A.w - A.y*A.z; }
      }
    }
    float px = 1.0 / cell;
    vec3 bg = vec3(0.035, 0.03, 0.085);
    vec2 fr = fract(f);
    float edge = min(min(fr.x, 1.0-fr.x), min(fr.y, 1.0-fr.y));
    bg += vec3(0.10,0.09,0.2) * (1.0 - smoothstep(0.0, 2.0*px, edge)) * showCell;
    vec3 col;
    if (style == 1) {
      float th = smoothstep(px*1.2, -px*1.2, best);
      vec3 strapc = mix(vec3(1.0,0.84,0.5), vec3(1.0,0.95,0.85), 0.3);
      vec3 base = 0.5*pal(hue + 0.05*float(bi), vec3(0.0,0.33,0.67)) * 0.55;
      col = mix(base*0.6 + bg, strapc, th);
      col += strapc * exp(-max(best,0.0)*cell*0.08) * 0.35;
    } else {
      vec3 fillc = det > 0.0 ? pal(hue + 0.6*float(bi)/float(nops), vec3(0.0,0.33,0.67))
                             : pal(hue + 0.5 + 0.6*float(bi)/float(nops), vec3(0.0,0.33,0.67));
      fillc = mix(fillc, vec3(1.0), 0.08);
      float inside = smoothstep(px*1.0, -px*1.0, best);
      float rim = smoothstep(px*2.5, 0.0, abs(best + px*1.2));
      col = bg + fillc * 0.18 * exp(-max(best,0.0)*cell*0.06);
      col = mix(col, fillc * (0.75 + 0.25*smoothstep(-0.06, 0.0, best)), inside);
      col = mix(col, vec3(1.0, 0.9, 0.68), rim * 0.85);
    }
    // rounded panel mask
    vec2 hp = abs(fc - rect.xy - 0.5*rect.zw) - 0.5*rect.zw + radius;
    float sd = length(max(hp, 0.0)) + min(max(hp.x, hp.y), 0.0) - radius;
    float m = smoothstep(1.0, -1.0, sd);
    return vec4(col * m, m);
  }
  void main(){
    vec2 fc = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
    vec4 c = 0.25*(shade(fc+vec2(0.25,0.25)) + shade(fc+vec2(-0.25,0.25)) + shade(fc+vec2(0.25,-0.25)) + shade(fc+vec2(-0.25,-0.25)));
    o = c * alpha;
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
    const U = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(p, i); const nm = info.name.replace('[0]', ''); U[nm] = gl.getUniformLocation(p, info.name); }
    return { p, U };
  }
  const PK = prog(fsKal), PW = prog(fsWall);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  let dirty = false;
  function begin() { gl.viewport(0, 0, W, H); gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); dirty = true; }
  return {
    canvas: cv,
    // o: {cx, cy, R, N, time, zoom, hue, kc:[x,y], twist, bright, sat, alpha}
    kaleido(o, clear = true) {
      if (clear) begin();
      const { p, U } = PK; gl.useProgram(p);
      gl.uniform2f(U.res, W, H); gl.uniform2f(U.ctr, o.cx ?? W / 2, o.cy ?? H / 2); gl.uniform1f(U.R, o.R ?? 560);
      gl.uniform1f(U.N, o.N ?? 6); gl.uniform1f(U.time, o.time ?? 0); gl.uniform1f(U.zoom, o.zoom ?? 1.2);
      gl.uniform1f(U.alpha, o.alpha ?? 1); gl.uniform1f(U.hue, o.hue ?? 0); gl.uniform2f(U.kc, o.kc[0], o.kc[1]);
      gl.uniform1f(U.twist, o.twist ?? 0); gl.uniform1i(U.mode, o.mode ?? 0); gl.uniform1f(U.bright, o.bright ?? 1); gl.uniform1f(U.sat, o.sat ?? 1);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return cv;
    },
    // panels: [{x, y, w, h, group, cell, rot, off:[x,y], mc:[x,y], msize, hue, style, alpha, radius, showCell}]
    wallpaper(panels, clear = true) {
      if (clear) begin();
      const { p, U } = PW; gl.useProgram(p);
      gl.uniform2f(U.res, W, H);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.SCISSOR_TEST);
      for (const P of panels) {
        if ((P.alpha ?? 1) <= 0.003) continue;
        const [lat, ops] = WALLPAPER.G[P.group];
        const b = WALLPAPER.BASIS[lat];
        // B columns are the lattice vectors a1 = (b0, b1), a2 = (b2, b3)
        const det = b[0] * b[3] - b[2] * b[1];
        gl.uniformMatrix2fv(U.B, false, [b[0], b[1], b[2], b[3]]);
        gl.uniformMatrix2fv(U.Binv, false, [b[3] / det, -b[1] / det, -b[2] / det, b[0] / det]);
        const A = new Float32Array(48), T = new Float32Array(24);
        ops.forEach((o, k) => { A.set([o[0], o[1], o[2], o[3]], 4 * k); T.set([o[4], o[5]], 2 * k); });
        gl.uniform1i(U.nops, ops.length); gl.uniform4fv(U.opA, A); gl.uniform2fv(U.opT, T);
        gl.uniform4f(U.rect, P.x, P.y, P.w, P.h); gl.uniform1f(U.cell, P.cell); gl.uniform1f(U.rot, P.rot || 0);
        gl.uniform2f(U.off, (P.off || [0, 0])[0], (P.off || [0, 0])[1]);
        const mcf = P.mc || [0.3, 0.2];   // motif centre in fractional coords
        gl.uniform2f(U.mc, b[0] * mcf[0] + b[2] * mcf[1], b[1] * mcf[0] + b[3] * mcf[1]);
        gl.uniform1f(U.msize, P.msize || 0.16); gl.uniform1f(U.alpha, P.alpha ?? 1); gl.uniform1f(U.hue, P.hue || 0);
        gl.uniform1i(U.style, P.style || 0); gl.uniform1f(U.time, P.time || 0); gl.uniform1f(U.radius, P.radius ?? 14);
        gl.uniform1f(U.showCell, P.showCell ?? 0);
        gl.scissor(Math.floor(P.x) - 1, H - Math.ceil(P.y + P.h) - 1, Math.ceil(P.w) + 2, Math.ceil(P.h) + 2);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.disable(gl.SCISSOR_TEST);
      return cv;
    },
  };
})();
