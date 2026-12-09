"""Geometry for THE OTHER SKY. Y up, -Z forward, meters."""
import numpy as np
from math import pi, sin, cos
V=lambda *a: np.asarray(a,dtype='f')
TAU=pi*2
def unit(a):
    return a/np.maximum(1e-8,np.linalg.norm(a,axis=-1,keepdims=True))
def mat(p=(0,0,0),scale=1,yaw=0,pitch=0,roll=0):
    a,b,c,d,e,f=cos(yaw),sin(yaw),cos(pitch),sin(pitch),cos(roll),sin(roll)
    m=np.eye(4,dtype='f')
    m[:3,:3]=V([a,0,b],[0,1,0],[-b,0,a]) @ V([1,0,0],[0,c,-d],[0,d,c]) @ V([e,-f,0],[f,e,0],[0,0,1])
    m[:3,:3]*=scale
    m[:3,3]=p
    return m
def stack(*a): return np.stack(np.broadcast_arrays(*a),axis=-1)
def grid(n,k):
    return np.meshgrid(np.linspace(0,1,n+1,dtype='f'),np.linspace(0,1,k+1,dtype='f'))
class Mesh:
    def __init__(self):
        self.b=[]; self.idx=[]; self.off=0
    def add(self,p,c,kind=0,uv=None,norm=None):
        h,w=p.shape[:2]
        if norm is None: norm=unit(np.cross(np.gradient(p,axis=1),np.gradient(p,axis=0)))
        if uv is None: uv=stack(*grid(w-1,h-1))
        data=np.concatenate((p,norm,np.broadcast_to(c,p.shape),uv,np.full((h,w,1),kind,'f')),axis=2)
        self.b.append(data.reshape(-1,12).astype('f'))
        fi=(np.arange(h-1)[:,None]*w+np.arange(w-1)[None,:]).reshape(-1,1)
        self.idx.append((fi+self.off+np.array([0,w,1,1,w,w+1])).astype('i').ravel());self.off+=h*w
    def ell(self,p,r,c,kind=0,n=24,k=14,rot=None):
        u,v=grid(n,k);a=u*TAU;b=(v-.5)*pi
        d=stack(np.sin(a)*np.cos(b),np.sin(b),np.cos(a)*np.cos(b))
        pos=d*r; norm=unit(d/r)
        if rot is not None: pos=pos@rot.T;norm=norm@rot.T
        self.add(pos+p,c,kind,stack(u,v),norm)
    def tube(self,points,r,c,kind=0,n=8):
        p=np.array(points,'f');d=unit(np.gradient(p,axis=0))
        axis=np.eye(3)[np.argmin(abs(d).mean(axis=0))]
        x=unit(np.cross(d,axis));y=np.cross(x,d)
        a=np.linspace(0,TAU,n+1)[None,:,None]
        norm=x[:,None]*np.cos(a)+y[:,None]*np.sin(a)
        self.add(p[:,None]+norm*np.array(r).reshape(-1,1,1),c,kind,norm=norm)
    def hoop(self,p,R,r,c,kind=0,n=64,k=8,arc=(0,TAU),axis=2):
        u,v=grid(n,k);a=arc[0]+(arc[1]-arc[0])*u;b=v*TAU
        d=stack(np.cos(a),np.sin(a),0)
        norm=d*np.cos(b[...,None]);norm[...,2]=np.sin(b)
        self.add(np.roll(d*R+r*norm,axis-2,-1)+p,c,kind,norm=np.roll(norm,axis-2,-1))
    def fan(self,p,a,b,c,kind=0):
        self.add(V([p,a],[b,b]),c,kind)
    def finish(self,ctx,program):
        v=ctx.buffer(np.concatenate(self.b).tobytes());i=ctx.buffer(np.concatenate(self.idx).tobytes())
        return ctx.vertex_array(program,[(v,'3f 3f 3f 2f 1f','pos','nor','col','uv','kind')],i)
