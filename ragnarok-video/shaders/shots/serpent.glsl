// 10 · Jormungandr rises from a storm sea, lit by lightning. Also used for Thor's strike.
uniform float u_flash, u_wy, u_rain, u_H, u_yh, u_amp, u_spray;
uniform vec2 u_flashpos;
uniform vec3 u_thor;     // x, y of Thor's rock top, visible (0/1)

vec3 stormSky(vec2 q, float t){
    vec3 c = skyGrad(q.y, vec3(.035, .04, .05), vec3(.015, .018, .026), vec3(.005, .006, .01), -.2, 1.2);
    float cl = fbm(q*vec2(1.4, 2.6) + vec2(t*.06, 0.), 6);
    float cl2 = fbm(q*vec2(3., 5.) - vec2(t*.1, 0.), 4);
    c *= .5 + 1.1*cl;
    // lightning lights the clouds from within
    float fl = u_flash*exp(-length((q - u_flashpos)*vec2(.7, 1.))/.55);
    c += vec3(.55, .6, .8)*fl*(cl*cl*2.2 + cl2*.5) + vec3(.12, .13, .18)*u_flash*.12;
    return c;
}

void scene(vec2 p, out vec3 col, out vec4 aux){
    float t = u_time;
    vec2 qs = view(p, .15);
    vec3 sky = stormSky(qs, t);
    col = sky;
    // the sea, ray-traced; serpent layer sits at the distance of the waterline u_wy
    vec2 qsea = view(p, .3);
    float f = 1.6;
    Sea s = seaTrace(qsea, u_yh, u_H, f, t, u_amp, 1., 1.);
    vec2 q = view(p, .6);
    float px = u_px/viewScale(.6);
    float wl = u_wy + .012*sin(q.x*9. + t*2.) + .008*gnoise(vec2(q.x*20., t));
    // serpent body (tubes) and head (polygons)
    vec2 nrm;
    vec4 tb = sdTubesN(0, q, .05, nrm);
    float mat;
    vec3 hd = sdGroup(1, q, .05, mat);
    float dBody = min(tb.x, hd.x);
    float above = step(wl, q.y);
    float cov = cover(dBody, px)*above;
    vec3 L = normalize(vec3(u_flashpos - q, .6));
    if(cov > 0.){
        float v = hd.x < tb.x ? 0. : tb.z;
        vec2 n2 = hd.x < tb.x ? hd.yz : nrm;
        vec3 N = normalize(vec3(n2*abs(v), sqrt(max(1. - v*v, 0.)) + .05));
        if(hd.x < tb.x) N = normalize(vec3(hd.yz*.7, .7));
        // scales
        vec2 sc = vec2(tb.y*38., asin(clamp(v, -1., 1.))*3.2);
        vec2 cell = fract(sc + vec2(.5*mod(floor(sc.y), 2.), 0.)) - .5;
        float scale = sstep(.5, .3, length(cell*vec2(1., 1.3)));
        vec3 skin = mix(vec3(.01, .014, .012), vec3(.03, .045, .038), scale)*(.7 + .6*fbm(vec2(tb.y*4., v), 3));
        float spec = pow(sat(dot(reflect(-L, N), vec3(0., 0., 1.))), 30.)*(.5 + .5*scale);
        vec3 c = skin*(.25 + vec3(.6, .65, .8)*u_flash*sat(dot(N, L))*1.5);
        c += vec3(.75, .85, 1.)*spec*(.12 + 2.5*u_flash);
        c += vec3(.25, .35, .3)*pow(1. - abs(N.z), 3.)*.05;
        // water streaming off the coils
        float wet = sat(fbm(vec2(q.x*40., q.y*6. + t*3.), 3)*1.8 - .8)*sstep(.25, .0, q.y - wl);
        c = mix(c, vec3(.35, .4, .45)*(.3 + u_flash), wet*.5);
        col = mix(col, c, cov);
    }
    // sea in front of the serpent's waterline, and beyond it where the serpent is absent
    bool nearSea = q.y < wl && s.hit > .5;
    bool farSea = s.hit > .5 && cov < .5;
    if(nearSea || farSea){
        vec2 rq = dirToScreen(s.refl, u_yh, f);
        vec3 refl = stormSky(rq, t);
        vec3 water = vec3(.004, .008, .01) + refl*s.fres;
        water += vec3(.08, .12, .12)*s.crest*(.3 + u_flash*.8);
        float foam = sat(s.crest*1.6 - .7)*fbm(s.pos.xz*.6 + t*.2, 3);
        water = mix(water, vec3(.4, .45, .5)*(.25 + u_flash*.6), sat(foam*1.5)*.7);
        float haze = 1. - exp(-s.t*.006);
        water = mix(water, stormSky(vec2(qs.x, -.05), t)*.8, haze*.55);
        float w = nearSea ? 1. : 1. - cov;
        col = mix(col, water, w);
    }
    // foam and spray where the serpent breaks the water
    float nearW = exp(-abs(q.y - wl)/.03);
    float bodyNear = sstep(.12, .0, dBody);
    float spray = bodyNear*nearW*sat(fbm(vec2(q.x*30., q.y*20. - t*4.), 4)*1.8 - .6);
    col = mix(col, vec3(.55, .6, .65)*(.3 + u_flash), sat(spray*1.4)*.8);
    vec2 sp = particles(q*1.2 + vec2(0., -t*.25), t, .04, vec2(.0, .35), .004, .5, .8, .05, .002, 21.);
    col += vec3(.6, .65, .7)*sp.x*bodyNear*nearW*.6*u_spray*(.3 + u_flash);
    // Thor on his rock (strike shot)
    if(u_thor.z > 0.){
        vec3 th = sdGroup(2, q, .02, mat);
        col = mix(col, vec3(.01) + vec3(.6, .7, 1.)*u_flash*.15, cover(th.x, px));
    }
    // lightning
    col += boltGlow(1, q, px, u_flash, vec3(.75, .82, 1.));
    // rain
    vec2 rr = particles(view(p, 1.8), t, .05, vec2(-.25, -2.4), .0015, .6, 0., .025, 0., 13.);
    col += vec3(.5, .55, .65)*rr.x*u_rain*(.15 + .6*u_flash);
    aux = vec4(0.);
}
