#version 330
in vec4 tint;
in vec3 shape;
out vec4 color;
void main(){
    vec2 q=gl_PointCoord*2.-1.;
    float f=dot(q,q);
    float opacity=exp(-6.7*f);
    vec3 c=tint.rgb;
    if(shape.x>.5){
        float a=shape.y;
        q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;
        q.x/=shape.z;
        if(shape.x<1.5){
            q.x*=1.64;
            q.y+=abs(q.x)*.24;
            opacity=1.-smoothstep(.55,.9,dot(q,q));
            c*=.83+.19*q.y+.17*abs(q.x);
        }else opacity=.7*exp(-dot(q,q)*3.);
    }
    color=vec4(c,tint.a*opacity);
}