# Saturated enamel, porcelain, vulcanized rubber, amber and teal running lights.
ink=(.019,.034,.052);amber=(1,.39,.018);ivory=(.83,.84,.68);dark=(.057,.092,.12)
ice=(.22,1.3,1.8);gold=(2.5,.57,.052)
def probe():
    m=Mesh()
    m.ell((0,0,0),(.67,.665,.86),amber,1,64,36)
    m.ell((0,0,.41),(.615,.615,.55),dark,2,44,24)
    for z,R in [(.21,.65),(.34,.617),(.52,.60),(.63,.555)]:
        m.hoop((0,0,z),R,.024,ink,2)
    m.hoop((0,0,.275),.635,.047,ivory,1)
    m.ell((0,.015,-.57),(.595,.595,.414),ink,2,48,24)
    for z,R,r,c,k in [(-.66,.57,.035,ivory,2),(-.79,.492,.04,dark,2),(-.86,.398,.019,ice,3),(-.89,.359,.045,dark,2),(-.94,.29,.025,ink,2)]:
        m.hoop((0,.015,z),R,r,c,k)
    m.ell((0,.015,-.91),(.325,.325,.213),(.012,.102,.17),4,48,32)
    m.hoop((0,.015,-1.093),.149,.011,(.02,.65,1.),3)
    m.ell((0,.015,-1.108),(.12,.12,.035),(.002,.006,.015),4)
    m.ell((-.122,.14,-1.09),(.045,.045,.016),(2,3,3),3)
    for j in range(12):
        a=j*TAU/12
        m.ell((.534*cos(a),.015+.534*sin(a),-.756),(.022,.022,.016),ivory,2,8,5)
    for i in [-1,1]:
        x=i*.797
        m.tube([(i*.46,0,.02),(x,0,.12)],.118,dark,2)
        m.ell((x,0,.085),(.212,.212,.51),amber,1,30,16)
        for z,R,c,k in [(-.22,.169,ink,2),(.20,.211,ivory,1),(.28,.204,ink,2),(.418,.154,ink,2),(.46,.131,ice,3)]:
            m.hoop((x,0,z),R,.024,c,k,32)
        m.ell((x,0,.466),(.13,.13,.078),ice,3)
        m.ell((x,0,-.302),(.139,.139,.114),ink,2)
        m.ell((x,0,-.37),(.109,.109,.073),(2.4,2.6,2.35),3)
        m.tube([(i*.32,-.43,-.35),(i*.39,-.69,-.282),(i*.39,-.73,.5),(i*.31,-.468,.52)],.039,dark,2)
        m.tube([(i*.39,-.727,-.23),(i*.39,-.727,.37)],.045,ivory,1)
        m.tube([(i*.28,.55,-.05),(i*.245,.735,.04),(i*.235,.73,.32),(i*.235,.51,.42)],.029,ink,2)
        m.ell((x,.206,.02),(.045,.023,.062),(.1,2,.85) if i==1 else (3,.06,.008),3)
    m.tube([(-.245,.735,.04),(.245,.735,.04)],.033,dark,2)
    m.tube([(0,.55,.3),(0,.83,.426),(.0,1.055,.49)],[.055,.022,.011],ink,2)
    m.ell((0,1.05,.49),(.045,.058,.045),gold,3)
    m.ell((0,0,.899),(.36,.36,.113),amber,1)
    for a in np.linspace(0,TAU,9)[:-1]:
        m.ell((.387*cos(a),.387*sin(a),.83),(.025,.025,.025),ivory,2,8,5)
    m.hoop((0,0,.986),.248,.021,ivory,2)
    m.ell((0,0,.998),(.229,.229,.032),ink,2)
    for y in [-.077,0,.077]:
        m.tube([(-.128,y,1.032),(.128,y,1.032)],.011,gold,3)
    return m


def manta():
    m=Mesh()
    # The pectoral fins and body are one continuous surface. The trailing
    # edge sweeps toward the tail, with a smaller lobe at either side.
    u,v=grid(152,68);x=u*2-1; a=abs(x)
    front=-.348 + .465*a**1.58 + .056*np.exp(-(a/.115)**2)
    aft=.138+.35*(1-a)**2.4-.084*np.exp(-((a-.36)/.18)**2)
    aft+=.108*np.exp(-(a/.16)**2)
    z=front+(aft-front)*v
    fat=(.027*(1-a)**.55+.126*np.exp(-(a/.218)**2))*np.maximum(0,np.sin(v*pi))**.63
    for face in [-1,1]:
        y=fat*face+.023*np.sin(pi*v)*(1-a)
        p=stack(x,y,z);norm=unit(np.cross(np.gradient(p,axis=0),np.gradient(p,axis=1)))*face
        m.add(p,(.015,.12,.22),5 if face==1 else 6,stack(x,v),norm)
    for i in [-1,1]:
        t=np.linspace(0,1,21)
        m.tube(stack(i*(.136+.043*np.sin(t*4.3)),.025-.059*np.sin(t*2.8),-.211-.235*t),.005+.044*(1-t**1.8),(.065,.32,.375),7,14)
        m.ell((i*.163,.049,-.227),(.039,.029,.041),(.007,.016,.038),7)
        m.ell((i*.177,.055,-.25),(.016,.016,.02),ice,8)
        for j in range(5):
            a=np.linspace(0,1,12)
            m.tube(stack(i*(.05+.065*a),-.12+.048*a+.002*j,-.115+j*.031+.015*np.sin(a*pi)),.004,(.018,.07,.1),7,5)
    m.tube([(0,.045,.235),(0,.15,.366),(0,.037,.39)],[.046,.004,.031],(.016,.12,.205),7)
    t=np.linspace(0,1,75)
    m.tube(stack(t*0,.006+.025*t,.377+t*1.18),.003+.019*(1-t)**5,(.05,.23,.34),7)
    m.tube(stack(t*0,.009+.025*t,.377+t*1.18),.0013+.003*(1-t),(.02,.7,1.),8)
    return m

