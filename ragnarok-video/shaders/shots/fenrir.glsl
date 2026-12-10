// 9 · Fenrir: two eyes open in the dark; the freed wolf rises on its crag and howls.
uniform vec2 u_eye1, u_eye2;
uniform float u_eyes, u_breath, u_sky;
uniform vec2 u_mouth;

void scene(vec2 p, out vec3 col, out vec4 aux){
    float t = u_time;
    vec2 qs = view(p, .2);
    // a starless sky, red with distant fire at the horizon
    vec3 sky = skyGrad(qs.y, vec3(.32, .07, .03), vec3(.07, .025, .03), vec3(.01, .008, .015), -.9, .9);
    float cl = fbm(qs*vec2(1.3, 3.5) + vec2(t*.05, 0.), 5);
    sky *= .7 + .6*cl;
    col = sky*u_sky;
    vec2 q = view(p, 1.);
    float px = u_px/viewScale(1.);
    // the crag
    float crag = -.55 - .35*sstep(.2, 1.4, abs(q.x - .1)) + .06*ridged(vec2(q.x*2.5, 1.), 4) - .08*sstep(-.2, -1.3, q.x - .1);
    // the wolf
    float mat;
    vec3 sd = sdGroup(0, q, .2, mat);
    float fur = (fbm(q*30. + vec2(0., t*.2), 3) - .5)*.022 + (noise(q*90.) - .5)*.008;
    float d = sd.x + fur;
    float cov = cover(d, px*1.2);
    vec2 ldir = normalize(vec2(-.25, -1.));
    float rimk = sat(dot(sd.yz, ldir))*exp(-max(-d, 0.)/.012);
    vec3 wolf = vec3(.008, .006, .007) + vec3(1., .3, .08)*rimk*.9*u_sky;
    wolf += vec3(1., .45, .15)*sat(dot(sd.yz, vec2(.6, .5)))*exp(-max(-d, 0.)/.006)*.25*u_sky;
    // eyes: the light within lights the fur around them
    float e1 = length(q - u_eye1), e2 = length(q - u_eye2);
    float eyes = (exp(-e1*e1/(.007*.007)) + .35*exp(-e2*e2/(.005*.005)))*u_eyes;
    float eyeGlow = (exp(-e1/.05) + .6*exp(-e2/.05))*u_eyes;
    wolf += vec3(1., .55, .12)*eyeGlow*.25*sstep(.0, -.04, d);
    col = mix(col, wolf, cov);
    if(q.y < crag){
        float r = fbm(q*vec2(4., 6.), 5);
        vec3 rc = vec3(.01, .008, .008)*(.6 + r) + vec3(.6, .15, .05)*sstep(.03, .0, crag - q.y)*.25*u_sky;
        col = mix(col, rc, sat((crag - q.y)/px + .5));
    }
    col += vec3(1.6, .75, .2)*eyes*3.;
    col += vec3(1., .5, .15)*eyeGlow*.08;
    // breath in the cold air
    if(u_breath > 0.){
        vec2 b = q - u_mouth;
        float plume = smoke(b*3. + vec2(-t*.15, -t*.25), t, 2.)*exp(-length(b*vec2(1., 1.6))/.15);
        col += vec3(.5, .3, .25)*sat(plume*1.5 - .3)*u_breath*.5;
    }
    // ash on the wind
    vec2 a = particles(view(p, 1.5), t, .07, vec2(-.05, -.04), .0025, .4, .8, .02, .001, 9.);
    col += vec3(.5, .35, .3)*a.x*.4*u_sky;
    col += embers(view(p, 1.3), t, .14, .12, .004, .25, .7, 3.)*.4*u_sky;
    aux = vec4(eyes*.2, 0., 0., 0.);
}
