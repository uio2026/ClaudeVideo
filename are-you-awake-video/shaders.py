"""GLSL stages. Scene light is linear until the last pass."""

quad = """#version 330
out vec2 uv;
void main(){
 uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
 gl_Position=vec4(uv*2.-1.,.999999,1.);
}"""
common = """
uniform float T;
uniform vec3 cam;
uniform mat4 vp;
uniform sampler2D noiseTex;
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float noise(vec2 p){return textureLod(noiseTex,p/512.,0.).r;}
float fbm(vec2 p){
 mat2 m=mat2(1.76,1.13,-1.13,1.76);
 return .50*noise(p)+.25*noise(m*p)+.125*noise(m*m*p)+.065*noise(m*m*m*p)+.033*noise(m*m*m*m*p);
}
vec3 mist=vec3(.053,.127,.235);
"""
sky = (
    "#version 330\n"
    + common
    + """
in vec2 uv;
out vec4 col;
uniform mat3 basis;
void main(){
 vec3 d=normalize(basis*vec3(uv*2.-1.,1.));
 vec2 p=vec2(atan(d.x,-d.z),asin(d.y));
 float v=max(0.,d.y);
 vec3 c=mix(vec3(.23,.38,.52),vec3(.006,.016,.066),1.-exp(-v*5.));
 float cloud=fbm(p*vec2(4,19)+vec2(.02*T,5));
 c+=.074*vec3(.57,.7,1.1)*smoothstep(.35,.7,cloud);
 float light=smoothstep(42.,52.,T);
 float wave=.275+.115*sin(p.x*5.+T*.27)+.065*sin(8.*p.x+T*.35)+.035*sin(p.x*13.+.19*T);
 float ds=p.y-wave;
 float folds=fbm(vec2(p.x*31.+.12*T+p.y*6.,p.y*4.));
 float band=exp(-abs(ds)*(ds>0.?6.:52.))*(.32+.85*folds)*(1.+.23*sin(210.*p.x+27.*p.y+T*2.));
 c+=mix(vec3(.02,.63,.54),vec3(.41,.09,.55),smoothstep(.0,.37,ds))*band*(.13+.93*light);
 vec2 star=p*167.;
 vec2 id=floor(star);
 vec2 jitter=textureLod(noiseTex,(id+.5)/512.,0.).gb;
 float lum=noise(id+.5);
 float dist=length(fract(star)-jitter*.72-.14);
 c+=vec3(1.,.94,.81)*step(.902,lum)*pow(lum,17.)*(.81+.24*sin(T*2.8+557.*lum))*exp(-sq(dist/.074))*3.2;
 vec2 q=p-vec2(-.31,.338);
 float moon=length(q);
 c+=vec3(.54,.69,.91)*.16*exp(-moon*6.);
 c+=vec3(1.6,1.65,1.41)*(1.-smoothstep(.045,.046,moon))*smoothstep(.039,.040,length(q+vec2(.014,-.006)));
 for(int k=0;k<4;k++){
   float i=float(k);
   float x=p.x*4.6+13.9*i+cam.x*.002*i;
   float peak=.06-i*.042+.21*abs(2.*noise(vec2(x,7.))-.98)+.14*fbm(vec2(x*5.,17.));
   float h=peak-p.y-cam.y*.003*i;
   if(h>0.){
     float ridge=fbm(vec2(x*17.+h*55.,h*12.));
     float ice=smoothstep(.48,.65,ridge-h*1.85+.17);
     c=(mix(vec3(.105,.182,.32),vec3(.315,.46,.64),ice))*(1.-.19*i);
     c=mix(c,mist,.58*smoothstep(.0,.18,h));
   }
 }
 col=vec4(c,1.);
}"""
)
vert = """#version 330
uniform mat3 model;
uniform vec3 center;
uniform mat4 vp;
in vec3 ip,inn,iuv;
out vec3 p,n,tex,local;
void main(){
 p=center+model*ip;
 local=ip;
 n=normalize(model*inn);
 tex=iuv;
 gl_Position=vp*vec4(p,1.);
}"""
frag = (
    "#version 330\n"
    + common
    + """
uniform vec4 sun1,sun2,hero,giant;
uniform int mat;
in vec3 p,n,tex,local;
out vec4 col;
vec3 amber=vec3(1.,.336,.063);
vec3 lamp(vec4 src,vec3 N,float size){
 vec3 q=src.xyz-p;
 float d=length(q)/size;
 return src.w*amber*(.17+.83*sat(dot(N,normalize(q))))/(.31+d*d);
}
void main(){
 vec3 N=normalize(n),V=normalize(cam-p);
 if(mat==4||mat==5)N*=sign(dot(V,N));
 vec3 L=normalize(vec3(-.56,.71,-.55));
 float rim=pow(1.-sat(dot(V,N)),3.);
 vec2 c2=p.xz+p.y*vec2(.54,.79);
 float pattern=noise(c2*33.);
 float sun=sat(dot(N,L));
 float distance=length(cam-p);
 float day=smoothstep(44.,53.,T);
 vec3 gold=lamp(sun1,N,1.)*1.8+lamp(sun2,N,2.2)*1.32;
 vec3 ambient=vec3(.019,.054,.137)*(.6+.48*N.y)+vec3(.133,.239,.39)*sun+.09*day*vec3(.4,1.,.82);
 vec3 c=ambient;
 if(mat==0 || mat==1 || mat==13){
   float drift=fbm(c2*2.5);
   float glint=noise(c2*97.);
   c=(ambient+gold)*(.68+.33*drift+.084*pattern+.11*glint);
   c+=.14*vec3(.56,.84,1.)*rim;
   c+=vec3(.83,.92,1.)*smoothstep(.89,1.,glint)*(.22+.77*sun)*smoothstep(.47,.58,noise(c2*7.+T*.54));
   if(mat==0){
     float a=length(p.xz-hero.xz);
     float b=length(p.xz-giant.xz);
     float shade=1.-.91*exp(-sq(a/.78))*exp(-max(0.,hero.y-p.y-.72));
     shade*=1.-.76*exp(-sq(b/5.7));
     float h=round(p.x/.9);
     vec2 tr=p.xz-vec2(.9*h,0.);
     tr.y=abs(tr.y)-.174;
     float tracks=exp(-pow(length(tr*vec2(5.6,9.)),3.))*step(h*.9,hero.x+.045)*step(-15.,h);
     c*=shade*(.71+.5*drift)*(1.-.49*tracks);
     c+=vec3(.058,.092,.139)*exp(-sq((length(tr*vec2(5.6,9.))-1.1)*5.))*tracks;
   }
   if(mat==1){
     float cover=smoothstep(.22,.34,tex.x+.04*tex.y+.065*pattern);
     c=mix(vec3(.005,.023,.046)+ambient*.085,c,cover)*(.39+.61*smoothstep(.15,.75,tex.x));
   }
   if(mat==13)c*=.74+.26*drift;
 }else if(mat==2||mat==3||mat==11||mat==12){
   float tuft=(mat==2||mat==11)?.19:(.3+.97*tex.y)*(.42+.86*tex.x);
   vec3 base=mat>10?vec3(.075,.219,.31):vec3(.042,.075,.115);
   c=base*(ambient*2.3+vec3(.045,.092,.135))*tuft;
   c+=gold*vec3(.24,.29,.33)*tuft;
   c+=rim*(vec3(.077,.24,.39)*(.23+sun*2.)+gold*.48)*tuft;
   c+=vec3(.005,.008,.015);
 }else if(mat==4){
   float st=tex.x*58.;
   float row=tex.y*31.;
   float knit=.7+.25*cos(6.283*(st+.33*abs(fract(row)-.5)))+.18*pattern;
   c=mix(vec3(.86,.035,.035),vec3(1.,.55,.19),tex.z>.5 && (abs(tex.x-.84)<.022||abs(tex.x-.92)<.022)?1.:0.);
   c*=(vec3(.36,.17,.14)+ambient*1.55+gold*.72)*knit;
   c+=vec3(.5,.03,.008)*rim;
 }else if(mat==5){
   c=vec3(.018,.012,.021)+.14*ambient+.2*gold+.12*rim;
 }else if(mat==6){
   c=vec3(1.,.89,.64)*(.8+.21*N.y)+ambient*.55+.105*gold;
 }else if(mat==7){
   c=vec3(.009,.004,.016)+.09*ambient+.055*gold;
 }else if(mat==8){
   c=vec3(2.1);
 }else{
   float power=mat==9?sun1.w:mat==10?sun2.w:.85;
   c=vec3(1.,.38,.052)*power*6.+vec3(1.,1.,.62)*pow(sat(dot(N,V)),2.)*power*3.;
 }
 float fog=1.-exp(-sq(max(0.,distance-5.)*.018));
 if(mat==14||mat==6||mat==8)fog*=.67;
 c=mix(c,mist+vec3(.026,.036,.061)*day,.83*fog);
 col=vec4(c,1.);
}"""
)
pointvert = (
    "#version 330\n"
    + common
    + """
uniform float H,focus;
uniform int kind;
uniform vec3 source;
in vec4 data;
out vec4 light;
void main(){
 vec3 p=data.xyz;
 float k=data.w;
 float px=.012+.026*k;
 if(kind==0){
    vec3 centre=vec3(cam.x,cam.y*.7,cam.z-8.);
    p=mod(p-centre+vec3(T*.31+.42*sin(T*1.32+133.*k),-T*(.51+.78*k),.31*T)+vec3(13,5,13),vec3(26,17,26))-vec3(13,5,13);
    p+=centre;
    light=vec4(.63,.84,1.,.14+.38*k);
 }else if(kind==1){
    float age=T-44.12-.69*k;
    float t=max(0.,age);
    p=source+p*(1.-exp(-t*1.4))*3.+vec3(.2*t,.75*t-.14*t*t,0);
    light=vec4(2.8,1.01,.13,step(0.,age)*exp(-t*.89)*(.7+.3*sin(T*11.+k*140.)));
    px=.016+.044*k;
 }else{
    float age=T-28.8-2.82*k;
    p=source+vec3(p.x*4.,2.+p.y*1.45+age*.7-3.*age*age,p.z*1.86+3.);
    light=vec4(.41,.64,.86,step(0.,age)*smoothstep(0.,.12,age));
    px=.019+.092*k;
 }
 gl_Position=vp*vec4(p,1.);
 float z=max(.01,gl_Position.w);
 float blur=min(42.,10.*abs(focus/z-1.))*H/1080.;
 float diam=px*H/z;
 gl_PointSize=clamp(diam+blur,1.,H*.09);
 light.w*=min(1.,2.*diam/gl_PointSize)*smoothstep(.3,1.8,z);
}"""
)
pointfrag = """#version 330
in vec4 light;
out vec4 col;
void main(){
 float r=length(gl_PointCoord*2.-1.);
 col=vec4(light.rgb,light.w*(1.-smoothstep(.49,1.,r)));
}"""
post = (
    "#version 330\n"
    + common
    + """
in vec2 uv;
uniform sampler2D frame,depthTex,lettering;
uniform vec3 lights[51];
uniform int count;
uniform float focus,iris,titles,fade;
uniform vec2 size;
out vec4 col;
float depth(vec2 u){return .07/(1.-texture(depthTex,u).r*(1.-.07/155.));}
void main(){
 vec2 q=uv-.5;
 float z=depth(uv);
 float blur=clamp(iris*abs(1.-focus/z)-.42,0.,17.)*size.y/1080.;
 vec3 c=textureLod(frame,uv,0.).rgb;
 if(blur>.45){
   vec3 s=c;
   float weight=1.;
   for(int j=0;j<12;j++){
      float a=float(j)*2.39996;
      vec2 d=vec2(cos(a),sin(a))*sqrt((float(j)+.5)/12.);
      vec2 u=uv+d*blur/size;
      float w=smoothstep(.55,.99,depth(u)/z);
      s+=textureLod(frame,u,max(0.,log2(blur*.55))).rgb*w;
      weight+=w;
   }
   c=s/weight;
 }
 vec3 glow=vec3(0);
 for(int k=0;k<5;k++)glow+=max(textureLod(frame,uv,2.+float(k)+log2(size.y/1080.)).rgb-.41,0.)*.113;
 c+=glow;
 for(int i=0;i<count;i++){
   vec3 src=lights[i];
   vec2 u=(uv-src.xy)*size/size.y;
   float d=length(u)/max(.00001,src.z);
   c+=vec3(1.,.33,.042)*(.35*exp(-d*1.28)+.084*exp(-d*.40));
 }
 c*=1.-.82*dot(q,q);
 c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);
 c=pow(clamp(c,0.,1.),vec3(.4545));
 c*=1.-.78*smoothstep(54.95,56.65,T);
 c=mix(c,vec3(1.,.916,.725),texture(lettering,uv).r*titles);
 c+=(noise(uv*size+T*123.49)-.5)*.018;
 col=vec4(c*fade,1.);
}"""
)
