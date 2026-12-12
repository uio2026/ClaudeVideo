#version 330
in vec2 uv;
out vec4 color;
uniform sampler2D film,titles,ztex;
uniform vec2 src;
uniform float focus,aspect,exposure,t,caption,streak;
uniform int insert;
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
vec3 curve(vec3 v){return clamp((v*(2.51*v+.03))/(v*(2.43*v+.59)+.14),0.,1.);}
vec3 raw(vec2 p,float lod){
 vec3 c=textureLod(film,p,lod).rgb;
 return insert==1?pow(c,vec3(2.65))*1.27:c;
}
void main(){
 vec2 cc=uv-.5;
 float r=dot(cc,cc);
 float blast=clamp(t-84.,0.,14.);
 vec2 q=(uv-src)*vec2(aspect,1.);
 float d=length(q);
 float ring=d-blast*.227;
 float wave=exp(-abs(ring)*33.)*smoothstep(0.,.5,blast);
 vec2 p=uv-.016*q*wave;
 vec2 ca=cc*(.0012+.003*r);
 float inv=(1.-texture(ztex,p).r)/.06;
 float blur=focus>0.?min(3.7,log2(1.+abs(inv-focus)*28./(1.+focus*14.))):0.;
 vec3 c=raw(p,blur);
 c.r=mix(c.r,raw(p+ca,blur).r,.46);
 c.b=mix(c.b,raw(p-ca,blur).b,.46);
 vec3 haze=raw(p,2.)*.18+raw(p,3.5)*.28+raw(p,5.)*.34+raw(p,7.)*.42;
 c+=haze*haze/(.56+haze)*.49;
 vec3 line=vec3(0.);
 for(int i=-17;i<=17;i++){
   vec3 k=raw(p+vec2(float(i)*.00445,0.),3.6);
   line+=max(k-.81,0.)/(5.+3.*abs(float(i)));
 }
 c+=vec3(.13,.15,.21)*line;
 vec3 light=vec3(1.,.377,.069);
 c+=light*wave*(1.12+3.*exp(-abs(ring)*261.));
 if(streak>0.){
    c+=light*streak*(.086/(.052+d)+.51*exp(-abs(q.y)*156.-abs(q.x)*2.5));
    vec2 h=(cc+.72*(src-.5))*vec2(aspect,1.);
    c+=vec3(.055,.19,.23)*streak*(.18*exp(-8.*length(h))+.13*exp(-92.*abs(length(h)-.133)));
 }
 c+=vec3(1.,.74,.37)*(4.*exp(-abs(t-84.16)*5.5)+1.8*exp(-abs(t-102.)*6.8));
 float g=hash(gl_FragCoord.xy+floor(t*24.));
 if(t>81.&&t<84.){
    float u=t-81.;
    float v=exp(-abs(u-1.34)*5.)+.32*exp(-abs(u-1.66)*9.)+pow(u/3.,11.);
    c=vec3(1.,.26,.04)*v*(3.*exp(-d*188.)+.32*exp(-d*32.)+.29*exp(-abs(q.y)*820.-abs(q.x)*19.));
    c*=1./exposure;
 }
 c*=exposure*max(.2,1.-r*1.1);
 c=pow(curve(c),vec3(.474));
 c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.063);
 c+=vec3(.006,.009,.017)+(g-.5)*.021;
 c=mix(c,vec3(.98,.953,.875),caption*texture(titles,uv).r);
 color=vec4(c,1.);
}