def shoal(seed):
    m=Mesh();rng=np.random.default_rng(seed)
    for j in range(620):
        x,y,z=rng.normal(size=3)*[5.9,1.08,1.9]
        y+=1.32*sin(x*.32)+.14*z;z+=1.4*cos(x*.36)
        s=rng.uniform(.085,.24)
        p=V(x,y,z); col=V(.12,.4,.48)*rng.uniform(.44,1.4)
        m.ell(p,(1.25*s,.36*s,.228*s),col,9,7,4)
        m.fan(p+V(-.81,0,0)*s,p+V(-1.75,.54,0)*s,p+V(-1.75,-.54,0)*s,col,9)
    return m

def jelly():
    m=Mesh();rng=np.random.default_rng(72)
    u,v=grid(76,35);a=u*TAU;r=np.sin(1.83*v)*(.85+.03*np.sin(a*12)*v**3)
    m.add(stack(r*np.cos(a),.3+.7*np.cos(v*1.83)+.06*np.cos(a*12)*v**5,r*np.sin(a)),(.49,.11,.45),10)
    for i in range(36):
        a=TAU*i/36;l=rng.uniform(1.2,3.95);b=rng.uniform(.2,.79)
        t=np.linspace(0,1,45);r=b*(1-.31*t)+.04*np.sin(18*t+a)
        m.tube(stack(r*cos(a),.31-l*t,r*sin(a)),(.008+.017*(i%4==0))*(1-t**2)+.0008,(.65,.075,.3) if i%3 else (.26,.28,1.),11,4)
    return m

def rocks(seed,count,space=False):
    m=Mesh();rng=np.random.default_rng(seed)
    for i in range(count):
        x=rng.choice([-1,1])*rng.uniform(7.8,36)
        z=rng.uniform(-100,24)
        r=rng.uniform(1.1,min(8,abs(x)*.62))
        h=rng.uniform(4,17)
        if space:
            x*=1.36;h=r*rng.uniform(.6,1.55); cy=rng.uniform(-20,20)
        else: cy=-12+rng.uniform(-3,4)
        u,v=grid(30,28);a=u*TAU;b=(v-.5)*pi
        seed2=rng.uniform(-3,3)
        f=1+.17*np.sin(a*3+seed2+v*5)+.085*np.sin(7*a-v*8)+.073*np.sin(a*4+28*v)+.04*np.sin(11*a+42*v)
        f*=np.maximum(0,np.cos(b))**(.76 if space else .41)
        y=cy+h*np.sin(b)
        p=stack(x+r*f*np.sin(a)+v*seed2,y+.22*np.sin(4*a+7*v)*f,z+r*f*np.cos(a))
        m.add(p,(.092,.104,.15) if space else (.019,.085,.105),12 if space else 13)
    if not space:
        u,v=grid(145,261);x=(u-.5)*75;z=26-130*v
        y=-7.8+.58*np.sin(x*.66+z*.34)+.47*np.sin(z*.88)+.17*np.cos(x*2+z*1.15)+.13*np.sin(z*3-x)
        m.add(stack(x,y,z),(.043,.128,.142),13)
    return m
def garden(seed):
    m=Mesh();rng=np.random.default_rng(seed)
    def branch(p,d,l,level,col):
        q=p+d*l
        m.tube([p,q],[l*.081,l*.048],col,14,4)
        if level:
            for i in [-1,1]:
                angle=rng.uniform(.2,.66)*i
                branch(q,unit(mat(roll=angle)[:3,:3]@d+V(0,.045,rng.uniform(-.25,.25))),l*rng.uniform(.56,.85),level-1,col)
        else: m.ell(q,(.035,.053,.035),col*2.7,14,4,3)
    for j in range(138):
        p=V(rng.choice([-1,1])*rng.uniform(3.5,12),-8.45,rng.uniform(-81,11))
        col=V(*[(1,.075,.065),(.026,.71,.73),(.74,.24,.053),(.24,.075,.78)][j%4])
        branch(p,V(rng.uniform(-.32,.32),1,0),rng.uniform(.77,2.36),5,col)
    return m


