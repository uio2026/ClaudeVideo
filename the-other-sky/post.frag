in vec2 xy;
out vec4 frag;
uniform sampler2D buffer0,glow1,glow2,glow3,caption;
uniform float fade,title,flash;
vec3 film(vec3 x){
    return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);
}
void main(){
    vec2 uv=xy*.5+.5;vec2 off=xy*dot(xy,xy)*.00034;
    vec3 c=vec3(texture(buffer0,uv+off).r,texture(buffer0,uv).g,texture(buffer0,uv-off).b);
    vec3 blur=texture(glow1,uv).rgb*.26+texture(glow2,uv).rgb*.43+texture(glow3,uv).rgb*.58;
    c+=blur*.49;
    c*=1.-.195*dot(xy,xy);
    if(zone==0) c*=1.-.81*ss(.07,-.41,xy.y);
    c=film(c*(zone==1?.94:1.09));
    c=pow(c,vec3(.461));
    c=mix(c,vec3(.87,.968,1.),flash);
    c+=.026*(hash(gl_FragCoord.xy+fract(time*.74)*911.)-.5);
    if(title>0.){
        float m=texture(caption,vec2(uv.x,1.-uv.y)).x;
        c=mix(c,vec3(1.,.955,.824),title*m);
    }
    frag=vec4(c*fade,1.);
}
