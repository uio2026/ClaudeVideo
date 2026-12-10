#version 410
// Bloom downsample (13-tap), with a soft threshold and firefly control on the first level.
layout(location=0) out vec4 o_col;
uniform sampler2D u_src;
uniform vec2 u_texel;
uniform int u_first;
uniform float u_thresh;
vec3 s(vec2 uv){ return texture(u_src, uv).rgb; }
vec3 prep(vec3 c){
    if(u_first == 0) return c;
    float l = max(c.r, max(c.g, c.b));
    float k = u_thresh*.5;
    float soft = clamp(l - u_thresh + k, 0., 2.*k);
    soft = soft*soft/(4.*k + 1e-4);
    float w = max(soft, l - u_thresh)/max(l, 1e-4);
    c *= max(w, 0.);
    return c/(1. + max(c.r, max(c.g, c.b))*.08);
}
void main(){
    vec2 uv = gl_FragCoord.xy/vec2(textureSize(u_src, 0)/2);
    uv = (floor(gl_FragCoord.xy) + .5)*2.*u_texel;
    vec2 t = u_texel;
    vec3 a = s(uv + t*vec2(-2, 2)), b = s(uv + t*vec2(0, 2)), c = s(uv + t*vec2(2, 2));
    vec3 d = s(uv + t*vec2(-2, 0)), e = s(uv), f = s(uv + t*vec2(2, 0));
    vec3 g = s(uv + t*vec2(-2, -2)), h = s(uv + t*vec2(0, -2)), i = s(uv + t*vec2(2, -2));
    vec3 j = s(uv + t*vec2(-1, 1)), k = s(uv + t*vec2(1, 1)), l = s(uv + t*vec2(-1, -1)), m = s(uv + t*vec2(1, -1));
    vec3 col = e*.125 + (a + c + g + i)*.03125 + (b + d + f + h)*.0625 + (j + k + l + m)*.125;
    o_col = vec4(prep(col), 1.);
}
