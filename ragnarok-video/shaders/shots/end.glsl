// 23 · End card: the title and credit among drifting golden motes.
uniform float u_text1, u_motes;

void scene(vec2 p, out vec3 col, out vec4 aux){
    float t = u_time;
    col = vec3(.006, .005, .006);
    vec2 m1 = particles(p*.8, t, .14, vec2(.01, .03), .006, .2, .7, .0, .008, 81.);
    vec2 m2 = particles(p*.5 + 4., t, .2, vec2(-.01, .02), .012, .15, .6, .0, .02, 82.);
    col += vec3(1., .75, .35)*(m1.x*.25 + m2.x*.15)*u_motes;
    vec2 uv = vec2(p.x*u_res.y/u_res.x, p.y)*.5 + .5;
    float tm = texture(u_text, uv).r;
    float g = 0.;
    for(int i = 0; i < 8; i++){
        float a = float(i)*TAU/8.;
        g += texture(u_text, uv + vec2(cos(a)*u_res.y/u_res.x, sin(a))*.004).r;
    }
    col += vec3(1., .86, .6)*(tm*.95 + g/8.*.25)*u_text1;
    aux = vec4(0.);
}
