// 17 · The burning: Surtr's fire sweeps the world and Yggdrasil stands in flame.
uniform float u_burn, u_wall;

void scene(vec2 p, out vec3 col, out vec4 aux){
    float t = u_time;
    vec2 qs = view(p, .15);
    // smoke-choked sky lit from below
    float sm = smoke(qs*vec2(.8, 1.3) + vec2(t*.04, -t*.05), t, 1.2);
    vec3 sky = mix(vec3(.02, .008, .008), vec3(.75, .2, .04), sat(1. - (qs.y + .2)*.8)*sm);
    sky += vec3(.4, .1, .02)*sat(-qs.y*.6 + .3);
    col = sky;
    // far mountains glowing at their feet
    vec2 q1 = view(p, .45);
    float r1 = -.35 + ridgeH(q1.x, 2.7, .5, .3)*.6;
    if(q1.y < r1){
        float glow = sstep(-.9, r1, q1.y);
        vec3 c = vec3(.012, .005, .004) + vec3(.9, .25, .05)*pow(sat(1. - (r1 - q1.y)*3.), 3.)*.25*u_burn;
        col = mix(col, c, sat((r1 - q1.y)/(u_px/viewScale(.45)) + .5));
    }
    // the tree
    vec2 q = view(p, 1.);
    float px = u_px/viewScale(1.);
    vec2 n;
    vec4 tr = sdTubesN(0, q, .12, n);
    float d = tr.x;
    float cov = cover(d, px);
    // flames that lick up from every limb
    float lick = flame(q*vec2(1.3, .8), t, 5., 2.2);
    float above = max(d, 0.);
    float patchy = sstep(.42, .62, fbm(q*1.6 + vec2(0., -t*.08), 3));
    float fire = sat(lick*1.8 - .8 - above*14.)*step(-.001, d)*u_burn*patchy;
    col += fireRamp(sat(lick*1.1 - above*7.))*fire*.9;
    if(cov > 0.){
        float emb = fbm(vec2(tr.y*24., tr.z*2.) + t*.3, 4);
        float cracks = pow(sat(emb*1.7 - .85), 3.)*sstep(.5, .7, fbm(q*3. + 7., 3));
        vec3 c = vec3(.006, .003, .003) + fireRamp(.45 + .4*emb)*cracks*u_burn*.6;
        c += fireRamp(.75)*exp(-max(-d, 0.)/.004)*.18*u_burn*patchy;
        col = mix(col, c, cov);
    }
    // the burning plain and a wall of fire
    float ground = -.58 + .03*gnoise(vec2(q.x*2., 3.));
    float wallH = ground + (.25 + .3*fbm(vec2(q.x*2. - t*.3, t*.2), 4))*u_wall;
    float wf = flame(q*vec2(1.2, 1.), t, 3., 1.6);
    float inWall = sat((wallH - q.y)/.15)*step(ground, q.y);
    col += fireRamp(sat(wf*1.1*inWall))*sat(inWall*1.5)*.5*u_wall;
    if(q.y < ground){
        vec3 g = vec3(.02, .007, .005) + fireRamp(.6)*pow(sat(fbm(q*vec2(5., 11.) + vec2(t*.1, t*.3), 4)*1.6 - .45), 3.)*.45;
        col = mix(col, g, sat((ground - q.y)/px + .5));
    }
    // a little shade low in the frame, where the verse is set
    col *= 1. - .35*sstep(-.55, -.95, p.y);
    col += embers(view(p, 1.25), t, .08, .3, .004, .35, 1., 2.)*(.4 + .4*u_burn);
    col += embers(view(p, 2.), t, .14, .45, .008, .22, .9, 5.)*.45;
    aux = vec4(0.);
}
