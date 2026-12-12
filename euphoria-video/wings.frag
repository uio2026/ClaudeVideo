#version 330
in vec2 local;
in float depth,phase,lit,fade;
flat in int part;
uniform float t,kick;
uniform int solo;
out vec4 frag;
vec3 spectral(float x){
    vec3 color=.51+.49*cos(6.28318*(x+vec3(.0,.67,.32)));
    return color*color*1.14+.055;
}
void main(){
    vec3 gold=vec3(1.37,.858,.34);
    vec3 c=gold;
    float u=local.x,v=local.y;
    if(part<2){
        float k=7.*v-.13*sin(10.*u+v*3.)*sin(3.14159*v);
        float seg=abs(fract(k)-.5);
        float contour=u+.058*cos(v*6.28)+seg*seg*.26;
        float veins=min((.5-seg)*.19,abs(contour-.617));
        veins=min(veins,abs(contour-.799));
        float spots=length(vec2((u-.885)*10.,seg*2.9));
        float edge=min(min(1.-u,abs(v)),1.-v);
        float shift=phase+.30*u+.124*v+.08*float(part);
        if(solo==1)shift=.45+.41*u+.084*cos(8.*v+t)+.079*float(part)+.08*sin(.73*t);
        c=spectral(shift);
        c=mix(c,vec3(.058,.021,.155),smoothstep(.71,.86,u)*.86);
        c*=.76+.33*abs(lit);
        if(solo==1){
            c=mix(vec3(.045,.023,.098),c,smoothstep(.001,.011,veins));
            c=mix(c,gold,exp(-veins*360.)*.93);
            c+=gold*exp(-12.*abs(contour-fract(.5*t)))*.24;
            c+=.29*vec3(.62,.93,1.)*pow(.5+.5*cos(138.*v+19.*u),5.)*smoothstep(.1,.74,u);
            c+=vec3(.5,.8,1.2)*exp(-21.*abs(u-.36))*.58;
        }else{c+=vec3(.45,.28,.11)*(.37+.82*u);}
        c=mix(c,gold,1.-smoothstep(.39,.52,spots));
        c=mix(c,gold,1.-smoothstep(.006,.017,edge));
        c=mix(c,gold,smoothstep(.0,.21,.24-u));
    }
    if(part==2)c*=.49+local.x*.41+.38*pow(.5+.5*cos(55.*local.y),2.);
    frag=vec4(c*depth*(.94+.21*kick),fade);
}
