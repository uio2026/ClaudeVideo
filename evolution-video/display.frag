#version 330
uniform sampler2D art,caption,words,noiseTex;
uniform float time,progress,incoming,outgoing,opacity,hero;
uniform int kind;
uniform vec2 extent;
uniform float rail;
in vec2 uv;
out vec4 color;
float sat(float k){return clamp(k,0.,1.);}
float n(vec2 p){return texture(noiseTex,p/512.).r;}
vec3 blend(vec3 a,vec4 b){return mix(a,b.rgb,b.a);}
float sq(float x){return x*x;}
void main(){
 vec2 v=uv*vec2(1920.,1080.);
 float t=time*.16;
 vec2 q=uv*vec2(1.7778,1.);
 float mist=n(q*4.+t*.35)*.54+n(q*12.-t*.32)*.24+n(q*29.+t*.12)*.14+.08*n(q*72.);
 float light=exp(-1.96*distance(q,vec2(1.16,.316)));
 vec3 c=vec3(.018,.065,.084)+vec3(.044,.173,.158)*(light+.42*mist);
 c+=vec3(.014,.066,.075)*max(0.,.7-uv.y)*n(vec2(q.x*18.-q.y*10.+t,13.));
 for(int j=0;j<2;j++){
   vec2 f=q*(j==0?9.:17.)+vec2(.25*t,t*(j==0?.48:.33));
   vec2 r=fract(f)-.5;
   float k=n(floor(f)+.5);
   r+=.24*vec2(sin(k*180.+t),cos(k*217.-t));
   c+=vec3(.64,.82,.67)*exp(-dot(r,r)*(j==0?880.:300.))*pow(k,4.)*.31;
 }
 float p=progress;
 vec2 center=vec2(1318.,495.);
 if(kind==1){
   vec2 local=(v-center)/(vec2(1050.,730.)*(.982+.025*progress))+.5;
   if(max(abs(local.x-.5),abs(local.y-.5))<.5)c=blend(c,texture(art,local));
 }else if(kind==2){
   vec2 pos=(v-center)/(extent*(.956+.044*p))+.5;
   float border=max(abs(pos.x-.5),abs(pos.y-.5));
   if(border<.5)c=texture(art,pos).rgb;
   else if(border<.503)c+=vec3(.44,.333,.20);
 }else{
   vec2 pos=(v-vec2(1292.,493.))/(extent*(1.0+.052*p))+.5;
   pos+=vec2(.012*sin(p*2.6),-.045*hero+.009*(1.-p));
   float mask=smoothstep(.0,.195,pos.x)*smoothstep(.0,.052,1.-pos.x)*smoothstep(.0,.039,pos.y)*smoothstep(.0,.12,1.-pos.y);
   c=mix(c,texture(art,clamp(pos,0.,1.)).rgb,mask);
 }
 float veil=smoothstep(838.,980.,v.y);
 c=mix(c,vec3(.012,.042,.054),.94*veil);
 vec2 px=vec2(v.x+24.*(1.-incoming),v.y)/vec2(1920.,1080.);
 c=blend(c,texture(words,px));
 if(v.y>899.){
   vec4 sub=texture(caption,vec2(uv.x,(v.y-900.)/180.));
   c=mix(c,sub.rgb,sub.a*opacity);
 }
 if(v.y>1075. && uv.x<rail)c=vec3(.79,.61,.38);
 c+=.016*(n(v)-.5);
 c*=min(incoming,outgoing);
 color=vec4(c,1.);
}
