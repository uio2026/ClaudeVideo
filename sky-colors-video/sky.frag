#version 430
in vec2 uv;
out vec4 frag;
uniform sampler2D grain, labels;
uniform int mode, world, idx;
uniform float time, progress, fade, sub;
uniform int poster;
float S(float a,float b,float x){return smoothstep(0.,1.,(x-a)/(b-a));}
float sampleNoise(vec2 p){return textureLod(grain,p/512.,0.).r;}
float fb(vec2 p){
    mat2 r=mat2(1.6,-1.25,1.25,1.6);
    float v=0.,a=.52;
    for(int j=0;j<6;j++){v+=a*sampleNoise(p);p=r*p+5.38;a*=.49;}
    return v;
}
float hash(vec2 a){vec3 p=fract(a.xyx*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
vec3 space(vec2 p){
    vec2 st=p*.099+time*.036;
    vec2 a=floor(st);
    float star=S(.94,1.,hash(a))*S(.12,.0,length(fract(st)-.5));
    return vec3(.009,.021,.062)+vec3(.028,.084,.18)*fb(p*.003+time*.009)+star;
}
vec3 globe(vec2 q,int id){
    vec2 p=mat2(.966,.259,-.259,.966)*q;
    float r=length(p);
    vec3 bg=space(gl_FragCoord.xy);
    vec2 ring=p*vec2(1.,3.9);
    float R=length(ring);
    bool sat=id==6||id==7;
    if(r<1.){
        vec3 n=vec3(p.x,-p.y,sqrt(1.-r*r));
        vec2 st=vec2(atan(n.x,n.z)+time*.047,n.y);
        float f=fb(st*4.6),w=fb(st*17.+f*2.);
        float bands=fb(vec2(st.x*1.2,n.y*23.+f*1.6+w*.42));
        vec3 c=vec3(.08,.32,.7);
        if(id==1){
            c=vec3(.82,.77,.71)*(.23+.46*f+.33*w+.2*sampleNoise(st*154.));
            for(int j=1;j<=3;j++){
                vec2 a=st*(float(j*j)*5.);
                float d=length(fract(a)-.5);
                float k=.08+.27*hash(floor(a));
                c+=.12*S(.028,.002,abs(d-k))-.1*S(k,k-.038,d);
            }
        }
        if(id==2)c=mix(vec3(.84,.53,.26),vec3(1.,.978,.86),.39+.52*bands+.18*f);
        if(id==3){
            c=mix(vec3(.024,.24,.58),vec3(.25,.52,.33),S(.51,.54,f));
            c=mix(c,vec3(.96),S(.54,.74,w));
        }
        if(id==4){
            c=mix(vec3(.34,.165,.096),vec3(1.,.52,.24),S(.23,.66,f+.27*w-.12));
            c=mix(c,vec3(.95,.88,.75),S(.88,.99,abs(n.y)+.064*w));
        }
        if(id==5){
            float z=bands*.61+.26*sin(18.*n.y+f*1.5)+.18*w;
            c=mix(vec3(.57,.246,.094),vec3(1.,.927,.784),S(-.08,.73,z));
            vec2 a=(st-vec2(time*.047+.48*sin(time*.07),-.31))*vec2(4.2,8.6);
            float h=length(a);
            c=mix(c,vec3(.9,.356,.19)+.105*cos(h*19.+w*6.),S(1.1,.84,h));
        }
        if(sat){
            c=mix(vec3(.79,.535,.28),vec3(1.,.919,.736),bands+.13*sin(n.y*30.));
            if(id==7)c=mix(c,vec3(.38,.637,.83)+bands*.16,S(.33,.71,n.y)*(1.-progress*.68));
        }
        if(id==8||id==9){
            c=id==8?vec3(.616,.853,.873):vec3(.48,.778,.853);
            c+=.115*(bands-.5)+.043*sin(n.y*16.);
            if(id==9)c+=.23*S(.70,.83,w)*S(.32,.53,abs(n.y));
        }
        float k=dot(n,normalize(vec3(-.58,.43,.72)));
        bg=c*(.125+.94*pow(max(0.,k),.58))+.115*pow(1.-n.z,2.);
    }else if(id!=1)bg+=vec3(.14,.28,.46)*exp(-39.*(r-1.));
    if(sat&&R>1.19&&R<2.19&&(r>1.||p.y>0.)){
        float k=.24+.65*sampleNoise(vec2(R*113.,6.));
        k*=1.-.86*S(.043,.02,abs(R-1.86));
        bg=mix(bg,vec3(.98,.867,.688),k);
    }
    return bg;
}
vec3 land(vec2 p){
    float x=p.x/1920.,y=p.y/1080.,t=time;
    vec3 top=vec3(.019,.172,.517),base=vec3(.658,.864,.98),rock=vec3(.108,.251,.349);
    float h=.692,sy=.284,sx=.718;
    float haze=.0;
    if(idx==4)rock=vec3(.91,.53,.22);
    if(mode==1||mode==2){top=vec3(.001);base=vec3(.004);rock=vec3(.48,.45,.42);}
    if(mode==3){top=vec3(.69,.304,.038);base=vec3(1.,.743,.275);rock=vec3(.57,.283,.059);haze=.42;}
    if(mode==4||mode==5){
        top=vec3(.59,.327,.203);base=vec3(.978,.753,.496);rock=vec3(.645,.292,.141);
        if(mode==5){sy=.484+.118*progress;top*=.48;base*=.83;}
    }
    if(mode==6||mode==7){
        sy=.552+.154*progress;
        top=vec3(.093,.094,.299);base=vec3(1.,.321,.076);rock=vec3(.118,.052,.119);
        if(mode==7){sy=.82;top=vec3(.01,.027,.146);base=vec3(.233,.318,.692);}
    }
    if(mode==8)haze=.13+.51*progress;
    if(mode==9||mode==10)sy=.25;
    if(mode==11||mode==12){
        base=mode==11?vec3(1.,.74,.51):vec3(.56,.88,.95);
        top=mode==11?vec3(.066,.154,.33):vec3(.029,.324,.474);
        haze=progress*.56;
    }
    if(poster==2){sx=.67;sy=.47;}
    vec3 c=mix(top,base,pow(clamp(y/h,.0,1.),1.66));
    float d=length((vec2(x,y)-vec2(sx,sy))*vec2(poster==2?.5625:1.778,1.));
    if(mode==5)c=mix(c,vec3(.19,.523,.85),.94*exp(-d*6.3));
    if(mode!=3&&mode!=7&&mode!=13){
        c+=(mode==5?vec3(.41,.68,.99):vec3(1.,.897,.711))*(.21*exp(-d*4.6)+.78*exp(-d*25.))*(mode==1||mode==2?.08:1.);
        float size=mode==2?.058:.024;
        c=mix(c,vec3(1.,.988,.859),S(size+.003,size,d));
    }
    if(mode==3||mode>=9||mode==0||mode==8){
        vec2 q=vec2(x*4.7+t*.028,y*6.75);
        if(mode==11||mode==12)q.y=(y-.62)*4.;
        float f=fb(q+fb(q*.91)*1.91);
        float alpha=S(.47,.71,f);
        vec3 cloud=mix(vec3(.644,.752,.862),vec3(1.),S(.37,.76,f+.166*sin(q.y*2.)));
        if(mode==0||mode==8)alpha*=.59*S(.28,.58,y);
        if(mode==9||mode==10){
            alpha=S(.365,.558,f);
            if(mode==10)cloud*=.46+.44*S(.28,.02,y);
        }
        if(mode==3){cloud*=vec3(1.,.721,.31);alpha*=.39;}
        if(mode>=11){alpha=S(.32,.7,y+(f-.5)*.64);cloud*=base;}
        c=mix(c,cloud,alpha);
    }
    if(mode<11){
        for(int i=0;i<6;i++){
            float j=float(i);
            float X=x*(poster==2?1.4:3.7)+.004*t*(1.+j)+j*4.31;
            float ridge=fb(vec2(X,12.1+j));
            float level=h+.062*j-(.105+.083*(1.-x))*ridge-.082*sin(3.6*X)*ridge;
            if(mode==2||mode==4||mode==5)level=mix(level,h+j*.054,.51);
            if(y>level){
                float tex=fb(vec2(X*7.+y*4.,y*19.));
                vec3 cliff=rock*(.47+tex*.81+.17*sin(X*13.+tex*5.));
                float air=(mode==1||mode==2)?.016:.62*exp(-.58*j);
                c=mix(cliff,base,air);
            }
        }
    }
    c=mix(c,base,haze*.69);
    if(mode==13){
        float lens=length(p-vec2(1290,483));
        if(lens<248.)c*=.3+.6*pow(abs(cos(progress*3.14159)),2.);
        c=mix(c,vec3(.83,.91,1.),S(5.,2.,abs(lens-248.)));
        vec2 axis=vec2(cos(progress*3.14159),sin(progress*3.14159));
        if(lens>215.&&lens<244.&&abs(dot(axis,p-vec2(1290,483)))<5.)c=vec3(1.);
    }
    return c;
}
vec3 rainbow(float u){
    vec3 red=vec3(1.,.24,.12),blue=vec3(.14,.51,1.);
    vec3 a=mix(vec3(.58,.24,1.),blue,S(.0,.21,u));
    a=mix(a,vec3(.095,.94,.83),S(.21,.37,u));
    a=mix(a,vec3(.49,.96,.28),S(.36,.51,u));
    a=mix(a,vec3(1.,.83,.14),S(.51,.64,u));
    return mix(a,red,S(.63,.85,u));
}
float dotGlow(vec2 p,vec2 o,float r){float d=length(p-o);return S(r+1.,r-1.,d)+.41*exp(-d*.44/r);}
float seg(vec2 p,vec2 a,vec2 b,float r){
    vec2 d=b-a;
    float h=clamp(dot(p-a,d)/max(.01,dot(d,d)),0.,1.);
    return S(r+1.,r-.8,length(p-a-h*d));
}
vec3 diagram(vec2 p){
    vec3 blue=vec3(.137,.58,1.),gold=vec3(1.,.77,.31),red=vec3(1.,.278,.19);
    vec3 c=vec3(.014,.044,.106)+vec3(.027,.093,.17)*fb(p*.002+time*.012);
    float t=time,k=progress;
    vec2 a=vec2(300,416),b=vec2(1020,416),e=vec2(1020,748);
    float x=(p.x-360.)/1220.;
    if(mode==20||mode==21||mode==22){
        if(mode==22){a.y=398.;b.y=398.;}
        c+=gold*dotGlow(p,a,62.);
        c+=gold*.84*seg(p,a,vec2(1630,b.y),2.5);
        c+=gold*dotGlow(p,mix(a,vec2(1630,b.y),fract(t*.39)),8.);
        if(mode==20){
            c+=vec3(.57)*seg(p,a,e,2.);
            c+=blue*.5*seg(p,e,vec2(1020,282),2.);
            c+=gold*dotGlow(p,mix(a,e,fract(t*.39)),7.);
        }else{
            c+=blue*dotGlow(p,b,21.);
            for(int i=0;i<12;i++){
                float q=float(i)*.5235988;
                vec2 dir=vec2(cos(q),sin(q));
                c+=blue*(mode==22?dir.y*dir.y:.19+.52*dir.y*dir.y)*seg(p,b,b+dir*228.,1.6);
                c+=blue*(mode==22?dir.y*dir.y:1.)*dotGlow(p,b+dir*227.*fract(t*.89),4.);
            }
            c+=blue*seg(p,b,e,3.)+blue*dotGlow(p,mix(b,e,fract(t*.93)),8.);
            if(mode==22)c+=vec3(.94)*seg(p,b+vec2(-45,0),b+vec2(-45,45),2.)+vec3(.94)*seg(p,b+vec2(-45,45),b+vec2(0,45),2.);
        }
        c+=vec3(.85)*S(3.,1.,abs(length((p-e)*vec2(.58,1.))-27.));
        c+=blue*dotGlow(p,e,11.);
    }
    if(mode==23||mode==24||mode==25||mode==26||mode==27){
        if(x>=0.&&x<=1.){
            vec3 hue=rainbow(x);
            float mask=S(0.,.065,x)*S(1.,.935,x);
            if(mode==23||mode==27){
                float tau=mode==27?(1.2*exp(-pow(abs(x-.72)*38.,2.))+.7*exp(-pow(abs(x-.86)*33.,2.))+2.*exp(-pow(abs(x-.964)*37.,2.))):0.;
                float bright=exp(-tau*(.5+1.6*k));
                c+=hue*bright*S(153.,149.,abs(p.y-517.))*(.72+.25*S(.0,.2,k-x*.42));
                c+=hue*.23*exp(-abs(p.y-517.)*.007);

            }else{
                c+=hue*.98*S(10.,8.,abs(p.y-753.));
                c+=.12*vec3(1.)*S(1.4,.2,abs(mod(p.y-301.,110.)-55.))*S(309.,312.,p.y)*S(729.,726.,p.y);
                if(mode==24){
                    for(int j=0;j<2;j++){
                        float y=435.+float(j)*221.;
                        float w=j==0?180.:260.;
                        float dy=p.y-y-68.*sin((p.x-144.*t)*6.283/w);
                        c+=(j==0?blue:red)*(S(5.,2.,abs(dy))+.29*exp(-.044*abs(dy)));
                    }
                }
                if(mode==25){
                    float curve=731.-400.*pow(400./(400.+300.*x),4.);
                    c+=hue*(.23*S(curve-1.,curve+1.,p.y)*S(731.,730.,p.y)+S(5.,2.,abs(p.y-curve)));
                    float m=.5-.49*cos(k*3.14159);
                    c+=vec3(.85)*dotGlow(p,vec2(360.+m*1220.,731.-400.*pow(400./(400.+300.*m),4.)),9.);
                }
                if(mode==26){
                    for(int j=0;j<3;j++){
                        float z=(x-vec3(.145,.452,.564)[j])/vec3(.094,.152,.172)[j];
                        float curve=731.-349.*exp(-z*z*.5);
                        vec3 ink=j==0?blue:(j==1?vec3(.08,.87,.52):red);
                        c+=ink*(S(5.,2.,abs(p.y-curve))+.1*step(curve,p.y)*step(p.y,730.))*(.45+.54*S(.18*j,.18*j+.25,k));
                    }
                }
            }
        }
    }
    if(mode==28){
        float grow=S(0.,.43,k);
        for(int i=0;i<2;i++){
            float y=i==0?435.:633.;
            float w=i==0?957.:220.;
            float len=w*(.13+.87*grow);
            c+=(i==0?blue:red)*S(38.,36.,abs(p.y-y))*S(459.,461.,p.x)*S(461.+len,459.+len,p.x);
        }
    }
    if(mode==29||mode==30){
        for(int i=0;i<2;i++){
            vec2 center=vec2(617.+float(i)*715.,523.);
            vec3 ink=i==0?blue:red;
            if(mode==30){
                float wave=sin(t*4.1-float(i)*1.9);
                c+=ink*.39*dotGlow(p,center+vec2(0,52.*wave),128.);
                c+=gold*dotGlow(p,center,27.);
                c+=blue*dotGlow(p,center+vec2(0,75.*wave),17.);
                float r=length(p-center);
                c+=ink*.49*S(4.,1.,abs(mod(r-time*102.,68.)-34.))*S(287.,120.,r);
            }else{
                vec2 d=vec2(cos(t*.54+i),sin(t*.54+i)) * 71.;
                for(int j=-1;j<=1;j+=2){
                    vec2 z=(p-center-d*float(j))/91.;
                    if(length(z)<1.)c=ink*(.49+.48*sqrt(1.-dot(z,z))-.31*z.y-.17*z.x);
                }
            }
        }
    }
    if(mode==31){
        vec2 center=vec2(960,1640);
        float r=length(p-center);
        if(r<959.)c=vec3(.044,.24,.39)+vec3(.079,.17,.13)*fb(p*.015);
        c+=blue*.86*exp(-abs(r-959.)*.023);
        vec2 dest=vec2(960,681);
        float a=.05+1.49*S(.02,.93,k);
        vec2 start=dest-vec2(sin(a),cos(a))*393.;
        c+=mix(gold,red,k)*seg(p,start,dest,4.);
        c+=gold*dotGlow(p,start,37.)+vec3(1.)*dotGlow(p,dest,9.);
        c+=blue*dotGlow(p,mix(dest,start,fract(t*.62)*.49),6.);
    }
    if(mode==32){
        vec2 origin=vec2(336,530);
        c+=gold*dotGlow(p,origin,51.);
        for(int i=-3;i<=3;i++){
            vec2 b=vec2(1590,530+i*78);
            c+=gold*.42*seg(p,origin,b,1.8)+gold*dotGlow(p,mix(origin,b,fract(t*.31)),5.);
        }
        c+=blue*seg(p,vec2(580,477),vec2(580,583),5.)+blue*seg(p,vec2(1590,278),vec2(1590,782),5.);
    }
    return c;
}
void main(){
    vec2 p=uv*vec2(1920,1080);
    vec3 c;
    if(mode==14)c=globe((p-vec2(1325.,514.))/(world==6||world==7?248.:348.+26.*progress),world);
    else if(mode==15)c=p.x<960.?globe((p-vec2(540,516))/221.,8):globe((p-vec2(1380,516))/221.,9);
    else if(mode==16){
        int i=clamp(int((p.x-64.)/224.),0,7);
        c=globe((p-vec2(176.+224.*i,533.+37.*sin(time*.38+float(i)*.58)))/(i==5?51.:91.),i+1+(i>5?1:0));
    }
    else if(mode>=20)c=diagram(p);
    else c=land(p);
    c*=1.-.17*dot(uv-.5,uv-.5);
    if(mode<14)c*=1.-.74*S(.64,.22,uv.x)*S(.69,.2,uv.y);
    if(poster==0)c*=1.-.82*S(.734,.955,uv.y);
    c+=.021*(sampleNoise(p+time*7.)-.5);
    vec4 ui=texture(labels,uv);
    frag=vec4(mix(c,ui.rgb,ui.a*(uv.y>.818&&poster==0?sub:1.))*fade,1);
}
