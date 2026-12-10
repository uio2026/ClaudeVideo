// ---------------------------------------------------------------- land.glsl
// Layered mountains with lit rock faces and snow, and conifer ridges.

float ridgeH(float x, float seed, float freq, float amp){
    float r = ridged(vec2(x*freq + seed, seed*1.7), 6);
    float s = gfbm(vec2(x*freq*.45 + seed*3.1, seed), 3);
    return amp*(r*.9 + s*.45);
}

// returns vec4(colour, coverage) for a mountain range whose crest is base + ridgeH(x).
// ldir: 3D direction toward the light (x right, y up, z toward viewer).
vec4 mountain(vec2 q, float px, float seed, float base, float amp, float freq,
              vec3 ldir, vec3 lightCol, vec3 rock, vec3 snow, vec3 amb, float snowAmt){
    float h = base + ridgeH(q.x, seed, freq, amp);
    float d = q.y - h;
    float cov = sstep(px, -px, d);
    if(cov <= 0.) return vec4(0.);
    vec2 uv = vec2(q.x*freq*2.6, (q.y - h)*freq*5.2 + q.x*freq*.7) + seed*3.;
    float e = .012;
    float H0 = ridged(uv, 5), Hx = ridged(uv + vec2(e, 0.), 5), Hy = ridged(uv + vec2(0., e), 5);
    // faces tilt away from the crest line, so slopes read as ridges falling from the peaks
    float slope = (ridgeH(q.x + .01, seed, freq, amp) - ridgeH(q.x - .01, seed, freq, amp))/.02;
    vec3 n = normalize(vec3(-(Hx - H0)/e*.55 - slope*.9, .35 - (Hy - H0)/e*.35, 1.));
    float diff = sat(dot(n, ldir));
    float up = sat(n.y*1.4 + .25);
    float depth = sat(-d*4.);
    float snowMask = sat((up - .35 + snowAmt*.6 - depth*.6)*3.)*snowAmt;
    snowMask *= .75 + .25*noise(uv*6.);
    vec3 alb = mix(rock*(.75 + .5*H0), snow, snowMask);
    vec3 col = alb*(amb + lightCol*diff);
    col += lightCol*.25*pow(sat(dot(reflect(-ldir, n), vec3(0, 0, 1))), 8.)*snowMask;
    return vec4(col, cov);
}

// height of a conifer skyline at x: triangular crowns on a jittered grid
float pines(float x, float base, float h, float cell, float seed){
    float y = base;
    float c = floor(x/cell);
    for(int i = -2; i <= 2; i++){
        float ci = c + float(i);
        vec4 r = hash4(ivec2(int(ci), int(seed*97.)));
        float cx = (ci + r.x)*cell;
        float th = h*(.45 + .75*r.y);
        float w = th*(.22 + .1*r.z);
        float dx = abs(x - cx);
        // tiered crown: slightly jagged edges
        float tier = 1. - dx/w;
        tier -= .07*abs(sin((dx/w)*9. + r.w*6.));
        y = max(y, base + th*tier);
    }
    return y;
}
