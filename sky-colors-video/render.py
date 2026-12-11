"""Render animated atmospheric illustrations, diagrams and phrase-timed captions."""
from pathlib import Path
from functools import lru_cache
import json, subprocess, sys, os
import moderngl as gl
import numpy as np
from PIL import Image, ImageFont, ImageDraw

os.chdir(Path(__file__).resolve().parent)
timeline=json.loads(Path('build/timeline.json').read_text(encoding='utf8'))
lines=[dict(line,chapter=sc['id']) for sc in timeline['scenes'] for line in sc['lines']]
fps=24
modes='day void mercuryLand venusLand marsLand marsSet sunset twilight haze cloud storm joveAir iceAir polar globe compare worlds empty empty empty path scatter angle spectrum waves curve cones methane ratio molecule dipole orbit flux'.split()
planets={'mercury':1,'venus':2,'mars':4,'jupiter':5,'saturn':6,'saturnBlue':7,'uranus':8,'neptune':9}
facts={
0:'Light, air and the human eye',1:'Same sunlight   /   No atmosphere',4:'Rayleigh scattering over dry land',
23:'A spectrum perceived as blue',26:'Polarizer   /   View 90° from the Sun',27:'Longer path through low air',
28:'Aerosols   /   Dust, salt and haze',29:'Large droplets scatter many colors',30:'Less light reaches the base',
32:'Direct sunlight   /   Long path',33:'Upper atmosphere still illuminated',
34:'MERCURY   /   Exosphere',35:'MERCURY   /   Surface illustration',36:'MERCURY   /   Apparent solar width about 2.6×',
37:'VENUS   /   Sulfuric acid clouds',38:'VENUS   /   Surface reconstruction',39:'VENUS   /   Diffuse orange daylight',
40:'MARS   /   Thin carbon dioxide atmosphere',41:'MARS   /   Daytime reconstruction',42:'MARS   /   Mineral aerosol',
43:'MARS   /   Sunset reconstruction',44:'MARS   /   Forward scattering',
45:'JUPITER   /   Hydrogen and helium',46:'JUPITER   /   Ammonia ice and haze',47:'JUPITER   /   Color chemistry uncertain',
48:'JUPITER   /   Hypothetical view',49:'SATURN   /   Haze over cloud bands',
50:'SATURN   /   Cassini observations',51:'SATURN   /   Seasonal haze',
52:'URANUS   /   Methane and haze',54:'NEPTUNE   /   Methane and haze',57:'ICE GIANTS   /   Hypothetical view',
61:'Earth   /   A clear afternoon'}
fonts=['C:/Windows/Fonts/segoeui.ttf','C:/Windows/Fonts/seguisb.ttf','C:/Windows/Fonts/msyhbd.ttc','C:/Windows/Fonts/constan.ttf']
@lru_cache(None)
def font(i,size):
    return ImageFont.truetype(fonts[i],size)
cream='#fff9e9'
gold='#ffda91'
aqua='#87e6ff'
def text(d,x,y,s,size=32,color=cream,face=1,center=False,width=1700):
    while font(face,size).getlength(s)>width:
        size-=1
    d.text((x,y),s,font=font(face,size),fill=color,anchor='mm' if center else 'lm',
           stroke_width=2 if y>890 else 1,stroke_fill=(3,13,28,175))
