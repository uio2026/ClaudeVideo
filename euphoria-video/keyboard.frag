#version 330
uniform vec4 keys[88];
uniform vec3 eye;
uniform sampler2D world,goldMark;
uniform vec2 res;
in vec3 P,N;
flat in int code,idx;
flat in vec4 state;
out vec4 outColor;
float sat(float v){return clamp(v,0.,1.);}
float sq(float x){return x*x;}
// Smooth spectral progression around the circle of pitches.
vec3 gem(int id){
  float f=fract(.554+float(id+21-60)*.047);
  return .039+1.03*pow(clamp(abs(fract(f+vec3(0.,.66667,.33333))*6.-3.)-1.,0.,1.),vec3(1.09));
}
void main(){
    vec3 n=normalize(N),v=normalize(eye-P);
    vec3 r=reflect(-v,n);
    vec2 uv=gl_FragCoord.xy/res;
    vec2 sampleAt=clamp(vec2(uv.x+.065*r.x,.43+.36*abs(r.y)+.18*r.z),.01,.99);
    vec3 env=textureLod(world,sampleAt,3.).rgb;
    vec3 sky=textureLod(world,vec2(uv.x,.57),5.).rgb;
    float fresnel=pow(1.-sat(dot(n,v)),3.);
    float shine=pow(sat(dot(r,normalize(vec3(-.29,.72,-.7)))),34.);
    float longbox=exp(-sq((r.y-.81)*17.))*.78+exp(-sq((r.y-.31)*32.))*.49;
    float keyFront=smoothstep(3.8,6.24,P.z);
    float ao=.45+.55*smoothstep(-.063,1.75,P.z);
    float pulse=state.z;
    vec3 flame=gem(idx);
    vec3 c;
    if(code==0){
        float shade=1.;
        vec3 spill=vec3(0.);
        for(int j=-1;j<=1;j+=2){
            vec4 neighbor=keys[clamp(idx+j,0,87)];
            float d=max(0.,abs(P.x-neighbor.x)-.253);
            float blk=neighbor.w;
            float behind=1.-smoothstep(3.86,4.39,P.z);
            shade*=1.-blk*.57*exp(-d*6.)*behind*(1.-.7*neighbor.y);
            spill+=gem(idx+j)*neighbor.z*exp(-d*2.)*mix(1.,behind,blk);
        }
        float width=abs(P.x-state.x);
        float edge=1.-.23*smoothstep(.424,.498,width);
        vec3 ivory=vec3(.889,.87,.811)+.13*sky+.078*env;
        c=ivory*(.31+.48*max(n.y,0.)+.14*max(n.z,0.))*ao*edge*shade;
        c*=.92+.071*keyFront;
        c+=.045*longbox+env*(.052+fresnel*.21)+shine*.065;
        float baseLight=.47+.47*smoothstep(.3,5.8,P.z);
        float body=.53+.47*max(0.,n.y);
        c=mix(c,(flame*baseLight+.058)*body*edge,min(1.,1.1*pulse));
        c+=vec3(.23,.23,.25)*exp(-sq((P.z-5.48)*1.64))*pulse;
        c+=max(0.,n.y)*vec3(.073)*pulse*exp(-sq(width*2.84));
        c+=spill*.35+flame*pulse*body*(.12+.39*exp(-sq((P.z-5.55)*1.6)));
        c*=1.-.39*state.y*(1.-smoothstep(.2,3.,P.z));
    }else if(code==1){
        c=vec3(.02,.021,.031)+vec3(.051,.065,.081)*max(0.,n.y);
        c+=env*(.082+.29*fresnel)+sky*.069;
        c+=(.13*longbox+.115*shine)*vec3(.83,.91,1.);
        c*=.58+.42*smoothstep(0.,.65,P.z);
        c+=vec3(.21,.234,.25)*smoothstep(.68,.95,abs(n.x))*.45;
        c+=flame*pulse*(.44+.69*max(0.,n.y))*(.56+.66*smoothstep(.22,3.67,P.z));
        c+=vec3(.245,.243,.273)*pulse*exp(-sq((P.z-3.34)*2.6))*max(n.y,0.);
        c+=(flame+.17)*pulse*smoothstep(.77,1.,n.z)*.24;
    }else if(code==2){
        c=vec3(.012,.019,.033)+env*(.11+.25*fresnel)+longbox*.077;
        if(P.y>.075 && P.y<1.795 && n.z>.97){
            vec3 reflected=P+max(0.,-P.y/min(r.y,-.02))*r;
            float pos=reflected.x;
            float rx=fract(pos);
            float black=mod(floor(pos+.5)+30.,7.);
            float has=(black==0.||black==3.)?0.:1.;
            float ghost=(.4+.27*smoothstep(.04,.08,min(rx,1.-rx)))*(1.-.83*has*(1.-smoothstep(.22,.31,min(rx,1.-rx))));
            c+=ghost*vec3(.132,.145,.166)*(1.-smoothstep(.08,1.77,P.y));
            vec2 mark=vec2(P.x/11.3+.5,.5-(P.y-.92)/1.16);
            if(max(abs(mark.x-.5),abs(mark.y-.5))<.5){
                float alpha=texture(goldMark,mark).r;
                c=mix(c,vec3(.98,.76,.39)*(.82+.23*sin(P.y*15.+.61*P.x)),alpha);
            }
        }
        if(P.y<-.8 || P.y>.09) {
            for(int j=0;j<88;j++){
                if(keys[j].z>.02)
                    c+=.34*gem(j)*keys[j].z*exp(-abs(P.x-keys[j].x)*1.4-abs(P.y)*1.57);
            }
        }
        if(P.y< -1.51)c*=max(.069,exp((P.y+1.51)*1.3));
        if(P.y>1.8)c+=vec3(.09,.117,.133)*sat(n.y)+.16*sky;
    }else if(code==3){
        c=vec3(1.,.686,.296)*(.382+.64*sat(n.y)+.52*longbox+.16*sin(P.y*41.))+.14*env;
    }else{
        c=vec3(.43,.026,.033);
    }
    c*=1.-.23*sq((uv.x-.5)*2.);
    outColor=vec4(c,1.);
}
