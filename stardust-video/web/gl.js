/* WebGL 2 shaders: plasma / nebula, the Sun, a procedural Earth, the cosmic microwave background, the deep sea. */
'use strict';

const GL = (() => {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const gl = cv.getContext('webgl2', { preserveDrawingBuffer: true, premultipliedAlpha: true, antialias: false });
  if (!gl) { console.error('no webgl2'); return null; }
  const vs = `#version 300 es
  in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
  const HEAD = `#version 300 es
  precision highp float; precision highp int;
  out vec4 o;
  uniform vec2 res;
  const float PI = 3.14159265358979;
  float hash3(vec3 p){ p = fract(p*0.3183099 + vec3(0.11,0.17,0.13)); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  vec3 hash33(vec3 p){ return vec3(hash3(p), hash3(p+vec3(17.3,5.1,9.7)), hash3(p+vec3(3.7,23.1,13.9))); }
  float noise(vec3 x){
    vec3 i = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
    return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x), mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x), mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y), f.z);
  }
  float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 6; i++) { s += a*noise(p); p = p*2.03 + vec3(1.7,9.2,3.1); a *= 0.5; } return s; }
  float fbm4(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a*noise(p); p = p*2.03 + vec3(1.7,9.2,3.1); a *= 0.5; } return s; }
  float ridged(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { float n = 1.0 - abs(2.0*noise(p) - 1.0); s += a*n*n; p = p*2.1 + vec3(3.1,1.7,7.3); a *= 0.5; } return s; }
  vec2 fragXY(){ return vec2(gl_FragCoord.x, res.y - gl_FragCoord.y); }
  `;

  // ---------------------------------------------------------------- plasma / nebula
  // mode 0: nebula cloud   1: fireball   2: explosion shell   3: plasma fog   4: dusty disk (protoplanetary)
  const fsNeb = HEAD + `
  uniform vec2 ctr; uniform float scale; uniform float time; uniform vec3 c1; uniform vec3 c2; uniform vec3 c3;
  uniform float dens; uniform float bright; uniform float alpha; uniform int mode; uniform float R; uniform float seed;
  uniform float clear; uniform float tilt; uniform float spin;
  vec3 fire(float x){
    x = clamp(x, 0.0, 3.0);
    vec3 c = mix(vec3(0.0), vec3(0.55,0.05,0.02), smoothstep(0.0, 0.25, x));
    c = mix(c, vec3(1.0,0.38,0.06), smoothstep(0.2, 0.6, x));
    c = mix(c, vec3(1.0,0.78,0.35), smoothstep(0.55, 1.0, x));
    c = mix(c, vec3(1.0,0.97,0.9), smoothstep(0.95, 1.8, x));
    return c * (0.6 + 0.4*min(x, 1.5));
  }
  void main(){
    vec2 fc = fragXY();
    vec2 p = (fc - ctr) / scale;
    float r = length(p);
    vec3 col = vec3(0.0); float A = 0.0;
    if (mode == 0) {
      vec3 q = vec3(p*0.9, seed + time*0.02);
      vec3 w = vec3(fbm4(q + vec3(0.0, 0.0, time*0.015)), fbm4(q + vec3(5.2, 1.3, 2.8)), fbm4(q + vec3(2.1, 7.7, 4.4)));
      float n = fbm(q*1.4 + 2.4*w);
      float f = ridged(q*2.2 + 1.6*w + 3.0);
      float m = exp(-pow(r/R, 2.0));
      float em = smoothstep(0.38, 0.95, n) * dens * m;
      col = mix(c1, c2, smoothstep(0.3, 0.8, w.x)) * em * 1.5;
      col += c3 * pow(f, 3.0) * 0.55 * em * 2.0;
      float dust = smoothstep(0.45, 0.75, fbm4(q*3.0 - 2.0*w + 11.0));
      col *= 1.0 - 0.75*dust;
      col *= bright;
      A = clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0);
    } else if (mode == 1) {
      vec2 pn = p / R;
      float rr = length(pn);
      vec3 q = vec3(pn*2.4, seed + time*0.35);
      vec3 w = vec3(fbm4(q + vec3(0.0, 0.0, time*0.25)), fbm4(q + vec3(5.2, 1.3, 2.8 + time*0.2)), 0.0);
      float n = fbm(q*1.3 + 2.2*w);
      float edge = rr + 0.5*(n - 0.5);
      float I = smoothstep(1.0, 0.05, edge) * (0.3 + 1.35*n) * bright;
      I += exp(-rr*rr*6.0) * 0.45 * bright;
      col = fire(I*1.05);
      A = clamp(I*1.8, 0.0, 1.0);
    } else if (mode == 2) {
      vec3 q = vec3(p*1.3, seed + time*0.05);
      vec3 w = vec3(fbm4(q*1.3 + 1.0), fbm4(q*1.3 + vec3(4.0, 2.0, 7.0)), 0.0);
      float ang = atan(p.y, p.x);
      float rs = R * (1.0 + 0.12*(fbm4(vec3(cos(ang)*2.0, sin(ang)*2.0, seed)) - 0.5));
      float d = (r - rs) / (R*0.16);
      float shell = exp(-d*d) ;
      float fil = ridged(q*2.4 + 2.0*w);
      float inner = smoothstep(rs*1.02, 0.0, r) * 0.18;
      col = c1 * shell * (0.35 + 1.4*pow(fil, 2.0));
      col += c2 * inner * (0.4 + fil);
      col += c3 * shell * pow(fil, 5.0) * 2.5;
      col += vec3(1.0, 0.95, 0.85) * exp(-r*r/(R*R*0.003)) * 1.5 * clear;
      col *= bright * dens;
      A = clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0);
    } else if (mode == 3) {
      vec3 q = vec3(p*1.1, seed + time*0.12);
      vec3 w = vec3(fbm4(q + vec3(0.0, 0.0, time*0.1)), fbm4(q + vec3(5.2, 1.3, 2.8)), 0.0);
      float n = fbm(q*1.5 + 2.0*w);
      float I = dens * (0.45 + 0.9*n) * bright;
      col = mix(c1, c2, smoothstep(0.35, 0.75, n)) * I;
      col += c3 * pow(n, 6.0) * 2.0 * I;
      A = clamp(dens * (0.85 + 0.15*n), 0.0, 1.0);
    } else if (mode == 4) {
      // a tilted, spinning dusty disk with gaps: p in units of the disk radius
      vec2 d = vec2(p.x, p.y / max(0.05, tilt));
      float rd = length(d);
      float ang = atan(d.y, d.x);
      float sw = ang + spin / (0.25 + rd*rd);
      vec3 q = vec3(cos(sw)*rd*3.0, sin(sw)*rd*3.0, seed);
      float n = fbm(q + vec3(0.0, 0.0, time*0.02));
      float ring = 0.65 + 0.35*sin(rd*38.0 + n*3.0);
      float gaps = smoothstep(0.012, 0.04, abs(rd - 0.38)) * smoothstep(0.012, 0.04, abs(rd - 0.62)) * smoothstep(0.01, 0.03, abs(rd - 0.8));
      float m = smoothstep(1.0, 0.75, rd) * smoothstep(0.03, 0.12, rd);
      float I = m * gaps * ring * (0.35 + 0.9*n) * dens;
      vec3 cc = mix(c1, c2, smoothstep(0.1, 0.9, rd));
      col = cc * I * bright;
      col += c3 * exp(-rd*rd*30.0) * bright * 0.6;
      A = clamp(max(col.r, max(col.g, col.b)) * 1.2, 0.0, 1.0);
    }
    col = 1.0 - exp(-col*1.6);
    o = vec4(col, A) * alpha;
  }`;

  // ---------------------------------------------------------------- the Sun (or any star): granulation, limb darkening, corona
  const fsSun = HEAD + `
  uniform vec2 ctr; uniform float R; uniform float time; uniform vec3 tint; uniform float alpha; uniform float corona; uniform float bright; uniform float seed;
  float worley(vec3 p){
    vec3 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0;
    for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec3 g = vec3(float(x), float(y), float(z));
      vec3 c = g + hash33(i + g) - f;
      float d = dot(c, c);
      if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) { d2 = d; }
    }
    return sqrt(d2) - sqrt(d1);
  }
  void main(){
    vec2 fc = fragXY();
    vec2 p = (fc - ctr) / R;
    float r = length(p);
    vec3 col = vec3(0.0); float A = 0.0;
    float px = 1.5 / R;
    if (r < 1.0 + px) {
      float z = sqrt(max(0.0, 1.0 - r*r));
      vec3 n = vec3(p.x, -p.y, z);
      float a = time*0.03 + seed;
      n.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * n.xz;
      float g = 0.6*worley(n*46.0 + vec3(0.0, 0.0, time*0.05)) + 0.4*worley(n*23.0 + vec3(3.0, 1.0, time*0.03));
      float big = fbm4(n*3.0 + vec3(time*0.02, seed, 0.0));
      float spots = smoothstep(0.72, 0.78, fbm4(n*2.5 + vec3(seed*3.0, 1.0, 2.0)));
      float limb = pow(z, 0.42);
      vec3 redEdge = mix(vec3(1.0, 0.45, 0.2), vec3(1.0), smoothstep(0.0, 0.55, z));
      vec3 base = tint * (0.86 + 0.32*smoothstep(0.0, 0.7, g)) * (0.8 + 0.4*big);
      base *= 1.0 - 0.7*spots;
      base += vec3(1.0, 0.95, 0.85) * pow(z, 4.0) * 0.35;
      col = base * redEdge * limb * bright * 1.55;
      A = smoothstep(1.0 + px, 1.0 - px, r);
      col *= A;
    }
    if (r > 0.9) {
      float h = max(r - 1.0, 0.0);
      float ang = atan(p.y, p.x);
      float st = fbm4(vec3(cos(ang)*3.0, sin(ang)*3.0, h*1.5 - time*0.08 + seed));
      float cor = (exp(-h*5.0)*0.9 + exp(-h*1.6)*0.25) * (0.55 + 0.9*st) * corona;
      vec3 cc = mix(tint, vec3(1.0, 0.95, 0.85), 0.35) * cor * bright;
      col += cc * (1.0 - A);
      A = max(A, clamp(cor*0.9, 0.0, 1.0));
    }
    col = 1.0 - exp(-col*1.5);
    o = vec4(col, A) * alpha;
  }`;

  // ---------------------------------------------------------------- a procedural Earth
  const fsEarth = HEAD + `
  uniform vec2 ctr; uniform float R; uniform float rot; uniform float tilt; uniform vec3 sun; uniform float alpha;
  uniform float night; uniform float clouds; uniform float time; uniform float atmo; uniform float bright; uniform float ash;
  mat3 rx(float a){ float c = cos(a), s = sin(a); return mat3(1,0,0, 0,c,s, 0,-s,c); }
  mat3 ry(float a){ float c = cos(a), s = sin(a); return mat3(c,0,-s, 0,1,0, s,0,c); }
  vec4 shade(vec2 fc){
    vec2 p = (fc - ctr) / R; p.y = -p.y;
    float r = length(p);
    vec3 L = normalize(sun);
    vec3 col = vec3(0.0); float A = 0.0;
    if (r < 1.0) {
      vec3 n = vec3(p, sqrt(1.0 - r*r));
      vec3 b = ry(rot) * (rx(tilt) * n);
      float h = fbm(b*1.8 + vec3(3.1, 1.2, 7.7)) + 0.22*fbm4(b*7.0);
      float land = smoothstep(0.585, 0.6, h);
      float lat = abs(b.y);
      vec3 ocean = mix(vec3(0.005, 0.03, 0.12), vec3(0.02, 0.16, 0.36), smoothstep(0.35, 0.585, h));
      float dry = fbm4(b*4.0 + 9.0);
      vec3 green = mix(vec3(0.06, 0.2, 0.05), vec3(0.16, 0.28, 0.09), dry);
      vec3 desert = vec3(0.55, 0.44, 0.27);
      vec3 landc = mix(green, desert, smoothstep(0.5, 0.62, dry) * (1.0 - smoothstep(0.45, 0.7, lat)));
      landc = mix(landc, vec3(0.35, 0.32, 0.3), smoothstep(0.72, 0.82, h));
      vec3 surf = mix(ocean, landc, land);
      float ice = smoothstep(0.78, 0.86, lat + 0.06*fbm4(b*6.0));
      surf = mix(surf, vec3(0.92, 0.95, 1.0), ice);
      float diff = max(dot(n, L), 0.0);
      float term = smoothstep(-0.08, 0.25, dot(n, L));
      vec3 V = vec3(0.0, 0.0, 1.0);
      float spec = pow(max(dot(reflect(-L, n), V), 0.0), 60.0) * (1.0 - land) * (1.0 - ice);
      float cl = smoothstep(0.52, 0.78, fbm(b*3.2 + vec3(time*0.004, 0.0, time*0.003))) * clouds;
      col = surf * (0.04 + 1.15*diff) * term + vec3(1.0, 0.92, 0.8) * spec * 0.9;
      col = mix(col, vec3(1.0) * (0.06 + 1.05*diff) * term, cl * 0.92);
      float lights = land * (1.0 - ice) * (pow(noise(b*160.0), 9.0) * 14.0 + pow(noise(b*40.0), 6.0) * 1.5) * smoothstep(0.62, 0.42, fbm4(b*9.0 + 2.0));
      col += vec3(1.0, 0.65, 0.28) * lights * night * (1.0 - smoothstep(-0.25, 0.1, dot(n, L))) * (1.0 - cl*0.7);
      float rim = pow(1.0 - n.z, 2.5);
      col += vec3(0.3, 0.55, 1.0) * rim * atmo * (0.15 + 0.85*smoothstep(-0.3, 0.6, dot(n, L)));
      col = mix(col, vec3(0.12, 0.09, 0.08) * (0.2 + 0.6*diff), ash * (0.6 + 0.4*fbm4(b*5.0 + time*0.05)));
      A = 1.0;
    } else {
      float h = r - 1.0;
      vec3 n = normalize(vec3(p, 0.0));
      float lit = smoothstep(-0.4, 0.6, dot(n, L));
      float g = exp(-h*28.0) * 0.9 + exp(-h*8.0) * 0.18;
      col = vec3(0.32, 0.58, 1.0) * g * atmo * (0.12 + 0.88*lit);
      A = clamp(g*atmo*lit, 0.0, 1.0);
    }
    return vec4(col * bright, A);
  }
  void main(){
    vec2 fc = fragXY();
    vec4 c = 0.25*(shade(fc + vec2(0.25, 0.25)) + shade(fc + vec2(-0.25, 0.25)) + shade(fc + vec2(0.25, -0.25)) + shade(fc + vec2(-0.25, -0.25)));
    vec3 cc = 1.0 - exp(-c.rgb*1.4);
    o = vec4(cc, c.a) * alpha;
  }`;

  // ---------------------------------------------------------------- cosmic microwave background, Mollweide projection
  const fsCMB = HEAD + `
  uniform vec4 rect; uniform float alpha; uniform float reveal; uniform float time; uniform float bright; uniform float mono;
  vec3 cmap(float t){
    t = clamp(t, 0.0, 1.0);
    vec3 a = vec3(0.0, 0.05, 0.35), b = vec3(0.15, 0.45, 0.95), c = vec3(0.92, 0.92, 0.85), d = vec3(1.0, 0.55, 0.12), e = vec3(0.65, 0.05, 0.02);
    if (t < 0.25) return mix(a, b, t/0.25);
    if (t < 0.5) return mix(b, c, (t-0.25)/0.25);
    if (t < 0.75) return mix(c, d, (t-0.5)/0.25);
    return mix(d, e, (t-0.75)/0.25);
  }
  vec4 shade(vec2 fc){
    vec2 c = rect.xy + 0.5*rect.zw;
    vec2 u = (fc - c) / (0.5*rect.zw);          // ellipse -> unit disk
    float rr = dot(u, u);
    if (rr > 1.0) return vec4(0.0);
    float x = u.x * 2.0*sqrt(2.0), y = -u.y * sqrt(2.0);
    float th = asin(clamp(y/sqrt(2.0), -1.0, 1.0));
    float lat = asin(clamp((2.0*th + sin(2.0*th))/PI, -1.0, 1.0));
    float lon = PI*x / (2.0*sqrt(2.0)*cos(th) + 1e-5);
    vec3 v = vec3(cos(lat)*cos(lon), sin(lat), cos(lat)*sin(lon));
    float T = 0.42*(fbm4(v*3.0 + 1.0) - 0.47) + 0.32*(noise(v*11.0) - 0.5) + 0.22*(noise(v*27.0 + 3.0) - 0.5) + 0.14*(noise(v*55.0 + 7.0) - 0.5);
    float t = 0.5 + T*1.9;
    vec3 col = mix(cmap(t), vec3(1.0, 0.62, 0.25) * (0.35 + 0.9*t), mono);
    float edge = smoothstep(1.0, 0.985, rr);
    float wipe = smoothstep(reveal*2.7 - 0.2, reveal*2.7 - 0.35, u.x + 1.2);
    return vec4(col * bright * edge, edge) * wipe;
  }
  void main(){
    vec2 fc = fragXY();
    vec4 c = 0.5*(shade(fc + vec2(0.25, 0.25)) + shade(fc + vec2(-0.25, -0.25)));
    o = c * alpha;
  }`;

  // ---------------------------------------------------------------- the deep sea: light shafts, caustics, marine snow
  const fsSea = HEAD + `
  uniform float time; uniform float alpha; uniform float depth;
  void main(){
    vec2 fc = fragXY();
    vec2 uv = fc / res;
    float y = uv.y;
    vec3 top = mix(vec3(0.05, 0.42, 0.55), vec3(0.01, 0.12, 0.2), depth);
    vec3 col = mix(top, vec3(0.0, 0.015, 0.04), pow(y, 0.7));
    float ang = (uv.x - 0.5 + 0.15) / (y + 0.35);
    float rays = noise(vec3(ang*7.0, time*0.12, 0.0)) * noise(vec3(ang*15.0 + 3.0, time*0.09, 2.0));
    col += vec3(0.25, 0.55, 0.6) * pow(rays, 1.6) * pow(1.0 - y, 1.5) * 1.3 * (1.0 - 0.7*depth);
    vec3 q = vec3(uv.x*6.0, uv.y*3.0, time*0.25);
    float c1 = noise(q*1.5 + fbm4(q)*1.5);
    float caus = pow(1.0 - abs(c1*2.0 - 1.0), 8.0);
    col += vec3(0.2, 0.5, 0.55) * caus * smoothstep(0.45, 0.0, y) * 0.5 * (1.0 - depth);
    o = vec4(col, 1.0) * alpha;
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
  const P = { neb: prog(fsNeb), sun: prog(fsSun), earth: prog(fsEarth), cmb: prog(fsCMB), sea: prog(fsSea) };
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const hex3 = h => { const [r, g, b] = hexRGB(h); return [r / 255, g / 255, b / 255]; };
  // run one program over a rectangle [x, y, w, h] (whole frame by default), on a cleared canvas
  function run(name, set, rect) {
    const { p, U } = P[name];
    gl.viewport(0, 0, W, H);
    gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(p);
    gl.uniform2f(U.res, W, H);
    set(U);
    gl.disable(gl.BLEND);
    if (rect) {
      gl.enable(gl.SCISSOR_TEST);
      const x0 = Math.max(0, Math.floor(rect[0])), y0 = Math.max(0, Math.floor(rect[1]));
      const x1 = Math.min(W, Math.ceil(rect[0] + rect[2])), y1 = Math.min(H, Math.ceil(rect[1] + rect[3]));
      if (x1 <= x0 || y1 <= y0) return null;
      gl.scissor(x0, H - y1, x1 - x0, y1 - y0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disable(gl.SCISSOR_TEST);
      return [x0, y0, x1 - x0, y1 - y0];
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return [0, 0, W, H];
  }
  function blit(ctx, r, comp) {
    if (!r) return;
    ctx.save();
    if (comp) ctx.globalCompositeOperation = comp;
    ctx.drawImage(cv, r[0], r[1], r[2], r[3], r[0], r[1], r[2], r[3]);
    ctx.restore();
  }
  return {
    canvas: cv,
    // o: {cx, cy, scale, time, c1, c2, c3, dens, bright, alpha, mode, R, seed, clear, tilt, spin, rect, comp}
    nebula(ctx, o) {
      if ((o.alpha ?? 1) <= 0.003) return;
      const r = run('neb', U => {
        gl.uniform2f(U.ctr, o.cx ?? W / 2, o.cy ?? H / 2); gl.uniform1f(U.scale, o.scale ?? 500);
        gl.uniform1f(U.time, o.time ?? 0); gl.uniform3fv(U.c1, hex3(o.c1 || '#ff7a59')); gl.uniform3fv(U.c2, hex3(o.c2 || '#9a7bff'));
        gl.uniform3fv(U.c3, hex3(o.c3 || '#ffe7b0')); gl.uniform1f(U.dens, o.dens ?? 1); gl.uniform1f(U.bright, o.bright ?? 1);
        gl.uniform1f(U.alpha, o.alpha ?? 1); gl.uniform1i(U.mode, o.mode ?? 0); gl.uniform1f(U.R, o.R ?? 1.2);
        gl.uniform1f(U.seed, o.seed ?? 0); gl.uniform1f(U.clear, o.clear ?? 0); gl.uniform1f(U.tilt, o.tilt ?? 0.3); gl.uniform1f(U.spin, o.spin ?? 0);
      }, o.rect);
      blit(ctx, r, o.comp);
    },
    // o: {cx, cy, R, time, tint, alpha, corona, bright, seed}
    sun(ctx, o) {
      if ((o.alpha ?? 1) <= 0.003) return;
      const R = o.R, ext = R * (1 + 2.2 * (o.corona ?? 1));
      const r = run('sun', U => {
        gl.uniform2f(U.ctr, o.cx, o.cy); gl.uniform1f(U.R, R); gl.uniform1f(U.time, o.time ?? 0);
        gl.uniform3fv(U.tint, hex3(o.tint || '#ffb347')); gl.uniform1f(U.alpha, o.alpha ?? 1); gl.uniform1f(U.corona, o.corona ?? 1);
        gl.uniform1f(U.bright, o.bright ?? 1); gl.uniform1f(U.seed, o.seed ?? 0);
      }, [o.cx - ext, o.cy - ext, 2 * ext, 2 * ext]);
      blit(ctx, r, o.comp);
    },
    // o: {cx, cy, R, rot, tilt, sun:[x,y,z], alpha, night, clouds, time, atmo, bright, ash}
    earth(ctx, o) {
      if ((o.alpha ?? 1) <= 0.003) return;
      const R = o.R, ext = R * 1.25;
      const r = run('earth', U => {
        gl.uniform2f(U.ctr, o.cx, o.cy); gl.uniform1f(U.R, R); gl.uniform1f(U.rot, o.rot ?? 0); gl.uniform1f(U.tilt, o.tilt ?? 0.41);
        gl.uniform3fv(U.sun, o.sun || [-0.6, 0.3, 0.75]); gl.uniform1f(U.alpha, o.alpha ?? 1); gl.uniform1f(U.night, o.night ?? 0);
        gl.uniform1f(U.clouds, o.clouds ?? 1); gl.uniform1f(U.time, o.time ?? 0); gl.uniform1f(U.atmo, o.atmo ?? 1);
        gl.uniform1f(U.bright, o.bright ?? 1); gl.uniform1f(U.ash, o.ash ?? 0);
      }, [o.cx - ext, o.cy - ext, 2 * ext, 2 * ext]);
      blit(ctx, r, o.comp);
    },
    // o: {x, y, w, h, alpha, reveal, time, bright, mono}
    cmb(ctx, o) {
      if ((o.alpha ?? 1) <= 0.003) return;
      const r = run('cmb', U => {
        gl.uniform4f(U.rect, o.x, o.y, o.w, o.h); gl.uniform1f(U.alpha, o.alpha ?? 1); gl.uniform1f(U.reveal, o.reveal ?? 1);
        gl.uniform1f(U.time, o.time ?? 0); gl.uniform1f(U.bright, o.bright ?? 1); gl.uniform1f(U.mono, o.mono ?? 0);
      }, [o.x - 2, o.y - 2, o.w + 4, o.h + 4]);
      blit(ctx, r, o.comp);
    },
    sea(ctx, o) {
      if ((o.alpha ?? 1) <= 0.003) return;
      const r = run('sea', U => { gl.uniform1f(U.time, o.time ?? 0); gl.uniform1f(U.alpha, o.alpha ?? 1); gl.uniform1f(U.depth, o.depth ?? 0); }, o.rect);
      blit(ctx, r, o.comp);
    },
  };
})();