def artwork(l,cue):
    img=Image.new('RGBA',(1920,1080))
    d=ImageDraw.Draw(img)
    shot=l['shot']
    n=l['n']
    planet=shot in planets
    chart=shot in modes[20:] or shot in ('compare','worlds')
    text(d,105,90,l['chapter'].upper(),26,aqua)
    title=l['tag']
    if not chart:
        y=357 if planet else 274
        words=title.split()
        rows=['']
        for word in words:
            trial=(rows[-1]+' '+word).strip()
            if font(3,80).getlength(trial)>810:rows.append(word)
            else:rows[-1]=trial
        for row in rows:
            text(d,101,y,row,80,cream,3,width=820)
            y+=92
        text(d,106,y+12,facts[n],30,gold,width=800)
        if planet:text(d,106,y+79,'Illustrated orbital view',26,aqua,0)
    else:
        text(d,100,191,title,69,cream,3)
    def note(x,y,s,color=cream,size=29,width=680):
        text(d,x,y,s,size,color,1,True,width)
    if shot in ('path','scatter','angle'):
        note(300,543,'Sun',gold)
        note(1020,817,'Observer')
        if shot=='path':note(1255,313,'Line of sight',aqua)
        else:
            note(1414,555,'Scattered light',aqua)
            note(1450,334,'90°' if shot=='angle' else 'Incoming light',gold)
    if shot in ('spectrum','cones','methane','curve','waves'):
        for i in range(4):note(360+i*406,804,str(400+100*i)+' nm',cream,24)
        if shot=='waves':
            note(208,435,'450 nm',aqua)
            note(208,656,'650 nm','#ffa98b')
        elif shot=='curve':
            note(1200,366,'I / I(400 nm) = (400 nm / λ)⁴',gold,43)
            note(1200,448,'Single scattering   /   Relative strength',cream,26)
            note(265,333,'1.00');note(265,688,'0.11')
        elif shot=='cones':
            note(535,308,'Short',aqua);note(905,308,'Medium','#73efae');note(1118,308,'Long','#ffa898')
            note(1484,251,'Schematic sensitivity',gold,23)
        elif shot=='methane':note(1290,311,'Absorption bands   /   Schematic',gold,26)
        else:note(960,311,'Visible spectrum   /   Approximate colors',gold,26)
    if shot=='ratio':
        note(309,435,'450 nm',aqua);note(309,633,'650 nm','#ffa898')
        note(1530,435,'4.35',aqua,40);note(785,633,'1.00',cream,40)
        note(960,805,'(650 / 450)⁴  =  4.35   (rounded)',gold,42)
    if shot=='molecule':
        note(617,778,'Nitrogen   /   78%',aqua,39)
        note(1332,778,'Oxygen   /   21%','#ffab88',39)
    if shot=='dipole':
        note(960,286,'Induced charge separation   /   Schematic',gold,26)
        note(617,820,'Oscillating charges',aqua);note(1332,820,'Outgoing waves',cream)
    if shot=='orbit':note(960,795,'Atmospheric path   /   Thickness exaggerated',gold)
    if shot=='compare':
        note(540,816,'Uranus',aqua,36);note(1380,816,'Neptune',aqua,36)
        note(960,268,'Illustrated disk colors',gold,24)
    if shot=='flux':
        note(580,376,'Earth   /   1 AU',aqua)
        note(1370,270,'Neptune   /   30 AU',aqua)
        note(958,809,'Relative sunlight   =   1 / 30²   (about 0.11%)     •     Diagram not to scale',gold)
    if shot=='worlds':
        for i,name in enumerate('Mercury Venus Earth Mars Jupiter Saturn Uranus Neptune'.split()):
            note(176+224*i,740,name,cream,27)
        note(960,818,'Illustrations   /   Sizes not to scale',gold,24)
    if cue:
        note(960,967,cue['en'],cream,34,1640)
        text(d,960,1022,cue['zh'],31,gold,2,True,1640)
    return img

