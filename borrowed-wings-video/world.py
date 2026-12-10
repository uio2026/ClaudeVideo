"""Faceted landscapes, architecture and articulated migrating birds."""
from math import sin, cos, pi, exp
import numpy as np

def rgb(hexcode):
    return np.frombuffer(bytes.fromhex(hexcode), dtype=np.uint8) / 255

class Mesh:
    def __init__(self):
        self.batches = []

    def faces(self, points, indices, color, motion=None):
        pts = np.asarray(points, dtype=float)[indices]
        n = np.cross(pts[:, 1]-pts[:, 0], pts[:, 2]-pts[:, 0])
        n /= np.maximum(1e-7, np.linalg.norm(n, axis=1)[:, None])
        light = .73 + .26*np.abs(n @ np.array([-.55,.76,.34]))
        col = np.broadcast_to(color, (len(n),3))*light[:,None]
        attr = np.zeros_like(pts) if motion is None else np.asarray(motion)[indices]
        self.batches.append(np.concatenate((pts, np.repeat(col[:,None,:],3,axis=1),attr),axis=2).reshape(-1,9).astype('f4'))

    def tower(self,x,y,z,levels,color,n=7,angle=0):
        theta = np.arange(n)*2*pi/n+angle
        rings = [[(x+r*cos(a),y+h,z+r*sin(a)) for a in theta] for h,r in levels]
        idx=[]
        for k in range(len(rings)-1):
            for i in range(n):
                a=k*n+i; b=k*n+(i+1)%n
                idx.extend([(a,b,a+n),(b,b+n,a+n)])
        for i in range(1,n-1):
            a=(len(rings)-1)*n
            idx.append((a,a+i,a+i+1))
        self.faces(np.vstack(rings),idx,color)

def river(z):
    return 7*sin(z*.045)+2*sin(z*.14)

def elevation(x,z,zone):
    d=abs(x-river(z))
    ridge=.53+.23*sin(z*.095+x*.071)+.15*cos(x*.19-z*.13)+.09*cos(z*.23+x*.13)
    if zone==0:
        return (1-exp(-d*d/120))*(1.2+1.7*ridge)-1.32 + max(d-35,0)*ridge*.08
    return -.9+(1-exp(-d*d/120))*3.4+max(d-10,0)*(.13+.65*ridge)

def bird(mesh,x,y,z,size,phase,color,kind=1):
    # Each wing has a wrist, five separated primary feathers and a dark trailing edge.
    for side in [-1,1]:
        def panel(points,tint):
            xyz=[(x+side*a*size,y+b*size,z+c*size) for a,b,c in points]
            motion=[(kind,a*size,phase) for a,b,c in points]
            mesh.faces(xyz,[(0,i,i+1) for i in range(1,len(points)-1)],tint,motion)
        panel([(0,0,.41),(.95,.15,.29),(1.45,.09,-.15),(.76,.03,-.43),(0,0,-.2)],color)
        for j in range(5):
            a=.78+j*.125
            panel([(a,.12,.22-j*.046),(a+.19,.13,.18-j*.046),
                   (a+.64,.03,-.28-j*.11),(a+.42,.05,-.32-j*.1)],color*(.52+.07*j))
        panel([(0,.06,.62),(.13,.08,.25),(.10,0,-.39),(0,0,-.78)],color*.78)

