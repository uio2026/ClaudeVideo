#version 330
in vec2 uv;
uniform sampler2D plateA,plateB,grain;
uniform float poster,t,beat,kick,blend;
uniform int placeA,placeB;
out vec4 frag;
const float pi=3.14159265;
const vec3 honey=vec3(1.,.644,.237);
float noise(vec2 q){return textureLod(grain,(q+.5)/512.,0.).r;}
float cloud(vec2 q){return .54*noise(q)+.27*noise(2.19*q)+.135*noise(4.8*q)+.055*noise(13.*q);}
float sq(float x){return x*x;}
float hair(float d,float w){return exp(-abs(d)*w);}
vec3 filigree(vec2 p){
    float u=smoothstep(3.,8.5,beat)*(1.-smoothstep(21.,25.,beat));
    float r=length(p), a=atan(p.y,p.x), b=beat*.19;
    float R=.12+.129*u+.021*sin(.73*b)+.004*sin(t*3.);
    float x=r/R;
    float halo=hair(x-1.,15.)*.23+hair(x-1.,179.)+hair(x-.965,400.)*.64;
    halo+=smoothstep(.81,.978,cos(96.*(a+b*.27)))*smoothstep(1.014,1.025,x)*(1.-smoothstep(1.06,1.082+.074*pow(.5+.5*cos(12.*(a+b*.27)),4.),x));
    for(int i=0;i<3;++i){
        float k=float(i);
        float angle=a+mix(b,-b*.86,k*.5)*.38+pi*k*.25;
        vec2 q=x*vec2(cos(mod(angle+pi/12.,pi/6.)-pi/12.),sin(mod(angle+pi/12.,pi/6.)-pi/12.));
        float d=length((q-vec2(.55,0.))*vec2(.57,1.+.42*k))-.285+.03*k;
        halo+=hair(d,258.)*.66+hair(d,30.)*.088;
        halo+=.86*exp(-length(q-vec2(.934-.066*k,0.))*62.);
    }
    vec3 c=honey*halo+vec3(.3,.57,1.)*exp(-r*4.)*.4;
    return c*u*smoothstep(.32,.73,x)*(.78+kick*.25);
}
vec3 sky(int i,sampler2D art,vec2 pos){
    vec2 st=(pos-.5)*(.946+.034*cos(t*.132))+.5+vec2(.012*sin(t*.127),.003*cos(t*.24));
    vec2 q=(pos-vec2(.5,.435))*vec2(1.77778,.72);
    vec3 c=texture(art,st).rgb;
    if(i==0){
        float rim=smoothstep(.25,.65,abs(q.x));
        c*=.62+.31*smoothstep(1.,8.,beat);
        c+=rim*vec3(1.,.55,.13)*kick*c.r*c.r*.24;
        c+=filigree((q-vec2(0.,.105*poster))*(1.+.237*poster));
        float m=(1.-rim)*(1.-smoothstep(.59,.83,st.y));
        float neb=cloud(7.*q+vec2(.082*t,.032*t));
        c+=m*vec3(.24,.23,.66)*smoothstep(.31,.84,neb)*.5;
        c+=m*vec3(.13,.55,1.)*.14*hair(q.y+.09-.087*sin(8.*q.x+.32*t)-.08*neb,17.);
    }else if(i==1){
        float waterfall=smoothstep(.56,.90,c.b)*smoothstep(.45,.71,st.y)*(1.-smoothstep(.76,.88,c.r));
        c+=vec3(.56,.92,1.)*waterfall*.22*(cloud(st*vec2(532.,47.)-vec2(0.,8.*t))-.21);
        float a=atan(q.y+.52,q.x-.72);
        float shafts=cloud(vec2(42.*a,.34*t));
        c+=vec3(1.,.76,.36)*(.04+.18*shafts+.035*kick)*smoothstep(-.49,.76,q.x-q.y);
        float cloudline=cloud(st*vec2(8.,15.)+vec2(t*.21,0.));
        c=mix(c,vec3(1.,.91,.92),.62*smoothstep(.6,1.,pos.y)*smoothstep(.39,.77,cloudline));
        c=pow(c,vec3(1.22,1.13,1.11));
    }else if(i==2){
        float h=st.y-.651;
        vec2 water=st;
        if(h>0.){
            float wave=cloud(vec2(st.x*12.+t*.34,st.y*247.-4.4*t));
            water.y+=(wave-.5)*.043*smoothstep(.0,.135,h);
            c=textureLod(art,water,0.).rgb;
            c+=vec3(.13,.75,1.)*.36*smoothstep(.6,.84,wave)*smoothstep(.01,.32,h);
        }
        c*=vec3(.86,.87,.982);
        float veil=cloud(vec2(3.5*q.x+.4*t,4.*q.y+.14*t));
        c+=vec3(.222,.43,.923)*.43*veil*veil;
        vec2 z=q-vec2(.19*sin(t*.29),.015);
        float a=atan(z.y,z.x);
        float ray=cloud(vec2(a*33.,length(z)*9.-t));
        c+=vec3(.48,.19,.94)*ray*exp(-length(z)*6.)*.34;
    }else{
        vec2 p=(st-vec2(.544,.355))*vec2(1.78,.72);
        float r=length(p);
        float a=atan(p.y,p.x);
        float ray=cloud(vec2(a*36.+sin(.43*t)*4.,.22*t));
        c*=vec3(.794,.755,.805)+.14*smoothstep(64.,70.,beat);
        c+=vec3(1.,.762,.402)*(.42+.14*kick)*exp(-r*2.87)*(.44+ray*ray*1.61);
        c+=vec3(1.,.642,.283)*exp(-abs(p.y)*95.)*exp(-abs(p.x)*4.)*(.41+kick*.47);
        float rainbow=length((q-vec2(.02,.33))*vec2(.72,1.));
        c+=exp(-sq((rainbow-.56)*52.))*(.55+.45*cos(vec3(.5,2.2,3.96)+(rainbow-.56)*129.))*.19;
    }
    return c;
}
void main(){
    vec2 pos=vec2(uv.x,(1.-uv.y)/.72);
    vec3 c=sky(placeA,plateA,pos);
    if(blend>.0001){
        float f=sin(blend*pi);
        float d=smoothstep(0.,1.,blend+f*(.87*(.41-length((pos-.5)*vec2(1.,.54)))+.55*(cloud(4.*pos+.14*t)-.45)));
        c=mix(c,sky(placeB,plateB,pos),d);
        c+=vec3(.51,.358,.21)*pow(sin(d*pi),4.);
    }
    c*=1.-.36*dot(pos-.5,pos-.5);
    frag=vec4(c*(1.-smoothstep(.89,1.,pos.y)),1.);
}
