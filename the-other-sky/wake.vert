in vec3 pos;
in vec3 col;
out vec4 tint;
uniform float pixels;
uniform mat4 model;
void main(){
    float h=fract(col.x+time*(.4+.21*col.y));
    float s=mod(gl_VertexID,2)==0?1.:-1.;
    float spread=.066+.41*h;
    vec3 off=vec3(.797*s,.42*h*h,.52+3.6*h);
    off.xy+=spread*((col.yz-.5)*1.46+.38*vec2(sin(pos.x+time+h*5.),cos(pos.y+time+h*4.)));
    vec4 wp=model*vec4(off,1.);
    vec4 p=vp*wp;gl_Position=p;
    float size=length(model[0].xyz);
    gl_PointSize=clamp((.012+.043*col.z)*size*pixels/max(p.w,.1),1.1,28.);
    tint=vec4(.27,.93,1.,ss(1.,.035,h)*(.24+.46*col.y)*ss(.27,1.36,p.w));
}
