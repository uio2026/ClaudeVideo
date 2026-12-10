// 18 · The burning land sinks into the sea in towers of steam.
uniform float u_sink, u_fire, u_steam, u_yh;

void scene(vec2 p, out vec3 col, out vec4 aux){
    float t = u_time;
    vec2 qs = view(p, .15);
    float sm = smoke(qs*vec2(.7, 1.2) + vec2(t*.03, -t*.03), t, 1.2);
    vec3 sky = mix(vec3(.012, .008, .009), vec3(.45, .14, .05), sat(1. - (qs.y + .1)*.9)*sm*u_fire);
    col = sky;
    vec2 q = view(p, .6);
    float px = u_px/viewScale(.6);
    float yh = u_yh;
    // the land: a burning range whose base drops below the sea
    float land = -.05 - u_sink*1.1 + ridgeH(q.x, 6.6, 1.3, .45)*sstep(1.9, .9, abs(q.x - .1)) + .45*exp(-pow((q.x - .15)/.45, 2.)) - .35*sstep(.8, 1.9, abs(q.x - .1));
    float water = yh;
    float lcov = step(q.y, land)*step(water, q.y);
    if(lcov > 0.){
        float n = fbm(q*vec2(3., 4.) + vec2(0., t*.1), 5);
        vec3 c = vec3(.012, .006, .005)*(.6 + n);
        float lava = pow(sat(fbm(q*vec2(3., 7.) + vec2(0., -t*.4), 4)*2.3 - 1.45), 2.);
        c += fireRamp(.5 + .3*lava)*lava*.9*u_fire;
        c += fireRamp(.7)*sstep(.02, .0, land - q.y)*.25*u_fire;
        col = mix(col, c, sat((land - q.y)/px + .5));
        float fl = flame(q*vec2(1.5, 1.), t, 4., 2.);
        col += fireRamp(sat(fl*1.))*sat(fl*1.6 - 1.05)*sstep(.0, .06, q.y - land + .06)*u_fire*.35;
    }
    // flames above the crests
    float fl2 = flame(q*vec2(1.3, .9), t, 4., 2.2);
    float abv = max(q.y - land, 0.);
    col += fireRamp(sat(fl2*1.1 - abv*4.))*sat(fl2*1.7 - .75 - abv*9.)*step(water, q.y)*u_fire*.55*sstep(.4, .9, fbm(vec2(q.x*2., 1.), 3) + .4);
    // the sea
    if(q.y < water){
        float z = .8/max(water - q.y, .002);
        vec2 sp = vec2(q.x*z, z);
        float w = fbm(sp*vec2(.3, .15) + vec2(0., t*.2), 4);
        vec3 refl = mix(sky, fireRamp(.6)*u_fire, .35)*sstep(-.6, water, q.y);
        float ripple = .5 + .5*sin(sp.x*1.5 + w*6. + t*2.);
        col = vec3(.004, .005, .007) + refl*(.25 + .4*w)*(.6 + .4*ripple);
        // the glow of the burning land on the water
        float lx = exp(-pow((q.x - .1)/1.1, 2.));
        col += fireRamp(.6)*lx*sstep(-.75, water, q.y)*.35*u_fire*w;
    }
    // steam where fire meets the sea
    float meet = sstep(1.6, .6, abs(q.x - .1))*u_steam;
    vec2 sq = q - vec2(0., water);
    float st = smoke(sq*vec2(1.6, 1.) + vec2(0., -t*.25), t, 1.6);
    float plume = sat(st*1.6 - .55)*exp(-max(sq.y, 0.)/.7)*step(-.05, sq.y)*meet;
    vec3 steam = mix(vec3(.3, .28, .3), vec3(.9, .45, .2), exp(-max(sq.y, 0.)/.25)*u_fire);
    col = mix(col, steam*(.35 + .5*st), plume*.85);
    col += embers(view(p, 1.2), t, .1, .3, .004, .35*u_fire, .9, 12.)*.6;
    aux = vec4(0.);
}
