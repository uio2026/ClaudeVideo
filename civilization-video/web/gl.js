/* WebGL 2 shaders: a campfire, the night sky and the Milky Way, a textured globe (day / night lights), a spiral galaxy, the Sun. */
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
  float hash2(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  float noise(vec3 x){
    vec3 i = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
    return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x), mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x), mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y), f.z);
  }
  float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 6; i++) { s += a*noise(p); p = p*2.03 + vec3(1.7,9.2,3.1); a *= 0.5; } return s; }
  float fbm4(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a*noise(p); p = p*2.03 + vec3(1.7,9.2,3.1); a *= 0.5; } return s; }
  vec2 fragXY(){ return vec2(gl_FragCoord.x, res.y - gl_FragCoord.y); }
  vec3 firePal(float x){
    x = clamp(x, 0.0, 3.0);
    vec3 c = mix(vec3(0.0), vec3(0.6,0.07,0.02), smoothstep(0.0, 0.22, x));
    c = mix(c, vec3(1.0,0.36,0.05), smoothstep(0.18, 0.55, x));
    c = mix(c, vec3(1.0,0.72,0.28), smoothstep(0.5, 0.95, x));
    c = mix(c, vec3(1.0,0.95,0.82), smoothstep(0.9, 1.7, x));
    return c;
  }
  `;

  // ---------------------------------------------------------------- campfire: several tongues of flame over a bed of embers
  const fsFire = HEAD + `
  uniform vec2 base; uniform float size; uniform float time; uniform float inten; uniform float alpha; uniform float seed; uniform float spread;
  float tongue(vec2 p, float xo, float hgt, float ph){
    float t = time + ph;
    vec2 q = p - vec2(xo, 0.0);
    float y = q.y;
    float n1 = fbm4(vec3(q.x*2.2 + ph, y*1.5 - t*2.1, t*0.33 + seed));
    float n2 = fbm4(vec3(q.x*5.0 + 3.0 + ph, y*3.4 - t*3.3, t*0.62 + seed*1.7));
    float h = max(hgt * inten, 0.05);
    float k = clamp(y / (1.9*h), 0.0, 1.0);
    float width = mix(0.36, 0.035, pow(k, 0.8)) * (0.75 + 0.5*n1);
    float xoff = (n1 - 0.5) * 0.55 * y + sin(t*1.7 + y*2.3 + ph) * 0.06 * y;
    float d = abs(q.x - xoff) / max(width, 0.02);
    float body = (1.0 - smoothstep(0.45, 1.0, d)) * smoothstep(-0.1, 0.06, y);
    float top = 1.0 - smoothstep(0.15, 1.0, y/(2.1*h) + (n2 - 0.5)*0.6);
    return body * top * (0.45 + 1.05*n2);
  }
  void main(){
    vec2 p = (fragXY() - base) / size; p.y = -p.y;
    float I = 0.0;
    I += tongue(p, 0.0, 1.0, 0.0);
    I += 0.85 * tongue(p, -0.33*spread, 0.72, 3.1);
    I += 0.85 * tongue(p, 0.30*spread, 0.8, 6.7);
    I += 0.6 * tongue(p, -0.6*spread, 0.42, 9.3);
    I += 0.6 * tongue(p, 0.58*spread, 0.38, 12.9);
    // the bed of glowing coals
    float bed = exp(-pow(p.x/(0.85*spread), 2.0) - pow((p.y + 0.02)/0.09, 2.0));
    float cn = fbm4(vec3(p.x*9.0, p.y*9.0, time*0.8 + seed));
    I += bed * (0.5 + 0.9*cn) * 0.9;
    I *= inten;
    vec3 col = firePal(I * 1.25);
    float A = clamp(I * 1.6, 0.0, 1.0);
    o = vec4(col * A, A) * alpha;
  }`;

  // ---------------------------------------------------------------- night sky: stars and the Milky Way band
  const fsSky = HEAD + `
  uniform float time; uniform float alpha; uniform float bright; uniform float ang; uniform vec2 off; uniform float band; uniform float warm;
  float starLayer(vec2 uv, float scale, float thr, float tw){
    vec2 g = uv * scale; vec2 c = floor(g); vec2 f = fract(g);
    float h = hash2(c);
    if (h < thr) return 0.0;
    vec2 pos = vec2(hash2(c + 7.1), hash2(c + 3.3)) * 0.8 + 0.1;
    float d = length(f - pos);
    float m = (h - thr) / (1.0 - thr);
    float b = exp(-d*d*scale*0.9) * (0.4 + 1.6*m*m);
    return b * (0.75 + 0.25*sin(time*(1.0 + 3.0*hash2(c+1.3)) + h*40.0) * tw);
  }
  void main(){
    vec2 fc = fragXY();
    vec2 uv = (fc - 0.5*res) / res.y + off;
    float ca = cos(ang), sa = sin(ang);
    vec2 r = vec2(ca*uv.x + sa*uv.y, -sa*uv.x + ca*uv.y);
    float d = r.y + 0.06*(fbm4(vec3(r.x*1.2, 0.0, 2.0)) - 0.5);
    float core = exp(-d*d/0.018);
    float halo = exp(-d*d/0.09);
    vec3 q = vec3(r.x*3.0, r.y*7.0, 1.7);
    float cloud = fbm(q + vec3(0.0, 0.0, 0.0));
    float dust = smoothstep(0.42, 0.68, fbm(vec3(r.x*5.0, r.y*14.0, 5.3) + 1.2*vec3(cloud))) * exp(-d*d/0.008);
    float fine = noise(vec3(uv*520.0, 3.0)) * noise(vec3(uv*170.0, 7.0));
    vec3 mw = vec3(0.42, 0.48, 0.66) * halo * 0.1 + mix(vec3(0.72, 0.74, 0.88), vec3(0.98, 0.8, 0.58), smoothstep(-0.4, 0.6, r.x) * warm) * core * (0.05 + 0.5*cloud*cloud) * (0.55 + 1.3*fine);
    mw *= 1.0 - 0.9*dust;
    float dens = 1.0 + 3.0*core + 1.0*halo;
    float s = starLayer(uv, 90.0, 1.0 - 0.012*dens, 1.0) + starLayer(uv + 3.7, 190.0, 1.0 - 0.02*dens, 1.0) * 0.7 + starLayer(uv + 9.1, 420.0, 1.0 - 0.035*dens, 0.5) * 0.45;
    vec3 sc = mix(vec3(1.0, 0.85, 0.7), vec3(0.8, 0.88, 1.0), hash2(floor(uv*190.0)));
    vec3 col = mw * band + sc * s;
    col *= bright;
    col = 1.0 - exp(-col*1.3);
    o = vec4(col, 1.0) * alpha;
  }`;

  // ---------------------------------------------------------------- the Earth: Blue Marble by day, Black Marble lights by night
  const fsGlobe = HEAD + `
  uniform sampler2D dayT; uniform sampler2D nightT;
  uniform vec2 ctr; uniform float R; uniform float rot; uniform float tilt; uniform vec3 sun; uniform float alpha;
  uniform float lights; uniform float dayAmt; uniform float atmo; uniform float warm; uniform float spread; uniform float glowAmt;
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
      float lon = atan(b.x, b.z), lat = asin(clamp(b.y, -1.0, 1.0));
      vec2 uv = vec2(lon / (2.0*PI) + 0.5, 0.5 - lat / PI);
      vec3 day = texture(dayT, uv).rgb;
      vec3 nl = texture(nightT, uv).rgb;
      float ndl = dot(n, L);
      float diff = max(ndl, 0.0);
      float term = smoothstep(-0.12, 0.2, ndl);
      vec3 dcol = day * (0.035 + 1.15*diff) * mix(0.0, 1.0, term);
      float lum = max(nl.r, max(nl.g, nl.b));
      // the lights come on: brightest first, then everything (spread 0..1)
      float thr = mix(0.95, 0.02, spread);
      float on = smoothstep(thr, thr + 0.12, lum + 0.08*hash2(floor(uv*2048.0)));
      vec3 lc = vec3(1.0, 0.72, 0.38) * pow(lum, 1.1) * 2.1 * on;
      float nightSide = 1.0 - smoothstep(-0.25, 0.12, ndl);
      col = dcol * dayAmt + lc * lights * mix(nightSide, 1.0, 1.0 - dayAmt);
      col += vec3(1.0, 0.6, 0.3) * pow(lum, 2.0) * glowAmt * on * lights * 0.8;
      col = mix(col, col * vec3(1.35, 0.8, 0.6) + vec3(0.06, 0.0, 0.0) * diff, warm);
      float rim = pow(1.0 - n.z, 2.6);
      col += vec3(0.3, 0.55, 1.0) * rim * atmo * (0.12 + 0.88*smoothstep(-0.3, 0.6, ndl)) * mix(1.0, 0.3, 1.0 - dayAmt);
      A = 1.0;
    } else {
      float h = r - 1.0;
      vec3 n = normalize(vec3(p, 0.0));
      float lit = mix(0.25, smoothstep(-0.4, 0.6, dot(n, L)), dayAmt);
      float g = exp(-h*30.0) * 0.9 + exp(-h*9.0) * 0.16;
      col = vec3(0.32, 0.58, 1.0) * g * atmo * (0.12 + 0.88*lit);
      A = clamp(g*atmo*lit, 0.0, 1.0);
    }
    return vec4(col, A);
  }
  void main(){
    vec2 fc = fragXY();
    vec4 c = 0.25*(shade(fc + vec2(0.25, 0.25)) + shade(fc + vec2(-0.25, 0.25)) + shade(fc + vec2(0.25, -0.25)) + shade(fc + vec2(-0.25, -0.25)));
    vec3 cc = 1.0 - exp(-c.rgb*1.35);
    o = vec4(cc, c.a) * alpha;
  }`;

  // ---------------------------------------------------------------- a spiral galaxy, seen at an angle
  const fsGal = HEAD + `
  uniform vec2 ctr; uniform float R; uniform float tilt; uniform float rot; uniform float time; uniform float alpha; uniform float bright;
  void main(){
    vec2 fc = fragXY();
    vec2 p0 = (fc - ctr) / R;
    float ca = cos(0.45), sa = sin(0.45);
    vec2 p1 = vec2(ca*p0.x + sa*p0.y, -sa*p0.x + ca*p0.y);
    vec2 p = vec2(p1.x, p1.y / tilt);
    float r = length(p);
    float a = atan(p.y, p.x) + rot;
    float lr = log(r + 0.02);
    float s1 = cos(2.0*(a - lr*3.2));
    float arm = pow(0.5 + 0.5*s1, 2.4);
    float s2 = cos(2.0*(a - lr*3.2) - 0.55);
    float lane = pow(0.5 + 0.5*s2, 10.0);
    vec3 q = vec3(cos(a)*r*7.0, sin(a)*r*7.0, 2.0);
    float n = fbm(q + vec3(lr*2.0, 0.0, 0.0));
    float disk = exp(-r*2.6) * smoothstep(1.15, 0.6, r);
    float bulge = exp(-r*r*55.0);
    vec3 col = vec3(0.62, 0.72, 1.0) * disk * arm * (0.35 + 1.1*n) * 1.4;
    col += vec3(1.0, 0.72, 0.5) * disk * 0.25 * (0.6 + 0.6*n);
    col *= 1.0 - 0.75*lane*smoothstep(0.08, 0.3, r);
    col += vec3(1.0, 0.86, 0.62) * bulge * 2.2 + vec3(1.0, 0.8, 0.55) * exp(-r*r*9.0) * 0.35;
    float hii = smoothstep(0.82, 0.95, fbm4(q*1.7 + 4.0)) * arm * disk;
    col += vec3(1.0, 0.45, 0.6) * hii * 1.5;
    vec2 g = fc / 2.2; float h = hash2(floor(g));
    float star = step(0.9965 - 0.01*disk*arm, h) * (0.4 + 0.6*hash2(floor(g) + 3.1));
    col += vec3(0.95, 0.97, 1.0) * star * smoothstep(1.3, 0.2, r) * 0.9;
    col *= bright;
    col = 1.0 - exp(-col*1.5);
    float A = clamp(max(col.r, max(col.g, col.b)) * 1.2, 0.0, 1.0);
    o = vec4(col, A) * alpha;
  }`;

  // ---------------------------------------------------------------- the Sun: granulation, limb darkening, corona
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
      float limb = pow(z, 0.42);
      vec3 redEdge = mix(vec3(1.0, 0.45, 0.2), vec3(1.0), smoothstep(0.0, 0.55, z));
      vec3 base = tint * (0.86 + 0.32*smoothstep(0.0, 0.7, g)) * (0.8 + 0.4*big);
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
      col += mix(tint, vec3(1.0, 0.95, 0.85), 0.35) * cor * bright * (1.0 - A);
      A = max(A, clamp(cor*0.9, 0.0, 1.0));
    }
    col = 1.0 - exp(-col*1.5);
    o = vec4(col, A) * alpha;
  }`;

  // ---------------------------------------------------------------- an image burning away from its edges (charred rim, glowing front)
  const fsBurn = HEAD + `
  uniform sampler2D src; uniform float prog; uniform float time; uniform float alpha;
  void main(){
    vec2 fc = fragXY();
    vec2 uv = fc / res;
    vec4 c = texture(src, uv);
    float n = fbm4(vec3(uv * vec2(3.6, 2.1), 1.3)) * 0.62 + fbm4(vec3(uv * vec2(11.0, 6.5), 2.0 + time*0.05)) * 0.38;
    float edge = min(min(uv.x, 1.0 - uv.x) * 1.15, min(uv.y, 1.0 - uv.y) * 1.9);
    float v = n * 0.75 + edge * 0.85;
    float d = v - prog * 1.35 + 0.02;
    float burned = smoothstep(0.0, -0.012, d);
    float rim = exp(-d*d / 0.00035) * (1.0 - burned * 0.6);
    float charr = smoothstep(0.09, 0.0, d);
    vec3 col = c.rgb * (1.0 - 0.85*charr) * (1.0 - burned);
    float fl = 0.75 + 0.25 * noise(vec3(fc * 0.05, time * 3.0));
    col += (vec3(1.0, 0.42, 0.08) * 1.6 * rim + vec3(1.0, 0.85, 0.55) * pow(rim, 4.0)) * fl;
    float A = max(1.0 - burned, clamp(rim * 1.2, 0.0, 1.0));
    o = vec4(col, A) * alpha;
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
    for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(p, i); U[info.name.replace('[0]', '')] = gl.getUniformLocation(p, info.name); }
    return { p, U };
  }
  const P = { fire: prog(fsFire), sky: prog(fsSky), globe: prog(fsGlobe), gal: prog(fsGal), sun: prog(fsSun), burn: prog(fsBurn) };
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const TEX = {};
  function texture(name, img) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    TEX[name] = t;
  }

  function run(name, set, rect) {
    const { p, U } = P[name];
    gl.viewport(0, 0, W, H);
    gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(p);
    gl.uniform2f(U.res, W, H);
    set(U);
    gl.disable(gl.BLEND);
    let r = [0, 0, W, H];
    if (rect) {
      const x0 = Math.max(0, Math.floor(rect[0])), y0 = Math.max(0, Math.floor(rect[1]));
      const x1 = Math.min(W, Math.ceil(rect[0] + rect[2])), y1 = Math.min(H, Math.ceil(rect[1] + rect[3]));
      if (x1 <= x0 || y1 <= y0) return null;
      gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, H - y1, x1 - x0, y1 - y0);
      r = [x0, y0, x1 - x0, y1 - y0];
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.SCISSOR_TEST);
    return r;
  }
  function blit(ctx, r, comp, a = 1) {
    if (!r) return;
    ctx.save();
    if (comp) ctx.globalCompositeOperation = comp;
    ctx.globalAlpha *= a;
    ctx.drawImage(cv, r[0], r[1], r[2], r[3], r[0], r[1], r[2], r[3]);
    ctx.restore();
  }
  const hex3 = h => { const [r, g, b] = hexRGB(h); return [r / 255, g / 255, b / 255]; };
  return {
    setup() { texture('day', IMG.bluemarble.img); texture('night', IMG.nightlights.img); },
    // o: {x, y (base of the flames), size, time, inten, alpha, seed, spread}
    fire(ctx, o) {
      if ((o.alpha ?? 1) <= 0.003) return;
      const s = o.size, sp = o.spread ?? 1;
      const r = run('fire', U => {
        gl.uniform2f(U.base, o.x, o.y); gl.uniform1f(U.size, s); gl.uniform1f(U.time, o.time ?? 0); gl.uniform1f(U.inten, o.inten ?? 1);
        gl.uniform1f(U.alpha, o.alpha ?? 1); gl.uniform1f(U.seed, o.seed ?? 0); gl.uniform1f(U.spread, sp);
      }, [o.x - s * (1.3 * sp + 0.3), o.y - s * 2.6 * (o.inten ?? 1) - s * 0.3, s * (2.6 * sp + 0.6), s * 2.6 * (o.inten ?? 1) + s * 0.55]);
      blit(ctx, r, 'lighter');
    },
    // o: {time, alpha, bright, ang, off:[x,y], band, warm}
    sky(ctx, o) {
      if ((o.alpha ?? 1) <= 0.003) return;
      const r = run('sky', U => {
        gl.uniform1f(U.time, o.time ?? 0); gl.uniform1f(U.alpha, 1); gl.uniform1f(U.bright, o.bright ?? 1); gl.uniform1f(U.ang, o.ang ?? -0.5);
        gl.uniform2f(U.off, (o.off || [0, 0])[0], (o.off || [0, 0])[1]); gl.uniform1f(U.band, o.band ?? 1); gl.uniform1f(U.warm, o.warm ?? 0.6);
      }, o.rect);
      blit(ctx, r, o.comp || 'lighter', o.alpha ?? 1);
    },
    // o: {cx, cy, R, rot, tilt, sun:[x,y,z], alpha, lights, dayAmt, atmo, warm, spread, glowAmt}
    globe(ctx, o) {
      if ((o.alpha ?? 1) <= 0.003) return;
      const R = o.R, ext = R * 1.22;
      const r = run('globe', U => {
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TEX.day); gl.uniform1i(U.dayT, 0);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, TEX.night); gl.uniform1i(U.nightT, 1);
        gl.uniform2f(U.ctr, o.cx, o.cy); gl.uniform1f(U.R, R); gl.uniform1f(U.rot, o.rot ?? 0); gl.uniform1f(U.tilt, o.tilt ?? 0.3);
        gl.uniform3fv(U.sun, o.sun || [-0.6, 0.3, 0.75]); gl.uniform1f(U.alpha, o.alpha ?? 1); gl.uniform1f(U.lights, o.lights ?? 0);
        gl.uniform1f(U.dayAmt, o.dayAmt ?? 1); gl.uniform1f(U.atmo, o.atmo ?? 1); gl.uniform1f(U.warm, o.warm ?? 0);
        gl.uniform1f(U.spread, o.spread ?? 1); gl.uniform1f(U.glowAmt, o.glowAmt ?? 0.4);
      }, [o.cx - ext, o.cy - ext, 2 * ext, 2 * ext]);
      blit(ctx, r, o.comp);
    },
    // o: {cx, cy, R, tilt, rot, time, alpha, bright}
    galaxy(ctx, o) {
      if ((o.alpha ?? 1) <= 0.003) return;
      const R = o.R;
      const r = run('gal', U => {
        gl.uniform2f(U.ctr, o.cx, o.cy); gl.uniform1f(U.R, R); gl.uniform1f(U.tilt, o.tilt ?? 0.45); gl.uniform1f(U.rot, o.rot ?? 0);
        gl.uniform1f(U.time, o.time ?? 0); gl.uniform1f(U.alpha, o.alpha ?? 1); gl.uniform1f(U.bright, o.bright ?? 1);
      }, [o.cx - R * 1.4, o.cy - R * 1.1, R * 2.8, R * 2.2]);
      blit(ctx, r, 'lighter');
    },
    // draw canvas `src` (W x H) onto ctx, burnt away by `p` (0..1)
    burn(ctx, src, p, time, a = 1) {
      if (!TEX.burn) {
        TEX.burn = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, TEX.burn);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      }
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TEX.burn);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      const r = run('burn', U => { gl.uniform1i(U.src, 0); gl.uniform1f(U.prog, p); gl.uniform1f(U.time, time); gl.uniform1f(U.alpha, a); });
      blit(ctx, r);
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
  };
})();
