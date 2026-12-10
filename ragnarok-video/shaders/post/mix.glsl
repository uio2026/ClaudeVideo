#version 430
// Blend two accumulated shots for a dissolve. Mode 1 lets bright parts of B arrive first.
layout(location=0) out vec4 o_col;
layout(location=1) out vec4 o_aux;
uniform sampler2D u_a, u_aa, u_b, u_ba;
uniform float u_w;
uniform int u_mode;
void main(){
    ivec2 ij = ivec2(gl_FragCoord.xy);
    vec4 a = texelFetch(u_a, ij, 0), aa = texelFetch(u_aa, ij, 0);
    if(u_w <= 0.){ o_col = a; o_aux = aa; return; }
    vec4 b = texelFetch(u_b, ij, 0), ba = texelFetch(u_ba, ij, 0);
    float w = u_w;
    if(u_mode == 1){
        float l = dot(b.rgb, vec3(.2126, .7152, .0722));
        float k = clamp(l*.8, 0., 1.);
        w = clamp(u_w*1.6 - (1. - k)*.6, 0., 1.);
        w = w*w*(3. - 2.*w);
    }
    o_col = mix(a, b, w);
    o_aux = mix(aa, ba, w);
}
