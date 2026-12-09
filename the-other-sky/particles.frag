in vec4 tint;
out vec4 frag;
void main(){
    float r=length(gl_PointCoord-.5)*2.;
    frag=vec4(tint.rgb,tint.a*ss(1.,.09,r));
}
