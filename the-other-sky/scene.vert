in vec3 pos,nor,col;
in vec2 uv;
in float kind;
out vec3 P,N,C,Q;
out vec2 U;
flat out int K;
uniform float phase;
uniform mat4 model;
float fin(vec3 p){
    float x=abs(p.x);
    return (.52*sin(phase-3.6*x-2.1*p.z)+.1)*pow(x,1.68)+.028*sin(phase-2.*p.z)
         +.12*pow(max(0.,p.z-.46),1.46)*sin(phase-5.*p.z);
}
void main(){
    vec3 p=pos;vec3 no=nor;
    K=int(kind+.1);Q=p;C=col;U=uv;
    if(K>=5&&K<=8){
        p.y+=fin(pos);
        p.x+=.10*max(0.,p.z-.45)*sin(phase*.7-4.*p.z);
        float dx=(fin(pos+vec3(.002,0,0))-fin(pos-vec3(.002,0,0)))*250.;
        float dz=(fin(pos+vec3(0,0,.002))-fin(pos-vec3(0,0,.002)))*250.;
        no=normalize(no-vec3(dx,0,dz)*no.y);
    }
    if(K==9){
        p.y+=.36*sin(phase*.8+p.x*.79+p.z*.68);
        p.z+=.65*sin(phase*.66+p.x*.48)+.047*sin(phase*5.+p.x*9.+p.y*1.42);
    }
    if(K==10||K==11){
        p.xz*=1.+.135*sin(phase+pos.y*1.8);
        p.y+=.085*cos(phase*.94-pos.y*2.);
        p.x+=min(1.,max(0.,.42-p.y))*(.17*sin(p.y*3.+phase+pos.z)+.17*cos(p.y*1.87+phase));
        p.z+=.11*max(0.,.4-p.y)*sin(p.y*1.62+phase+pos.x);
    }
    if(K==17){
        p.x+=uv.x*uv.x*(.23*sin(pos.z*.92+time*1.57+pos.x*.36)+.16);
        p.z+=uv.x*uv.x*.16*cos(pos.x*1.21+time*1.2);
    }
    if(K==18){
        p.y+=.165*uv.x*sin(time*4.7+uv.y*2.1-uv.x*1.2);
        p.y+=.37*sin(time*1.1+pos.x*.53);
    }
    if(K==14)p.x+=.041*max(0.,p.y+8.)*sin(time*.83+p.z+p.y*.64);
    P=(model*vec4(p,1)).xyz;N=mat3(model)*no;gl_Position=vp*vec4(P,1);
}
