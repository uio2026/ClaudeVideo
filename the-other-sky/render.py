"""Render The Other Sky with an OpenGL 4.3 GPU and FFmpeg."""
import os,sys,time,subprocess,argparse
from pathlib import Path
import moderngl as gl
from PIL import Image,ImageFont,ImageDraw
from geometry import *
from film import shot, DURATION
os.chdir(Path(__file__).resolve().parent)
for d in ['build','out']:Path(d).mkdir(exist_ok=True)
def read(s):return Path(s).read_text(encoding='utf-8-sig')
common='#version 430\n'+read('common.glsl')+'\n'
quad="""#version 430
out vec2 xy;
void main(){xy=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(xy,0.,1.);}"""
blur="""#version 430
in vec2 xy;out vec4 frag;
uniform vec2 stepv;
uniform sampler2D src;
uniform int first;
void main(){
 vec2 p=xy*.5+.5;vec3 c=vec3(0.);
 for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){
    vec3 s=texture(src,p+vec2(i,j)*stepv).rgb;
    if(first==1)s=max(vec3(0),s-.49)*.81;
    c+=s*float((3-abs(i))*(3-abs(j)));
 }
 frag=vec4(c/81.,1.);
}"""
def uniforms(p,**kw):
    for k,v in kw.items():
        if k not in p:continue
        if isinstance(v,np.ndarray):
            if v.ndim==2:p[k].write(v.T.astype('f').tobytes())
            else:p[k].value=tuple(map(float,v))
        else:p[k].value=v
def titlecard(w,h,mode):
    im=Image.new('L',(w,h));draw=ImageDraw.Draw(im)
    def line(s,y,size,gap,font):
        font=ImageFont.truetype(font,round(size*w/1920))
        widths=[draw.textlength(ch,font=font) for ch in s]
        gap=gap*w/1920
        x=(w-sum(widths)-gap*(len(s)-1))*.5
        for ch,width in zip(s,widths):
            draw.text((x,h*y),ch,fill=255,font=font,anchor='lm')
            x+=width+gap
    serif='C:/Windows/Fonts/constan.ttf';sans='C:/Windows/Fonts/segoeuisl.ttf'
    if mode==1:
        line('THE OTHER SKY',.739,103,26,serif)
    else:
        line('THE OTHER SKY',.467,67,21,serif)
        line('A   F I L M   B Y   U I O   &   C O D E X',.57,21,4,sans)
    return im
