in vec3 pos;
in vec3 col;
out vec4 tint;
uniform float pixels, velocity;
void main(){
    vec3 p=pos;
    p.y+=time*(zone==3?.0:.28+.31*col.y);
    p.x+=sin(time*.37+p.y*.55+col.x*21.)*.32;
    p=mod(p-eye+vec3(29.),58.)-29.;
    vec4 cp=vp*vec4(eye+p,1.);
    float dist=length(p);
    float weight=ss(29.,16.,dist)*ss(.4,2.,dist);
    gl_Position=cp;
    float radius=(.006+.023*pow(col.z,6.))*pixels;
    gl_PointSize=clamp(radius/max(.1,cp.w),1.2,22.);
    if(zone==3) tint=vec4(mix(vec3(.33,.59,1.),vec3(1.,.44,.18),col.x),weight*.73);
    else tint=vec4(mix(vec3(.18,.65,.85),vec3(.79,.98,.94),col.x),(.18+.61*col.x)*weight);
}
