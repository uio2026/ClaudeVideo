// ---------------------------------------------------------------- water.glsl
// A height-field sea seen from a camera at height H. Screen y = yh is the horizon;
// f is the focal length in screen units. The shot shades it with its own sky.

struct Sea { float hit; float t; vec3 pos; vec3 n; vec3 rd; vec3 refl; float fres; float crest; };

float waveH(vec2 xz, float t, float amp, float chop){
    float h = 0.;
    vec2 w = xz + vec2(gnoise(xz*.05), gnoise(xz*.05 + 7.))*3.;
    float a = 1., k = .16, norm = 0.;
    for(int i = 0; i < 6; i++){
        float fi = float(i);
        float ang = fi*1.93 + .4;
        vec2 d = vec2(cos(ang)*.7, sin(ang)*.35 + .9);
        d = normalize(d);
        float ph = dot(d, w)*k - sqrt(9.8*k)*t + fi*2.3;
        float c = .5 + .5*sin(ph);
        h += a*(pow(c, 1. + chop*2.5)*2. - .7);
        norm += a;
        a *= .55; k *= 1.83;
        w = rot(w, .7);
    }
    return amp*h/norm;
}
float seaH(vec2 xz, float t, float amp, float chop, float detail){
    float h = waveH(xz, t, amp, chop);
    if(detail > 0.) h += detail*amp*.07*gfbm(xz*1.3 + vec2(0., t*.6), 3);
    return h;
}

Sea seaTrace(vec2 p, float yh, float H, float f, float t, float amp, float chop, float detail){
    Sea s; s.hit = 0.; s.crest = 0.;
    vec3 rd = normalize(vec3(p.x, p.y - yh, f));
    s.rd = rd;
    vec3 ro = vec3(0., H, 0.);
    float top = amp*1.3;
    if(rd.y >= -1e-4){
        // above the horizon: the shot draws sky; still report a far hit for haze
        return s;
    }
    float t0 = (top - H)/rd.y;
    t0 = max(t0, 0.);
    float tf = (-top - H)/rd.y;
    float tt = t0;
    float dt = (tf - t0)/40.;
    float hPrev = ro.y + rd.y*tt - seaH((ro + rd*tt).xz, t, amp, chop, 0.);
    float tHit = tf;
    for(int i = 0; i < 40; i++){
        float tn = tt + dt;
        vec3 q = ro + rd*tn;
        float hd = q.y - seaH(q.xz, t, amp, chop, 0.);
        if(hd < 0.){
            // refine between tt and tn
            float a = tt, b = tn, ha = hPrev;
            for(int j = 0; j < 6; j++){
                float m = .5*(a + b);
                vec3 qm = ro + rd*m;
                float hm = qm.y - seaH(qm.xz, t, amp, chop, 0.);
                if(hm < 0.) b = m; else { a = m; ha = hm; }
            }
            tHit = .5*(a + b);
            break;
        }
        tt = tn; hPrev = hd;
        dt *= 1.07;
    }
    s.hit = 1.;
    s.t = tHit;
    s.pos = ro + rd*tHit;
    float e = .02 + tHit*.0015;
    float h0 = seaH(s.pos.xz, t, amp, chop, detail);
    float hx = seaH(s.pos.xz + vec2(e, 0.), t, amp, chop, detail);
    float hz = seaH(s.pos.xz + vec2(0., e), t, amp, chop, detail);
    s.n = normalize(vec3(h0 - hx, e, h0 - hz));
    // flatten normals with distance to avoid shimmer at the horizon
    s.n = normalize(mix(s.n, vec3(0., 1., 0.), sat(tHit/(400. + 2000.*amp))));
    s.refl = reflect(rd, s.n);
    s.refl.y = abs(s.refl.y);
    float c = sat(1. - dot(-rd, s.n));
    s.fres = .02 + .98*c*c*c*c*c;
    s.crest = sat((h0/amp - .35)*1.6);
    return s;
}
// screen position of a world direction (for sky lookups of reflections)
vec2 dirToScreen(vec3 d, float yh, float f){
    return vec2(d.x/max(d.z, .05)*f, d.y/max(d.z, .05)*f + yh);
}
