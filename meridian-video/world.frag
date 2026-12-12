#version 330
uniform sampler2D dayMap,nightMap,grain,plateA,plateB;
uniform int scene,nextScene;
uniform float clockT,phase,nextPhase,dissolve,beat,kick,thunder,strike;
in vec2 uv;
out vec4 frag;
const float pi=3.14159265;
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
float n(vec2 p){return textureLod(grain,p/512.,0.).x;}
vec2 vnoise(vec2 p){return textureLod(grain,p/512.,0.).yz;}
float fbm(vec2 p){
    mat2 m=mat2(1.76,1.17,-1.17,1.76);
    return .5*n(p)+.25*n(m*p)+.13*n(m*m*p)+.07*n(m*m*m*p)+.035*n(m*m*m*m*p)+.015*n(m*m*m*m*m*p);
}
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 stars(vec2 q,float bright){
    vec3 col=vec3(0.);
    for(int i=0;i<3;i++){
        vec2 r=q*(i==0?71.:i==1?146.:264.);
        vec3 g=textureLod(grain,(floor(r)+.5)/512.,0.).rgb;
        vec2 d=fract(r)-.12-.76*g.yz;
        float v=(i==0?.045:i==1?.089:.155);
        float size=length(d)/v;
        float energy=exp(-size*size)+.12*exp(-size*.45);
        col+=mix(vec3(.74,.88,1.),vec3(1.,.83,.56),g.g)*smoothstep(.915,1.,g.r)*energy*(1.+.32*sin(g.g*651.+clockT*2.))*bright;
    }
    return col;
}
vec3 aurora(vec2 q,float time){
    vec3 sum=vec3(0);
    for(int i=0;i<3;i++){
        float x=q.x+.14*float(i)+.029*sin(1.4*time+.7*q.x);
        float y=.24+.087*sin(5.1*x+time*.8)+.057*sin(9.4*x-time*.6)+.022*sin(24.*x+time)+.14*float(i);
        float ht=y-q.y;
        float f=x+ht*.12+.02*sin(x*12.+time);
        float fold=fbm(vec2(f*74.,time*.6+float(i)));
        float stream=fbm(vec2(f*372.,ht*2.+time*.22));
        float amp=exp(-abs(ht)*(ht>0.?6.7:43.));
        amp*=smoothstep(.1,.6,fold)*(.34+stream*.88)*(1.-.19*float(i));
        sum+=amp*mix(vec3(.068,.74,.47),vec3(.56,.16,.75),smoothstep(.02,.29,ht));
    }
    return sum;
}
vec3 globe(vec2 p,float f,bool last){
    vec2 q=vec2((p.x-.5)*2.52,p.y);
    float t=clockT;
    float u=smoothstep(0.,1.,f);
    float r=last?mix(1.35,.398,smoothstep(.0,.68,f)):mix(1.34,.59,u);
    vec2 center=last?vec2(.28*(1.-u),mix(1.46,.49,smoothstep(.0,.68,f))):vec2(-.46+.62*u,1.94-1.21*u);
    vec2 local=(q-center)/r;
    local=turn(last?-.25+.37*u:.22-.56*u)*local;
    float h=length(local)-1.;
    vec2 s=turn(t*.003)*(q-vec2(.005*t,.28));
    float gal=fbm(s*vec2(3.8,7.7)+fbm(s*6.)*2.4);
    float milky=exp(-sq((s.y+s.x*.27-.14)/.29));
    vec3 c=vec3(.006,.014,.049)+vec3(.27,.21,.35)*milky*pow(gal,2.)+vec3(.028,.097,.16)*gal;
    c+=stars(s,.94+gal*milky*3.);
    vec3 L=last?normalize(vec3(-.97+1.65*u,.49,.2-.72*sin(u*pi))):normalize(vec3(.94-.9*u,.56,-.73+1.19*u));
    if(h<0.){
        vec3 N=vec3(local.x,-local.y,sqrt(1.-dot(local,local)));
        float sun=dot(N,L);
        vec3 P=N;
        P.yz=turn(last?-.24:.19)*P.yz;
        float lon=atan(P.x,P.z)/(2.*pi);
        vec2 tc=vec2(fract(.5+lon+(last?.27-.69*f:-.32+.62*f)),.5-asin(P.y)/pi);
        vec3 map=textureLod(dayMap,tc,.45).rgb;
        vec3 lit=textureLod(nightMap,tc,.24).rgb;
        float sea=smoothstep(-.009,.064,map.b-map.r);
        vec2 wind=tc*vec2(60.,39.)+vec2(.046*t,0.);
        vec2 shape=wind+1.65*vnoise(wind*.29);
        float clouds=smoothstep(.474,.72,fbm(shape*1.42+fbm(shape*2.)*1.44));
        float glint=pow(max(0.,dot(reflect(-L,N),vec3(0,0,1))),34.);
        vec3 ocean=mix(map*1.27,map*vec3(.47,.93,1.18)+vec3(.014,.073,.162),sea);
        vec3 land=mix(ocean,vec3(.92,.955,1.),.84*clouds);
        vec3 side=land*pow(max(0.,sun),.54)+vec3(1.,.81,.52)*glint*sea*(1.-clouds);
        vec3 city=vec3(1.,.57,.18)*pow(smoothstep(.131,.86,lit.r),1.17)*1.51;
        c=mix(city+land*vec3(.094,.158,.29),side,smoothstep(-.18,.23,sun));
        c+=vec3(.93,.32,.071)*exp(-abs(sun)*19.)*(.11+.38*clouds);
        c+=mix(vec3(.022,.155,.47),vec3(.28,.71,1.1),smoothstep(-.3,.45,sun))*pow(1.-N.z,3.);
        if(last){
            float polar=exp(-sq((P.y-.777-.032*sin(lon*61.+t*1.6))/.046));
            c+=vec3(.04,.77,.51)*polar*(1.-smoothstep(-.44,.18,sun))*(.32+.81*fbm(wind*7.));
        }
    }
    float a=.44+.41*dot(normalize(local+1.e-6),normalize(vec2(L.x,-L.y)));
    c+=vec3(.22,.57,1.08)*exp(-abs(h)*96.)*(.4+a);
    if(h>0.)c+=vec3(.065,.18,.42)*exp(-h*17.)*(.43+a);
    vec2 spot=normalize(vec2(L.x,-L.y));
    float d=length(local-spot);
    float flare=exp(-d*4.1)*(.36+.67*exp(-d*25.))*(last?(.4+.52*sin(f*9.)):1.-.89*u);
    c+=vec3(1.13,.69,.29)*max(flare,0.);
    if(last){
        for(int i=0;i<4;i++){
            float k=float(i);
            vec2 b=turn(-.68+.38*k+.1*sin(t*.31))*((q-center)/r);
            b.y/=.24+.09*k;
            float dst=length(b);
            float th=atan(b.y,b.x);
            float trail=mod(t*(.81-.11*k)-th+k*3.7,6.28318);
            float line=abs(dst-1.33-.12*k);
            float visible=(h>0.||b.y>0.)?1.:0.;
            c+=mix(vec3(.24,.72,1.),vec3(1.,.74,.32),k/3.)*visible*exp(-line*166.)*exp(-trail*1.04)*smoothstep(.2,.59,f)*(1.3+6.*exp(-trail*54.));
        }
    }
    return c;
}
float bolt(vec2 x,float seed){
    float v=x.x+.156*(n(vec2(seed,x.y*5.))-.5)+.061*(n(vec2(seed+5.,x.y*18.))-.5)+.019*(n(vec2(seed+25.,x.y*71.))-.5)+.008*(n(vec2(seed+12.,x.y*201.))-.5);
    return (1.6*exp(-abs(v)*1326.)+.34*exp(-abs(v)*161.)+.21*exp(-abs(v)*14.))*smoothstep(.06,.28,x.y)*(1.-smoothstep(.58,.64,x.y));
}
float waves(vec2 p){
    vec2 a=p*vec2(38,155);
    float t=clockT;
    return (.5*fbm(a+vec2(t*1.36,-t*2.3))+.32*fbm(a*.64+vec2(-t,t*4.))+.18*fbm(a*2.4+vec2(.7*t,5.*t)));
}
float streak(vec2 p,float seed,float t){
    float f=fract(t/5.+seed);
    vec2 d=turn(-.514)*(p-vec2(.24+seed*.86+.86*f,.025+.49*f));
    float core=exp(-length(d)*135.);
    float tail=exp(-abs(d.y)*540.)*smoothstep(-.28,-.02,d.x)*(1.-smoothstep(-.006,.001,d.x));
    return (core+tail)*smoothstep(.04,.24,f)*(1.-smoothstep(.25,.59,f));
}
vec3 place(int i,float progress,sampler2D photo,vec2 p){
    float t=clockT;
    float u=sat(progress);
    if(i==0||i==7)return globe(p,u,i==7);
    vec2 st=(p-.5)*vec2(1.,.94);
    float scale=(i%2==1)?.992-.125*u:.874+.12*u;
    st*=scale;
    st.x+=.5+.039*sin(4.1*u+float(i))*sin(pi*u);
    st.y+=.5+.018*sin(4.*u);
    vec2 q=st*vec2(2.347,1.);
    vec3 raw=texture(photo,st).rgb;
    vec3 c=raw;
    if(i==1){
        float intensity=.16+1.12*smoothstep(.0,.4,u)-.59*smoothstep(.72,1.,u);
        vec3 ribbon=aurora(q,t*.77);
        float mask=smoothstep(.035,.15,raw.b-raw.r)*smoothstep(.017,.052,raw.b-raw.g)*(1.-smoothstep(.4,.61,q.y));
        mask*=1.-smoothstep(.4,.93,raw.b);
        float skyline=.194+.49*(1.-pow(abs(2.*st.x-1.),.95));
        float peaks=.225+.15*smoothstep(.11,.22,st.x)+.128*smoothstep(.24,.32,st.x)+.13*smoothstep(.3,.44,st.x);
        float right=.244+.147*smoothstep(.086,.16,1.-st.x)+.175*smoothstep(.19,.31,1.-st.x);
        peaks=mix(peaks,right,smoothstep(.49,.57,st.x));
        mask*=1.-smoothstep(peaks-.03,peaks+.014,st.y);
        c+=mask*(stars(q+.002*t,.72)+ribbon*.86*intensity+vec3(.71,.91,1.)*(streak(q,.25,t)+streak(q,.97,t)));
        if(q.y>.797){
            float r=waves(st)-.5;
            float l=st.y-.797;
            vec3 refl=texture(photo,vec2(st.x+.002*r,clamp(.797-l*.71+r*.048,.49,.797))).rgb;
            c+=refl*(.14+.31*l)*(.84+1.4*r);
            vec2 a=vec2(q.x,1.54-q.y+r*.62);
            c+=aurora(a,t*.77)*intensity*(.24+.3*r);
            c+=vec3(.15,.61,.79)*max(.0,r)*1.32;
        }
        c+=vec3(.05,.35,.33)*intensity*raw.g*.43;
    }else if(i==2){
        vec2 pos=vec2(1.27-.27*u,.282+.034*sin(pi*u));
        vec2 local=q-pos;
        float l=length(local);
        float rad=.137;
        vec2 moon=local-vec2(.94*(u-.535)*smoothstep(.014,.153,abs(u-.535)),.0012);
        float md=length(moon);
        float total=exp(-sq((u-.535)/.13));
        c=mix(c,c*vec3(.23,.25,.42)+vec3(.019,.02,.069),total);
        float sun=1.-smoothstep(rad-.001,rad+.001,l);
        float cover=1.-smoothstep(rad+.002,rad+.004,md);
        float sky=1.-smoothstep(.46,.52,st.y);
        float edge=abs(l-rad);
        float ang=atan(local.y,local.x);
        c+=vec3(1.,.74,.36)*sky*(sun*1.6+exp(-l*4.)*(1.-total)*.73);
        c+=vec3(1.,.73,.37)*sky*total*exp(-edge*13.)*(.21+.49*fbm(vec2(ang*34.,t*.7)));
        c=mix(c,vec3(.033,.026,.059),cover*sky*max(total,sun));
        c+=vec3(1.,.79,.41)*exp(-abs(md-rad)*227.)*total*1.1;
        c+=vec3(.9,.51,.19)*smoothstep(.65,.83,q.y)*smoothstep(.47,.72,fbm(q*vec2(7.,39.)-vec2(t*1.55,.16*t)))*.37;
        c+=stars(q,.8)*total*sky*(1.-cover);
        float jewel=exp(-sq((u-.479)/.013))+exp(-sq((u-.593)/.013));
        c+=vec3(1.3,.79,.35)*jewel*exp(-length(local-vec2(sign(.535-u)*rad,0.))*20.);
    }else if(i==3){
        float sun=smoothstep(.0,.55,u);
        c*=mix(vec3(.32,.39,.74),vec3(1.08,1.04,.95),sun);
        float beams=fbm(vec2(36.*atan(q.y-.383,q.x-2.26),.1*t));
        c+=vec3(1.,.58,.24)*exp(-length(q-vec2(2.26,.38))*2.91)*sun*(.38+beams*.56);
        float mist=fbm(q*vec2(4.,12.)+vec2(.13*t,0.));
        c=mix(c,vec3(.91,.84,1.),.24*smoothstep(.36,.75,mist)*exp(-sq((q.y-.59)/.149)));
    }else if(i==4){
        c*=vec3(.73,.89,1.04)*(.94-.34*sin(pi*u));
        if(q.y<.625){
            float dark=fbm(q*vec2(3.,7.)+vec2(.36*t,.1*t));
            c=mix(c,vec3(.067,.11,.19),.54*smoothstep(.33,.72,dark));
            vec2 z=vec2(q.x-strike,q.y);
            c+=vec3(.66,.79,1.)*thunder*(bolt(z,strike*121.)+.47*bolt(z+vec2(.12*(q.y-.31),.0),strike*43.)+.46*exp(-abs(z.x)*2.7));
        }else{
            float w=waves(st);
            float h=fbm(st*vec2(14.,63.)+vec2(t*1.11,-t*1.32)+w*.66);
            float white=smoothstep(.58,.74,h);
            c+=vec3(.39,.61,.69)*(white*.53+(w-.48)*.52+thunder*white);
        }
        vec2 rain=q*vec2(260.,21.);
        rain.x+=rain.y*2.;
        c+=.19*vec3(.57,.78,1.)*smoothstep(.913,1.,n(rain+vec2(t*3.,-t*43.)));
    }else if(i==5){
        float heat=raw.r*(1.-raw.b);
        float flow=fbm(q*vec2(21.,32.)+vec2(-3.*t,-4.*t));
        float fire=(.74+.24*kick+.36*flow);
        c*=mix(.74,1.23,u);
        c+=vec3(1.,.47,.058)*heat*(flow-.33)*fire;
        c+=vec3(1.1,.33,.038)*exp(-length((q-vec2(1.16,.451))*vec2(1.,.67))*6.)*(.19+.37*kick);
        float smoke=fbm(q*vec2(4.4,5.)+vec2(-.18*t,.47*t)+flow*.14);
        c=mix(c,vec3(.124,.046,.051),.52*smoothstep(.41,.73,smoke)*(1.-smoothstep(.0,.47,q.y)));
    }else if(i==6){
        float mask=smoothstep(.23,.8,raw.r+raw.g*.36)*smoothstep(.26,.39,q.y);
        float windows=n(floor(st*vec2(429.,236.))+.5);
        float lights=smoothstep(.03,.66,u+.18*sin(q.x*4.));
        c*=mix(vec3(.31,.38,.59),vec3(.5,.58,.89),1.-lights);
        c+=raw*mask*(.18+lights*(.57+.37*sin(windows*43.+t*1.82)+.22*kick));
        c+=stars(q+.004*t,.59)*(1.-smoothstep(.01,.34,q.y));
        float d=abs(st.y-(.655-.126*(st.x-.54)+.19*sq(st.x-.54)));
        c+=vec3(1.,.51,.12)*exp(-d*310.)*smoothstep(.21,.3,st.x)*(1.-smoothstep(.74,.8,st.x))*pow(.5+.5*cos(109.*st.x-7.*t),4.);
        if(q.y>.705)c+=vec3(.18,.26,.36)*max(waves(st)-.46,0.)*1.3;
    }
    return c;
}
void main(){
    vec2 p=vec2(uv.x,(1.-uv.y)/.707);
    p.y=min(1.08,p.y);
    vec3 c=place(scene,phase,plateA,p);
    if(dissolve>.0001){
        float d=smoothstep(.0,1.,dissolve+.47*(n(p*vec2(4.,3.)+.16*clockT)-.5)*sin(pi*dissolve));
        c=mix(c,place(nextScene,nextPhase,plateB,p),d);
        c+=vec3(.068,.046,.02)*sin(pi*d);
    }
    c*=1.-.24*dot(p-.5,p-.5);
    frag=vec4(c*(1.-smoothstep(.95,1.07,p.y)),1.);
}