def landscape(zone):
    rng=np.random.default_rng(711+zone)
    mesh=Mesh()
    if zone<2:
        step=2.5
        x,z=np.meshgrid(np.arange(-150,151,step),np.arange(-30,274,step))
        x=x+rng.uniform(-.55,.55,x.shape);z=z+rng.uniform(-.55,.55,z.shape)
        h=np.vectorize(elevation)(x,z,zone)
        grid=np.arange(x.size).reshape(x.shape)
        a=grid[:-1,:-1].ravel();b=a+1;c=a+x.shape[1]
        faces=np.vstack([np.stack((a,b,c),1),np.stack((b,c,c+1),1)])
        heights=h.ravel()[faces].mean(axis=1)
        palette=['b9ad77','91954e','747e41','526b3d'] if zone==0 else ['849e7c','668873','536d61','79918d','b1bcba','e7e0cb']
        cuts=[.05,.54,.85] if zone==0 else [1,3,10,20,26]
        colors=np.array([rgb(v) for v in palette])[np.digitize(heights,cuts)]*rng.uniform(.94,1.045,(len(faces),1))
        mesh.faces(np.column_stack([x.ravel(),h.ravel(),z.ravel()]),faces,colors)
        mesh.faces([(-155,0,-32),(155,0,-32),(155,0,280),(-155,0,280)],[(0,1,2),(0,2,3)],rgb('449b9b' if zone==0 else '57aeb2'))
        # Small isolated facets break the water surface into shoals and glints.
        for _ in range(1800):
            zz=rng.uniform(-12,200);xx=river(zz)+rng.uniform(-13,13)
            if elevation(xx,zz,zone)>0: continue
            w=rng.uniform(.12,1.3)
            mesh.faces([(xx-w,.025,zz),(xx+w,.026,zz+.02),(xx+.2*w,.025,zz+.12)],[(0,1,2)],rgb(rng.choice(['72bcbc','a1cdba','398e96'])))
        for _ in range(2200 if zone==0 else 3000):
            zz=rng.uniform(-8,226);xx=rng.uniform(-65,65);yy=elevation(xx,zz,zone)
            if yy<.10 or yy>22: continue
            scale=rng.uniform(.58,1.55)
            if zone==1:
                mesh.tower(xx,yy-.35,zz,[(0,.19*scale),(1.3*scale,.14*scale)],rgb('665345'),5)
                for level in range(3):
                    r=(1.0-.21*level)*scale
                    mesh.tower(xx,yy+(level*.79+.4)*scale,zz,[(0,r),(1.98*scale,0)],rgb(['245449','30634e','487856'][level])*rng.uniform(.85,1.1),6,level*.3)
            elif yy<.9:
                for j in range(4):
                    dx=j*.085
                    mesh.faces([(xx+dx,yy,zz),(xx+dx+.07,yy,zz),(xx+dx+.16,yy+scale*(.4+j*.13),zz+.12)],[(0,1,2)],rgb('9b9449'))
            elif rng.random()<.19:
                mesh.tower(xx,yy-.22,zz,[(0,.14),(1.6*scale,.10)],rgb('735e44'),5)
                mesh.tower(xx,yy+scale,zz,[(0,.6*scale),(.5*scale,1.6*scale),(1.1*scale,1.1*scale),(1.4*scale,.35*scale)],rgb('73874d'),7)
        if zone==0:
            # Flamingos forage in loose groups on the submerged tidal flats.
            for center in (18,36,64,85,109):
                for _ in range(12):
                    zz=center+rng.uniform(-4,4)
                    xx=river(zz)+rng.choice([-1,1])*rng.uniform(3.8,7.8)
                    if elevation(xx,zz,0)>.18: continue
                    pink=rgb('eea199')*rng.uniform(.9,1.06)
                    for leg in [-.07,.07]:
                        mesh.tower(xx+leg,0,zz,[(0,.021),(.67,.019)],rgb('a46f65'),4)
                    mesh.tower(xx,.53,zz,[(0,.13),(.15,.34),(.31,.19)],pink,7)
                    pts=[(xx,.73,zz+.19),(xx,.77,zz+.28),(xx,1.03,zz+.38),
                         (xx,1.25,zz+.31),(xx,1.28,zz+.23),(xx,1.02,zz+.3)]
                    mesh.faces(pts,[(0,1,2),(0,2,5),(5,2,3),(3,4,5)],pink)
                    mesh.tower(xx,1.18,zz+.27,[(0,.08),(.10,.09)],pink,5)
    elif zone==2:
        mesh.faces([(-180,0,-50),(180,0,-50),(180,0,300),(-180,0,300)],[(0,1,2),(0,2,3)],rgb('326279'))
        for row in range(31):
            for side in [-1,1]:
                for lane in range(4):
                    zz=row*7+rng.uniform(-1.6,1.6)
                    xx=side*(12+lane*10+rng.uniform(-2.2,2.2))
                    h=rng.uniform(8,32)+lane*3; r=rng.uniform(2,4);n=int(rng.choice([4,6,8]))
                    tint=rgb(rng.choice(['628f9d','477588','7d98a4','526c8a','abb5ad']))
                    mesh.tower(xx,0,zz,[(0,r*1.2),(h*.76,r),(h,r*.62)],tint,n,.25)
                    for k in range(2,int(h),2):
                        radius=r*(1.18-.28*k/h) if k<h*.76 else r*(1.03-1.5*(k/h-.76))
                        mesh.tower(xx,k,zz,[(0,radius),(.12,radius)],rgb('e6c387' if k%6==0 else '8bb9be'),n,.25)
                    mesh.tower(xx,h,zz,[(0,r*.62),(.5,r*.6)],rgb('759772'),n,.25)
        for z in (27,57,92,128):
            # Golden pedestrian arches span the flight corridor.
            for i in range(32):
                def arch(k,offset):
                    a=pi*k/32
                    return (13*cos(a),(14+offset)*sin(a)+2,z)
                pts=[arch(i,0),arch(i+1,0),arch(i+1,.6),arch(i,.6)]
                mesh.faces(pts,[(0,1,2),(0,2,3)],rgb('e7b37a'))
    elif zone==4:
        # A second city hangs above a cloud deck on terraced floating islands.
        for j in range(110):
            zz=rng.uniform(18,218)
            xx=rng.choice([-1,1])*rng.uniform(11,87)
            yy=rng.uniform(-12,14)
            r=rng.uniform(2.8,7.2)
            mesh.tower(xx,yy,zz,[(-r*1.4,.15*r),(-r*.46,r*.73),(0,r),(.38,r*.97)],rgb('756a76'),10)
            mesh.tower(xx,yy+.38,zz,[(0,r*.95),(.25,r*.92)],rgb('929963'),10)
            mesh.tower(xx,yy+.6,zz,[(0,r*.71),(.23*r,r*.69),(.46*r,r*.54),(.58*r,r*.27),(.61*r,0)],rgb('9cd0bd'),12)
            for h in [.18,.32]:
                mesh.tower(xx,yy+.6+h*r,zz,[(0,r*(.80-h*.54)),(.09,r*(.80-h*.54))],rgb('efe2aa'),12)
    return mesh
