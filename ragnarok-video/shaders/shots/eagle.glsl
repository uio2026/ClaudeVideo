// 21 · The eagle flies over the falling water and hunts fish from the fell (backlit morning).
uniform float u_splash, u_sunup;
uniform vec2 u_splashp, u_sunp;

vec3 morning(vec2 q){
    vec3 c = skyGrad(q.y, vec3(1.2, .78, .45), vec3(.55, .6, .72), vec3(.12, .25, .52), -.3, 1.2);
    float h = length((q - u_sunp)*vec2(.6, 1.));
    c += vec3(1., .75, .45)*exp(-h/.35)*.6 + vec3(1., .85, .6)*exp(-h/.1)*.4;
    float cl = fbm(q*vec2(1.2, 3.) + vec2(u_time*.02, 0.), 5);
    c = mix(c, mix(vec3(.75, .6, .55), vec3(1.2, .9, .6), exp(-h/.5)), sat(cl*1.5 - .8)*.5);
    return c;
}

void scene(vec2 p, out vec3 col, out vec4 aux){
    float t = u_time;
    vec2 qs = view(p, .12);
    col = morning(qs);
    vec3 sunE = sun(qs, u_sunp, .045, vec3(1.4, 1.1, .8), 1.);
    // far fells, hazy blue
    vec2 q1 = view(p, .25);
    float r1 = -.02 + ridgeH(q1.x, 12.2, .55, .3)*.6;
    float far = sat((r1 - q1.y)/(u_px/viewScale(.25)) + .5);
    col = mix(col, mix(vec3(.25, .3, .4), morning(vec2(q1.x, -.1)), .45), far);
    // the cliff with the falls: dark against the low sun, rim-lit
    vec2 q = view(p, .5);
    float px = u_px/viewScale(.5);
    float top = .3 + .07*ridged(vec2(q.x*1.6, 3.), 4) - .07*exp(-q.x*q.x/.03) + .12*sstep(.4, 1.4, abs(q.x));
    float cliff = sat((top - q.y)/px + .5);
    vec3 rock = vec3(.02, .028, .036)*(.6 + .6*fbm(q*vec2(3., 8.), 5))*(.8 + .4*noise(vec2(q.x*30., q.y*3.)));
    rock += vec3(1., .7, .35)*sstep(.015, .0, top - q.y)*.6;
    rock = mix(rock, morning(vec2(q.x, .0))*.45, .14 + .2*sstep(-.6, .3, q.y));
    col = mix(col, rock, cliff);
    float lightVis = luma(sunE)*(1. - cliff)*(1. - far);
    col += sunE*(1. - cliff)*(1. - far);
    // the falls, catching the sun
    float w = .09 + .04*sat(top - q.y);
    float fx = abs(q.x - .008*sin(q.y*6.)) - w;
    float inF = sat(-fx/px*.6)*step(-.6, q.y)*step(q.y, top + .005);
    float flow = fbm(vec2(q.x*55., q.y*3. + t*3.2), 4);
    float flow2 = fbm(vec2(q.x*130., q.y*6. + t*4.6), 3);
    vec3 water = vec3(1.05, .95, .8)*(.45 + .55*flow + .25*flow2);
    col = mix(col, water, inF*sat(.55 + flow*.7));
    lightVis += inF*.08;
    // golden mist boiling up from the plunge pool, with a rainbow
    float mist = smoke(q*vec2(2., 2.8) + vec2(t*.08, -t*.32), t, 1.5)*exp(-max(q.y + .55, 0.)/.32)*exp(-q.x*q.x/.3);
    vec3 mc = vec3(1.1, .85, .6)*(.6 + .5*exp(-length(q - u_sunp)/.8));
    col = mix(col, mc, sat(mist*1.5 - .4)*.75);
    lightVis += sat(mist*1.5 - .4)*.1;
    float rr = length((q - vec2(-.1, -1.05))*vec2(1., 1.15));
    float x = (rr - .6)/.045;
    vec3 rb = .5 + .5*cos(TAU*(sat(x*.5 + .5)*.75 + vec3(0., .33, .67)) + 3.4);
    col += rb*sstep(1., .6, abs(x))*sat(mist*2.)*.35;
    // near slopes and pines framing the valley, nearly black
    vec2 qn = view(p, .85);
    float pxn = u_px/viewScale(.85);
    float leftS = -.3 - (qn.x + .9)*.5 + .04*gnoise(vec2(qn.x*4., 1.));
    float rightS = -.42 + (qn.x - .85)*.55 + .04*gnoise(vec2(qn.x*4., 2.));
    float slope = max(leftS, rightS);
    float trees = max(qn.x < -.55 ? pines(qn.x, leftS, .17, .055, 4.) : -9., qn.x > .7 ? pines(qn.x, rightS, .17, .055, 9.) : -9.);
    float hill = max(slope, trees);
    float hc = sat((hill - qn.y)/pxn + .5);
    vec3 g = vec3(.012, .02, .012)*(.7 + .6*fbm(qn*vec2(5., 9.), 4));
    g += vec3(1., .72, .38)*sstep(.012, .0, hill - qn.y)*.45;
    col = mix(col, g, hc);
    lightVis *= 1. - hc;
    // the eagle and its fish
    float mat;
    vec2 qe = view(p, 1.);
    vec3 e = sdGroup(0, qe, .02, mat);
    float ec_ = cover(e.x, u_px/viewScale(1.));
    vec3 ec = vec3(.02, .014, .01) + vec3(1.2, .85, .5)*sat(dot(e.yz, normalize(u_sunp - qe)))*exp(-max(-e.x, 0.)/.006)*.9;
    col = mix(col, ec, ec_);
    lightVis *= 1. - ec_;
    // the splash
    if(u_splash > 0.){
        vec2 s = q - u_splashp;
        float ring = exp(-pow((length(s*vec2(1., 3.)) - u_splash*.2)/.015, 2.))*exp(-u_splash*2.);
        vec2 dr = particles(s*2. + vec2(0., u_splash*u_splash*1.5), t, .02, vec2(0., .5), .004, .7, .3, .02, .0, 61.);
        col += vec3(1.1, .95, .75)*(ring*.6 + dr.x*exp(-length(s)/.08)*exp(-u_splash*1.5));
    }
    vec2 a = particles(view(p, 1.3), t, .08, vec2(.02, .08), .0025, .12, .6, .0, .002, 71.);
    col += vec3(1., .9, .7)*a.x*.18*(1. - hc*.85);
    aux = vec4(lightVis*.4, 0., 0., 0.);
}
