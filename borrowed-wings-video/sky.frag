#version 330
uniform mat3 axes;
uniform vec2 fov;
uniform int zone;
uniform float t,fade;
in vec2 uv;
out vec4 frag;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.54);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float fbm(vec2 p){return .55*noise(p)+.26*noise(p*2.04)+.13*noise(p*4.11)+.06*noise(p*8.23);}
vec3 space(vec3 d){
 vec2 st=d.xy/max(.1,d.z);
 vec2 field=st*300.;
 float speck=smoothstep(.978,1.,hash(floor(field)))*exp(-12.*dot(fract(field)-.5,fract(field)-.5));
 vec3 col=vec3(.025,.035,.10)+vec3(.18,.12,.23)*fbm(st*3.+8.)*exp(-2.2*abs(st.y-.4*st.x-.3))+speck*vec3(.86,.89,1.);
 vec3 centre=vec3(.45,-.52,2.5-.031*t);
 float b=dot(d,centre),disc=b*b-dot(centre,centre)+1.13*1.13;
 float hit=1e5;
 if(disc>0. && b>0.){
  hit=b-sqrt(disc);vec3 n=normalize(d*hit-centre);
  float streak=fbm(vec2(n.x*4.+t*.011,n.y*26.));
  float bands=.5+.5*sin(n.y*32.+streak*3.);
  vec3 gas=mix(vec3(.62,.28,.27),vec3(.99,.77,.54),.62*bands+.38*streak);
  col=gas*(.13+.92*max(dot(n,normalize(vec3(-.8,.54,-.48))),0.))+vec3(.15,.20,.31)*pow(1.-max(dot(-d,n),0.),3.);
 }
 vec3 normal=normalize(vec3(-.27,.80,-.36));
 float plane=dot(centre,normal)/dot(d,normal);
 float radius=length(d*plane-centre);
 if(plane>0. && plane<hit && radius>1.35 && radius<2.1){
  float stripes=noise(vec2(radius*148.,1.));
  float density=smoothstep(1.35,1.43,radius)*(1.-smoothstep(2.02,2.1,radius))*(.54+.43*stripes);
  density*=1.-.94*exp(-pow((radius-1.79)*76.,2.));
  col=mix(col,mix(vec3(.55,.41,.45),vec3(.98,.85,.68),stripes),density);
 }
 return col;
}
void main(){
 vec3 d=normalize(axes*vec3(uv*fov,1.));
 vec3 col;
 if(zone==3) col=space(d);
 else{
  vec3 low=zone==0?vec3(.97,.79,.62):zone==1?vec3(.81,.90,.86):vec3(.98,.70,.57);
  vec3 high=zone==0?vec3(.33,.66,.74):zone==1?vec3(.24,.54,.72):vec3(.31,.35,.61);
  col=mix(low,high,smoothstep(-.06,.66,d.y));
  vec3 sun=normalize(vec3(-.51,.19,1.));
  float s=length(d-sun);
  col+=vec3(.24,.15,.054)*exp(-8.*s);
  col=mix(col,vec3(1.,.94,.76),1.-smoothstep(.048,.051,s));
  vec2 p=d.xz/max(d.y+.085,.035)*1.85;
  float cloud=smoothstep(.49,.75,fbm(p+vec2(t*.017,0.)))*smoothstep(.0,.16,d.y);
  col=mix(col,vec3(.99,.92,.83),cloud*.67);
 }
 if(zone==4 && d.y<.03){
  vec2 cloudUV=d.xz/max(.035,-d.y+.03)*1.7+vec2(0.,t*.13);
  col=mix(vec3(.97,.77,.67),vec3(.73,.70,.79),fbm(cloudUV)*smoothstep(.03,.22,-d.y));
 }
 frag=vec4(col*fade,1.);
}
