// 7 · Yggdrasil shudders where it stands; snow pours from its limbs.
uniform vec4 u_casc[16];   // x, y, release time, width
uniform int u_ncasc;
uniform float u_shud, u_glowroot;
uniform vec2 u_halo;

vec3 tsky(vec2 q, float t){
    vec3 c = skyGrad(q.y, vec3(.06, .05, .09), vec3(.025, .025, .055), vec3(.006, .007, .02), -.8, 1.4);
    c += stars(q, 40., .12, .6, t)*.4;
    float h = length(q - u_halo);
    c += vec3(.25, .3, .45)*exp(-h/.9)*.35 + vec3(.5, .55, .7)*exp(-h/.25)*.12;
    return c;
}

void scene(vec2 p, out vec3 col, out vec4 aux){
    float t = u_time;
    vec2 qs = view(p, .15);
    col = tsky(qs, t);
    // distant snowy ridges
    vec2 q1 = view(p, .5);
    vec3 L = normalize(vec3(.3, .6, -.4));
    vec4 m = mountain(q1, u_px/viewScale(.5), 4.4, -1.05, .3, .5, L, vec3(.3, .34, .45), vec3(.05, .055, .08),
                      vec3(.3, .34, .45), vec3(.03, .035, .06), .8);
    col = mix(col, m.rgb, m.a);
    vec2 q = view(p, 1.);
    float px = u_px/viewScale(1.);
    // the rise the tree stands on
    float hill = -1.02 + .33*exp(-q.x*q.x*.5) + .03*gfbm(vec2(q.x*2., 1.), 3);
    // the ash
    vec2 n;
    vec4 tr = sdTubesN(0, q, .05, n);
    float d = tr.x - .004*gnoise(q*60.);
    float cov = cover(d, px*.8);
    if(cov > 0.){
        float v = tr.z;
        float lightUp = sat(n.y*.8 + .2);
        float bark = fbm(vec2(tr.y*14., v*3.), 4);
        vec3 c = vec3(.012, .011, .014)*(.6 + .8*bark);
        float snow = sstep(.15, .55, n.y)*sstep(-.2, .3, v*sign(n.y + .001))*.0 + sstep(.25, .75, n.y);
        snow *= .65 + .35*noise(q*80.);
        snow *= 1. - .5*sat(u_shud*.6);
        c = mix(c, vec3(.5, .55, .68)*(.55 + .45*lightUp), snow*.9);
        // rim from the cold halo behind
        float rimk = sat(dot(n, normalize(u_halo - q)))*exp(-max(-d, 0.)/.008);
        c += vec3(.35, .42, .6)*rimk*.6;
        col = mix(col, c, cov);
    }
    if(q.y < hill){
        vec3 g = mix(vec3(.18, .2, .27), vec3(.36, .4, .5), fbm(q*vec2(2., 7.), 4));
        g *= .5 + .5*sstep(hill - .4, hill, q.y);
        col = mix(col, g, sat((hill - q.y)/px + .5));
    }
    // glow among the roots, where the dragon gnaws
    col += vec3(1., .35, .1)*u_glowroot*exp(-length((q - vec2(0., -.9))*vec2(.8, 2.))/.25)*.5;
    // snow pouring from the limbs
    for(int i = 0; i < u_ncasc; i++){
        vec4 c4 = u_casc[i];
        float age = t - c4.z;
        if(age < 0. || age > 3.5) continue;
        float fall = .5*2.2*age*age + .2*age;
        vec2 dq = q - c4.xy;
        if(dq.y > .02 || dq.y < -fall) continue;
        float depthIn = -dq.y/max(fall, 1e-3);
        float w = c4.w*(.6 + depthIn*2.6 + age*.5);
        float col_ = exp(-dq.x*dq.x/(w*w));
        float puff = fbm(vec2(dq.x*9., dq.y*4. + age*3.), 5);
        float dens = col_*sat(puff*1.6 - .45)*sstep(1., .55, depthIn)*(1. - sstep(1.2, 3.5, age))*(1. - .5*depthIn);
        col = mix(col, vec3(.55, .6, .74), sat(dens*1.1)*.32);
    }
    // drifting snow in the air, shaken loose
    vec2 a = particles(view(p, 1.6), t, .08, vec2(.03, -.12), .004, .4 + .4*u_shud, .6, .05, .002, 7.);
    col += vec3(.7, .75, .9)*a.x*.4;
    aux = vec4(0.);
}
