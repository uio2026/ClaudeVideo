#version 330
in vec3 wp,local,norm;
in vec4 alloy;
uniform sampler3D noiseMap;
uniform sampler2DShadow shade;
uniform mat4 shadow;
uniform vec3 eye,lamp,orb;
uniform float t;
uniform int type;
out vec4 color;
float sat(float x){return clamp(x,0.,1.);}
float N(vec3 p){return textureLod(noiseMap,p/128.,0.).r;}
float F(vec3 p){
 return .43*N(p)+.28*N(p*2.12)+.16*N(p*4.4)+.09*N(p*8.8)+.04*N(p*18.);
}
void main(){
 vec3 n=normalize(norm),v=normalize(eye-wp);
 vec3 refl=reflect(-v,n);
 vec3 base=alloy.rgb;
 vec3 p=local*(type==0?1.:.34);
 float grain=F(p*77.);
 if(type==3){
    vec3 q=local*5.;
    vec3 b=vec3(F(q),F(q+7.),F(q+15.))-.5;
    n=normalize(n+.9*b);
    base*=.15+pow(F(5.*q+3.*b)*1.62,3.)*(.25+grain);
 }else{
    base*=.62+.52*grain+.29*N(p*9.);
    vec3 d=abs(fract(p*vec3(8.,6.,7.))-.5)+abs(n)*.04;
    float panels=smoothstep(.003,.023,min(min(d.x,d.y),d.z));
    base*=.77+.23*panels;
    if(type==0 && alloy.w<.5){
       vec3 u=fract(local*vec3(1.94,1.32,2.6)+.16);
       vec3 close=min(u,1.-u);
       vec3 seams=close+.15*abs(n);
       float edge=min(seams.x,min(seams.y,seams.z));
       float plate=N(floor(local*vec3(1.94,1.32,2.6)+.16)+.5);
       base*=.78+.26*plate;
       base*=.52+.48*smoothstep(.001,.009,edge);
       base+=.09*exp(-abs(edge-.014)*275.);
       base*=.65+.35*smoothstep(.0001,.007,abs(edge-.036));
       if(alloy.r<.02)base+=vec3(.04,.19,.34)*pow(sat(refl.z+.26),4.);
    }
 }
 float c=sat(dot(n,lamp));
 vec3 sp=(shadow*vec4(wp+n*.018,1.)).xyz*.5+.5;
 float occ=1.;
 if(max(abs(sp.x-.5),abs(sp.y-.5))<.498 && abs(sp.z-.5)<.5){
   occ=texture(shade,sp-vec3(0.,0.,.00038));
 }
 vec3 key=mix(vec3(1.,.75,.51),vec3(1.,.36,.059),smoothstep(84.,86.,t));
 float rim=pow(1.-sat(dot(n,v)),3.);
 float glint=sat(dot(refl,lamp));
 vec3 ambient=vec3(.056,.115,.191)*(.58+.46*n.z);
 vec3 fill=vec3(.13,.47,1.)*pow(sat(dot(n,normalize(vec3(-.5,-.4,.56)))),2.);
 vec3 col=base*(ambient+fill*.52+occ*key*c*1.34);
 col+=occ*key*(.25+base)*(.21*pow(glint,13.)+1.53*pow(glint,89.))*(type==3?.15:1.);
 col+=rim*vec3(.17,.39,.76)*(.18+.44*sat(n.z));
 if(type!=3){
   float horizon=pow(sat(1.-abs(refl.z+.26)),13.);
   col+=(.14+base)*vec3(.19,.48,.8)*(.24+rim)*horizon;
   if(type==4){col*=.26;}
   col+=alloy.w*alloy.xyz*.71;
   if(type==1 && length(local)<.32){
     float core=F(local*22.+t*.57+F(local*5.+t*.3)*2.);
     col=vec3(1.,.054,.003)+vec3(1.,.39,.026)*pow(1.77*core,6.)*2.3;
   }
   vec3 diff=orb-wp;
   float f=length(diff);
   float hot=(t>=84.?(t>=102.?0.:min(37.,(t-84.)*9.)):1.);
   col+=vec3(1.,.238,.032)*hot*hot*2.12/(.36+f*f)*(.17+.93*sat(dot(n,diff/max(.01,f))))*(.12+base);
 }
 float fog=1.-exp(-length(eye-wp)*.00092);
 col=mix(col,vec3(.018,.056,.115),fog);
 color=vec4(col,1.);
}
