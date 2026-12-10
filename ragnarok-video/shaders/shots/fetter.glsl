// 8 · Gleipnir, the silken fetter made of things that do not exist, strains and snaps.
uniform float u_snap, u_strain;

// centre line, twist and visible half-width of the ribbon at x, for one side after the snap
float ribbonY(float x, float t, float side){
    float y = -.02 + .05*(x*x*.15);
    y += u_strain*.006*sin(x*9. - t*60.)*sin(t*31.);
    if(u_snap > 0.){
        float s = u_snap;
        float dx = x - .06;
        if(side*dx > 0.){
            float k = abs(dx);
            y += side*.0 + sin(k*7. - s*16.)*exp(-k*1.2)*(.22*exp(-s*1.2))*min(s*4., 1.)*sign(dx);
            y -= s*s*.35*exp(-k*.8);
        }
    }
    return y;
}

void scene(vec2 p, out vec3 col, out vec4 aux){
    float t = u_time;
    vec2 q = view(p, 1.);
    // dark wet rock, close and slightly soft
    float r = fbm(q*vec2(3., 4.) + 7., 6);
    float r2 = ridged(q*6., 5);
    vec3 rock = mix(vec3(.004, .0035, .004), vec3(.022, .016, .016), r)*(.4 + 1.1*r2*r2);
    float wet = pow(sat(noise(q*14.)*1.4 - .4), 3.);
    rock += vec3(.5, .2, .1)*wet*.05*sstep(-.6, .9, q.x);
    rock += vec3(.35, .08, .03)*exp(-length(q - vec2(1.6, -.5))/1.1)*.12;
    rock *= .35 + .65*exp(-abs(q.y + .02)/.5);
    col = rock;
    // the ribbon (after the snap the two halves recoil and whip)
    float side = q.x < .06 ? -1. : 1.;
    float retract = u_snap > 0. ? u_snap*u_snap*.25 : 0.;
    float gap = .0;
    if(u_snap > 0.) gap = .02 + u_snap*.22 + retract;
    float xr = q.x - .06;
    float exists = u_snap > 0. ? step(gap*.5, abs(xr)) : 1.;
    float y = ribbonY(q.x, t, side);
    float tw = .9*q.x + 1.7 + t*.15 + (u_snap > 0. ? side*u_snap*6.*exp(-abs(xr)) : 0.);
    float hw = .07*(.18 + .82*abs(cos(tw)));
    // fraying: the middle thins as fibres part
    float fray = u_strain*exp(-xr*xr/.02);
    hw *= 1. - .55*fray;
    float dy = q.y - y;
    float px = u_px;
    float band = sstep(hw + px, hw - px, abs(dy))*exists;
    float fib = .6 + .4*noise(vec2(q.x*30., dy/hw*12.)) ;
    float sheen = pow(abs(sin(tw)), 3.);
    float across = dy/max(hw, 1e-4);
    vec3 silk = vec3(.62, .64, .72)*(.18 + 1.1*sheen*(1. - .5*across*across))*fib;
    silk *= .75 + .25*noise(vec2(q.x*260., across*3.));
    silk += vec3(.45, .55, 1.)*.16 + vec3(1., .85, .6)*.12*(1. - abs(across));
    silk *= 1.5;
    col = mix(col, silk, band);
    // faint magic glow along it
    col += vec3(.35, .45, 1.)*exp(-abs(dy)/.06)*.2*exists*(1. - .5*sat(u_snap*2.));
    // loose strands near the break
    if(fray > .02){
        for(int i = 0; i < 9; i++){
            float fi = float(i);
            float sx = .06 + (hash(i*7 + 1) - .5)*.18;
            float a = (hash(i*7 + 2) - .5)*2.2 + sin(t*12. + fi)*.15*u_strain;
            vec2 o = vec2(sx, ribbonY(sx, t, 1.));
            vec2 dir = vec2(cos(a + 1.57), sin(a + 1.57));
            vec2 w = q - o;
            float along = dot(w, dir);
            float acr = abs(w.x*dir.y - w.y*dir.x);
            float len = .03 + .07*hash(i*7 + 3);
            float m = step(0., along*sign(dir.y + .001))*step(abs(along), len)*sstep(.0015, .0005, acr);
            col = mix(col, vec3(.8, .82, .9), m*fray*(u_snap > 0. ? 0. : 1.));
        }
    }
    // the snap: a burst of light and sparks
    if(u_snap > 0.){
        vec2 b = q - vec2(.06, -.02);
        float burst = exp(-length(b)/(.05 + u_snap*.6))*exp(-u_snap*3.5)*3.;
        col += vec3(1., .85, .6)*burst;
        for(int i = 0; i < 26; i++){
            float a = hash(i*13 + 5)*TAU;
            float sp = .6 + 1.6*hash(i*13 + 6);
            vec2 pos = vec2(.06, -.02) + vec2(cos(a), sin(a))*sp*u_snap - vec2(0., .8*u_snap*u_snap);
            vec2 vel = vec2(cos(a), sin(a))*sp - vec2(0., 1.6*u_snap);
            vec2 w = q - pos;
            vec2 vd = normalize(vel);
            float al = dot(w, vd);
            float ac = abs(w.x*vd.y - w.y*vd.x);
            float s = exp(-ac*ac/(.003*.003))*sstep(.0, -.03, al)*sstep(-.07, -.0, al)*exp(-u_snap*2.2);
            col += vec3(1., .7, .35)*s*2.5;
        }
    }
    aux = vec4(0.);
}
