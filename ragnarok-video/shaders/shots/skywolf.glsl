// 4 · The sun is swallowed: a wolf of storm cloud runs across the winter sky and bites.
uniform vec2 u_sun;
uniform vec2 u_eye;
uniform float u_sunk, u_dark, u_aur, u_wolfk, u_eyek, u_inner, u_ring, u_title, u_snow;

vec3 skyCol(vec2 qs, float dark){
    vec3 c = skyGrad(qs.y, vec3(.34, .38, .45), vec3(.13, .17, .26), vec3(.025, .04, .09), -.55, 1.25);
    vec3 n = skyGrad(qs.y, vec3(.022, .026, .04), vec3(.010, .013, .026), vec3(.003, .005, .012), -.55, 1.25);
    return mix(c, n, dark);
}

void scene(vec2 p, out vec3 col, out vec4 aux){
    float t = u_time;
    vec2 qs = view(p, .15);
    vec2 qw = view(p, .5);
    vec2 ldir = normalize(u_sun - qw + vec2(1e-4));

    // sky, stars, aurora, high cloud
    col = skyCol(qs, u_dark);
    col += stars(qs, 30., .07, .5, t)*.55*u_dark*sstep(-.35, .2, qs.y);
    col += aurora(qs, t, .3, 1.1, u_aur);
    vec4 cl = cloudShade(qs*vec2(.55, 1.7) + vec2(t*.012, 0.), t, .46, 2.2, ldir*.5,
                         vec3(.75, .72, .7), vec3(.06, .08, .12), .7);
    float glowSky = exp(-length(qs - u_sun*.6)/.9);
    col += vec3(.55, .5, .42)*glowSky*.35*u_sunk;
    col = mix(col, cl.rgb*(.35 + .9*glowSky*u_sunk)*(1. - u_dark*.92), cl.a*.75);

    // the pale sun and its ice halo
    vec3 sunE = sun(qw, u_sun, .05, vec3(1., .93, .8), 1.)*u_sunk;
    sunE += iceHalo(qw, u_sun, .34, .22*u_sunk);

    // the wolf: a polygon silhouette dissolved into storm cloud
    float mat;
    vec2 wq = qw + .022*vec2(gfbm(qw*5. + vec2(t*.3, 0.), 3), gfbm(qw*5. + vec2(4.1, -t*.25), 3));
    vec3 sd = sdGroup(0, wq, .4, mat);
    float fur = (fbm(wq*15. + vec2(t*.5, 0.), 4) - .5)*.045 + (fbm(wq*4. - vec2(t*.25, 0.), 4) - .5)*.06;
    float d = sd.x + fur;
    float body = sstep(.01, -.045, d);
    float n = fbm(qw*5.5 + vec2(t*.35, t*.05), 6);
    float dens = body*(.8 + .4*(n - .5));
    float behind = sstep(.38, 0., sd.x)*sstep(-.2, .25, u_sun.x - qw.x);
    float streak = fbm(vec2(qw.x*2.4 + t*.7, qw.y*10.), 5);
    dens = max(dens, behind*pow(sat(streak*1.3 - .3), 2.)*.6);
    dens = sat(dens*u_wolfk);

    float depth = max(-d, 0.);
    float nearSun = exp(-length(qw - u_sun)/.45);
    vec3 core = mix(vec3(.010, .012, .02), vec3(.045, .05, .07), n)*(1. - .85*u_dark);
    float facing = sat(dot(sd.yz, ldir));
    vec3 lit = vec3(1., .9, .76)*(facing*facing*exp(-depth/.022)*(.8 + 2.2*nearSun))*u_sunk;
    lit += vec3(.55, .6, .7)*exp(-depth/.012)*.12*u_sunk;
    lit += vec3(1., .8, .55)*exp(-depth/.06)*nearSun*nearSun*1.4*u_sunk;
    vec3 wolfCol = core + lit;
    vec2 ds = (qw - u_sun)/vec2(.22, .15);
    float inner = u_inner*body*exp(-dot(ds, ds));
    wolfCol += vec3(1.6, .34, .06)*inner*(.7 + .8*n);
    // cold eyes
    float e = length(qw - u_eye);
    wolfCol += vec3(.55, .85, 1.)*(exp(-e*e/(.010*.010))*3. + exp(-e/.05)*.25)*u_eyek;

    col = mix(col, wolfCol, dens*.97);
    col += sunE*(1. - min(dens*1.2, 1.));
    float lightVis = luma(sun(qw, u_sun, .05, vec3(1.), .5))*u_sunk*(1. - min(dens*1.3, 1.));

    // the black sun after the bite
    float rd = length(qw - u_sun);
    if(u_ring > 0.){
        float ang = atan(qw.y - u_sun.y, qw.x - u_sun.x);
        float ring = exp(-pow((rd - .052)/.003, 2.))*1.8 + exp(-max(rd - .052, 0.)/.035)*.3*step(.052, rd);
        float str = pow(noise(vec2(ang*3.2 + 3., t*.1))*.7 + noise(vec2(ang*9., 7.))*.3, 2.2)*exp(-max(rd - .052, 0.)/.1)*step(.052, rd);
        str += exp(-max(rd - .052, 0.)/.028)*.4*step(.052, rd);
        col *= 1. - u_ring*sstep(.054, .049, rd);
        col += vec3(.82, .88, 1.)*(ring + str*.9)*u_ring;
        lightVis += (ring*.5 + str*.3)*u_ring;
    }

    // mountains: far and near ranges
    vec3 L = normalize(vec3(.45, .55, -.5));
    float sunLight = .25 + .75*u_sunk;
    vec2 qm = view(p, .75);
    vec4 m1 = mountain(qm, u_px/viewScale(.75), 3.1, -.64, .30, .55, L, vec3(.78, .78, .84)*sunLight*(1. - u_dark*.92),
                       vec3(.15, .18, .24), vec3(.62, .68, .78), vec3(.07, .09, .14)*(1. - u_dark*.88), .75);
    m1.rgb = mix(m1.rgb, skyCol(vec2(qs.x, -.35), u_dark), .35);
    col = mix(col, m1.rgb, m1.a);
    vec2 qn = view(p, 1.);
    vec4 m2 = mountain(qn, u_px/viewScale(1.), 7.7, -.9, .22, .85, L, vec3(.8, .8, .86)*sunLight*(1. - u_dark*.94),
                       vec3(.1, .12, .16), vec3(.55, .6, .7), vec3(.04, .05, .085)*(1. - u_dark*.9), .7);
    m2.rgb = mix(m2.rgb, skyCol(vec2(qs.x, -.4), u_dark), .1);
    col = mix(col, m2.rgb, m2.a);
    lightVis *= 1. - max(m1.a, m2.a);

    // snow flurries
    vec2 qp = view(p, 1.4);
    vec2 s1 = particles(qp, t, .07, vec2(.13, -.09), .0032, .5, .6, .04, 0., 1.);
    vec2 s2 = particles(qp*.6 + 3., t, .12, vec2(.10, -.07), .008, .3, .5, .04, .006, 2.);
    col += vec3(.85, .9, 1.)*(s1.x*.5 + s2.x*.3)*u_snow*(1. - .8*u_dark);

    // title, condensing like frost
    if(u_title > 0.){
        vec2 uv = vec2(p.x*u_res.y/u_res.x, p.y)*.5 + .5;
        float tm = texture(u_text, uv).r;
        float g = 0.;
        for(int i = 0; i < 10; i++){
            float a = float(i)*TAU/10.;
            g += texture(u_text, uv + vec2(cos(a)*u_res.y/u_res.x, sin(a))*.007).r;
        }
        g /= 10.;
        float thr = fbm(uv*vec2(26., 13.), 4);
        float a = sat((u_title*1.6 - thr - .1)*5.);
        col += vec3(.78, .86, 1.)*(tm*1.25 + g*.35)*a;
    }
    aux = vec4(lightVis*.6, 0., 0., 0.);
}
