in vec2 xy;
out vec4 frag;
uniform mat3 rays;
uniform float warp;
vec3 clouds(vec3 d){
    vec3 s=sun();float a=max(0.,dot(s,d)),h=max(0.,d.y);
    vec3 horizon=mix(vec3(.78,.23,.18),vec3(1.85,.57,.185),pow(a,9.));
    vec3 c=mix(horizon,vec3(.12,.117,.302),ss(0.,.62,h));
    c=mix(c,vec3(.012,.036,.113),ss(.36,1.,h));
    vec2 p=d.xz/(h+.068)*.96+vec2(time*.019,0.);
    float f=fb(p*vec2(1.,3.4)+fb(p*2.2)*1.7);
    float str=ss(.49,.77,f)*ss(.018,.18,h);
    c=mix(c,mix(vec3(.205,.104,.19),vec3(.88,.288,.165),ss(.71,.45,f)),str);
    c+=vec3(1.,.42,.125)*(.74*pow(a,27.)+1.9*pow(a,330.));
    c+=vec3(5.,3.7,2.)*ss(.9976,.99793,a)*(1.-.57*str);
    return c;
}
float sea(vec2 p){
    vec2 t=vec2(.46,-.37)*time;
    vec2 q=vec2(p.x*.56,p.y);
    float x=.55*n(q*.38+t*.43)+.24*n(q*.76-t*.78)+.139*n(q*1.8+t)+.067*n(q*4.6-t*1.4)+.034*n(q*10.+t*1.8);
    return x+.04*sin(2.*q.y+time*.79+x*5.);
}
vec3 surface(vec3 ro,vec3 d){
    if(d.y>=.0)return clouds(d);
    float t=min(1200.,-ro.y/d.y);
    vec2 p=ro.xz+t*d.xz;
    float e=.024+.0012*t;
    vec2 g=vec2(sea(p+vec2(e,0))-sea(p-vec2(e,0)),sea(p+vec2(0,e))-sea(p-vec2(0,e)))/e;
    vec3 no=normalize(vec3(-g.x,.94,-g.y));
    vec3 r=reflect(d,no);r.y=abs(r.y);
    float k=pow(1.-max(dot(no,-d),0.),3.);
    vec3 c=mix(vec3(.008,.043,.075),vec3(.02,.164,.205),ss(.28,.85,sea(p)));
    c=mix(c,clouds(r),.13+.61*k);
    c+=vec3(3.,1.1,.28)*pow(max(0.,dot(r,sun())),430.);
    return mix(c,clouds(vec3(d.x,0.,d.z)),ss(45.,480.,t)*.9);
}
vec3 under(vec3 d){
    vec3 c=water(d);
    vec2 p=d.xz/(.32+max(.0,d.y));
    if(d.y>.01&&light>.04){
        vec2 st=p*12.+eye.xz*.45;
        float f=fb(st+vec2(time*.36,0.)+fb(st*.6-time*.1)*2.);
        float q=abs(f-.48);
        vec3 top=vec3(.034,.28,.336)+vec3(.44,.83,.82)*(ss(.12,.005,q)*.5+ss(.56,.8,f));
        c+=top*light*ss(.01,.74,d.y)*.39;
    }
    return c;
}
float stars(vec2 p,float k){
    vec2 a=floor(p);float sel=hash(a);
    vec2 u=fract(p)-.12-.76*vec2(hash(a+23.4),hash(a-19.8));
    return ss(.098,.0,length(u))*ss(k,1.,sel)*(.65+1.2*hash(a+7.));
}
vec3 galaxy(vec3 d){
    vec2 p=d.xy/(abs(d.z)+.59)+d.z*.23;
    p=mat2(.864,.504,-.504,.864)*p;
    float f=fb(p*6.5+fb(p*3.17)*2.);
    float band=exp(-abs(p.y+.146+f*.156)*6.6);
    float w=fb(p*vec2(11,19)+f*2.);
    float dust=pow(clamp(f*w*3.7-.26,0.,1.5),2.)*band;
    vec3 cloud=mix(vec3(.015,.095,.27),vec3(.45,.065,.184),ss(.21,.8,f+p.x*.47));
    vec3 c=vec3(.002,.0035,.014)+cloud*(.05+band*.19+dust*.88);
    c+=vec3(.27,.39,.45)*pow(w,5.)*band;
    float star=stars(p*104.,.89)+stars(p*72.+43.,.96)*2.+stars(p*212.,.72)*.56;
    c+=mix(vec3(1,.65,.42),vec3(.59,.81,1.),w)*star*(.63+band*1.52);
    return c;
}
vec3 planet(vec3 d){
    vec3 c=galaxy(d);
    vec3 center=vec3(26.,12.,-86.)-eye*.17;
    vec3 axis=normalize(vec3(-.325,.928,.217));
    vec3 l=normalize(vec3(-.88,.39,.23));
    float R=23.8,k=dot(d,center),h2=dot(center,center)-k*k;
    float h=sqrt(max(0.,h2));
    float near=1e6;
    if(k>0.){
        float day=ss(-.7,.65,dot(normalize(k*d-center),l));
        c+=vec3(.19,.43,1.)*(.09+day)*exp(-abs(h-R)*.72);
        if(h<R){
            near=k-sqrt(R*R-h2);vec3 N=(d*near-center)/R;
            float lat=dot(axis,N);
            vec2 u=vec2(atan(N.z,N.x)*2.4+time*.011,lat*9.);
            float f=fb(u*2.+fb(u*2.)*1.08);
            float a=fb(vec2(1.+f*.31,lat*36.+f*.99));
            vec3 skin=mix(vec3(.132,.058,.164),vec3(.992,.482,.26),ss(.18,.72,a));
            skin=mix(skin,vec3(1.,.806,.522),ss(.54,.78,f+.11*sin(lat*83.)));
            float mu=dot(N,l);
            float t=-dot(N,axis)/dot(l,axis);
            float r=length(N+t*l);
            float shadow=t>0.?1.-.65*ss(1.23,1.26,r)*ss(2.22,2.13,r):1.;
            c=skin*(vec3(.013,.018,.066)+vec3(1.17,.89,.74)*pow(max(mu,0.),.68)*shadow)
                +vec3(.35,.61,1.05)*pow(1.-max(0.,dot(N,-d)),3.)*(.075+day*1.4);
        }
    }
    float hit=dot(center,axis)/dot(d,axis);
    vec3 p=(d*hit-center)/R;float r=length(p);
    if(hit>0.&&hit<near&&r<2.25&&r>1.22){
        float b=ss(1.22,1.28,r)*ss(2.21,2.02,r)*(.44+.52*n(vec2(r*160.,3.)));
        b*=1.-ss(.019,.01,abs(r-1.71))*.99;
        b*=1.-ss(.032,.018,abs(r-1.96))*.72;
        float shadow=dot(l,p)<0.?ss(.98,1.04,length(cross(l,p))):1.;
        c=mix(c,vec3(.89,.515,.387)*(.062+.94*shadow)*(.39+.85*n(vec2(r*36.,6.))),b);
    }
    float flare=max(0.,dot(d,normalize(vec3(-.63,.13,-1.))));
    return c+vec3(1.,.59,.22)*(pow(flare,48.)*.23+pow(flare,1300.)*1.9+ss(.99975,.99984,flare)*7.);
}
vec3 tunnel(vec3 d){
    vec2 p=d.xy;float a=atan(p.y,p.x);float r=max(.0001,length(p));
    float u=1./(r+.073);
    vec2 q=vec2(cos(a+u*.12),sin(a+u*.12))*3.6+vec2(u*.46,u*1.75-time*5.5);
    float f=fb(q+fb(q*.77)*1.38);
    float vein=ss(.61,.75,f);
    vec3 c=mix(vec3(.021,.013,.14),vec3(.028,.62,.89),f*f*1.45)+vec3(.72,.17,.52)*vein;
    c+=vec3(.28,.79,1.)*pow(max(.0,1.-r),6.);
    c+=vec3(.55,.88,1.)*ss(.16,.0,r)*1.68;
    return c;
}
void main(){
    vec3 d=normalize(rays*vec3(xy,1.));
    vec3 c;
    if(zone==0){
        c=surface(eye,d);
        // Headlands separated by atmospheric haze.
        float h=d.y/max(.2,-d.z);
        float x=d.x/(-d.z);
        for(int i=0;i<3;i++){
            float k=float(i),q=x+eye.x*.003+k*4.;
            float ridge=fb(vec2(q*8.,k*12.7))*.117+.008;
            ridge*=ss(.28+k*.17,.93+.05*k,abs(x+.23));
            ridge+=.013*ss(.16,.55,abs(x+.28))*n(vec2(163.*q,.5));
            float mask=ss(-.002,.001,h+.001+k*.002)*ss(ridge,ridge-.002,h)*ss(.001,.01,ridge);
            c=mix(c,mix(vec3(.32,.131,.178),vec3(.025,.021,.059),.44*k),mask);
        }
    }
    else if(zone==4)c=tunnel(d);
    else if(zone==3)c=planet(d);
    else c=under(d);
    frag=vec4(c,1.);
}
