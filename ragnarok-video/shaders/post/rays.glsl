#version 430
// Light shafts: march from each pixel toward the light through aux.r (visible light).
layout(location=0) out vec4 o_col;
uniform sampler2D u_aux;
uniform vec2 u_light;
uniform float u_decay, u_len, u_on;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)))*43758.5453); }
void main(){
    if(u_on < .5){ o_col = vec4(0.); return; }
    vec2 size = vec2(textureSize(u_aux, 0))*.5;
    vec2 uv = gl_FragCoord.xy/size;
    const int N = 96;
    vec2 d = (u_light - uv)*u_len/float(N);
    vec2 p = uv + d*h(gl_FragCoord.xy);
    float illum = 1., sum = 0.;
    for(int i = 0; i < N; i++){
        p += d;
        if(p.x < 0. || p.y < 0. || p.x > 1. || p.y > 1.){ illum *= u_decay; continue; }
        sum += texture(u_aux, p).r*illum;
        illum *= u_decay;
    }
    o_col = vec4(vec3(sum/float(N)), 1.);
}
