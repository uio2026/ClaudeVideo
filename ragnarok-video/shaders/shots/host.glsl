// 13 · The gods' host rides out along the ridges against a burning sky.
uniform float u_front, u_dust;

void scene(vec2 p, out vec3 col, out vec4 aux){
    float t = u_time;
    vec2 qs = view(p, .2);
    vec3 sky = skyGrad(qs.y, vec3(.95, .32, .07), vec3(.32, .08, .04), vec3(.05, .02, .03), -.45, 1.2);
    sky *= .55 + .8*smoke(qs*vec2(.8, 1.6) + vec2(t*.05, 0.), t, 1.5);
    col = sky;
    // far burning hills
    vec2 q0 = view(p, .35);
    float far = -.2 + ridgeH(q0.x, 31.1, .5, .2)*.5;
    if(q0.y < far) col = mix(col, mix(vec3(.05, .015, .01), sky*.4, .5), sat((far - q0.y)/(u_px/viewScale(.35)) + .5));
    // the ridge the far riders follow
    vec2 q = view(p, .7);
    float px = u_px/viewScale(.7);
    float mat;
    vec3 r0 = sdGroup(0, q, .02, mat);
    vec3 rim = vec3(1., .5, .18);
    col = mix(col, vec3(.02, .008, .006) + rim*sat(dot(r0.yz, vec2(.2, .9)))*exp(-max(-r0.x, 0.)/.004)*.6, cover(r0.x, px));
    float ridge = -.27 + .02*gnoise(vec2(q.x*4., 2.));
    if(q.y < ridge) col = mix(col, vec3(.02, .009, .007), sat((ridge - q.y)/px + .5));
    // dust behind the far riders
    float dust = smoke(q*vec2(2., 4.) + vec2(-t*.4, -t*.1), t, 1.5)*exp(-pow((q.y - ridge - .06)/.08, 2.))*u_dust;
    col = mix(col, vec3(.45, .2, .1), sat(dust*1.5 - .55)*.5);
    col += embers(view(p, 1.3), t, .1, .2, .004, .3, .9, 8.)*.5;
    aux = vec4(0.);
}
