// ---------------------------------------------------------------- shapes.glsl
// Silhouettes cut by rigs.py. Each group is a set of closed polygons (smoothly united);
// each tube group is a set of polylines with a radius at every point (serpent, tree, bolts).

vec4 segAt(int i){ return texelFetch(u_seg, ivec2(i & 1023, i >> 10), 0); }
vec4 tptAt(int i){ return texelFetch(u_tpt, ivec2(i & 1023, i >> 10), 0); }

// signed distance to one closed polygon, with the outward gradient: vec3(d, grad)
vec3 sdPart(vec2 p, int start, int count){
    float dmin = 1e20; vec2 cp = vec2(0., 1.); bool inside = false;
    for(int i = 0; i < count; i++){
        vec4 s = segAt(start + i);
        vec2 a = s.xy, e = s.zw - s.xy, w = p - a;
        float h = clamp(dot(w, e)/max(dot(e, e), 1e-12), 0., 1.);
        vec2 q = w - e*h; float dd = dot(q, q);
        if(dd < dmin){ dmin = dd; cp = q; }
        if((a.y > p.y) != (s.w > p.y)){
            float xi = a.x + (p.y - a.y)*e.x/e.y;
            if(p.x < xi) inside = !inside;
        }
    }
    float d = sqrt(dmin);
    vec2 g = d > 1e-9 ? cp/d : vec2(0., 1.);
    return inside ? vec3(-d, -g) : vec3(d, g);
}

vec3 sminG(vec3 a, vec3 b, float k){
    if(k <= 0.) return a.x < b.x ? a : b;
    float h = clamp(.5 + .5*(b.x - a.x)/k, 0., 1.);
    float d = mix(b.x, a.x, h) - k*h*(1. - h);
    vec2 g = mix(b.yz, a.yz, h);
    float l = length(g);
    return vec3(d, l > 1e-6 ? g/l : vec2(0., 1.));
}

// distance to group g; beyond `margin` the value is only a lower bound.
// mat receives the material id of the nearest part.
vec3 sdGroup(int g, vec2 p, float margin, out float mat){
    mat = 0.;
    vec4 bb = u_gbox[g];
    ivec2 r = u_grange[g];
    if(r.y == 0 || p.x < bb.x - margin || p.y < bb.y - margin || p.x > bb.z + margin || p.y > bb.w + margin)
        return vec3(margin + 1., 0., 1.);
    vec3 res = vec3(1e9, 0., 1.);
    float best = 1e9;
    for(int j = r.x; j < r.x + r.y; j++){
        vec4 inf = texelFetch(u_part, ivec2(j, 0), 0);
        vec4 pb = texelFetch(u_part, ivec2(j, 1), 0);
        float m = margin + inf.z;
        if(p.x < pb.x - m || p.y < pb.y - m || p.x > pb.z + m || p.y > pb.w + m) continue;
        vec3 dj = sdPart(p, int(inf.x), int(inf.y));
        if(dj.x < best){ best = dj.x; mat = inf.w; }
        res = sminG(res, dj, inf.z);
    }
    if(res.x > 1e8) return vec3(margin + 1., 0., 1.);
    return res;
}
vec3 sdGroup(int g, vec2 p, float margin){ float m; return sdGroup(g, p, margin, m); }

