#version 410
// Bloom upsample: tent filter of the smaller level added to this level.
layout(location=0) out vec4 o_col;
uniform sampler2D u_src, u_base;
uniform vec2 u_texel;
void main(){
    vec2 uv = gl_FragCoord.xy/vec2(textureSize(u_base, 0));
    vec2 t = u_texel;
    vec3 c = texture(u_src, uv).rgb*4.;
    c += (texture(u_src, uv + vec2(t.x, 0)).rgb + texture(u_src, uv - vec2(t.x, 0)).rgb
        + texture(u_src, uv + vec2(0, t.y)).rgb + texture(u_src, uv - vec2(0, t.y)).rgb)*2.;
    c += texture(u_src, uv + t).rgb + texture(u_src, uv - t).rgb
       + texture(u_src, uv + vec2(t.x, -t.y)).rgb + texture(u_src, uv + vec2(-t.x, t.y)).rgb;
    o_col = vec4(texture(u_base, uv).rgb + c/16., 1.);
}
