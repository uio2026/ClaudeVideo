// 3 · Fimbulwinter: three winters with no summer; a blizzard over fjords; the last hearth goes out.
uniform float u_white, u_hearth, u_wind;
uniform vec2 u_sunp;

vec3 wsky(vec2 q){
    vec3 c = skyGrad(q.y, vec3(.40, .44, .50), vec3(.19, .23, .31), vec3(.06, .08, .13), -.5, 1.2);
    float cl = fbm(q*vec2(1.1, 3.2) + vec2(u_time*.04, 0.), 5);
    return c*(.78 + .4*cl);
}

// a turf longhouse on the slope: returns (colour, coverage); its doorway glows while the hearth burns
vec4 longhouse(vec2 q, vec2 at, float px, vec3 amb, out float glow){
    vec2 d = q - at;
    d /= 1.6;
    float w = .2;
    float roofTop = .075*sqrt(max(1. - (d.x/w)*(d.x/w), 0.));
    float inside = step(abs(d.x), w)*step(d.y, roofTop + .012)*step(-.05, d.y);
    float edge = min(min(w - abs(d.x), roofTop + .012 - d.y), d.y + .05);
    float cov = sat(edge/px + .5)*inside;
    float wall = sstep(.006, -.006, d.y + .028);
    float gable = sstep(.012, .0, w - abs(d.x))*.0;
    vec3 roof = vec3(.6, .64, .72)*(.75 + .25*sat(d.y/.08));
    vec3 c = mix(roof, vec3(.03, .025, .025), max(wall, gable))*(amb*1.6 + .25);
    vec2 door = d - vec2(.05, -.026);
    float dm = step(abs(door.x), .012)*step(abs(door.y), .022);
    c = mix(c, vec3(1.8, .75, .25)*u_hearth*(.85 + .15*sin(u_time*13.)*sin(u_time*7.3)), dm);
    glow = exp(-length(door)/.04)*u_hearth;
    return vec4(c, cov);
}

