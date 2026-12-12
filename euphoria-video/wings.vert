#version 330
uniform float poster,t,beat,power,hero,kick;
uniform int solo;
in vec4 vertex;
out vec2 local;
out float depth,phase,lit,fade;
flat out int part;
float hash(float x){return fract(sin(x*341.17)*4375.47);}
mat2 spin(float angle){return mat2(cos(angle),sin(angle),-sin(angle),cos(angle));}
void main(){
    float id=float(gl_InstanceID+2);
    float a=hash(id), b=hash(id+217.), c=hash(id+321.);
    float h=t*(.064+.084*b)+a;
    float age=fract(h);
    float turn=4.7*t+id;
    float side=vertex.z;
    part=int(vertex.w);
    float rate=9.+11.*c;
    float size=.015+.052*pow(c,5.);
    float yaw=.87*sin(.5*turn);
    float roll=.63*sin(.31*turn);
    float flight=turn*.33;
    float flap=.55+.92*sin(t*rate+a*58.);
    float bend=.13*sin(t*rate-.76);
    vec2 centre=vec2((a-.5)*1.64+.29*sin(flight)+.18*cos(2.9*age),-.44+1.76*age+.054*sin(turn));
    phase=a;
    fade=power*smoothstep(0.,.18,age)*(1.-smoothstep(.81,1.,age))*.88;
    depth=.62+c*.32;
    if(solo==1){
        centre=vec2(.019*sin(t*.89),.3736+.032*sin(t*1.47));
        centre.y-=.21*poster;
        float strength=smoothstep(6.,13.,beat)*(1.-smoothstep(19.,24.,beat));
        size=.213+.118*strength+.027*power;
        size*=hero;
        fade=smoothstep(.01,.34,hero);
        phase=fract(.17+.034*t);
        yaw=.34*sin(t*.83);
        roll=.12*cos(t*1.57);
        flap=.38+.48*sin(t*3.88)+.14*sin(t*5.31);
        bend=.18*sin(t*3.88-1.4);
        depth=1.;
    }
    if(solo==0 && poster>.5 && centre.y>.58 && abs(centre.x)<.49)fade=0.;
    float u=vertex.x, v=vertex.y;
    local=vertex.xy;
    vec3 p=vec3(0.);
    if(part<2){
        float lower=float(part);
        float ang=mix(-.17+1.50*v,-1.426+1.307*v,lower);
        float r=.48+.80*pow(max(0.,sin(v*3.14159)),.81)*(.63+.42*v)+.14*v;
        // Swallowtail hindwings.
        if(part==1)r=.48+.36*sin(v*3.14159)+.235*exp(-pow(abs((v-.193)*31.),2.));
        r*=u*(1.-.023*cos(v*43.982));
        p.xy=vec2(r*cos(ang)+.012,r*sin(ang));
        p.z=bend*u*u+.035*cos(v*12.57)*u;
        p.xz=spin(flap)*p.xz;
        p.x*=side;
    }else if(part==2){
        p.xy=vec2(side*u*(.013+.023*pow(abs(sin(v*3.14159)),2.)),mix(-.419,.255,v));
        p.z=.023;
    }else {
        p.xy=vec2(side*(.18*v*v+.006*u),.19+.38*v-.08*v*v*v);p.z=.038;
    }
    lit=cos(flap+yaw*side);
    p.xz=spin(yaw)*p.xz;
    p.xy=spin(roll)*p.xy;
    vec2 offset=p.xy*size/(1.-p.z*.32);
    gl_Position=vec4(centre+offset*vec2(.5625,1.),0.,1.);
}
