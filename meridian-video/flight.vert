#version 330
uniform float age;
uniform float opacity;
out vec4 tint;
float rand(float x){return fract(sin(x*81.24)*784.31);}
void main(){
    // Cranes in formation, each with independently articulated inner and outer wings.
    int j=gl_VertexID%6;
    int part=gl_VertexID/6;
    float id=float(gl_InstanceID);
    float t=age;
    float side=mod(id,2.)<.5?1.:-1.;
    float depth=.79+rand(id*21.5)*.34+id*.029;
    float x=(t-1.)*.097-.02*id-.14;
    float y=.421+.0108*side*id-.138*x+.027*sin(6.*x+.5*id)+.036*rand(id);
    float a=t*(8.2+rand(id)*1.73)+7.1*id;
    float beat=sin(a);
    float flex=sin(a-.88);
    float signW=part<2?1.:-1.;
    vec3 p=vec3(0.);
    if(part<4){
        float span=(j==1||j==2||j==4)?1.:0.;
        float edge=(j==2||j==4||j==5)?1.:0.;
        float outer=part%2==1?1.:0.;
        float tip=span*outer;
        float k=span+outer;
        float ext=min(k,1.);
        p.x=.12*ext-.42*tip+(.34-.29*tip)*(2.*edge-1.);
        p.y=.77*beat*ext+.81*flex*tip-.27*tip;
        p.z=signW*(ext*.96+tip*.94);
    }else{
        float end=(j==1||j==2||j==4)?1.:0.;
        float edge=(j==2||j==4||j==5)?1.:0.;
        p.x=part==4?-1.09+end*1.73:.64+end*.91;
        p.y=(edge-.5)*(part==4?.28:.093)+.11*end;
        p.z=0.;
    }
    float scale=.016/depth;
    vec2 q=vec2(x,y)+scale*vec2((p.x+.61*p.z)*.42,-p.y+p.z*.23);
    gl_Position=vec4(2.*q.x-1.,1.-1.39*q.y,0.,1.);
    tint=vec4(.11,.059,.094,opacity*(.94-id*.021));
}
