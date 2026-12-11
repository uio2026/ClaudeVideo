"""A separate camera setup for the theatrical key art."""
from render import Renderer,Image,ImageDraw,ImageFont
from geometry import *
def lettering(w,h,vertical):
    image=Image.new('L',(w,h));d=ImageDraw.Draw(image)
    def write(s,y,size,gap):
        font=ImageFont.truetype('C:/Windows/Fonts/constan.ttf',int(size*w))
        advance=[d.textlength(c,font=font) for c in s]
        x=(w-sum(advance)-gap*w*(len(s)-1))/2
        for c,m in zip(s,advance):
            d.text((x,y*h),c,font=font,fill=255,anchor='lm')
            x+=m+gap*w
    if vertical:
        write('THE',.709,.045,.028)
        write('OTHER',.779,.119,.027)
        write('SKY',.864,.129,.047)
    else:
        write('THE OTHER SKY',.829,.056,.0155)
    return image
def render_cover(w,h,vertical):
    r=Renderer(w,h)
    r.titles[0].write(lettering(w,h,vertical).tobytes())
    cam=(0,-.71,7.6)
    a=mat((-.94 if not vertical else -.27,-.46 if not vertical else -.44,1.56),.59 if not vertical else .525,2.63,-.24,-.22)
    b=mat((.48 if not vertical else .06,1.34 if not vertical else 1.88,-.57),4.14 if not vertical else 3.02,2.79,.025,-.24)
    stuff=[('pip',a,0),('ray',b,3.65)]
    for i in range(17):
        x=(-1 if i%2 else 1)*(4.5+i*.59)
        x*=.605 if vertical else 1.41
        stuff.append(('jelly',mat((x,-1.54+3.4*sin(19.8*i),-4.4-i*.9),.24+.25*(i%4),roll=.2*sin(i)),3.*i))
    aim=unit(a[:3,:3]@V(0,0,-1))
    state=dict(camera=(cam,(0,.35 if not vertical else -.53,0),0,48 if not vertical else 76),
               light=.35,zone=1,objects=stuff,opening=0.,title=1.,flash=0.,fade=1.,local=0.,
               lamp=a[:3,3]+aim*.63,aim=aim)
    rgb=r.frame(47.2,state)
    im=Image.frombytes('RGB',(w,h),rgb).transpose(Image.Transpose.FLIP_TOP_BOTTOM)
    im.save('cover-vertical.jpg' if vertical else 'cover.jpg',quality=92,subsampling=0)
if __name__=='__main__':
    render_cover(1920,1080,False)
    render_cover(1080,1920,True)
