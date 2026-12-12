#version 330
uniform float t,beat,kick,power;
uniform vec2 resolution;
uniform int mode;
uniform mat4 vp;
in vec4 seed;
out vec4 tint;
out float rays;
const float tau=6.28318531;
vec3 gem(float id){
  float f=fract(.554+(id+21.-60.)*.047);
  return .024+1.18*pow(clamp(abs(fract(f+vec3(0.,.66667,.33333))*6.-3.)-1.,0.,1.),vec3(1.09));
}
void main(){
    vec4 d=seed;
    float sz=0.,alpha=0.;
    vec3 col=vec3(1.);
    vec2 p=vec2(0.);
    rays=0.;
    if(mode==0){
        // Hammer sparks. Project through the same perspective as the moving key.
        float age=(t-d.x)/(.88+.45*d.w);
        if(age<0. || age>=1.){gl_Position=vec4(3.,0.,0.,1.);gl_PointSize=1.;return;}
        float j=fract(d.w*21.08);
        float k=fract(d.w*75.77);
        vec3 pos=vec3(d.y+(k-.5)*.32,0.,.48);
        pos.y+=age*(5.7+8.*j)-2.*age*age;
        pos.z-=age*3.;
        pos.x+=age*(1.9*sin(d.w*51.+age*3.)+1.8*cos(age*3.+d.z));
        vec4 clip=vp*vec4(pos,1.);
        p=clip.xy/clip.w;
        sz=4.+15.*pow(k,3.);
        alpha=1.12*pow(1.-age,1.28);
        col=gem(d.z)*1.31+.37;
        rays=k;
    }else if(mode==1){
        float j=fract(d.x+t*(.001+.008*d.w));
        p=vec2(2.*j-1.,1.48*fract(d.y+t*(.011+.043*d.z))-.444);
        float glow=pow(.5+.5*sin(13.*d.w+t*(2.+d.z)),4.);
        alpha=(.12+glow*.83)*(.24+.76*d.y)*(.48+.52*power);
        alpha*=smoothstep(-.42,-.21,p.y)*smoothstep(0.,.06,j)*(1.-smoothstep(.94,1.,j));
        sz=1.7+10.*pow(d.w,8.)+glow*6.;
        col=mix(vec3(.54,.76,1.),vec3(1.,.72,.27),d.x);
        rays=glow;
    }else if(mode==2){
        // Two trails spiral around one another. Simulated depth controls size and brilliance.
        float arm=floor(d.z*2.);
        float age=fract(d.x+t*(.175+.028*d.w));
        float twist=sin(beat*.19)*.81+age*7.76+t*.57+arm*3.14159;
        float width=.19+.20*sin(.38*t+age*3.)+.44*age;
        float depth=1.-.14*cos(twist)*age;
        float spray=(d.w-.5)*(.017+.33*pow(d.y,3.));
        p=vec2((width+spray)*sin(twist),-.35+1.48*age+.14*width*cos(twist)+spray)/depth;
        alpha=power*(.46+.45*sin(d.w*18.+t*4.))*(1.-.68*d.y)*smoothstep(0.,.18,age)*(1.-smoothstep(.67,1.,age));
        sz=(2.5+7.*pow(fract(d.z*2.),5.))/depth;
        col=mix(vec3(.096,.68,1.),vec3(1.,.14,.609),.5+.5*cos(3.7*age+.3*t+3.14*arm))+.12;
        if(arm==1.)col=mix(col,vec3(1.14,.58,.16),.75);
    }else{
        // Expanding flowers of gold, released at scored downbeats.
        float age=t-d.x;
        if(age<0. || age>=3.){gl_Position=vec4(3.,0.,0.,1.);gl_PointSize=1.;return;}
        float a=tau*d.w;
        float speed=.36+.08*cos(a*12.)+.14*fract(d.w*134.);
        float f=fract(d.w*44.);
        float rad=(1.-exp(-age*2.5))*speed*(1.-.43*f);
        p=vec2(d.y,d.z)+vec2(cos(a)*.5625,sin(a))*rad-vec2(0.,.093*age*age);
        alpha=1.1*(1.-smoothstep(.12,1.28+1.5*fract(d.w*39.),age))*(.53+.47*cos(11.*age+81.*f));
        col=mix(vec3(1.3,.71,.12),gem(floor(d.x)),.54*f)+.22;
        sz=3.+9.*pow(f,4.);
        rays=f;
    }
    gl_Position=vec4(p,0.,1.);
    gl_PointSize=sz*resolution.y/1080.;
    tint=vec4(col,alpha);
}