ctx=gl.create_standalone_context(require=430)
vertex="""#version 430
out vec2 uv;
void main(){
 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(uv*2.-1.,0.,1.);
}"""
program=ctx.program(vertex_shader=vertex,fragment_shader=Path('sky.frag').read_text(encoding='utf-8-sig'))
quad=ctx.vertex_array(program,[])
noise=ctx.texture((512,512),1,np.random.default_rng(75).integers(0,256,(512,512),dtype='uint8').tobytes())
noise.use(0)
program['grain']=0
program['labels']=1
ui=ctx.texture((1920,1080),4)
ui.use(1)
target=ctx.simple_framebuffer((1920,1080),components=3)
target.use()
def frame(t,line,p,opacity=1.,alpha=1.,poster=0):
    shot=line['shot']
    values=dict(idx=line['n'],mode=14 if shot in planets else modes.index('day' if shot=='horizon' else shot),
                world=planets.get(shot,0),time=t,progress=p,fade=opacity,sub=alpha,poster=poster)
    for field,value in values.items():program[field]=value
    quad.render(vertices=3)
    return target.read(components=3,alignment=1)
def midpoint(line):
    return (line['start']+line['end'])/2
def stills():
    for l in lines:
        ui.write(artwork(l,l['chunks'][0]).tobytes())
        pix=frame(midpoint(l),l,.5)
        Image.frombytes('RGB',(1920,1080),pix).resize((480,270)).save('build/%02d.jpg'%l['n'],quality=92)
def covers():
    global target,ui
    for w,h,file in [(1920,1080,'cover.jpg'),(1080,1920,'cover-vertical.jpg')]:
        target=ctx.simple_framebuffer((w,h),components=3)
        target.use()
        ui=ctx.texture((w,h),4)
        ui.use(1)
        im=Image.new('RGBA',(w,h))
        d=ImageDraw.Draw(im)
        for y,words in [(.15,'WHY IS THE'),(.26,'SKY BLUE?')]:
            text(d,w//2,round(h*y),words,round(w*.089 if w<h else w*.066),cream,3,True,w-80)
        text(d,w//2,round(h*.37),'为什么天空是蓝色的？',50,gold,2,True,w-80)
        text(d,w//2,round(h*.86),'ONE SUN    /    EIGHT PLANETS',round(w*.03),cream,1,True,w-80)
        ui.write(im.tobytes())
        pix=frame(7.,lines[0],.55,poster=2 if w<h else 1)
        Image.frombytes('RGB',(w,h),pix).save(file,quality=92,subsampling=0)
def render():
    duration=timeline['duration']
    cmd=['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r',str(fps),'-i','pipe:0',
        '-i','build/narration.wav','-af','loudnorm=I=-16:TP=-1.5:LRA=9','-ar','48000','-t',str(duration),
        '-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart','build/skies.mp4']
    encoder=subprocess.Popen(cmd,stdin=subprocess.PIPE)
    key=None
    index=0
    for i in range(round(duration*fps)):
        t=i/fps
        while index+1<len(lines) and t>=lines[index+1]['start']-.16:index+=1
        l=lines[index]
        p=min(1.,max(0.,(t-l['start'])/(l['end']-l['start'])))
        if l['shot'] in ('marsSet','saturnBlue','jupiter','marsLand','venusLand','mercuryLand','compare'):
            first=next(item for item in lines if item['shot']==l['shot'])
            last=next(item for item in reversed(lines) if item['shot']==l['shot'])
            p=min(1.,max(0.,(t-first['start'])/(last['end']-first['start'])))
        cue=next((c for c in l['chunks'] if c['s']<=t<c['e']),None)
        current=(index,cue['s'] if cue else None)
        if key!=current:
            ui.write(artwork(l,cue).tobytes())
            key=current
        alpha=min(1.,(t-cue['s'])*19,(cue['e']-t)*19) if cue else 0.
        encoder.stdin.write(frame(t,l,p,min(1.,t*1.6,(duration-t)*.65),alpha))
        if i%(fps*30)==0:print('Rendered',t,'of',duration,flush=True)
    encoder.stdin.close()
    if encoder.wait():raise RuntimeError('Encoding failed')
    os.replace('build/skies.mp4','out/why-the-sky-is-blue.mp4')
if __name__=='__main__':
    if 'stills' in sys.argv:stills()
    elif 'covers' in sys.argv:covers()
    else:render()
