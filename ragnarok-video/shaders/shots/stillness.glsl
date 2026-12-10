// 19 · Black water. The last embers fall and go out, one by one.
uniform vec4 u_emb[24];     // x, landing y, start time, size
uniform int u_nemb;
uniform float u_fog;

void scene(vec2 p, out vec3 col, out vec4 aux){
    float t = u_time;
    vec2 q = view(p, 1.);
    float yh = .05;
    col = vec3(.004, .004, .006);
    float fog = exp(-pow((q.y - yh + .05)/.35, 2.))*u_fog;
    col += vec3(.012, .01, .012)*fog;
    for(int i = 0; i < u_nemb; i++){
        vec4 e = u_emb[i];
        float age = t - e.z;
        if(age < 0.) continue;
        float y0 = 1.3;
        float fallT = 2.4 + e.w*20.;
        float u = age/fallT;
        float y = mix(y0, e.y, sat(u)*(2. - sat(u)));
        float x = e.x + .04*sin(age*1.3 + e.x*9.);
        float alive = 1. - step(1., u);
        float sz = e.w*(1. + .6*(yh - e.y));
        vec2 d = q - vec2(x, y);
        float g = exp(-dot(d, d)/(sz*sz))*alive;
        float flick = .7 + .3*sin(t*11. + e.x*40.);
        col += ember(.9)*g*flick*1.5 + ember(.5)*exp(-length(d)/(sz*6.))*alive*.15;
        // its reflection on the water
        vec2 rd = q - vec2(x, 2.*e.y - y);
        if(q.y < e.y + .02) col += ember(.6)*exp(-dot(rd*vec2(1., .35), rd*vec2(1., .35))/(sz*sz*2.))*alive*.35*sat(1. - u*.2);
        // the hiss: a ring of ripple and a wisp of steam
        if(u >= 1.){
            float ra = age - fallT;
            float r = ra*.18;
            vec2 rq = (q - vec2(e.x + .04*sin(fallT*1.3 + e.x*9.), e.y))*vec2(1., 1. + 4.*(yh - e.y + .3));
            float ring = exp(-pow((length(rq) - r)/.006, 2.))*exp(-ra*1.2);
            col += vec3(.12, .1, .1)*ring*.5 + ember(.5)*exp(-ra*8.)*exp(-length(rq)/.02)*.6;
        }
    }
    // a faint sheen on the still surface
    if(q.y < yh) col += vec3(.006, .006, .008)*fbm(vec2(q.x*2., 1./(yh - q.y + .05)), 3);
    aux = vec4(0.);
}
