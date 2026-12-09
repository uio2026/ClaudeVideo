in vec3 P,N,C,Q;
in vec2 U;
flat in int K;
out vec4 frag;
uniform vec3 lamp,aim;
uniform float phase;
void main(){
    vec3 v=normalize(eye-P);float dist=length(eye-P);
    vec3 l=zone>=3?normalize(vec3(-.74,.5,.29)):normalize(vec3(-.52,.88,-.18));
    vec3 no=normalize(N);
    if(dot(no,v)<0.)no=-no;
    vec3 c=C;
    vec2 st=P.xz*.63+P.y*vec2(.34,.285);
    if(K==12||K==13||K==15){
        vec2 rock=vec2(P.x+P.z*.53,P.y+P.z*.42);
        float f=fb(rock*2.6),fine=n(rock*49.);
        c*=.47+.55*f+.38*fine+.24*sin(P.y*7.+f*13.);
        no=normalize(no+(vec3(f,n(rock*11.),fine)-.5)*.53);
        if(K==13){
            c+=pow(max(0.,no.y),3.)*vec3(.05,.143,.11);
            c+=vec3(.003,.33,.51)*ss(.72,.83,f)*ss(.72,.95,fine);
        }
        if(K==12)c*=vec3(1.5,.88,1.1);
    }
    float rim=pow(1.-clamp(dot(no,v),0.,1.),3.);
    float diff=max(0.,dot(no,l)),sp=max(0.,dot(no,normalize(l+v)));
    float b=pow(sp,42.);
    vec3 key=zone>=3?vec3(2.6,1.48,.92):mix(vec3(1.1,1.3,1.55),vec3(1.48,1.8,1.72),light);
    vec3 fill=zone>=3?vec3(.19,.2,.5):vec3(.21,.36,.46);
    if(K>=12&&K<=15)fill*=.52;
    vec3 surf=c*(fill*(.68+.32*no.y)+diff*key);
    vec3 edge=zone>=3?vec3(.33,.62,1.):vec3(.22,.82,.96);
    if(K<=4){
        surf+=edge*rim*.42+vec3(.9,.91,.87)*(b*.4+1.2*pow(sp,230.));
        surf+=vec3(1,.31,.07)*pow(max(0.,dot(no,normalize(vec3(.87,.15,.52)))),5.)*.21;
        if(K==1)surf*=.94+.095*n(Q.xy*99.);
        if(K==3)surf=c*(2.1+.2*sin(time*4.));
        if(K==4){
            vec3 r=reflect(-v,no);
            surf=c*(.31+pow(1.-abs(r.y),5.)*.68)+vec3(.08,.38,.57)*rim
              +vec3(.37,.78,.87)*ss(.8,.89,r.y)+vec3(1.2,2.1,2.4)*pow(sp,130.);
            if(zone==2&&time<79.){
                vec2 offset=Q.xy+vec2(.044*cos(time*1.4),-.03+.031*sin(time*1.32));
                float ring=length(offset);
                float glyph=ss(.48,.53,fract(atan(offset.y,offset.x)*7.32));
                float strength=ss(74.7,78.7,time);
                surf+=vec3(.014,.68,1.1)*strength*(ss(.011,.001,abs(ring-.218))
                      +glyph*ss(.02,.012,abs(ring-.194))+.45*ss(.012,.003,abs(ring-.092)));
            }
        }
    }
    if(K==5||K==6){
        float x=abs(U.x),w=U.y;
        float fold=sin(21.*x-9.*w+3.*sin(w*4.3)+2.*fb(U*9.));
        float s=fb(vec2(x*7.,w*3.));
        vec2 t=vec2(x*46.,w*(16.-x*12.))+s*2.31;
        float dots=ss(.168,.061,length(fract(t)-.5))*ss(.38,.72,hash(floor(t)));
        float stripe=ss(.86,.99,fold);
        float lace=ss(.034,.005,min(w,1.-w))+ss(.958,.997,x);
        vec3 pigment=mix(vec3(.009,.025,.086),vec3(.014,.39,.51),s*s+.14*fold);
        pigment=mix(pigment,vec3(.24,.48,.63),.72*ss(.26,.08,x)*ss(.18,.57,w));
        if(K==6)pigment=mix(pigment,vec3(.17,.37,.48),ss(.79,.13,x)*.81);
        float pulse=.54+.46*cos(x*8.+3.*w-phase*1.1);
        vec3 bio=mix(vec3(.032,.73,.99),vec3(.64,.22,1.02),ss(.35,1.,x));
        surf=pigment*(fill+key*diff)+edge*rim*.36+vec3(.31,.62,.77)*b*.57;
        surf+=bio*(.19+.86*pulse)*(dots*2.+.29*stripe+lace*1.52+.14*s);
    }
    if(K==17)surf+=C*U.x*.47;
    if(K==18){frag=vec4(C,1);return;}
    if(K==8)surf=c*2.;
    if(K==9) surf+=vec3(.61,.94,1.)*(.057+1.4*pow(sp,22.)+.24*rim)*(.5+.5*sin(phase*2.+Q.x*1.34));
    if(K==10){
        float rib=pow(.5+.5*cos(U.x*TAU*12.+1.3*sin(U.y*3.)),8.);
        float band=ss(.92,1.,U.y);
        float k=.48+.28*cos(phase+U.y*5.);
        surf=mix(vec3(.11,.019,.25),vec3(1.,.19,.38),k)+vec3(1.,.28,.14)*(rib*.97+rim*.85+band*1.6)
             +vec3(.055,.45,.9)*ss(.89,.97,sin(U.y*27.+rib))*k;
    }
    if(K==11)surf=C*(.53+.58*(.5+.5*cos(phase+Q.y*8.)));
    if(K==14)surf=C*(.38+.62*diff+rim+.24*sin(P.y*5.+time));
    if(K==15)surf+=.48*b*vec3(1,.54,.18)+vec3(.06,.18,.22)*rim;
    if(K==16)surf=C*(.045+opening*(1.45+.27*cos(atan(P.y,P.x)*6.+time*1.6)));
    if(zone==1||zone==2){
        vec3 lr=P-lamp;float spot=max(dot(normalize(lr),aim),.0);
        surf+=C*vec3(2.3,1.93,1.27)*pow(spot,14.)*max(0.,dot(no,-normalize(lr)))/(1.+.044*dot(lr,lr));
        vec2 w=st+time*.21;
        float ca=abs(fb(w+fb(w*.43)*2.)-.48);
        surf+=c*light*ss(.1,.006,ca)*max(.12,no.y)*.9;
    }
    if(K>=5&&K<=8&&zone==1) {
        surf*=mix(1.,.17,ss(.37,.96,-v.y));
        dist*=mix(1.,.38,ss(.28,.91,-v.y));
    }
    if(K<=4&&zone==1)dist*=.57;
    frag=vec4(fog(surf,-v,dist),1);
}
