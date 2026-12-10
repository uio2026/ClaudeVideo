// 1, 2 and 18 · The gods' golden game: a carved tafl board and golden pieces in a meadow (ray-marched 3D).
// Board squares are one unit; the board top is y = 0; the meadow ground is y = -0.5.
uniform vec3 u_ro, u_ta;
uniform float u_fov, u_focus, u_aper;
uniform vec3 u_sundir, u_suncol, u_skytop, u_skyhor, u_amb;
uniform float u_frost, u_snow, u_wind, u_moss, u_flowers, u_rime, u_flake;
uniform vec3 u_flakepos;
uniform int u_cells[121];
uniform vec4 u_loose[10];      // x, y, z, type
uniform vec4 u_looser[10];     // tilt axis angle, tilt, spin, 0
uniform int u_nloose;
uniform float u_grassh;

const float GROUND = -.5;

float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.)/k; return min(a, b) - h*h*k*.25; }
float sdBox2(vec2 p, vec2 b){ vec2 d = abs(p) - b; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
float sdBox(vec3 p, vec3 b){ vec3 d = abs(p) - b; return length(max(d, 0.)) + min(max(d.x, max(d.y, d.z)), 0.); }
float sdTrap(vec2 p, float r1, float r2, float he){
    vec2 k1 = vec2(r2, he), k2 = vec2(r2 - r1, 2.*he);
    p.x = abs(p.x);
    vec2 ca = vec2(p.x - min(p.x, (p.y < 0.) ? r1 : r2), abs(p.y) - he);
    vec2 cb = p - k1 + k2*clamp(dot(k1 - p, k2)/dot(k2, k2), 0., 1.);
    float s = (cb.x < 0. && ca.y < 0.) ? -1. : 1.;
    return s*sqrt(min(dot(ca, ca), dot(cb, cb)));
}
float ring2(vec2 q, vec2 c, float r){ return length(q - c) - r; }

// profile of a piece in (radius, height)
float profile(vec2 q, int type){
    if(type == 3){
        float d = sdBox2(q - vec2(0., .05), vec2(.36, .05)) - .018;
        d = smin(d, sdTrap(q - vec2(0., .38), .29, .17, .28), .05);
        d = smin(d, ring2(q, vec2(.19, .67), .042), .03);
        d = smin(d, ring2(q, vec2(0., .83), .175), .04);
        d = smin(d, ring2(q, vec2(.10, .97), .03), .02);
        d = smin(d, ring2(q, vec2(0., 1.06), .058), .02);
        return d;
    }
    float d = sdBox2(q - vec2(0., .045), vec2(.32, .045)) - .016;
    d = smin(d, sdTrap(q - vec2(0., .25), .26, .18, .16), .05);
    if(type == 2){
        d = smin(d, ring2(q, vec2(.17, .43), .035), .025);
        d = smin(d, ring2(q, vec2(0., .56), .15), .035);
    }else{
        d = smin(d, ring2(q, vec2(0., .44), .17), .05);
        d = smin(d, ring2(q, vec2(0., .6), .045), .03);
    }
    return d;
}
float sdPiece(vec3 p, int type){
    if(p.y > 1.2) return p.y - 1.1;
    return profile(vec2(length(p.xz), p.y), type);
}

int cellType(ivec2 c){
    if(c.x < -5 || c.y < -5 || c.x > 5 || c.y > 5) return 0;
    return u_cells[(c.x + 5) + (c.y + 5)*11];
}

vec3 tiltP(vec3 p, vec4 r){
    // spin about y, then tilt about a horizontal axis at angle r.x
    float a = r.z; p.xz = rot(p.xz, a);
    vec2 ax = vec2(cos(r.x), sin(r.x));
    // rotate in the plane spanned by (ax, y)
    float u = dot(p.xz, ax);
    vec2 perp = vec2(-ax.y, ax.x);
    float w = dot(p.xz, perp);
    float c = cos(r.y), s = sin(r.y);
    float u2 = c*u + s*p.y, y2 = -s*u + c*p.y;
    return vec3(ax.x*u2 + perp.x*w, y2, ax.y*u2 + perp.y*w);
}

// scene: x = distance, y = material (1 board, 2 attacker gold, 3 defender gold, 4 ground)
vec2 map(vec3 p){
    // board with carved grid
    vec3 bp = p - vec3(0., -.25, 0.);
    float d = sdBox(bp, vec3(5.95, .25, 5.95)) - .05;
    vec2 g = abs(fract(p.xz + .5) - .5);
    float line = min(g.x, g.y);
    float inGrid = step(max(abs(p.x), abs(p.z)), 5.5);
    float groove = max(line - .03, -(p.y + .03));
    groove = mix(1., groove, inGrid);
    float edgeGroove = max(abs(max(abs(p.x), abs(p.z)) - 5.75) - .04, -(p.y + .03));
    d = max(d, -min(groove, edgeGroove));
    vec2 res = vec2(d, 1.);
    // pieces on the board
    ivec2 c = ivec2(floor(p.xz + .5));
    int ty = cellType(c);
    vec2 f = p.xz - vec2(c);
    float bound = (.5 - max(abs(f.x), abs(f.y))) + .1;
    float dp = bound;
    if(ty > 0) dp = min(sdPiece(vec3(f.x, p.y, f.y), ty), bound);
    if(p.y > 1.25) dp = max(dp, p.y - 1.2);
    if(dp < res.x) res = vec2(dp, ty == 1 ? 2. : 3.);
    // loose pieces
    for(int i = 0; i < u_nloose; i++){
        vec3 q = p - u_loose[i].xyz;
        if(dot(q, q) > 2.5){ res.x = min(res.x, length(q) - 1.2); continue; }
        int lt = int(u_loose[i].w);
        float dl = sdPiece(tiltP(q, u_looser[i]), lt);
        if(dl < res.x) res = vec2(dl, lt == 1 ? 2. : 3.);
    }
    // ground
    float gd = p.y - GROUND;
    if(gd < res.x) res = vec2(gd, 4.);
    return res;
}

vec3 normalAt(vec3 p){
    vec2 e = vec2(.0015, 0.);
    return normalize(vec3(map(p + e.xyy).x - map(p - e.xyy).x, map(p + e.yxy).x - map(p - e.yxy).x,
                          map(p + e.yyx).x - map(p - e.yyx).x));
}
float softShadow(vec3 ro, vec3 rd){
    float res = 1., t = .02;
    for(int i = 0; i < 40; i++){
        float h = map(ro + rd*t).x;
        res = min(res, 9.*h/t);
        t += clamp(h, .02, .4);
        if(res < .002 || t > 14.) break;
    }
    return sat(res);
}
float ao(vec3 p, vec3 n){
    float o = 0., s = 1.;
    for(int i = 1; i <= 5; i++){
        float h = .03 + .08*float(i);
        o += (h - map(p + n*h).x)*s;
        s *= .7;
    }
    return sat(1. - 2.2*o);
}

vec3 skyEnv(vec3 rd){
    float y = rd.y;
    vec3 c = mix(u_skyhor, u_skytop, sat(y*1.6));
    float sd = max(dot(rd, u_sundir), 0.);
    c += u_suncol*(pow(sd, 4000.)*90. + pow(sd, 300.)*1.2 + pow(sd, 25.)*.18 + pow(sd, 4.)*.06);
    // distant tree line and meadow below the horizon
    float tl = .04 + .03*noise(vec2(atan(rd.z, rd.x)*14., 1.)) + .02*noise(vec2(atan(rd.z, rd.x)*40., 2.));
    vec3 far = mix(u_amb*vec3(.35, .55, .25)*.9 + u_suncol*vec3(.05, .06, .02), u_skyhor*.75, .5);
    c = mix(c, far, sstep(tl + .005, tl - .005, y)*sstep(-.4, .0, y + .4));
    vec3 meadow = vec3(.10, .15, .035)*(u_amb + u_suncol*.45);
    c = mix(c, meadow, sstep(0., -.04, y));
    return c;
}

float frostAt(vec3 p, float onPiece){
    if(u_frost <= 0.) return 0.;
    float edge = 6.1 - max(abs(p.x), abs(p.z));
    float front = u_frost*8.5 - edge - onPiece*(p.y*2.5) + (fbm(p.xz*.55, 4) - .5)*2.8;
    float grow = sat(front*1.3);
    vec2 v = voronoi(p.xz*5.5 + p.y*3., 1.);
    float crystals = 1. - sstep(0., .07, v.y);
    float fern = pow(ridged(p.xz*6. + vec2(p.y*4.), 5), 2.);
    float fine = pow(ridged(p.xz*19. + 3.1, 3), 3.);
    return grow*sat(.3 + crystals*.25 + fern*.65 + fine*.4);
}

vec3 shade(vec3 p, vec3 rd, float m){
    vec3 n = normalAt(p);
    float sh = softShadow(p + n*.004, u_sundir);
    float occ = ao(p, n);
    float dif = sat(dot(n, u_sundir));
    vec3 col;
    if(m >= 2. && m < 4.){
        // gold, worn: rougher in the hollows
        vec3 base = m < 2.5 ? vec3(.62, .36, .13) : vec3(1., .7, .3);
        float wear = fbm(p.xz*9. + p.y*13., 4);
        float rough = mix(.12, .35, wear*(1. - occ*.5));
        vec3 r = reflect(rd, n);
        r = normalize(r + (vec3(noise(p.xy*60.), noise(p.yz*60.), noise(p.zx*60.)) - .5)*rough*.8);
        vec3 env = skyEnv(r);
        env = mix(env, luma(env)*vec3(1.1, .9, .65), .55);
        float rs = softShadow(p + n*.004, r)*.6 + .4;
        float fre = .7 + .3*pow(1. - sat(dot(-rd, n)), 5.);
        col = base*env*fre*rs*(.4 + .6*occ);
        vec3 h = normalize(u_sundir - rd);
        col += base*u_suncol*pow(sat(dot(n, h)), mix(400., 40., rough))*sh*6.;
        col += base*u_suncol*dif*sh*.12;
        float up = sat(n.y*.7 + .45);
        float front = u_frost*1.9 - p.y*1.25 + (fbm(p.xz*7. + p.y*9., 4) - .5)*.5;
        float fr = u_rime*sat(front*5.)*up*sat(.45 + .7*pow(ridged(vec2(p.x + p.z, p.y)*14., 3), 2.));
        vec3 rimec = vec3(.8, .84, .92)*(u_amb*1.25 + u_suncol*(.3 + .7*dif)*sh*.6);
        rimec += vec3(.7, .8, 1.)*pow(noise(p.xz*90. + p.y*50.), 16.)*2.*sh;
        col = mix(col, rimec, fr);
    }else if(m < 2.){
        // oiled dark oak with grain and wear
        vec2 gq = vec2(p.x*1.3, p.z*18.) + vec2(fbm(p.xz*vec2(.6, 3.), 3)*3., 0.);
        float grain = fbm(gq, 5);
        vec3 wood = mix(vec3(.05, .025, .012), vec3(.16, .085, .04), grain);
        wood *= .8 + .4*noise(p.xz*1.7);
        vec2 gg = abs(fract(p.xz + .5) - .5);
        float inGroove = step(p.y, -.005)*step(min(gg.x, gg.y), .04);
        wood *= 1. - .5*inGroove;
        // carved knots on the throne and the four corner squares
        vec2 cc = p.xz - round(p.xz);
        ivec2 ci = ivec2(round(p.xz));
        bool special = (ci == ivec2(0)) || (abs(ci.x) == 5 && abs(ci.y) == 5);
        if(special){
            float k = abs(length(cc) - .3) - .015;
            k = min(k, abs(max(abs(cc.x), abs(cc.y)) - .38) - .012);
            k = min(k, abs(abs(cc.x + cc.y) - .0) - .01 + step(.42, length(cc)));
            wood *= .55 + .45*sstep(.0, .015, k);
        }
        vec3 h = normalize(u_sundir - rd);
        col = wood*(u_amb*occ + u_suncol*dif*sh);
        col += u_suncol*pow(sat(dot(n, h)), 60.)*sh*.12*(.5 + .5*grain);
        float moss = u_moss*sat((fbm(p.xz*.8, 5) - .45)*4.)*sat(n.y);
        col = mix(col, vec3(.07, .12, .02)*(u_amb + u_suncol*dif*sh)*(.7 + .6*noise(p.xz*20.)), moss);
        float fr = frostAt(p, 0.);
        vec3 frc = vec3(.78, .84, .95)*(u_amb*1.5 + u_suncol*dif*sh*.7);
        frc += vec3(.8, .9, 1.)*pow(noise(p.xz*140.), 14.)*4.*sh;
        col = mix(col, frc, fr*.92);
    }else{
        // the meadow floor seen through and beyond the blades
        float n1 = fbm(p.xz*1.3, 5), n2 = noise(p.xz*9.);
        vec3 carpet = mix(vec3(.035, .06, .012), vec3(.10, .15, .03), n1)*(.75 + .5*n2);
        carpet = mix(carpet, vec3(.16, .15, .05), sat(n1*2. - 1.2));
        if(u_flowers > 0.) carpet += vec3(.5, .45, .3)*pow(noise(p.xz*14.), 18.)*u_flowers;
        float fr = u_frost*sat(u_frost*2. - .3);
        carpet = mix(carpet, vec3(.6, .65, .75), fr*.7);
        col = carpet*(u_amb + u_suncol*(.35 + .65*dif)*sh);
    }
    return col;
}

// grass as shells: returns (colour, coverage) in front of distance tmax
vec4 grass(vec3 ro, vec3 rd, float tmax){
    float H = u_grassh;
    if(abs(rd.y) < 1e-4) rd.y = -1e-4;
    float ta = (GROUND + H - ro.y)/rd.y, tb = (GROUND - ro.y)/rd.y;
    float t0 = max(min(ta, tb), 0.), t1 = min(max(ta, tb), min(tmax, 60.));
    if(t1 <= t0) return vec4(0.);
    vec4 acc = vec4(0.);
    float t = t0;
    const float D = 5.5;
    vec2 wdir = normalize(vec2(1., .35));
    for(int i = 0; i < 110; i++){
        if(t > t1 || acc.a > .98) break;
        vec3 p = ro + rd*t;
        float h = (p.y - GROUND)/H;
        // keep grass off the board
        float onBoard = step(max(abs(p.x), abs(p.z)), 6.05);
        vec2 cq = rot(p.xz, .61)*D;
        ivec2 ci = ivec2(floor(cq));
        vec4 hs = hash4(ci);
        vec4 hs2 = hash4(ci + ivec2(91, 37));
        float bh = .35 + .65*hs.x;
        float near = 1. - onBoard*(1. - sstep(6.05, 6.6, max(abs(p.x), abs(p.z)) + .55*hs2.z*u_moss));
        if(h < bh && near > .5){
            vec2 base = rot((vec2(ci) + .15 + .7*hs.yz)/D, -.61);
            float sway = sin(u_time*1.3 + hs.w*6.3 + p.x*.4)*.5 + .5;
            vec2 bend = wdir*h*h*(.12 + .35*u_wind*sway)*(.5 + hs2.x) + vec2(hs2.y - .5, hs2.w - .5)*h*.25;
            vec2 bp = base + bend;
            vec2 dv = p.xz - bp;
            float ang = hs2.z*6.28;
            vec2 ax = vec2(cos(ang), sin(ang));
            float wdt = .036*(1. - h/bh);
            float e = length(vec2(dot(dv, ax), dot(dv, vec2(-ax.y, ax.x))*3.));
            if(e < wdt){
                float hn = h/bh;
                vec3 c = mix(vec3(.008, .018, .004), vec3(.07, .13, .03), hn);
                c = mix(c, vec3(.2, .19, .06), hs.w*.35*hn);
                float back = pow(sat(dot(rd, u_sundir)), 3.);
                c *= u_amb*1.2 + u_suncol*(.25 + .5*hn);
                c += vec3(.22, .3, .05)*u_suncol*back*hn*.28;
                // flowers on some tips
                if(u_flowers > 0. && hs2.x > 1. - .06*u_flowers && hn > .88){
                    vec3 fc = hs2.y < .4 ? vec3(1., .95, .85) : (hs2.y < .75 ? vec3(1., .78, .15) : vec3(.35, .45, 1.));
                    c = fc*(u_amb + u_suncol*.9);
                }
                float fr = u_frost*sat(u_frost*2. - .3);
                c = mix(c, vec3(.75, .8, .9)*(u_amb*1.4 + u_suncol*.3), fr*.8*hn);
                acc.rgb += (1. - acc.a)*c;
                acc.a += (1. - acc.a)*.95;
                acc.a = min(acc.a, 1.);
                if(acc.a > .98) break;
            }
        }
        t += .012 + t*.009;
    }
    return acc;
}

void scene(vec2 p, out vec3 col, out vec4 aux){
    vec3 ww = normalize(u_ta - u_ro);
    vec3 uu = normalize(cross(ww, vec3(0., 1., 0.)));
    vec3 vv = cross(uu, ww);
    vec3 rd = normalize(p.x*uu + p.y*vv + u_fov*ww);
    vec3 ro = u_ro;
    float t = 0.;
    vec2 h = vec2(0.);
    bool hit = false;
    for(int i = 0; i < 160; i++){
        h = map(ro + rd*t);
        if(h.x < .0005*t + .0004){ hit = true; break; }
        t += h.x*.9;
        if(t > 90.) break;
    }
    float depth = hit ? t : 90.;
    if(hit && h.y < 4.){
        col = shade(ro + rd*t, rd, h.y);
    }else{
        col = skyEnv(rd);
        if(hit) col = mix(shade(ro + rd*t, rd, 4.), col, sat(t/80.));
    }
    // meadow grass in front of whatever we hit
    vec4 gr = grass(ro, rd, depth);
    col = mix(col, gr.rgb/max(gr.a, 1e-3), gr.a);
    float fog = 1. - exp(-depth*.006);
    col = mix(col, u_skyhor*.85, fog*.3);

    // falling snow: soft flakes in depth layers
    float cocExtra = 0.;
    if(u_snow > 0.){
        for(int l = 0; l < 4; l++){
            float fl = float(l);
            float z = 2.5 + fl*3.5;
            float sc = u_fov/z;
            vec2 sp = p/sc + vec2(fl*7.3, fl*3.1);
            float blur = u_aper*abs(1. - u_focus/z)*.08 + .008;
            vec2 sn = particles(sp, u_time, .5, vec2(.25, -.6), .016, .32*u_snow, .8, .02, blur*.6/sc, 11. + fl);
            col += vec3(.85, .9, 1.)*(u_amb*1.6 + u_suncol*.4)*sn.x*(.75 - fl*.12);
        }
    }
    // the one snowflake that lands on the king
    if(u_flake > 0.){
        vec3 fp = u_flakepos - ro;
        float fz = dot(fp, ww);
        vec2 fs = vec2(dot(fp, uu), dot(fp, vv))*u_fov/fz;
        float r = .028*u_fov/fz;
        vec2 dq = p - fs;
        float ang = atan(dq.y, dq.x);
        float star = r*(.55 + .45*pow(abs(cos(ang*3. + u_time*.3)), 6.));
        float fm = sstep(star, star*.6, length(dq));
        col = mix(col, vec3(.9, .95, 1.)*(u_amb*2. + u_suncol*.8), fm*u_flake);
    }
    float coc = clamp(u_aper*abs(1. - u_focus/depth), 0., 1.);
    float lightVis = 0.;
    if(!hit){ float sd = max(dot(rd, u_sundir), 0.); lightVis = pow(sd, 60.)*2.; }
    aux = vec4(lightVis, coc, depth/100., 0.);
}
