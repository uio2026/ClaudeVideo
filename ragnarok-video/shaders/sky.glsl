// ---------------------------------------------------------------- sky.glsl
// Skies: gradients, sun and halo, stars, aurora and lit 2D cloud fields.

vec3 skyGrad(float y, vec3 low, vec3 mid, vec3 high, float yl, float yh){
    vec3 c = mix(low, mid, sstep(yl, mix(yl, yh, .45), y));
    return mix(c, high, sstep(mix(yl, yh, .35), yh, y));
}

// sun disc with a soft core glow and a wide atmospheric glow; returns emission
vec3 sun(vec2 p, vec2 c, float r, vec3 col, float glow){
    float d = length(p - c);
    float disc = sstep(r*1.02, r*.96, d);
    float core = exp(-max(d - r, 0.)/(r*.6));
    float wide = exp(-d/(r*6.))*.16 + exp(-d/(r*20.))*.045;
    return col*(disc*6. + core*.9*glow + wide*glow);
}

// 22-degree ice halo with two sun dogs (Fimbulwinter)
vec3 iceHalo(vec2 p, vec2 c, float R, float k){
    vec2 d = p - c; float l = length(d);
    float ring = exp(-pow((l - R)/(R*.035), 2.));
    float inner = sstep(R*.9, R, l);
    vec3 col = mix(vec3(1., .55, .35), vec3(.75, .85, 1.), sstep(R*.98, R*1.06, l))*ring*inner;
    float dogs = 0.;
    for(int s = -1; s <= 1; s += 2){
        vec2 q = d - vec2(float(s)*R*1.02, 0.);
        dogs += exp(-dot(q*vec2(1.6, 1.), q*vec2(1.6, 1.))/(R*R*.006));
    }
    return (col*.7 + vec3(1., .85, .7)*dogs*.9)*k;
}

// stars; density ~ stars per unit area per layer; returns emission
vec3 stars(vec2 p, float scale, float density, float twinkle, float t){
    vec3 acc = vec3(0.);
    for(int l = 0; l < 3; l++){
        float sc = scale*(1. + float(l)*.83);
        vec2 q = p*sc + float(l)*17.3;
        ivec2 c = ivec2(floor(q));
        vec4 h = hash4(c + ivec2(l*131, l*71));
        if(h.x > density) continue;
        vec2 o = h.yz*.8 + .1;
        float d = length(fract(q) - o)/sc;
        float size = (.0009 + .0022*h.w*h.w)*(1. - .25*float(l));
        float tw = 1. + twinkle*(sin(t*(2. + 5.*h.y) + h.x*60.)*.5);
        float b = exp(-d*d/(size*size))*tw*(.4 + 2.2*h.w*h.w*h.w);
        vec3 tint = mix(vec3(.75, .82, 1.), vec3(1., .86, .7), h.y);
        acc += tint*b;
    }
    return acc;
}

// aurora curtains between y0 and y1; returns emission
vec3 aurora(vec2 p, float t, float y0, float y1, float k){
    vec3 acc = vec3(0.);
    if(k <= 0.) return acc;
    for(int i = 0; i < 3; i++){
        float fi = float(i);
        float x = p.x*(.8 + .2*fi) + fi*4.7;
        float base = mix(y0, y1, .25 + .17*fi) + .45*gfbm(vec2(x*.35 + t*.02*(1. + fi), fi*3.3), 4)
                   + .06*sin(x*2.3 + fi*2. + t*.1);
        float h = p.y - base;
        float patchy = sat(noise(vec2(x*.9 - t*.03, fi*7.))*2.4 - .9);
        float rays = pow(noise(vec2(x*38. + sin(x*3. + t*.2)*2., fi*11. + t*.15)), 2.)*.85 + .25;
        float lower = sstep(-.03, .03, h);
        float decay = exp(-max(h, 0.)/(.2 + .12*noise(vec2(x*3., fi))));
        float curtain = lower*decay*rays*patchy;
        vec3 col = mix(vec3(.15, 1., .5), vec3(.3, .62, 1.), sat(h*2.6));
        col = mix(col, vec3(.85, .25, .65), sat(h*3.5 - 1.1));
        acc += col*curtain*(.75 - fi*.18);
    }
    return acc*k;
}

// cloud density in [0,1] (domain-warped fbm)
float cloudDensity(vec2 p, float t, float cover, float sharp){
    vec2 q = p + .35*vec2(gfbm(p*.8 + vec2(t*.03, 0.), 3), gfbm(p*.8 + vec2(5.2, 1.3 - t*.02), 3));
    float n = fbm(q*1.6 + vec2(t*.02, 0.), 6);
    return sat((n - (1. - cover))*sharp);
}
// lit cloud: returns (colour, alpha). ldir points toward the light in screen space.
vec4 cloudShade(vec2 p, float t, float cover, float sharp, vec2 ldir, vec3 lit, vec3 shade, float silver){
    float d = cloudDensity(p, t, cover, sharp);
    if(d <= 0.001) return vec4(0.);
    float tow = 0.;
    for(int i = 1; i <= 3; i++) tow += cloudDensity(p + ldir*.035*float(i), t, cover, sharp);
    float trans = exp(-tow*.9);
    float edge = sat(1. - d*2.2);
    vec3 col = mix(shade, lit, trans) + lit*silver*edge*trans*2.;
    return vec4(col, d);
}
