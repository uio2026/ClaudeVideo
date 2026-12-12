#version 330
uniform vec2 resolution;
uniform float T,u,kick,alpha;
uniform int mode;
uniform mat4 vp;
in vec4 data;
out vec4 tint;
out vec3 shape;
float noise(float x){return fract(sin(x*371.43)*794.613);}
float sat(float v){return clamp(v,0.,1.);}
void main(){
    float a=data.x,b=data.y,c=data.z,d=data.w;
    float t=T;
    vec2 p=vec2(0.);
    float scale=1.;
    shape=vec3(0);
    tint=vec4(1.);
    if(mode==0){
        // Each note launches a handful of motes in perspective.
        float age=t-a;
        float seed=float(gl_VertexID);
        float x=noise(seed+3.),y=noise(seed+17.);
        float f=max(0.,age)/(.63+1.73*d);
        float h=1.8*f+(1.-exp(-f*3.5))*(3.+13.*x);
        vec3 w=vec3(b+(.5-y)*f*1.98+.37*sin(seed+f*4.)*f,h+.43,1.29+1.36*y);
        gl_Position=vp*vec4(w,1.);
        scale=(3.8+10.*d)*(.79+.46*c);
        tint=vec4(mix(vec3(1.,.54,.096),vec3(1.,.94,.69),x),.94*c*(1.-smoothstep(.05,1.,f))*step(0.,age));
        if(gl_VertexID%9==0){
            scale=135.;
            tint=vec4(1.,.54,.084,.67*c*exp(-max(age,0.)*5.)*step(0.,age));
        }
        if(age<0.||f>1.)gl_Position=vec4(4.,4.,4.,1.);
    }else{
        if(mode==1||mode==2){
            p=fract(vec2(a,b)+t*vec2(.019+.054*c,mode==1?.04+.11*c:.009*d)+.019*sin(t*1.14+d*500.));
            scale=1.65+10.*c*c;
            tint=mode==1?vec4(.78,.91,1.,.52):vec4(1.,.72,.34,.31);
        }else if(mode==3){
            float z=.36+1.2*d*d*d;
            p=fract(vec2(a,b)+vec2(.061*t+.072*sin(c*85.+t*1.2),.128*t+.051*cos(t*1.71+d*62.))*z);
            scale=5.+21.*z;
            tint=vec4(1.,.54+.31*a,.749+.153*b,.893);
            shape=vec3(1.,d*17.+t*(1.+b*4.),.2+.77*abs(sin(2.*t+a*141.)));
        }else if(mode==4){
            p=fract(vec2(a,b)+vec2(-.23,1.75)*t*(c+.4));
            scale=15.+44.*d;
            shape=vec3(2.,.36,.028);
            tint=vec4(.68,.88,1.,.29);
        }else if(mode==5){
            float f=fract(a+t*(.5+.63*b));
            float rise=f*(1.-f)*4.;
            p=vec2(.493+(c-.48)*(.044+f*.251)+.028*b,.463+.041*f-rise*(.047+.379*pow(d,3.)));
            scale=2.+7.*c*c;
            tint=vec4(1.,.14+.62*(1.-f),.036,1.-smoothstep(.63,.96,f));
            if(d<.15){
                p=vec2(fract(a+.064*t+.036*sin(t+c*131.)),fract(b-(.19+.23*c)*t));
                scale=3.+12.*b;
                tint=vec4(1.,.27,.031,.84);
            }
        }else if(mode==6){
            float id=floor(float(gl_VertexID)/1350.);
            float piece=floor(mod(float(gl_VertexID),1350.)/9.);
            float trail=mod(float(gl_VertexID),9.);
            a=noise(piece+id*27.); b=noise(37.6*piece+id); d=noise(piece*7.64+id);
            float begin=1.4+id*1.15;
            float f=(t-begin)*.49-trail*.01;
            float x=.21+.57*noise(id+2.);
            float y=.146+.167*noise(id+7.);
            float rad=(.18+.093*noise(id+12.))*(1.-exp(-max(0.,f)*4.))*(.47+.53*a);
            float theta=b*6.28318;
            p=vec2(x,y)+vec2(cos(theta)*.402,sin(theta))*rad+vec2(.014*f,.16*f*f);
            scale=(4.+9.*d)*(1.-trail*.069);
            vec3 hue=mix(vec3(1.,.57,.192),vec3(.23,.79,1.),noise(id+4.));
            tint=vec4(hue*1.3,step(.0,f)*(1.-smoothstep(.31,1.,f))*(.68+.55*d)*exp(-trail*.26));
            if(f<0.||f>1.)p=vec2(-3.);
            if(f<0.&&f>-.39&&piece==0.){
                p=vec2(x+.043*f,y+2.26*f*f);
                tint=vec4(1.7,1.12,.44,exp(-trail*.24));
            }
            if(piece==1.&&f>=0.&&f<.25){
                p=vec2(x,y);
                scale=159.;
                tint=vec4(hue,.39*exp(-f*15.-trail*.63));
            }
        }
        p.y*=.708;
        gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,.998,1.);
        tint.a*=alpha;
    }
    gl_PointSize=max(1.,scale*resolution.y/1080.);
}