// Tubes: points are (x, y, radius, arc length). Returns vec4(d, s, v, r):
// signed distance, arc length at the nearest point, across coordinate in [-1, 1], radius.
vec4 sdTube(vec2 p, int start, int count){
    vec4 res = vec4(1e9, 0., 0., 1.);
    vec4 A = tptAt(start);
    for(int i = 1; i < count; i++){
        vec4 B = tptAt(start + i);
        vec2 e = B.xy - A.xy, w = p - A.xy;
        float h = clamp(dot(w, e)/max(dot(e, e), 1e-12), 0., 1.);
        vec2 q = w - e*h;
        float r = mix(A.z, B.z, h);
        float l = length(q);
        float d = l - r;
        if(d < res.x){
            float side = (e.x*w.y - e.y*w.x) >= 0. ? 1. : -1.;
            res = vec4(d, mix(A.w, B.w, h), side*min(l/max(r, 1e-6), 1.), r);
        }
        A = B;
    }
    return res;
}
// nearest tube of group g, smoothly united (k from the tube table); id receives the tube index
vec4 sdTubes(int g, vec2 p, float margin, out int id){
    id = -1;
    vec4 bb = u_tbox[g];
    ivec2 r = u_trange[g];
    if(r.y == 0 || p.x < bb.x - margin || p.y < bb.y - margin || p.x > bb.z + margin || p.y > bb.w + margin)
        return vec4(margin + 1., 0., 0., 1.);
    vec4 best = vec4(1e9, 0., 0., 1.);
    float u = 1e9;
    for(int j = r.x; j < r.x + r.y; j++){
        vec4 inf = texelFetch(u_tube, ivec2(j, 0), 0);
        vec4 tb = texelFetch(u_tube, ivec2(j, 1), 0);
        if(p.x < tb.x - margin || p.y < tb.y - margin || p.x > tb.z + margin || p.y > tb.w + margin) continue;
        vec4 t = sdTube(p, int(inf.x), int(inf.y));
        if(t.x < best.x){ best = t; id = j; }
        float k = inf.z;
        if(k > 0.){ float h = clamp(.5 + .5*(t.x - u)/k, 0., 1.); u = mix(t.x, u, h) - k*h*(1. - h); }
        else u = min(u, t.x);
    }
    if(best.x > 1e8) return vec4(margin + 1., 0., 0., 1.);
    best.x = min(best.x, u);
    return best;
}

// ---- silhouette helpers
float cover(float d, float w){ return sstep(w, -w, d); }
// rim light on the side of a silhouette facing a 2D light direction
float rim(vec3 sd, vec2 ldir, float width){
    float inside = sstep(width, 0., -sd.x)*step(sd.x, 0.);
    return inside*sat(dot(sd.yz, ldir));
}

// tube distance that also returns the outward 2D normal
vec4 sdTubeN(vec2 p, int start, int count, out vec2 nrm){
    vec4 res = vec4(1e9, 0., 0., 1.);
    nrm = vec2(0., 1.);
    vec4 A = tptAt(start);
    for(int i = 1; i < count; i++){
        vec4 B = tptAt(start + i);
        vec2 e = B.xy - A.xy, w = p - A.xy;
        float h = clamp(dot(w, e)/max(dot(e, e), 1e-12), 0., 1.);
        vec2 q = w - e*h;
        float r = mix(A.z, B.z, h);
        float l = length(q);
        float d = l - r;
        if(d < res.x){
            float side = (e.x*w.y - e.y*w.x) >= 0. ? 1. : -1.;
            res = vec4(d, mix(A.w, B.w, h), side*min(l/max(r, 1e-6), 1.), r);
            nrm = l > 1e-7 ? q/l : vec2(-e.y, e.x)/max(length(e), 1e-7);
        }
        A = B;
    }
    return res;
}
vec4 sdTubesN(int g, vec2 p, float margin, out vec2 nrm){
    nrm = vec2(0., 1.);
    vec4 bb = u_tbox[g];
    ivec2 r = u_trange[g];
    if(r.y == 0 || p.x < bb.x - margin || p.y < bb.y - margin || p.x > bb.z + margin || p.y > bb.w + margin)
        return vec4(margin + 1., 0., 0., 1.);
    vec4 best = vec4(1e9, 0., 0., 1.);
    float u = 1e9;
    for(int j = r.x; j < r.x + r.y; j++){
        vec4 inf = texelFetch(u_tube, ivec2(j, 0), 0);
        vec4 tb = texelFetch(u_tube, ivec2(j, 1), 0);
        if(p.x < tb.x - margin || p.y < tb.y - margin || p.x > tb.z + margin || p.y > tb.w + margin) continue;
        vec2 nn;
        vec4 t = sdTubeN(p, int(inf.x), int(inf.y), nn);
        if(t.x < best.x){ best = t; nrm = nn; }
        float k = inf.z;
        if(k > 0.){ float h = clamp(.5 + .5*(t.x - u)/k, 0., 1.); u = mix(t.x, u, h) - k*h*(1. - h); }
        else u = min(u, t.x);
    }
    if(best.x > 1e8) return vec4(margin + 1., 0., 0., 1.);
    best.x = min(best.x, u);
    return best;
}
