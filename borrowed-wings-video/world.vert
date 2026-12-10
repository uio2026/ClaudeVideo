#version 330
in vec3 pos, tint, motion;
uniform mat3 axes;
uniform vec3 eye;
uniform vec2 fov;
uniform float t, travel;
uniform int zone;
out vec3 color;
void main(){
 vec3 p=pos;
 if(motion.x>.5){
   p.y+=motion.y*(.23*sin(5.4*t+motion.z)+.10*sin(10.8*t+motion.z));
   if(motion.x<1.5){
    p.z+=travel;
    p.x+=1.5*sin(t*.47+motion.z);
    p.y+=.55*cos(t*.62+motion.z);
   }
 }
 vec3 v=motion.x>1.5?p:transpose(axes)*(p-eye);
 gl_Position=vec4(v.x/fov.x,v.y/fov.y,1.0005*v.z-.10,v.z);
 vec3 haze=zone==0?vec3(.90,.80,.64):zone==1?vec3(.74,.84,.82):vec3(.86,.67,.65);
 color=mix(tint,haze,zone==3?0.:1.-exp(-max(0.,v.z-8.)*(zone==2?.011:.013)));
}