class Renderer:
    def __init__(self,w,h):
        self.w=w;self.h=h
        ctx=self.ctx=gl.create_standalone_context(require=430)
        print(ctx.info['GL_RENDERER'],w,h,flush=True)
        def screen(fs):
            p=ctx.program(vertex_shader=quad,fragment_shader=fs)
            return p,ctx.vertex_array(p,[])
        self.sky=screen(common+read('sky.frag'))
        self.veil=screen(common+read('veil.frag'))
        self.post=screen(common+read('post.frag'))
        self.blur=screen(blur)
        self.obj=ctx.program(vertex_shader=common+read('scene.vert'),fragment_shader=common+read('scene.frag'))
        self.p=ctx.program(vertex_shader=common+read('particles.vert'),fragment_shader=common+read('particles.frag'))
        rng=np.random.default_rng(381)
        particles=rng.random((13000,6),dtype='f');particles[:,:3]*=58
        self.particles=ctx.vertex_array(self.p,[(ctx.buffer(particles.tobytes()),'3f 3f','pos','col')])
        self.wp=ctx.program(vertex_shader=common+read('wake.vert'),fragment_shader=common+read('wake.frag'))
        self.wake=ctx.vertex_array(self.wp,[(ctx.buffer(particles[:720].tobytes()),'3f 3f','pos','col')])
        self.noise=ctx.texture((512,512),1,rng.integers(0,256,(512,512),dtype='uint8').tobytes())
        self.noise.use(7)
        self.titles=[ctx.texture((w,h),1,titlecard(w,h,i).tobytes()) for i in [1,2]]
        def tex(w,h,kind='f2'):
            t=ctx.texture((w,h),4,dtype=kind);t.repeat_x=t.repeat_y=False;return t
        self.color=tex(w,h)
        self.z=ctx.depth_texture((w,h));self.z.compare_func=''
        self.main=ctx.framebuffer([self.color],self.z)
        self.flat=ctx.framebuffer([self.color])
        self.blurs=[ctx.framebuffer([tex(w//k,h//k)]) for k in [4,12,36]]
        self.out=ctx.framebuffer([tex(w,h,'f1')])
        self.models={}
    def load(self,name):
        if name not in self.models:
            factories={'grass':seagrass,'birds':birds,'pip':probe,'ray':manta,'jelly':jelly,'reef':lambda:rocks(17,198),
                'garden':lambda:garden(9),'school':lambda:shoal(33),'asteroids':lambda:rocks(65,150,True)}
            geo=wheel(int(name[-1])) if name.startswith('gate') else factories[name]()
            self.models[name]=geo.finish(self.ctx,self.obj)
        return self.models[name]
    def frame(self,t,state=None):
        if state is None:state=shot(t)
        cam,target,roll,fov=state['camera']; eye=np.array(cam,'f');up=V(sin(roll),cos(roll),0)
        if 37<=t<44:up=V(sin(roll),0,-cos(roll))
        f=unit(np.array(target)-eye);r=unit(np.cross(f,up));u=unit(np.cross(r,f))
        scale=np.tan(fov*pi/360)
        view=np.eye(4);view[:3,:3]=np.array([r,u,-f]);view[:3,3]=-view[:3,:3]@eye
        a=self.w/self.h;z=.05;far=320.
        pr=V([1/(a*scale),0,0,0],[0,1/scale,0,0],[0,0,-(far+z)/(far-z),-2*z*far/(far-z)],[0,0,-1,0])
        base=dict(time=float(t),local=state['local'],light=state['light'],zone=state['zone'],eye=eye,
            vp=pr@view,rays=np.array([r*a*scale,u*scale,f]).T,noiseTex=7,opening=state['opening'],
            lamp=state['lamp'],aim=state['aim'])
        ctx=self.ctx
        def screen(pair,**kw):
            p,vao=pair;uniforms(p,**kw);vao.render(vertices=3)
        self.main.use();self.main.clear(0,0,0,1,depth=1)
        ctx.enable_only(0)
        screen(self.sky,**base)
        ctx.enable_only(gl.DEPTH_TEST)
        uniforms(self.obj,**base)
        for name,m,phase in state['objects']:
            geo=self.load(name)
            uniforms(self.obj,model=m,phase=float(phase))
            geo.render()
        if base['zone'] in [1,2,3,4]:
            ctx.enable_only(gl.PROGRAM_POINT_SIZE|gl.DEPTH_TEST|gl.BLEND)
            ctx.blend_func=gl.SRC_ALPHA,gl.ONE
            self.main.depth_mask=False
            uniforms(self.p,**base,pixels=float(self.h))
            self.particles.render(gl.POINTS,vertices=(5400 if base['zone']==3 else 12500))
            if base['zone'] in [1,2]:
                for name,m,_ in state['objects']:
                    if name=='pip':
                        uniforms(self.wp,**base,model=m,pixels=float(self.h))
                        self.wake.render(gl.POINTS)
            self.main.depth_mask=True
        self.flat.use();self.z.use(6)
        if base['zone'] in [1,2]:
            ctx.enable_only(gl.BLEND);ctx.blend_func=gl.ONE,gl.ONE_MINUS_SRC_ALPHA
            screen(self.veil,**base,zmap=6)
        ctx.enable_only(0)
        prev=self.color
        for i,b in enumerate(self.blurs):
            b.use();prev.use(0)
            screen(self.blur,src=0,stepv=(1.18/b.width,1.18/b.height),first=int(i==0))
            prev=b.color_attachments[0]
        self.color.use(0)
        for i,b in enumerate(self.blurs):b.color_attachments[0].use(i+1)
        self.titles[int(t>DURATION-10)].use(4)
        self.out.use()
        screen(self.post,zone=base['zone'],time=float(t),buffer0=0,glow1=1,glow2=2,glow3=3,caption=4,
             fade=state['fade'],flash=state['flash'],title=state['title'])
        return self.out.read(components=3,alignment=1)
def main():
    a=argparse.ArgumentParser()
    a.add_argument('--width',type=int,default=1920)
    a.add_argument('--stills',nargs='+',type=float)
    a.add_argument('--start',type=float,default=0)
    a.add_argument('--end',type=float,default=DURATION)
    a.add_argument('--fps',type=int,default=30)
    a.add_argument('--output-width',type=int,default=1920)
    a.add_argument('--file',default='build/picture.mp4')
    opt=a.parse_args()
    w=opt.width;h=round(w*9/32)*2;render=Renderer(w,h)
    if opt.stills:
        for t in opt.stills:
            im=Image.frombytes('RGB',(w,h),render.frame(t)).transpose(Image.Transpose.FLIP_TOP_BOTTOM)
            im.save('build/f%05.1f.jpg'%t,quality=95,subsampling=0)
        return
    cmd=['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-video_size',f'{w}x{h}','-framerate',str(opt.fps),'-i','pipe:0','-vf',f'vflip,scale={opt.output_width}:-2:flags=lanczos:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','16','-threads','9','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',opt.file]
    proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
    begin=time.perf_counter();total=round((opt.end-opt.start)*opt.fps)
    try:
        for i in range(total):
            proc.stdin.write(render.frame(opt.start+i/opt.fps))
            if i%150==149:
                print('%d of %d, %.1f fps'%(i+1,total,(i+1)/(time.perf_counter()-begin)),flush=True)
    finally:
        proc.stdin.close()
        if proc.wait():raise RuntimeError('Encoder failed')
if __name__=='__main__':main()
