#version 330
uniform mat3 basis;
uniform mat4 vp;
uniform vec3 eye;
uniform float t,aspect,scale,rad;
uniform sampler3D noiseMap;
uniform sampler2D earth,night;
in vec2 uv;
out vec4 color;
const float PI=3.141593;
float sat(float x){return clamp(x,0.,1.);}
float N(vec3 p){return textureLod(noiseMap,p/128.,0.).r;}
float F(vec3 p){
 float w=.52,a=0.;
 for(int i=0;i<7;i++){a+=N(p)*w;p=p.zxy*2.069+4.3;w*=.49;}return a;
}
vec3 rand3(vec3 p){
 p=fract(p*vec3(.1031,.11369,.13787));p+=dot(p,p.yxz+19.19);
 return fract((p.xxy+p.yxx)*p.zyx);
}
vec3 stars(vec3 d,float f,float prob){
 vec3 cell=d*f;vec3 a=rand3(floor(cell));
 vec3 pt=fract(cell)-.16-.68*a;
 float r=length(pt)*1400./f;
 return mix(vec3(.49,.72,1.),vec3(1.,.74,.49),a.x)*step(prob,a.z)
 *(exp(-3.*r*r)*2.+.092*exp(-.23*r*r))*(.18+1.9*pow(a.y,9.));
}
vec3 galaxy(vec3 d){
 vec3 k=d.xzy*vec3(2.2,3.2,2.);
 float b=F(k*1.82+3.),a=F(k*5.+b*3.),v=F(k*19.+a*1.7);
 float lane=dot(d,normalize(vec3(-.37,.16,1.)))+.19*(b-.5);
 float haze=1./(1.+pow(abs(lane)*5.,2.));
 float dust=sat(1.55*a+.54*v-.45);
 float voids=1.-smoothstep(.47,.69,.69*v+.31*b);
 vec3 neb=mix(vec3(.025,.24,.37),vec3(.43,.124,.067),smoothstep(.42,.62,b));
 vec3 col=vec3(.0018,.0043,.011)+haze*(vec3(.009,.018,.04)+neb*pow(dust,3.)*(.19+voids*1.55));
 col+=vec3(.31,.49,.64)*pow(max(0.,v-.29)*2.,3.)*haze*haze*voids*.47;
 col+=(stars(d,73.,.948)+stars(d,186.,.925)*.56+stars(d,446.,.92)*(.11+haze*.29))*(.58+haze);
 return col;
}
vec3 planet(vec3 d,vec3 c,float sz,vec3 col,float day){
 float k=dot(c,d);if(k<=0.)return col;
 float q=length(cross(c,d))/sz;
 float air=exp(-max(q-1.,0.)*60.);
 float hot=pow(sat(dot(d,normalize(vec3(.42,1.,.19)))),24.)*day;
 vec3 atm=mix(vec3(.055,.37,.92),vec3(1.,.352,.063)*2.,hot);
 if(q>1.)return col+atm*(air*.65+pow(air,.16)*.087+pow(air,6.)*.85);
 vec3 nor=(k*d-c)/sz-d*sqrt(max(0.,1.-q*q));
 vec3 p=nor.xzy;p.xy=mat2(.855,-.519,.519,.855)*p.xy;
 vec2 coord=vec2(.5+atan(p.x,p.z)/6.283+t*.00061,acos(clamp(p.y,-1.,1.))/PI);
 vec3 base=texture(earth,coord).rgb;
 float town=texture(night,coord).r;
 vec3 l=normalize(mix(vec3(-.9,.3,.5),vec3(.73,.67,.69),day));
 float sun=dot(nor,l);
 float lit=smoothstep(-.02,.62,sun)*(.24+day*1.45);
 vec3 w=nor*7.1;
 float fa=F(w+t*.0018);
 float cloud=smoothstep(.42,.72,F(w*3.54+fa*4.)*.72+F(w*14.2+fa*10.)*.28);
 float land=length(base)*.67;
 vec3 sea=mix(vec3(.009,.046,.14),vec3(.32,.56,.77),sat(land*1.6));
 sea=mix(sea,vec3(.65,.81,1.),cloud);
 vec3 surface=sea*(vec3(.04,.10,.23)*(.21+.71*max(0.,sun))+mix(vec3(.17,.49,1.),vec3(1.,.6,.22),day)*lit);
 surface+=vec3(1.,.48,.14)*max(0.,town-.155)*3.9*(1.-cloud*.96)*(1.-sat(lit*3.));
 surface+=vec3(1.,.59,.28)*pow(sat(dot(reflect(d,nor),l)),70.)*day*(1.-cloud);
 return surface+atm*(pow(q,13.)*.26+pow(q,111.)*.48+pow(q,610.)*1.22);
}
vec3 fire(vec3 d,vec3 center,float radius,vec3 col,bool real){
 float k=dot(center,d);if(k<0.)return col;
 float r=length(cross(center,d))/radius;
 vec3 h=(k*d-center)/radius;
 if(r>5.)return col;
 vec3 base=col;
 vec3 z=normalize(h+.00001);
 float prom=F(z*6.+t*.13);
 float curl=F(h*13.+prom*6.-t*.16);
 float ray=pow(F(z*46.+prom*1.3+t*.062),3.);
 float rim=max(0.,r-1.);
 vec3 light=vec3(1.,.192,.023);
 col+=light*(.058/(.052+rim)+.088*exp(-rim*1.5))*(.34+prom);
 col+=light*ray*exp(-rim*3.9)*2.6;
 col+=light*pow(sat(curl*1.35-.045),5.)*exp(-rim*6.5)*6.;
 if(r>1.)return mix(col,base,smoothstep(2.6,5.,r));
 float dz=sqrt(max(0.,1.-r*r));
 vec3 n=h-d*dz;
 if(real){
   vec4 clip=vp*vec4(eye+d*(k-dz*radius),1.);
   gl_FragDepth=.5+.5*clip.z/clip.w;
 }
 float m=F(n*4.+t*.07);
 float n1=F(n*18.+m*4.+t*.15);
 float b=F(n*104.+n1*5.+m*5.-t*.31);
 float a=sat(.43*n1+.38*m+.42*b-.115);
 return vec3(1.,.028,.002)*.84+vec3(1.,.227,.009)*pow(a*1.76,4.)*2.2+vec3(1.,.82,.34)*pow(a,10.)*104.+light*pow(r,8.)*1.9;
}
void main(){
 vec3 d=normalize(basis*vec3((2.*uv-1.)*vec2(scale,scale/aspect),-1.));
 gl_FragDepth=1.;
 vec3 c=galaxy(d)*(t>=20.&&t<102.?.33:.72);
 if(t<11.||t>=102.){
    float day=smoothstep(102.,110.,t);
    if(t>=102.)c=fire(d,normalize(vec3(.304,1.,.026+.018*(t-102.))),.107,c,false);
    c=planet(d,normalize(vec3(.02,1.,-.96)),.752,c,day);
 }else{
    if(t<60.)c=planet(d,normalize(vec3(.32,-1.,-.76)),.728,c,0.);
    if(t>=84.)c=fire(d,-eye,rad,c,true);
 }
 color=vec4(c,1.);
}
