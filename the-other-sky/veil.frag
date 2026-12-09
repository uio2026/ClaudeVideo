in vec2 xy;
out vec4 frag;
uniform mat3 rays;
uniform vec3 lamp,aim;
uniform sampler2D zmap;
void main(){
    vec2 uv=xy*.5+.5;
    vec3 ray=rays*vec3(xy,1.);
    vec3 d=normalize(ray);
    float z=texture(zmap,uv).x;
    float dist=.05/(1.-z*(1.-.05/320.))*length(ray);
    vec3 c=vec3(0.);
    float alpha=0.;
    if(zone==1||zone==2){
        vec3 dir=normalize(vec3(-.52,.88,-.18));
        float a=dot(dir,d);
        vec2 q=vec2(dot(d,normalize(vec3(.88,.52,0))),dot(d,normalize(cross(dir,vec3(.88,.52,0)))));
        vec2 p=q/(.51+abs(a));
        float ang=atan(p.x,p.y);
        float rays1=fb(vec2(ang*8.+time*.24, time*.27+.1*q.y));
        float shafts=pow(rays1,2.)*ss(-.8,.91,d.y)*ss(.3,14.,dist);
        c+=vec3(.22,.72,.81)*shafts*(.06+.41*light);
        vec3 s=lamp-eye;float a1=dot(s,d),a2=dot(s,aim),a3=dot(d,aim);
        float w=clamp((a1-a2*a3)/max(.0001,1.-a3*a3),0.,min(dist,28.));
        vec3 dif=d*w-s;
        float proj=dot(dif,aim),h=length(dif-aim*proj);
        float cone=ss(.17+proj*.32,.08+proj*.04,h)*ss(.0,1.1,proj)*ss(14.,.0,proj)*ss(.15,1.3,w);
        c+=vec3(.57,.82,.89)*cone*.14;
    }
    if(zone==2 && opening>.01 && d.z<-.005){
        float hit=(-32.-eye.z)/d.z;
        vec2 h=eye.xy+hit*d.xy;
        float r=length(h);
        if(hit>0.&&hit<dist+.1&&r<7.18){
            float a=atan(h.y,h.x);
            vec2 p=vec2(cos(a+.17*r),sin(a+.17*r))*(1.4+.27*r)+vec2(.42*r,1.3*r+time*1.16);
            float f=fb(p+fb(p*.53)*1.8);
            float intensity=ss(7.16,6.88,r)*ss(7.1-8.4*opening,7.8-8.4*opening,r);
            alpha=intensity*(.91+.09*f);
            vec3 disk=vec3(.005,.01,.036)+vec3(.036,.36,.77)*f*f*1.64
               +vec3(.14,.7,1.)*pow(r/7.2,12.)*2.+vec3(.48,.11,.41)*ss(.52,.77,f)
               +vec3(.29,.81,1.25)*exp(-r*(2.-opening*1.42))*opening;
            c+=disk*alpha;
        }
    }
    frag=vec4(c,alpha);
}
