// 20 · A new sun; the earth rises a second time from the sea, streaming, evergreen.
uniform float u_sunup, u_rise, u_green;
uniform vec2 u_sunp;

vec3 dawnSky(vec2 q){
    vec3 c = skyGrad(q.y, vec3(1.15, .5, .22), vec3(.3, .26, .42), vec3(.02, .05, .17), -.15, 1.);
    c = mix(vec3(.02, .02, .05), c, u_sunup);
    float h = length((q - u_sunp)*vec2(.5, 1.));
    c += vec3(1., .55, .25)*exp(-h/.6)*.45*u_sunup + vec3(1., .75, .45)*exp(-h/.2)*.3*u_sunup;
    float cl = fbm(q*vec2(1., 3.5) + vec2(u_time*.02, 0.), 5);
    c = mix(c, mix(vec3(.25, .15, .2), vec3(1., .62, .4), exp(-h/.8)), sat(cl*1.5 - .7)*.6*u_sunup);
    return c;
}

// a green island lifting out of the water: returns (colour, coverage)
vec4 island(vec2 q, float px, float seed, float cx, float w, float h, float lift, vec3 L){
    float x = (q.x - cx)/w;
    float shape = sat(1. - x*x);
    float top = -.6 + lift + h*shape*(.75 + .35*fbm(vec2(q.x*3. + seed, seed), 4)) + .03*gnoise(vec2(q.x*12., seed));
    float cov = sat((top - q.y)/px + .5)*step(abs(x), 1.);
    if(cov <= 0.) return vec4(0.);
    float depth = top - q.y;
    float slope = -2.*x*h/w;
    vec3 nrm = normalize(vec3(-slope*.6 + (fbm(q*4. + seed, 3) - .5)*.6, .6, 1.));
    float dif = sat(dot(nrm, L));
    // backlit by the low sun: dark green slopes with a golden rim along the crest
    float grass = sat(.35 + u_green*.9 - sstep(.0, .5, depth)*.3);
    vec3 rock = vec3(.035, .03, .035)*(.7 + .6*fbm(q*vec2(4., 10.) + seed, 4));
    vec3 green = mix(vec3(.012, .04, .015), vec3(.05, .12, .03), fbm(q*vec2(3., 5.) + seed, 3));
    vec3 c = mix(rock, green, grass);
    c *= .55 + .9*dif*u_sunup;
    c += vec3(1.2, .8, .4)*sstep(.01, .0, depth)*.55*u_sunup*(.6 + .4*noise(q*40.));
    c += vec3(.6, .4, .25)*exp(-depth/.06)*.15*u_sunup;
    // water streaming off the new land in white threads
    float stream = pow(sat(noise(vec2(q.x*110. + seed, 0.))*3. - 2.35), 1.5)*sat(1. - u_rise*1.25);
    float run = fbm(vec2(q.x*80., q.y*8. + u_time*3.), 3);
    c = mix(c, vec3(.9, .8, .65)*(.3 + .7*u_sunup), stream*run*sstep(.35, .0, depth)*.6);
    return vec4(c, cov);
}

void scene(vec2 p, out vec3 col, out vec4 aux){
    float t = u_time;
    vec2 qs = view(p, .12);
    col = dawnSky(qs);
    vec3 sunE = sun(qs, u_sunp, .045, vec3(1.2, .85, .55), 1.)*u_sunup*sstep(-.15, -.1, qs.y);
    col += sunE;
    vec3 L = normalize(vec3(u_sunp.x - .1, .35, .4));
    float yh = -.12;
    // islands at three depths
    vec2 q1 = view(p, .4);
    vec4 a = island(q1, u_px/viewScale(.4), 3., -1.1, .9, .55, (yh + .6) - .3 + u_rise*.42, L);
    a.rgb = mix(a.rgb, dawnSky(vec2(q1.x, yh + .05))*.8, .3);
    col = mix(col, a.rgb, a.a*step(yh, q1.y));
    vec2 q2 = view(p, .65);
    vec4 b = island(q2, u_px/viewScale(.65), 9., .95, 1.1, .75, (yh + .6) - .55 + u_rise*.7, L);
    b.rgb = mix(b.rgb, dawnSky(vec2(q2.x, yh + .05)), .08);
    col = mix(col, b.rgb, b.a*step(yh, q2.y));
    // the sea, mirror-calm, with the sun's road
    vec2 q = view(p, 1.);
    if(q.y < yh){
        float z = .6/max(yh - q.y, .002);
        vec2 sp = vec2(q.x*z, z);
        float w = gfbm(sp*vec2(.4, .2) + vec2(0., t*.15), 4);
        vec2 mq = vec2(q.x + w*.02, 2.*yh - q.y + w*.03);
        vec3 refl = dawnSky(mq)*.55;
        float road = exp(-pow((q.x - u_sunp.x*.9)/(.05 + (yh - q.y)*.5), 2.))*(.5 + .5*sin(sp.y*.8 + w*10.));
        vec3 c = vec3(.01, .02, .03) + refl + vec3(1.2, .7, .35)*road*.6*u_sunup;
        // the islands reflected
        float iy = 2.*yh - q.y;
        vec4 rb = island(vec2(q2.x, iy), u_px, 9., .95, 1.1, .75, (yh + .6) - .55 + u_rise*.7, L);
        c = mix(c, rb.rgb*.5, rb.a*.7*step(yh, iy));
        col = c;
        // foam where the risen land meets the water
        float foam = exp(-(yh - q.y)/.01)*sat(noise(vec2(q.x*30., t))*1.5 - .4)*b.a;
        col += vec3(.7, .65, .6)*foam*.0;
    }
    // mist and spray
    float mist = smoke(q*vec2(1.5, 3.) + vec2(t*.05, 0.), t, 1.2)*exp(-pow((q.y - yh)/.15, 2.));
    col = mix(col, vec3(1., .8, .65)*.6*u_sunup + .05, sat(mist*1.4 - .5)*.45);
    float occl = max(a.a*step(yh, q1.y), b.a*step(yh, q2.y));
    aux = vec4(luma(sunE)*.35*(1. - occl), 0., 0., 0.);
}
