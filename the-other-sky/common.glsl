uniform float time, local, light, opening;
uniform int zone;
uniform vec3 eye;
uniform mat4 vp;
uniform sampler2D noiseTex;
const float TAU=6.2831853;
float ss(float a,float b,float v){return smoothstep(0.,1.,clamp((v-a)/(b-a),0.,1.));}
float hash(vec2 p){ vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973)); p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z); }
float n(vec2 p){return textureLod(noiseTex,p/512.,0.).r;}
float fb(vec2 p){
    mat2 r=mat2(1.59,-1.23,1.23,1.59);
    float f=.51*n(p);p=r*p+3.3;f+=.26*n(p);p=r*p;f+=.13*n(p);p=r*p;f+=.065*n(p);p=r*p;return f+.035*n(p);
}
vec3 sun(){return normalize(vec3(-.42,.196,-1));}
vec3 water(vec3 d){
    float edge=max(0.,dot(d,normalize(vec3(-.44,.78,-.49))));
    float alt=ss(-.84,1.,d.y);
    vec3 sky=mix(vec3(.002,.014,.026),vec3(.009,.167,.246),alt*alt)
        +vec3(.13,.583,.64)*pow(edge,12.);
    vec3 abyss=mix(vec3(.002,.003,.014),vec3(.021,.047,.13),alt*alt)+vec3(.017,.08,.12)*pow(edge,8.);
    return mix(abyss,sky,light);
}
vec3 fog(vec3 c,vec3 d,float dist){
    if(zone==0)return mix(c,vec3(.44,.28,.29),1.-exp(-dist*.002));
    if(zone>=3) return mix(c,vec3(.008,.007,.026),1.-exp(-dist*.003));
    vec3 k=mix(vec3(.062,.052,.039),vec3(.089,.046,.039),light);
    return mix(water(d),c,exp(-k*max(0.,dist-2.)));
}
