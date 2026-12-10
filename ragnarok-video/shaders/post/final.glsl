#version 430
// Exposure, light shafts, bloom, filmic tone curve, grade, vignette, grain, captions, fades.
layout(location=0) out vec4 o_col;
uniform sampler2D u_src, u_bloom, u_rays, u_cap;
uniform vec2 u_res;
uniform vec4 u_caprect;
uniform float u_capa, u_exposure, u_bloomk, u_raysk, u_sat, u_contrast, u_vignette, u_grain;
uniform float u_fade, u_flash, u_seed, u_ca;
uniform vec3 u_raycol, u_tint, u_lift, u_flashcol;
uint pcg(uint v){ uint s = v*747796405u + 2891336453u; uint w = ((s >> ((s >> 28u) + 4u)) ^ s)*277803737u; return (w >> 22u) ^ w; }
float rnd(uvec3 v){ return float(pcg(v.x ^ pcg(v.y ^ pcg(v.z))))*(1./4294967296.); }
vec3 aces(vec3 x){ return clamp((x*(2.51*x + .03))/(x*(2.43*x + .59) + .14), 0., 1.); }
vec3 toSrgb(vec3 c){ return mix(c*12.92, 1.055*pow(c, vec3(1./2.4)) - .055, step(.0031308, c)); }
void main(){
    vec2 uv = gl_FragCoord.xy/u_res;
    vec2 dc = uv - .5;
    float r2 = dot(dc*vec2(u_res.x/u_res.y, 1.), dc*vec2(u_res.x/u_res.y, 1.));
    float ca = u_ca*.004*r2;
    vec3 c;
    c.r = texture(u_src, uv - dc*ca).r;
    c.g = texture(u_src, uv).g;
    c.b = texture(u_src, uv + dc*ca).b;
    c += texture(u_bloom, uv).rgb*u_bloomk;
    c += texture(u_rays, uv).rgb*u_raysk*u_raycol;
    c *= u_exposure*u_tint;
    c = mix(c, u_flashcol*3., u_flash);
    c = aces(c);
    c = toSrgb(c);
    float l = dot(c, vec3(.2126, .7152, .0722));
    c = mix(vec3(l), c, u_sat);
    c = (c - .5)*u_contrast + .5;
    c += u_lift*(1. - c)*(1. - c);
    c *= 1. - u_vignette*smoothstep(.15, 1.05, r2);
    uvec3 seed = uvec3(uvec2(gl_FragCoord.xy), uint(u_seed*24. + 7.));
    float g = rnd(seed) + rnd(seed + 1013u) - 1.;
    float lg = clamp(l, 0., 1.);
    c += g*u_grain*(.35 + 1.3*lg*(1. - lg));
    c = clamp(c, 0., 1.);
    if(u_capa > 0.){
        vec2 cuv = (uv - u_caprect.xy)/(u_caprect.zw - u_caprect.xy);
        if(all(greaterThanEqual(cuv, vec2(0.))) && all(lessThanEqual(cuv, vec2(1.)))){
            vec4 cap = texture(u_cap, cuv);
            c = c*(1. - cap.a*u_capa) + cap.rgb*u_capa;
        }
    }
    c *= 1. - u_fade;
    c += (rnd(seed + 77u) - rnd(seed + 99u))/255.;
    o_col = vec4(c, 1.);
}
