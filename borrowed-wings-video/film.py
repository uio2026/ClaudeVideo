"""Render the first-person flight and its two cover compositions."""
import math
import os
from pathlib import Path
import subprocess
import sys
import moderngl
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from world import bird, landscape, rgb, river

ROOT=Path(__file__).resolve().parent
FPS=24
DURATION=48
TITLE="On Borrowed Wings"
QUAD="""#version 330
out vec2 uv;
void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(uv,0.,1.);}
"""
COLOR="""#version 330
in vec3 color;uniform float fade;out vec4 frag;void main(){frag=vec4(color*fade,1.);}
"""

def unit(v):
    return v/np.linalg.norm(v)

def flight(zone,t):
    z=6*t
    if zone==0:
        x=.8*river(z); y=2.9+.8*math.cos(t*.56)
        goal=[.8*river(z+9),y-.52,z+9]
    elif zone==1:
        x=.73*river(z); y=5.4+.78*t+.9*math.sin(t*.5)
        goal=[.70*river(z+10),y-1.8+.1*t,z+10]
    elif zone in (2,4):
        x=2.7*math.sin(t*.56); y=6.2+.37*t+max(t-8,0)**2*.92
        goal=[2.7*math.sin((t+1)*.56),y-.5+max(0,t-7)*1.12,z+10]
    else:
        x=.035*t; y=0;z=0
        goal=[x+.13*math.sin(t*.31),.08-.012*t,1]
    eye=np.array([x,y,z])
    front=unit(np.array(goal)-eye)
    right=unit(np.cross([0,1,0],front))
    up=np.cross(front,right)
    bank=.13*math.sin(.56*t+.4) if zone!=3 else -.14+.019*t
    axes=np.column_stack((right*math.cos(bank)+up*math.sin(bank),up*math.cos(bank)-right*math.sin(bank),front))
    return eye,axes

class Flight:
    def __init__(self):
        self.ctx=moderngl.create_standalone_context(require=330,**({'backend':'egl'} if sys.platform.startswith('linux') and not os.getenv('DISPLAY') else {}))
        ctx=self.ctx
        self.sky=ctx.program(vertex_shader=QUAD,fragment_shader=(ROOT/'sky.frag').read_text(encoding='utf-8-sig'))
        self.back=ctx.vertex_array(self.sky,[])
        self.world=ctx.program(vertex_shader=(ROOT/'world.vert').read_text(encoding='utf-8-sig'),fragment_shader=COLOR)
        self.models={}
        self.fbo=None

    def geometry(self,zone):
        if zone in self.models: return self.models[zone]
        m=landscape(zone)
        for j in range(9 if zone!=3 else 5):
            xx=(-1 if j%2 else 1)*(.55+j*.86)
            yy=[3.9,9,10,1.2,13][zone]+j*.24
            zz=7+j*1.65
            bird(m,xx,yy,zz,.68 if zone!=3 else .47,j*1.13,rgb('f8cfaf' if zone==0 else 'efe3ce'))
        # Near primaries appear at the edge of the bird's own field of view.
        for side in [-1,1]:
            for j in range(7):
                # Sweep each tapered feather inward from a wrist outside the frame.
                root_x=1.19+j*.023
                tip_x=.59+.056*j
                tip_y=-.37+.055*j-.006*j*j
                pts=[(side*root_x,-.64,1),(side*(root_x+.12),-.55,1),
                     (side*(tip_x+.10),tip_y-.015,1),(side*tip_x,tip_y,1),
                     (side*(tip_x+.14),tip_y-.09,1)]
                tint=rgb('765d52' if zone!=3 else '68617b')*(.77+j*.052)
                m.faces(pts,[(0,1,2),(0,2,4),(2,3,4)],tint,
                        [(2,.16,0),(2,.16,0),(2,.43,0),(2,.49,0),(2,.40,0)])
        data=np.concatenate(m.batches)
        vao=self.ctx.vertex_array(self.world,[(self.ctx.buffer(data),'3f 3f 3f','pos','tint','motion')])
        self.models[zone]=vao
        return vao

    def frame(self,time,size):
        zone=min(3,int(time//12));t=time-zone*12
        if zone==2 and t>=7: zone=4
        eye,axes=flight(zone,t)
        ctx=self.ctx
        if self.fbo is None or self.fbo.size!=size:
            if self.fbo: self.fbo.release()
            self.fbo=ctx.simple_framebuffer(size,components=3)
        self.fbo.use();self.fbo.clear(depth=1)
        fov=(size[0]/size[1]*.58,.58)
        if size[1]>size[0]: fov=(.63,.63*size[1]/size[0])
        for prog in (self.sky,self.world):
            prog['fade']=float(np.clip(min((time+.12)/.55,(48-time)/1.15),0,1))
            prog['axes'].write(axes.T.astype('f4').tobytes())
            prog['zone']=zone;prog['t']=float(t);prog['fov']=fov
        ctx.disable(moderngl.DEPTH_TEST);self.back.render(vertices=3)
        ctx.enable(moderngl.DEPTH_TEST)
        self.world['eye']=tuple(eye);self.world['travel']=0 if zone==3 else float(6*t)
        self.geometry(zone).render()
        return self.fbo.read(components=3,alignment=1)

def covers(renderer):
    for size,name in [((1920,1080),'cover.jpg'),((1080,1920),'cover-vertical.jpg')]:
        image=Image.frombytes('RGB',size,renderer.frame(40.8,size)).transpose(Image.Transpose.FLIP_TOP_BOTTOM)
        draw=ImageDraw.Draw(image)
        for font in ['georgia.ttf','/System/Library/Fonts/Supplemental/Georgia.ttf','DejaVuSerif.ttf']:
            try:
                face=ImageFont.truetype(font,round(size[0]*.072));break
            except OSError: continue
        else: raise RuntimeError("Install Georgia or DejaVu Serif to build covers")
        draw.multiline_text((size[0]*.065,size[1]*.09),'On Borrowed\nWings',font=face,fill='#fff0da',spacing=0,stroke_width=1,stroke_fill='#54444d')
        image.save(ROOT/name,quality=92,subsampling=0)

def main():
    os.chdir(ROOT)
    Path('build').mkdir(exist_ok=True);Path('out').mkdir(exist_ok=True)
    r=Flight()
    if '--preview' in sys.argv:
        for t in [3,10,16,23,29,35,39,46]:
            size=(720,404)
            Image.frombytes('RGB',size,r.frame(t,size)).transpose(Image.Transpose.FLIP_TOP_BOTTOM).save(f'build/frame-{t}.jpg')
        return
    from sound import score
    score(ROOT/'build'/'flight.wav')
    covers(r)
    size=(3840,2160) if '--4k' in sys.argv else (1920,1080)
    path=Path('out')/(TITLE+(' - 4K' if size[0]==3840 else '')+'.mp4')
    temp=Path('build')/'encoding.mp4'
    cmd=['ffmpeg','-v','error','-y','-f','rawvideo','-pixel_format','rgb24','-video_size',f'{size[0]}x{size[1]}','-framerate',str(FPS),'-i','pipe:0','-i','build/flight.wav','-vf','vflip,scale=out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','17','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k','-movflags','+faststart',str(temp)]
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as p:
        try:
            for i in range(FPS*DURATION):
                p.stdin.write(r.frame(i/FPS,size))
        finally: p.stdin.close()
        if p.wait(): raise RuntimeError("FFmpeg encoding failed")
    temp.replace(path)
    print(path)

if __name__=='__main__':
    main()
