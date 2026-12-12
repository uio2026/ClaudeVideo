#version 330
uniform mat4 vp;
uniform vec4 keys[88];
in vec3 ip,inn;
in float id,material;
out vec3 P,N;
flat out int code,idx;
flat out vec4 state;
void main(){
    idx=int(id);
    code=int(material);
    state=keys[max(0,idx)];
    float a=idx<0?0.:state.y*(code==1?.047:.034);
    mat2 m=mat2(cos(a),sin(a),-sin(a),cos(a));
    vec3 p=ip;
    p.yz=m*(p.yz+vec2(0.,6.2))-vec2(0.,6.2);
    P=p;
    N=inn;
    N.yz=m*N.yz;
    gl_Position=vp*vec4(p,1.);
}
