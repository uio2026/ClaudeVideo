// 15 · Thor walks nine steps from the dead serpent through its venom, and falls.
uniform float u_mist, u_fallen, u_dustpuff;
uniform vec2 u_thor;

void scene(vec2 p, out vec3 col, out vec4 aux){
    float t = u_time;
    vec2 qs = view(p, .2);
    vec3 sky = skyGrad(qs.y, vec3(.75, .3, .08), vec3(.3, .1, .05), vec3(.05, .025, .03), -.4, 1.2);
    sky *= .5 + .8*smoke(qs*vec2(.9, 1.6) + vec2(t*.04, 0.), t, 1.4);
    col = sky;
    vec2 q = view(p, 1.);
    float px = u_px/viewScale(1.);
    // a far burning ridge
    vec2 q1 = view(p, .5);
    float ridge = -.25 + ridgeH(q1.x, 8.8, .6, .22)*.5;
    if(q1.y < ridge){
        vec3 c = mix(vec3(.04, .015, .01), col*.5, .45) + vec3(1., .35, .08)*sstep(.02, .0, ridge - q1.y)*.3;
        col = mix(col, c, sat((ridge - q1.y)/(u_px/viewScale(.5)) + .5));
    }
    // the ash plain
    float yh = -.42;
    if(q.y < yh){
        float z = .6/max(yh - q.y, .003);
        vec2 g = vec2(q.x*z, z);
        float n = fbm(g*vec2(.5, .3), 5);
        vec3 c = mix(vec3(.018, .012, .011), vec3(.07, .045, .036), n);
        c += vec3(.9, .3, .06)*pow(sat(noise(g*1.5)*1.6 - .7), 4.)*.6;
        float fog = exp(-(yh - q.y)*5.);
        col = mix(c, sky*.55, fog*.5);
    }
    // the venom: a sick yellow-green mist that clings to him
    vec2 m = q - u_thor - vec2(0., .28);
    float mist = smoke(m*2.5 + vec2(-t*.15, -t*.1), t, 1.6)*exp(-length(m*vec2(.8, 1.3))/.5)*u_mist;
    // Thor
    float mat;
    vec3 h = sdGroup(0, q, .03, mat);
    float cov = cover(h.x, px);
    vec3 hc = vec3(.008, .006, .005) + vec3(1., .5, .18)*sat(dot(h.yz, normalize(vec2(-.6, .5))))*exp(-max(-h.x, 0.)/.008)*.7;
    col = mix(col, hc, cov);
    col = mix(col, vec3(.35, .4, .08), sat(mist*1.6 - .5)*.55);
    // ash kicked up where he falls
    vec2 dq = q - u_thor - vec2(.2, 0.);
    float puff = smoke(dq*4. + vec2(0., -t*.3), t, 1.)*exp(-length(dq*vec2(.6, 1.8))/.25)*u_dustpuff;
    col = mix(col, vec3(.25, .16, .12), sat(puff*1.8 - .5)*.6);
    // falling ash and embers
    vec2 a = particles(view(p, 1.5), t, .06, vec2(.05, -.1), .003, .5, .7, .05, .001, 51.);
    col += vec3(.45, .38, .35)*a.x*.4;
    col += embers(view(p, 1.2), t, .13, .15, .004, .25, .8, 9.)*.4;
    aux = vec4(0.);
}