def wheel(layer):
    m=Mesh()
    def stone(a,b,r,R,z,h,c,k,n=10):
        u,v=grid(n,1);ang=a+(b-a)*u
        def pts(R,Z): return stack(R*np.cos(ang),R*np.sin(ang),Z)
        for val in [-1,1]:
            m.add(pts(r+(R-r)*v,z+h*val),c,k)
        for rad in [r,R]:m.add(pts(rad,z+h*(2*v-1)),c,k)
        for ang in [a,b]:
            u,v=grid(1,1);m.add(pts(r+(R-r)*u,z+h*(2*v-1)),c,k)
    if layer==0:
        for i in range(28):
            a=i*TAU/28;b=a+TAU/28
            stone(a+.006,b-.006,8.2,9.55+.25*cos(6*a),0,.68,(.09,.16,.20),15)
            stone(a+.018,b-.018,8.3,9.29,.69,.045,(.22,.165,.081),15)
            stone(a+.025,b-.025,8.42,9.17,.74,.031,ink,15)
            for j in range(5):
                g=a+.043+.034*j
                stone(g,g+.009,8.56,8.73+.26*(.5+.5*cos(i*74+j*2)),.78,.012,ice,16,1)
            if i%2==0:
                stone(a-.034,a+.034,8.98,10.88,0,.84,(.13,.185,.21),15)
                stone(a-.009,a+.009,9.14,10.67,.86,.021,gold,16)
                m.ell((9.28*cos(a),9.28*sin(a),.96),(.15,.15,.15),gold,16)
        for r in [8.21,9.46]:m.hoop((0,0,.72),r,.041,ice,16,256,5)
    if layer==1:
        for i in range(12):
            a=i*TAU/12
            stone(a+.013,a+.503,7.45,7.91,0,.44,(.3,.184,.058),15,24)
            m.hoop((0,0,.46),7.6,.042,gold,16,24,6,(a+.025,a+.494))
            for j in range(9):
                f=a+.059*j;stone(f,f+.009,7.9,8.07,.09,.11,(.43,.31,.13),15,1)
    if layer==2:
        for j in range(6):
            a=j*TAU/6
            m.hoop((0,0,0),7.09,.085,ice,16,44,8,(a,a+.978))
            m.hoop((0,0,0),6.94,.019,ice,16,44,6,(a+.15,a+.805))
            m.ell((7.08*cos(a),7.08*sin(a),0),(.168,.168,.168),ice,16)
    return m

def seagrass():
    m=Mesh();rng=np.random.default_rng(99)
    # Each ribbon has its own root, staggered growth and current phase.
    count=14500
    x=rng.uniform(1.5,14,count)*rng.choice([-1,1],count);z=rng.uniform(-68,10,count)
    y=-8.04+.58*np.sin(x*.66+z*.34)+.47*np.sin(z*.88)+.17*np.cos(x*2+z*1.15)+.13*np.sin(z*3-x)
    l=rng.uniform(.28,1.56,count)*(.71+.49*np.sin(x*.76+z*.27))+.21
    w=rng.uniform(.019,.095,count);a=rng.uniform(0,TAU,count)
    h=np.linspace(0,1,9)[None,:,None];side=V(-1,1)[None,None,:]
    def row(v):return v[:,None,None]
    u=row(w)*(1.-h**2)*side
    dx=u*row(np.cos(a))+.37*h*h*row(np.sin(a)*l)
    dz=u*row(np.sin(a))-.37*h*h*row(np.cos(a)*l)
    p=stack(row(x)+dx,row(y)+row(l)*h,row(z)+dz)
    nor=unit(np.cross(np.gradient(p,axis=2),np.gradient(p,axis=1)))
    col=V(.023,.282,.17)[None,None,None,:]*(.36+h[...,None]*1.05)*row(rng.uniform(.51,1.47,count))[...,None]
    uv=stack(h+0*p[...,0],side)
    data=np.concatenate((p,nor,np.broadcast_to(col,p.shape),uv,np.full((*p.shape[:-1],1),17)),axis=-1)
    m.b.append(data.reshape(-1,12).astype('f'))
    ids=(np.arange(count)[:,None,None]*18+2*np.arange(8)[None,:,None]+np.array([0,1,2,1,3,2]))
    m.idx.append(ids.ravel().astype('i'))
    return m

def birds():
    m=Mesh();rng=np.random.default_rng(57)
    for i in range(17):
        x,y,z=rng.normal(size=3)*[4.4,.97,2.4]
        for j in [-1,1]:
            u,v=grid(13,2)
            p=stack(x+u*j*.426,y+.059*np.sin(pi*u),z+.094*v*(1-u)+.21*u*u)
            m.add(p,(.014,.012,.024),18,stack(u,x+y))
        m.ell((x,y,z+.058),(.034,.032,.139),(.014,.012,.024),18,7,4)
    return m
