// 11 · Heimdall on the cliff blows the Gjallarhorn; Bifrost burns behind him; the sky ripples.
uniform vec2 u_bell;
uniform float u_blow;
uniform vec4 u_waves;     // radii of up to four expanding rings (negative = none)
uniform vec3 u_arc;       // Bifrost: centre x, centre y, radius
uniform float u_arcw, u_bif;

vec3 duskSky(vec2 q, float t){
    vec3 c = skyGrad(q.y, vec3(.55, .16, .07), vec3(.14, .05, .07), vec3(.02, .015, .035), -.6, 1.2);
    float cl = fbm(q*vec2(1.2, 2.8) + vec2(t*.04, 0.), 6);
    float cl2 = fbm(q*vec2(2.5, 6.) + vec2(-t*.03, 1.), 4);
    vec3 lit = vec3(.9, .35, .15)*(1. - sat(q.y*.8));
    c = mix(c, c*.35 + lit*cl2*.5, sat(cl*1.6 - .6));
    return c;
}
vec3 bifrost(vec2 q, float t, float k){
    if(k <= 0.) return vec3(0.);
    float r = length(q - u_arc.xy);
    float x = (r - u_arc.z)/u_arcw;          // -1..1 across the band
    if(abs(x) > 3.) return vec3(0.);
    float h = sat(x*.5 + .5);
    vec3 rb = .5 + .5*cos(TAU*(h*.75 + vec3(0., .33, .67)) + 3.4);
    rb = mix(vec3(.85, .8, .75), rb, .42) + vec3(.5, .08, 0.)*sstep(.3, 1., x);
    float band = sstep(1., .8, abs(x));
    float ang = atan(q.y - u_arc.y, q.x - u_arc.x);
    float shimmer = .7 + .3*noise(vec2(ang*60. - t*2., x*3.));
    float fade = sstep(-.2, .3, q.y + .5);
    float veil = .55 + .45*sstep(.35, .65, fbm(q*vec2(2., 5.) + vec2(t*.05, 0.), 4));
    return (rb*band*shimmer*.55 + rb*exp(-abs(x)*1.1)*.18)*k*fade*veil;
}

void scene(vec2 p, out vec3 col, out vec4 aux){
    float t = u_time;
    vec2 qs = view(p, .2);
    // the horn's blast bends the clouds as it passes
    vec2 qb = view(p, 1.);
    vec2 off = vec2(0.);
    float ringLight = 0.;
    for(int i = 0; i < 4; i++){
        float R = u_waves[i];
        if(R < 0.) continue;
        vec3 sw = shockwave(qb, u_bell, R, .04 + R*.06, .045*exp(-R*.5));
        off += sw.xy;
        ringLight += sw.z*exp(-R*1.4)*.35;
    }
    vec2 qd = qs + off;
    col = duskSky(qd, t);
    col += bifrost(view(p, .35) + off*.5, t, u_bif);
    col += vec3(1., .75, .5)*ringLight*.25*u_blow;
    // far sea and headlands
    vec2 q1 = view(p, .5);
    float sea = -.45;
    if(q1.y < sea){
        float z = .9/max(sea - q1.y, .003);
        float n = fbm(vec2(q1.x*z*.4, z*.6) + vec2(0., t*.3), 4);
        vec3 w = mix(vec3(.02, .015, .02), vec3(.35, .1, .05), pow(n, 3.)*sstep(-.9, -.45, q1.y));
        col = w + bifrost(vec2(q1.x, 2.*sea - q1.y), t, u_bif)*.15;
    }
    float head = sea + .12 + .1*ridged(vec2(q1.x*1.5 + 4., 2.), 4) - .2*sstep(-.4, .6, q1.x);
    if(q1.y < head && q1.x < .4){
        col = mix(col, vec3(.02, .01, .015), sat((head - q1.y)/(u_px/viewScale(.5)) + .5));
    }
    // the cliff and Heimdall
    vec2 q = view(p, 1.);
    float px = u_px/viewScale(1.);
    float cliffTop = -.25 + .02*noise(vec2(q.x*20., 1.)) - .9*sstep(.25, -.05, q.x);
    cliffTop -= .25*sstep(1.4, 2.2, q.x);
    if(q.y < cliffTop){
        float r = fbm(q*vec2(5., 8.), 5);
        vec3 rc = vec3(.012, .008, .01)*(.6 + r*.8);
        rc += vec3(.8, .3, .12)*sstep(.025, .0, cliffTop - q.y)*.2;
        col = mix(col, rc, sat((cliffTop - q.y)/px + .5));
    }
    float mat;
    vec3 h = sdGroup(0, q, .03, mat);
    float cov = cover(h.x, px);
    vec3 hc = vec3(.01, .007, .008) + vec3(1., .45, .2)*sat(dot(h.yz, normalize(vec2(-.8, .3))))*exp(-max(-h.x, 0.)/.006)*.6;
    col = mix(col, hc, cov);
    // snow and grit blown back off the cliff by the blast
    vec2 a = particles(view(p, 1.4), t, .07, vec2(-.25 - .6*u_blow, .03), .0025, .12 + .25*u_blow, .5, .025, .0, 31.);
    col += vec3(.9, .55, .35)*a.x*.3;
    aux = vec4(luma(bifrost(view(p, .35), t, u_bif))*.15 + ringLight*.2*u_blow, 0., 0., 0.);
}
