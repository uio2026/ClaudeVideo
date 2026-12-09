"""Shot choreography, lens and light cues. All times in seconds."""
from geometry import *
DURATION=148
def smooth(x):
    q=min(1.,max(0.,x));return q*q*(3-2*q)
def ramp(t,a,b):return smooth((t-a)/(b-a))
def mix(a,b,f):return np.asarray(a)*(1-f)+np.asarray(b)*f
cuts=[0,9,16,23,31,37,44,51,58,65,72,79,86,91,98,104,110,120,127,136,143,148]
def shot(t):
    j=sum(t>=x for x in cuts[1:-1])
    s=t-cuts[j];u=s/(cuts[j+1]-cuts[j]);e=smooth(u)
    objects=[];zone=1;light=1.;opening=0.;flash=0.
    title=ramp(t,1.7,3.8)*ramp(t,8.2,6.8)
    fade=ramp(t,0,1.33)*ramp(t,148,146.42)
    lamp=V(0,0,500);aim=V(0,0,1)
    def add(name,p=(0,0,0),scale=1,yaw=0,pitch=0,roll=0,phase=0):
        objects.append((name,mat(p,scale,yaw,pitch,roll),phase))
    def cam(p,q,fov=48,roll=0):return p,q,roll,fov
    def pip(p,scale=1,yaw=0,pitch=0,roll=0):
        nonlocal lamp,aim
        m=mat(p,scale,yaw,pitch,roll)
        objects.append(('pip',m,0))
        aim=m[:3,:3]@V(0,0,-1)/scale;lamp=m[:3,3]+aim*scale*1.06
    def ray(p,scale,yaw=0,pitch=0,roll=0,offset=0):
        add('ray',p,scale,yaw,pitch,roll,phase=t*1.47+offset)
    def reef():
        add('reef');add('garden');add('grass')
    def gate():
        add('gate0',(0,0,-32))
        add('gate1',(0,0,-31.7),roll=-.12-.32*opening-.074*max(0,t-93))
        add('gate2',(0,0,-31.46),roll=.41*opening+.112*max(0,t-93))
    def swarm(p,scale=1,yaw=0,offset=0):
        add('school',p,scale,yaw,phase=t*1.83+offset)
    def medusae():
        rng=np.random.default_rng(59)
        for i in range(52):
            x=rng.uniform(-17,17);y=rng.uniform(-14,11)+.38*(t-58);z=rng.uniform(-39,-6)
            if abs(x)<3.6 and z>-18:continue
            add('jelly',(x,y,z),rng.uniform(.29,1.48),roll=.31*sin(i*7.),phase=i*5+t*2.)
    if j==0:
        zone=0
        flash=.59*ramp(s,8.69,9.)
        add('birds',(11.-2.76*t,6.45+.49*sin(s*.64),-29.-1.7*t),.84,1.2)
        camera=cam((.7*sin(t*.32),2.86-2.15*e+.064*sin(t*1.8),6-t*1.7),(-.95,2.98-2.12*e,-4-t*1.7),51-5*e,.01*sin(t*.67))
    elif j==1:
        # The probe breaks the surface above us.
        z=-4.-s*.72
        p=V(-1.52+.36*s,4.35-1.05*s+.12*sin(s),z)
        pip(p,.88,-.43+.29*e,-.89+.52*e,-.31+.47*e)
        camera=cam((1.45-.22*s,-2.8-.31*s,-8.6-.79*s),p+V(.45,-.67,0),49-6*e,.125-.21*e)
        swarm((-14+2*s,4.4,-18),1.31)
        flash=ramp(s,.54,0)*.59
    elif j==2:
        z=2-s*2.9
        reef();p=V(1.75*cos(u*3.6),-.1-3.85*e,z)
        pip(p,.73,.21*sin(4*u),-.29+.28*e,-.29*sin(4*u))
        camera=cam((p[0]*.51-1.54,p[1]+1.28,z+4.82),(0,-3.87,z-6.5),58,.12*sin(s*.78))
        swarm((11-s*3.,1.35,z-11),1.25,pi)
    elif j==3:
        reef();z=-8.-s*2.84
        p=V(-1.43+2.89*e,-4.11+.51*sin(s*.84),z)
        pip(p,.64,-.2*sin(pi*u),.094*cos(s*.84),.31*cos(s*.63))
        camera=cam((p[0]-3.15+.7*e,-5.66+.33*s,z-3.0-.92*e),p+V(.68,.02,-.39),46,-.08+e*.19)
        swarm((-18+3*s,-2.1,z+7),.77)
    elif j==4:
        reef();z=-13-s*1.7
        pip((1.93-3.45*e,-2.98+.5*s,z-4),.66,.13,.14,-.16)
        swarm((-12+s*4,-1.31,z-1.),.93,-.24)
        swarm((-12+s*3.5,1.7,z-9.),1.1,.42,2)
        camera=cam((0,-2.75,z+5.6),(0,-1+.38*s,z-8),55,.12*cos(s*.76))
    elif j==5:
        p=V(-1.9+.48*s,6.84-.4*s,5.-s*2.18)
        ray(p,5.65,-.16,.02,.1*cos(s*.78))
        pip((-2.41+.14*s,1.23+.23*s,-2.21-s*.84),.5,-.33,.72,.15)
        camera=cam((.41,-3.6,-1.2-s*.55),mix((-.22,5.6,-3.1),p,.59),69,-.13+e*.24)
        swarm((12-3.*s,9,-13),1.33,pi)
    elif j==6:
        light=1.-e*.48
        z=-s*2.17
        ray((0,.47*sin(s*.58),z),4.56,.045,.04,-.185+.34*e)
        pip((2.5-.95*e,-.69+.31*cos(s*.8),z+1.7-3.18*e),.49,.065,-.13,.27*sin(s*.77))
        camera=cam((-3.4+6.31*e,-1.57+3.3*e,z-6.3-.97*sin(u*pi)),(.26,-.17,z-.4),48+4*e,.15-.27*e)
    elif j==7:
        light=.56-.46*e;reef()
        z=2.-s*3.17
        ray((1.48*sin(s*.73),.1-.52*s,z-7),3.27,-.19*cos(.73*s),-.22,.31*sin(.73*s))
        pip((-1.65+.51*sin(s),-.98-.38*s,z),.54,-.125,-.19,-.24*cos(s))
        camera=cam((.05,1.62-.46*s,z+3.95),(.32,-1.3-.34*s,z-5),57,-.14*cos(s*.84))
    elif j==8:
        light=.1-.1*e
        medusae()
        add('jelly',(-1.54+.17*s,-1.21+.44*s,-4.6),1.51,roll=-.21,phase=t*1.78)
        pip((2.5-.2*s,.58-.19*s,-9.-s*.51),.57,.4,-.18,.11)
        ray((3.-s*1.86,1.1,-16.-s),3.9,1.22,.04,.14)
        camera=cam((-.94+2.12*e,.41-.44*s,2.7-.8*s),(0,-.64,-7),52,-.11+.17*e)
    elif j==9:
        light=0.;medusae()
        z=-7-s*2.52
        pip((.82*cos(s*.8),-.26-.73*s,z),.46,.04,-.4+.33*e,.08)
        ray((-1.36,-1.82-.64*s,z-5.62),2.95,-.18,-.36,.24*cos(s))
        camera=cam((1.81,-.46*s+3.62,z+4.46),(-.83,-2.1-.69*s,z-4),60,.26*cos(s*.67))
    elif j==10:
        light=0.;zone=2
        z=-4-s*1.04
        p=V(.43*sin(.79*s),-.38*cos(s*.69),z)
        pip(p,.66,-.65+.97*e,.14*sin(.74*s),-.28+.45*e)
        camera=cam((2.59-4.25*e,.48+.42*sin(s*.6),z-2.23),p+V(-.34+.86*e,0,0),43+e*5,-.12+.18*e)
    elif j==11:
        zone=2;light=0.;opening=.087*ramp(s,0,6);gate()
        z=7.-s*1.8
        pip((-2.12+.095*s,-1.18+.16*sin(s),z-5),.58,-.09,.05,.07)
        ray((2.56,-1+.25*s,z-13),3.24,.18,.13,-.16)
        camera=cam((-.96+.17*s,.67,z),(.42,-.19,-32),52,-.08+.1*e)
    elif j==12:
        zone=2;light=0.;opening=.085+.19*e;gate()
        a=2.54-.76*e
        p=V(7.1*cos(a),7.1*sin(a),-28.52-.58*e)
        pip(p,.57,-.16,.29,-.28+.62*e)
        camera=cam((p[0]+2.32,p[1]-.58,-25.72),p+V(-.74,.54,-1.95),51,-.23)
    elif j==13:
        zone=2;light=0.;opening=.27+.73*ramp(s,0,5);gate()
        ray((1.75*cos(s*.41),.18+sin(s),-22.-s*2.),3.16,.12,.03,.26*sin(s))
        pip((-2.67+.23*s,-2+.16*s,-14-s*.97),.53,-.17,.08,.13*sin(s*.83))
        camera=cam((-5.85+7.5*e,-3.55+3.8*e,-3.4-s*1.31),(0,0,-32),49,-.17+.27*e)
    elif j==14:
        zone=2;light=0.;opening=1.;gate()
        z=-19.-3.3*u-9.82*u*u
        pip((-.68*(1-e),-.75*(1-e),z),.49,-.08,.09,.5*sin(s*1.25))
        camera=cam((.47*(1-e),.59*(1-e),z+3.6-2.56*e),(0,0,-32.7),56+19*e,.68*u*u)
        flash=ramp(s,5.,6.)
    elif j==15:
        zone=4;light=0.
        z=-s*17.;p=V(-.62*sin(s),.53*cos(s*.84),z-4.-u*u*4)
        pip(p,.74,.08*sin(s),.045,.4*sin(s*1.9))
        camera=cam((0,0,z),(0,0,z-9),65+10*e,.77*s)
        flash=max(ramp(s,1.,0.),ramp(s,4.9,6.))
    elif j==16:
        zone=3
        flash=ramp(s,1.74,0.)
        z=11.-s*1.29
        pip((-1.03-.77*e,-.64-.74*e,z-2.42-5.26*e),.59,.19*e,.02,.21*sin(s*.49))
        camera=cam((.1+1.6*e,.3,z),(-.39+1.32*e,1.08,z-13),51+8*e,-.41+.47*e)
        add('asteroids',(0,-14,-28),1.12)
    elif j==17:
        zone=3
        z=1-s*.86
        p=V(.62*sin(s*.55),.2*cos(.64*s),z)
        pip(p,.61,.35+.81*e,.08,.12+.24*sin(s*.72))
        camera=cam((-2.75-e*.82,.69-.9*e,z-1.84+3.71*e),p+V(.15,.1,0),46,.08-.19*e)
        ray((-8.2+1.16*s,1.35-.14*s,z-6.47),4.1,-.85,.11,-.24)
    elif j==18:
        zone=3
        z=6.-s*1.56
        camera=cam((.73*sin(s*.5),-.78,z+4.8),(.25,.68,z-10.),58,-.14+.21*e)
        pip((.72-.22*s,-.69+.49*e,z),.49,.22,.14,.18*cos(s*.58))
        ray((-3.18+.11*s,1.19-.52*e,z-4.-.66*s),4.31,-.1,.06,-.31+.38*e)
        for i in range(9):
            ray((8.-i*2.4+sin(i+s*.43),1.1+3.38*sin(i*2.1)+s*.18,z-14-i*2.28),1.86+.68*(i%3),.22,.045,.21*cos(i+s*.63),i*1.3)
    elif j==19:
        zone=3
        camera=cam((-.17*s,.4,9+s*.77),(.08,1.11,-6),55,.085-.094*e)
        ray((-2.7-.25*s,.13+.38*s,-2-s*2.44),4.2,.06,.16,.06*sin(s))
        pip((.87-.44*s,-.39+.35*s,2-s*2.61),.57,.04,.17,-.14)
        for i in range(6):
            ray((4.-3*i,1.+2.6*sin(i*2.52)+s*.19,-15-3.8*i-2.1*s),2.3,.06,.145,.104*cos(i+s*.7),i)
        fade=ramp(s,7.,4.7)
    else:
        zone=3;camera=cam((0,0,9),(0,.38,36),58)
        title=ramp(s,0.,1.26);fade*=ramp(s,0.,1.1)
    return dict(objects=objects,camera=camera,zone=zone,light=float(light),local=float(s),opening=float(opening),
                title=float(title),fade=float(fade),flash=float(flash),lamp=lamp,aim=aim)
