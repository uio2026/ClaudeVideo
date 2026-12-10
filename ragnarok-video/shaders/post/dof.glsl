#version 430
// Single-pass gather depth of field. aux.g = blur size (0..1 of u_max pixels), aux.b = depth.
layout(location=0) out vec4 o_col;
uniform sampler2D u_col, u_aux;
uniform vec2 u_res;
uniform float u_max;
void main(){
    vec2 uv = gl_FragCoord.xy/u_res;
    vec2 px = 1./u_res;
    vec4 a0 = texture(u_aux, uv);
    float cz = a0.b;
    float cs = a0.g*u_max;
    vec3 col = texture(u_col, uv).rgb;
    float tot = 1.;
    float step = max(u_max/22., .75);
    float r = step;
    float ang = 0.;
    for(int i = 0; i < 320; i++){
        if(r >= u_max) break;
        vec2 tc = uv + vec2(cos(ang), sin(ang))*px*r;
        vec3 sc = texture(u_col, tc).rgb;
        vec4 sa = texture(u_aux, tc);
        float ss = sa.g*u_max;
        if(sa.b > cz) ss = clamp(ss, 0., cs*2.);
        float m = smoothstep(r - step*.5, r + step*.5, ss);
        col += mix(col/tot, sc, m);
        tot += 1.;
        ang += 2.39996323;
        r += step*step/r;
    }
    o_col = vec4(col/tot, 1.);
}
