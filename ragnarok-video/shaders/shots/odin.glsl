// 14 · Odin rides at the wolf whose jaws reach from earth to sky; darkness; two ravens fly out.
uniform vec2 u_eye;
uniform float u_black, u_reveal, u_throat;

vec3 battleSky(vec2 q, float t){
    vec3 c = skyGrad(q.y, vec3(.9, .28, .06), vec3(.3, .08, .04), vec3(.05, .02, .03), -.8, 1.2);
    c *= .45 + .9*smoke(q*vec2(1., 1.5) + vec2(t*.06, 0.), t, 1.4);
    return c;
}

void scene(vec2 p, out vec3 col, out vec4 aux){
    float t = u_time;
    vec2 qs = view(p, .2);
    col = battleSky(qs, t);
    vec2 q = view(p, 1.);
    float px = u_px/viewScale(1.);
    // the plain
    float ground = -.62 + .02*gnoise(vec2(q.x*3., 1.));
    if(q.y < ground){
        vec3 g = vec3(.02, .01, .008)*(.6 + fbm(q*vec2(3., 12.), 4));
        col = mix(col, g, sat((ground - q.y)/px + .5));
    }
    float dust = smoke(q*2. + vec2(t*.4, 0.), t, 1.5)*exp(-pow((q.y - ground)/.12, 2.));
    col = mix(col, vec3(.3, .12, .06), sat(dust*1.4 - .5)*.6);
    // the wolf
    float mat;
    vec3 w = sdGroup(0, q, .25, mat);
    float fur = (fbm(q*14., 3) - .5)*.03;
    float d = w.x + fur;
    float cov = cover(d, px*1.2);
    vec2 ldir = normalize(vec2(.3, .4));
    vec3 wc = vec3(.006, .004, .004) + vec3(1., .4, .12)*sat(dot(w.yz, ldir))*exp(-max(-d, 0.)/.02)*.6;
    if(mat > 1.5 && mat < 2.5) wc += vec3(.25, .12, .08)*exp(-max(-d, 0.)/.01)*.6;   // teeth catch the light
    col = mix(col, wc, cov);
    // the throat glows between the jaws
    col += vec3(1., .3, .06)*u_throat*exp(-length((q - u_eye - vec2(-.6, -.45))*vec2(.6, 1.))/.35)*.25*(1. - cov*.7);
    float e = length(q - u_eye);
    col += vec3(1.6, .8, .2)*(exp(-e*e/(.018*.018))*3. + exp(-e/.12)*.25);
    // Sleipnir and the All-father
    vec3 h = sdGroup(1, q, .02, mat);
    vec3 hc = vec3(.008, .005, .005) + vec3(1., .55, .2)*sat(dot(h.yz, ldir))*exp(-max(-h.x, 0.)/.006)*.7;
    col = mix(col, hc, cover(h.x, px));
    // darkness after the jaws close, then the ravens against a smoking sky
    col *= 1. - u_black;
    vec3 after = battleSky(qs*.8 + vec2(0., .2), t)*u_reveal*.6;
    col += after*u_black;
    vec3 r = sdGroup(2, q, .02, mat);
    vec3 rc = vec3(.01, .008, .01) + vec3(.9, .4, .15)*sat(dot(r.yz, vec2(0., 1.)))*exp(-max(-r.x, 0.)/.005)*.5*u_reveal;
    col = mix(col, rc, cover(r.x, px)*u_black);
    col += embers(view(p, 1.3), t, .12, .2, .004, .3, .9, 4.)*.5*(1. - u_black*.7);
    aux = vec4(0.);
}
