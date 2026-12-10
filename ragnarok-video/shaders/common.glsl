// ---------------------------------------------------------------- common.glsl
// Noise, hashing, colour and camera helpers shared by every shot.
#define PI 3.14159265359
#define TAU 6.28318530718

uniform vec4 u_cam;      // camera: x, y offset in scene units, zoom, roll (radians)

float sat(float x){ return clamp(x, 0., 1.); }
vec3 sat(vec3 x){ return clamp(x, 0., 1.); }
float lin(float a, float b, float x){ return sat((x - a)/(b - a)); }
float sstep(float a, float b, float x){ float t = lin(a, b, x); return t*t*(3. - 2.*t); }
vec2 rot(vec2 v, float a){ float c = cos(a), s = sin(a); return vec2(c*v.x - s*v.y, s*v.x + c*v.y); }
float luma(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }
float pulse(float a, float b, float w, float x){ return sstep(a - w, a, x)*(1. - sstep(b, b + w, x)); }

// Camera with parallax: k = 0 is at infinity, 1 the reference plane, k > 1 nearer.
vec2 view(vec2 p, float k){
    vec2 q = rot(p, u_cam.w);
    float z = 1. + (u_cam.z - 1.)*k;
    return q/z + u_cam.xy*k;
}
float viewScale(float k){ return 1. + (u_cam.z - 1.)*k; }

// ---- hashing (integer, stable on every GPU)
uint pcg(uint v){
    uint s = v*747796405u + 2891336453u;
    uint w = ((s >> ((s >> 28u) + 4u)) ^ s)*277803737u;
    return (w >> 22u) ^ w;
}
uint pcg2(ivec2 c){ return pcg(uint(c.x)*1597334677u ^ pcg(uint(c.y) + 0x9e3779b9u)); }
float hash(int i){ return float(pcg(uint(i)))*(1./4294967296.); }
float hash(ivec2 c){ return float(pcg2(c))*(1./4294967296.); }
vec2 hash2(ivec2 c){ uint h = pcg2(c); return vec2(float(h)*(1./4294967296.), float(pcg(h))*(1./4294967296.)); }
vec4 hash4(ivec2 c){
    uint h = pcg2(c); uint h2 = pcg(h); uint h3 = pcg(h2); uint h4 = pcg(h3);
    return vec4(float(h), float(h2), float(h3), float(h4))*(1./4294967296.);
}
float hash1(float x){ return hash(int(floor(x))); }

// ---- value noise from a 256x256 lattice (r: 2D; r,g: 3D slices offset by (37,17))
float noise(vec2 x){
    vec2 p = floor(x), f = fract(x);
    vec2 u = f*f*f*(f*(f*6. - 15.) + 10.);
    ivec2 i = ivec2(p);
    float a = texelFetch(u_noise, i & 255, 0).x;
    float b = texelFetch(u_noise, (i + ivec2(1, 0)) & 255, 0).x;
    float c = texelFetch(u_noise, (i + ivec2(0, 1)) & 255, 0).x;
    float d = texelFetch(u_noise, (i + ivec2(1, 1)) & 255, 0).x;
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float vnoise3(vec3 x){
    vec3 p = floor(x), f = fract(x);
    f = f*f*f*(f*(f*6. - 15.) + 10.);
    ivec2 b = ivec2(p.xy) + ivec2(37, 17)*int(p.z);
    vec2 a00 = texelFetch(u_noise, b & 255, 0).xy;
    vec2 a10 = texelFetch(u_noise, (b + ivec2(1, 0)) & 255, 0).xy;
    vec2 a01 = texelFetch(u_noise, (b + ivec2(0, 1)) & 255, 0).xy;
    vec2 a11 = texelFetch(u_noise, (b + ivec2(1, 1)) & 255, 0).xy;
    vec2 v = mix(mix(a00, a10, f.x), mix(a01, a11, f.x), f.y);
    return mix(v.x, v.y, f.z);
}
// gradient noise, roughly [-0.7, 0.7]
vec2 ghash(ivec2 c){ float a = float(pcg2(c))*(TAU/4294967296.); return vec2(cos(a), sin(a)); }
float gnoise(vec2 x){
    ivec2 i = ivec2(floor(x)); vec2 f = fract(x);
    vec2 u = f*f*f*(f*(f*6. - 15.) + 10.);
    float a = dot(ghash(i), f);
    float b = dot(ghash(i + ivec2(1, 0)), f - vec2(1, 0));
    float c = dot(ghash(i + ivec2(0, 1)), f - vec2(0, 1));
    float d = dot(ghash(i + ivec2(1, 1)), f - vec2(1, 1));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fbm(vec2 p, int o){
    float s = 0., a = .5, n = 0.;
    for(int i = 0; i < o; i++){ s += a*noise(p); n += a; p = p*2.03 + vec2(1.7, 9.2); a *= .5; }
    return s/n;
}
float fbm3(vec3 p, int o){
    float s = 0., a = .5, n = 0.;
    for(int i = 0; i < o; i++){ s += a*vnoise3(p); n += a; p = p*2.02 + vec3(1.7, 9.2, 4.1); a *= .5; }
    return s/n;
}
float gfbm(vec2 p, int o){
    float s = 0., a = .5;
    for(int i = 0; i < o; i++){ s += a*gnoise(p); p = rot(p, .6)*2.01 + vec2(3.1, 1.3); a *= .5; }
    return s;
}
float ridged(vec2 p, int o){
    float s = 0., a = .5, w = 1., n = 0.;
    for(int i = 0; i < o; i++){
        float r = 1. - abs(gnoise(p)*1.4);
        r *= r; s += a*r*w; n += a; w = sat(r*1.6);
        p = rot(p, .5)*2.07 + vec2(5.3, 2.9); a *= .5;
    }
    return s/n;
}
// Voronoi: x = distance to nearest seed, y = distance to the edge between the two nearest
vec2 voronoi(vec2 x, float jitter){
    ivec2 n = ivec2(floor(x)); vec2 f = fract(x);
    vec2 mg, mr; float md = 8.;
    for(int j = -1; j <= 1; j++) for(int i = -1; i <= 1; i++){
        ivec2 g = ivec2(i, j);
        vec2 o = hash2(n + g)*jitter;
        vec2 r = vec2(g) + o - f;
        float d = dot(r, r);
        if(d < md){ md = d; mr = r; mg = vec2(g); }
    }
    float me = 8.;
    for(int j = -2; j <= 2; j++) for(int i = -2; i <= 2; i++){
        ivec2 g = ivec2(mg) + ivec2(i, j);
        vec2 o = hash2(n + g)*jitter;
        vec2 r = vec2(g) + o - f;
        if(dot(mr - r, mr - r) > 1e-5) me = min(me, dot(.5*(mr + r), normalize(r - mr)));
    }
    return vec2(sqrt(md), me);
}

// ---- colour
vec3 fireRamp(float x){
    x = max(x, 0.);
    vec3 c = vec3(1.35, .23, .03)*sstep(0., .3, x);
    c += vec3(1.1, .55, .12)*sstep(.2, .6, x);
    c += vec3(1.3, 1.05, .6)*sstep(.55, .95, x);
    c += vec3(2.)*sstep(.9, 1.4, x);
    return c*x;
}
vec3 ember(float x){ return vec3(1.6, .45, .1)*x + vec3(1., .6, .25)*x*x; }
