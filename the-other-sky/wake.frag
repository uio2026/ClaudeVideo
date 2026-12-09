in vec4 tint;out vec4 frag;
void main(){
    float r=length(gl_PointCoord-.5)*2.;
    float a=ss(1.,.65,r)*(.24+ss(.31,.64,r));
    frag=vec4(tint.rgb,tint.a*a);
}
