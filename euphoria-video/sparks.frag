#version 330
in vec4 tint;
in float rays;
out vec4 frag;
void main(){
    vec2 p=2.*gl_PointCoord-1.;
    float d=dot(p,p);
    float flare=exp(-abs(p.x*p.y)*110.)*pow(max(0.,1.-d),2.);
    float k=exp(-28.*d)+.18*exp(-4.1*d)+rays*.33*flare;
    frag=vec4(tint.rgb,tint.a*k);
}
