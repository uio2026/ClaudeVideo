// ---------------------------------------------------------------- fx.glsl
// Particles (snow, embers, ash, pollen, sparks), fire, smoke and glow helpers.

// One layer of drifting particles. Returns vec2(coverage-weighted brightness, coverage).
// cell: grid size; vel: drift per second; size: radius; blurLen: streak length per unit velocity;
// soft: extra edge softness (defocus). density: fraction of cells that hold a particle.
vec2 particles(vec2 p, float t, float cell, vec2 vel, float size, float density, float wobble,
               float blurLen, float soft, float seed){
    vec2 q = p - vel*t;
    vec2 acc = vec2(0.);
    ivec2 c0 = ivec2(floor(q/cell));
    for(int j = -1; j <= 1; j++) for(int i = -1; i <= 1; i++){
        ivec2 c = c0 + ivec2(i, j);
        vec4 h = hash4(c + ivec2(int(seed*131.), int(seed*71.)));
        if(h.x > density) continue;
        vec2 cp = (vec2(c) + h.yz)*cell;
        cp += wobble*cell*vec2(sin(t*(.7 + h.w) + h.x*40.), cos(t*(.9 + h.y) + h.w*30.))*.35;
        float sz = size*(.45 + .9*h.w);
        vec2 d = q - cp;
        // streak along the velocity for motion blur
        vec2 v = vel*blurLen;
        float l2 = dot(v, v);
        float hh = l2 > 1e-9 ? clamp(dot(d, v)/l2, -.5, .5) : 0.;
        float dist = length(d - v*hh);
        float w = sz + soft;
        float a = sstep(w, w*.15 + soft*.0, dist)*(1. - .5*sat(sqrt(l2)/max(sz, 1e-4)*.1));
        float b = .55 + .45*h.y;
        acc += vec2(a*b, a);
    }
    return min(acc, vec2(1.5));
}

// embers that rise and flicker; returns emission
vec3 embers(vec2 p, float t, float cell, float rise, float size, float density, float heat, float seed){
    vec3 acc = vec3(0.);
    for(int l = 0; l < 2; l++){
        float fl = float(l);
        float c = cell*(1. + fl*.6);
        vec2 q = p - vec2(sin(t*.3 + fl)*.1, rise*(1. + fl*.4)*t);
        q.x += .08*gfbm(q*2. + t*.2, 2);
        ivec2 c0 = ivec2(floor(q/c));
        for(int j = -1; j <= 1; j++) for(int i = -1; i <= 1; i++){
            ivec2 cc = c0 + ivec2(i, j);
            vec4 h = hash4(cc + ivec2(int(seed*53.) + l*977, 3));
            if(h.x > density) continue;
            vec2 cp = (vec2(cc) + h.yz)*c;
            float sz = size*(.4 + h.w)*(1. - fl*.3);
            vec2 d = q - cp;
            d.y *= .45;   // streaked upward
            float g = exp(-dot(d, d)/(sz*sz));
            float fk = .55 + .45*sin(t*(7. + 9.*h.y) + h.x*50.);
            acc += ember(heat*(.5 + .7*h.w))*g*fk;
        }
    }
    return acc;
}

// flame density in a region; p in flame space (y up). base: 0 at the fuel line.
float flame(vec2 p, float t, float scale, float speed){
    vec2 q = p*scale;
    q.y -= t*speed;
    float n = fbm(q + vec2(gfbm(q*.7 + t*.3, 3), 0.)*1.3, 6);
    float n2 = fbm(q*2.1 + vec2(0., -t*speed*.6), 4);
    return n*.75 + n2*.35;
}

// smoke/ash plume density
float smoke(vec2 p, float t, float scale){
    vec2 q = p*scale;
    q += vec2(gfbm(q*.5 + vec2(0., -t*.05), 4), gfbm(q*.5 + vec2(3.3, -t*.04), 4))*1.2;
    return fbm(q + vec2(0., -t*.08), 6);
}

// lightning bolts drawn by tubes (group g): emission of core and glow
vec3 boltGlow(int g, vec2 p, float px, float k, vec3 col){
    if(k <= 0.) return vec3(0.);
    int id;
    vec4 b = sdTubes(g, p, .6, id);
    if(b.x > .55) return vec3(0.);
    float d = max(b.x, 0.);
    float core = exp(-d/(px*1.5 + b.w*.5))*2.;
    float glow = exp(-d/.025)*.35 + exp(-d/.12)*.08;
    return col*(core*1.6 + glow)*k;
}

// shockwave ring distortion helper: returns (offset, brightness)
vec3 shockwave(vec2 p, vec2 c, float r, float width, float strength){
    vec2 d = p - c; float l = length(d);
    float x = (l - r)/width;
    float w = exp(-x*x);
    vec2 off = d/max(l, 1e-4)*w*strength*sign(-x);
    return vec3(off, w);
}
