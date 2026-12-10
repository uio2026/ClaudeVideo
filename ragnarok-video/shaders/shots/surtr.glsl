// 12 · Surtr rises in the south, his sword brighter than the sun; Bifrost breaks under the riders of fire.
uniform float u_rise, u_ignite, u_bif, u_break, u_riders, u_heat;
uniform vec2 u_tip, u_hand;
uniform vec3 u_arc;
uniform float u_arcw;

vec3 fireSky(vec2 q, float t){
    vec3 c = skyGrad(q.y, vec3(.5, .12, .03), vec3(.16, .04, .03), vec3(.025, .012, .02), -.7, 1.3);
    c = mix(c, skyGrad(q.y, vec3(1.1, .38, .08), vec3(.45, .12, .04), vec3(.06, .02, .03), -.7, 1.3), u_heat);
    float sm = smoke(q*vec2(.9, 1.4) + vec2(t*.03, 0.), t, 1.3);
    c *= .45 + .9*sm;
    return c;
}
vec3 bifrostArc(vec2 q, float t){
    float r = length(q - u_arc.xy);
    float x = (r - u_arc.z)/u_arcw;
    float ang = atan(q.y - u_arc.y, q.x - u_arc.x);
    // after the break the arc is cut into pieces that drop away
    float seg = floor(ang*14.);
    float hs = hash(int(seg) + 400);
    float drop = u_break*u_break*(.4 + 1.2*hs);
    if(u_break > 0.){
        q.y += drop;
        r = length(q - u_arc.xy);
        x = (r - u_arc.z)/u_arcw;
    }
    if(abs(x) > 3.) return vec3(0.);
    float h = sat(x*.5 + .5);
    vec3 rb = .5 + .5*cos(TAU*(h*.75 + vec3(0., .33, .67)) + 3.4);
    rb = mix(vec3(.85, .8, .75), rb, .42) + vec3(.5, .08, 0.)*sstep(.3, 1., x);
    float band = sstep(1., .8, abs(x));
    float gaps = u_break > 0. ? sstep(.47, .43, abs(fract(ang*14.) - .5)) : 1.;
    float alive = 1. - sstep(.1, .6, u_break*(.6 + hs));
    vec3 c = (rb*band*.6 + rb*exp(-abs(x)*1.2)*.15)*u_bif*alive*gaps;
    // riders of fire running along the bridge
    float run = fract(ang*2.5 - t*.55);
    float riders = pow(sat(1. - abs(run - .5)*10.), 2.)*band*u_riders*(1. - u_break);
    c += fireRamp(.9)*riders*1.5;
    return c;
}

void scene(vec2 p, out vec3 col, out vec4 aux){
    float t = u_time;
    vec2 qs = view(p, .15);
    col = fireSky(qs, t);
    col += bifrostArc(view(p, .3), t);
    // the giant
    vec2 qg = view(p, .45);
    float px = u_px/viewScale(.45);
    float mat;
    vec3 g = sdGroup(0, qg, .25, mat);
    float edgeN = (fbm(qg*9. + vec2(0., -t*.8), 4) - .5)*.08;
    float d = g.x + edgeN;
    float cov = cover(d, px*1.5);
    // flames licking up from his outline
    float above = max(d, 0.);
    float fl = flame(qg*vec2(1., .7) + vec2(0., 0.), t, 4., 1.6);
    float flames = sat(fl*1.8 - .7 - above*9.)*step(0., d)*sstep(.0, .2, g.z + .2);
    vec3 fcol = fireRamp(sat(fl*1.3 - above*6.))*1.2;
    col += fcol*flames*u_rise;
    if(cov > 0.){
        float depth = max(-d, 0.);
        vec2 v = voronoi(qg*vec2(13., 11.) + vec2(0., -t*.12), 1.);
        float veins = sstep(.56, .7, fbm(qg*2.5 + vec2(0., -t*.05), 4));
        float crack = exp(-v.y*55.)*veins*sat(depth*8. + .1);
        float pulse = .7 + .3*sin(t*3. + v.x*9.);
        vec3 lava = fireRamp(.5 + .35*pulse)*crack*.9*(.4 + .6*u_heat);
        float sm = smoke(qg*3. + vec2(0., -t*.15), t, 1.);
        vec3 basalt = vec3(.012, .007, .006)*(.5 + 1.2*sm);
        vec3 c = basalt + lava;
        c += vec3(1., .45, .12)*exp(-depth/.02)*.35;
        col = mix(col, c, cov);
    }
    // the sword: a blade of fire with a white core
    vec2 be = u_tip - u_hand, bw = qg - u_hand;
    float bh = clamp(dot(bw, be)/dot(be, be), 0., 1.);
    float bd = length(bw - be*bh) - .02*(1. - bh*.6);
    float core = exp(-max(bd, 0.)/(.012 + .01*u_ignite))*u_ignite;
    float wide = exp(-max(bd, 0.)/.2)*u_ignite;
    vec2 tq = qg - u_hand;
    float bfl = flame(vec2(dot(tq, normalize(u_tip - u_hand)), bd*3.)*1.5, t, 3., 2.5);
    col += vec3(1.3, 1.15, .9)*core*4. + vec3(1., .5, .15)*wide*.9 + fireRamp(bfl)*sstep(.12, .0, bd)*u_ignite*1.5;
    // near mountains, black against the fire
    vec2 qm = view(p, .8);
    float ridge = -.5 + ridgeH(qm.x, 17.3, .5, .35)*.7;
    if(qm.y < ridge){
        float rim = sstep(.03, .0, ridge - qm.y);
        vec3 c = vec3(.006, .004, .005) + vec3(1., .35, .1)*rim*.25*(u_heat*.7 + .3);
        col = mix(col, c, sat((ridge - qm.y)/(u_px/viewScale(.8)) + .5));
    }
    // shards of the bridge fall glittering
    if(u_break > 0.){
        vec2 qa = view(p, .3);
        float nearArc = exp(-abs(length(qa - u_arc.xy + vec2(0., u_break*u_break*1.2)) - u_arc.z)/.25);
        vec2 sh = particles(qa + vec2(0., u_break*.9), t, .09, vec2(.02, -.9), .007, .22, .3, .06, .002, 41.);
        vec3 rb = .6 + .4*cos(TAU*(hash1(floor(qa.x*20.))*.75 + vec3(0., .33, .67)) + 3.4);
        col += mix(rb, vec3(1., .6, .3), .4)*sh.x*.9*nearArc*(1. - u_break*.7);
    }
    col += embers(view(p, 1.2), t, .1, .25, .004, .35, .8 + .3*u_heat, 6.)*.6;
    aux = vec4(core*.6 + wide*.1, 0., 0., 0.);
}