void scene(vec2 p, out vec3 col, out vec4 aux){
    float t = u_time;
    vec2 qs = view(p, .1);
    col = wsky(qs);
    vec3 sunE = sun(qs, u_sunp, .04, vec3(1., .95, .85), .7)*.5;
    sunE += iceHalo(qs, u_sunp, .3, .32);
    col += sunE;
    vec3 L = normalize(vec3(-.45, .55, .35));
    vec3 lc = vec3(.72, .74, .8);

    // far, mid and near ranges with fog between them
    vec2 q1 = view(p, .28);
    vec4 m = mountain(q1, u_px/viewScale(.28), 11.3, -.04, .48, .42, L, lc, vec3(.28, .31, .38), vec3(.78, .82, .9),
                      vec3(.3, .34, .42), .95);
    m.rgb = mix(m.rgb, wsky(vec2(q1.x, -.05)), .68);
    col = mix(col, m.rgb, m.a);
    col = mix(col, vec3(.52, .56, .63), sstep(.05, -.35, q1.y)*.4);
    vec2 q2 = view(p, .5);
    m = mountain(q2, u_px/viewScale(.5), 23.7, -.3, .36, .62, L, lc, vec3(.16, .18, .23), vec3(.72, .77, .86),
                 vec3(.18, .21, .28), .85);
    m.rgb = mix(m.rgb, wsky(vec2(q2.x, -.25)), .42);
    col = mix(col, m.rgb, m.a);

    // the frozen fjord: a flat sheet of wind-scoured ice
    vec2 q3 = view(p, .72);
    float shore = -.46 + .025*gnoise(vec2(q3.x*2., 1.));
    if(q3.y < shore){
        float z = 1./max(shore - q3.y + .03, .03);
        vec2 ip = vec2(q3.x*z*.6, z);
        float streak = fbm(vec2(ip.x*.8 - t*.9*u_wind, ip.y*.15), 4);
        vec3 ice = mix(vec3(.34, .42, .52), vec3(.62, .68, .78), streak);
        ice = mix(ice, wsky(vec2(q3.x, -q3.y*.5)), .25);
        float cr = 1. - sstep(0., .04, voronoi(ip*.35, 1.).y);
        ice *= 1. - .25*cr;
        col = ice;
    }
    // near hills with conifers
    vec2 q4 = view(p, 1.);
    float px4 = u_px/viewScale(1.);
    float hill = -.62 + .12*sin(q4.x*1.3 + .5) + .05*gfbm(vec2(q4.x*2., 3.), 3);
    float tree = pines(q4.x, hill, .2, .07, 3.);
    float glow = 0.;
    if(q4.y < tree){
        vec3 c;
        if(q4.y < hill){
            c = mix(vec3(.34, .38, .46), vec3(.6, .64, .72), fbm(q4*vec2(3., 9.), 4));
            c *= .75 + .25*sstep(hill - .25, hill, q4.y);
        }else{
            float nearTop = sstep(.018, .0, tree - q4.y);
            float clumps = sat((fbm(q4*55., 3) - .48)*3.5)*.6;
            c = mix(vec3(.02, .028, .034), vec3(.55, .6, .7), sat(nearTop*.55 + clumps*(1. - nearTop*.5)));
        }
        col = mix(col, c, sat((tree - q4.y)/px4 + .5));
    }
    vec4 lh = longhouse(q4, vec2(.62, -.6 + .12*sin(.62*1.3 + .5) + .05*gfbm(vec2(.62*2., 3.), 3) - .005), px4, vec3(.2, .22, .28), glow);
    col = mix(col, lh.rgb, lh.a);
    col += vec3(1., .5, .18)*glow*.35;
    // smoke from the roof, bent by the wind
    vec2 sm = q4 - vec2(.6, -.52);
    float rise = sat(sm.y/.5);
    vec2 sq = sm - vec2(rise*rise*.45*u_wind, 0.);
    float plume = exp(-pow(sq.x/(.02 + .08*rise), 2.))*step(0., sm.y)*(1. - rise)*smoke(sq*3. + vec2(0., -t*.6), t, 2.)*u_hearth;
    col = mix(col, vec3(.35, .36, .4), sat(plume*1.6)*.7);

    // foreground drift
    vec2 q5 = view(p, 1.6);
    float drift = -.86 + .1*sin(q5.x*1.1 - .8) + .03*gfbm(vec2(q5.x*3., 7.), 3);
    if(q5.y < drift){
        vec3 c = mix(vec3(.42, .47, .56), vec3(.7, .74, .82), fbm(q5*vec2(2., 6.), 4));
        col = mix(col, c*.75, sat((drift - q5.y)/(u_px/viewScale(1.6)) + .5));
    }
    // ground blizzard streaming over the drifts
    float gb = fbm(vec2(q4.x*2.2 - t*1.8*u_wind, q4.y*14.), 4);
    col = mix(col, vec3(.75, .79, .86), sat(gb*1.4 - .55)*sstep(-.35, -.8, q4.y)*.65);
    // driving snow
    vec2 wv = vec2(.9, -.35)*u_wind;
    vec2 a1 = particles(view(p, 2.2), t, .09, wv*1.2, .004, .55, .3, .06, 0., 3.);
    vec2 a2 = particles(view(p, 1.5), t, .06, wv*.9, .0028, .6, .3, .06, 0., 4.);
    vec2 a3 = particles(view(p, 3.2) + 9., t, .16, wv*1.6, .009, .35, .2, .05, .01, 5.);
    col += vec3(.85, .88, .95)*(a1.x*.55 + a2.x*.45 + a3.x*.35);
    // white-out at the start
    float far = 1. - sat(-p.y*.6 + .3);
    col = mix(col, vec3(.82, .85, .9), sat(u_white*(1.2 + .3*far)));
    aux = vec4(luma(sunE)*.4, 0., 0., 0.);
}
