// 6 · The stars fall from the sky over a frozen sea; the earth shakes and the ice splits over fire.
uniform vec4 u_met[48];     // x0, y0, direction angle, start time
uniform vec4 u_met2[48];    // speed, length, brightness, 0
uniform int u_nmet;
uniform float u_crack, u_quake, u_starfade;

vec3 nightSky(vec2 q, float t){
    vec3 c = skyGrad(q.y, vec3(.035, .03, .055), vec3(.012, .012, .03), vec3(.004, .004, .012), -.3, 1.1);
    // the milky band
    float band = exp(-pow((q.y - .25 - q.x*.3)/.25, 2.))*fbm(q*vec2(2., 4.) + 3., 5);
    c += vec3(.05, .045, .07)*band;
    c += stars(q, 40., .09, .6, t)*.55*u_starfade;
    return c;
}
vec3 meteors(vec2 q, float t){
    vec3 acc = vec3(0.);
    for(int i = 0; i < u_nmet; i++){
        vec4 m = u_met[i], m2 = u_met2[i];
        float age = t - m.w;
        if(age < 0. || age > 2.2) continue;
        vec2 dir = vec2(cos(m.z), sin(m.z));
        vec2 head = m.xy + dir*m2.x*age;
        float len = m2.y*sat(age*3.);
        vec2 w = q - head;
        float along = -dot(w, dir);
        float across = abs(w.x*dir.y - w.y*dir.x);
        if(along < -.05 || along > len + .05) continue;
        float tail = sat(1. - along/len)*step(0., along);
        float life = sat(age*6.)*(1. - sstep(1.3, 2.2, age));
        float core = exp(-across*across/(.0016*.0016 + max(along, 0.)*.00008));
        float glowHead = exp(-dot(w, w)/(.018*.018))*1.4 + exp(-dot(w, w)/(.004*.004))*3.;
        vec3 c = mix(vec3(1., .85, .6), vec3(.75, .85, 1.), m2.z > 1.2 ? .2 : .7);
        acc += c*(core*tail*tail*1.6 + glowHead*2.)*life*m2.z;
    }
    return acc;
}

void scene(vec2 p, out vec3 col, out vec4 aux){
    float t = u_time;
    vec2 q = view(p, .2);
    float yh = -.22;
    vec3 sky = nightSky(q, t);
    vec3 met = meteors(q, t);
    col = sky + met;
    // distant mountains on the horizon
    vec2 qm = view(p, .45);
    float ridge = yh + .05 + ridgeH(qm.x, 5.1, .7, .22)*.6;
    // avalanche plumes rise above the ridges when the ground shakes
    float plume = u_quake*sat(fbm(vec2(qm.x*5., (qm.y - ridge)*7. - t*.6), 4)*1.7 - .7)*sstep(.18, .0, qm.y - ridge)*step(ridge, qm.y);
    plume *= sstep(.3, .7, noise(vec2(qm.x*2.2, 4.)));
    col = mix(col, vec3(.12, .12, .16), plume*.8);
    if(qm.y < ridge){
        float snowcap = sstep(.035, .0, ridge - qm.y)*(.5 + .5*noise(qm*60.));
        vec3 c = mix(vec3(.008, .009, .014), vec3(.09, .09, .12), snowcap);
        col = mix(col, c, sat((ridge - qm.y)/(u_px/viewScale(.45)) + .5));
    }
    // frozen sea
    if(q.y < yh){
        float depth = yh - q.y;
        float z = .9/max(depth, .002);
        vec2 ip = vec2(q.x*z, z);
        float n = fbm(ip*vec2(.25, .12), 5);
        vec2 jit = vec2(gnoise(ip*.3), 0.)*.03;
        vec2 mq = vec2(q.x, 2.*yh - q.y) + jit;
        vec3 refl = (nightSky(mq, t)*.55 + meteors(mq, t)*.45)*(.55 + .45*n);
        vec3 ice = vec3(.03, .04, .06)*(.6 + .8*n) + refl;
        // cracks: fissures that open from the centre and glow from below
        vec2 v = voronoi(ip*vec2(.08, .05) + 2., 1.);
        float crack = 1. - sstep(0., .035 + .02*u_crack, v.y);
        float reach = u_crack*60. - length(ip - vec2(0., 30.)) + n*12.;
        float open = sat(reach*.15);
        ice = mix(ice, vec3(.005), crack*open*.8);
        vec3 heat = fireRamp(.55 + .35*noise(ip*.4 + t*.5))*.9;
        ice += heat*crack*open*exp(-v.y*30.)*1.2;
        float fog = exp(-depth*1.5);
        col = mix(ice, vec3(.03, .03, .05), fog*.4);
    }
    aux = vec4(luma(met)*.25, 0., 0., 0.);
}
