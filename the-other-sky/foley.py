"""Stereo sound effects for The Other Sky. No samples or score.
All sounds are physical textures made from air, fluid, impact and motor noise.
"""
from pathlib import Path
import os
import numpy as np
from scipy import signal
from scipy.io import wavfile
from film import DURATION
os.chdir(Path(__file__).resolve().parent)
Path("build").mkdir(exist_ok=True)
sr=48000
rng=np.random.default_rng(57091)
track=np.zeros((int(DURATION*sr),2),'f')
def smooth(x):
    x=np.clip(x,0,1);return x*x*(3-2*x)
def env(x,d,attack,release):
    return smooth(x/max(.0001,attack))*smooth((d-x)/max(.0001,release))
def band(count,low,high,order=2):
    filt=signal.butter(order,[low,high],btype='bandpass',fs=sr,output='sos')
    raw=signal.sosfilt(filt,rng.standard_normal(count+1400))[1400:]
    return (raw/(raw.std()+.000001)).astype('f')
def put(at,wave,pan=0):
    a=round(at*sr);b=min(len(track),a+len(wave))
    if a>=len(track) or b<=0:return
    start=max(0,-a);a=max(0,a)
    sl=slice(start,start+b-a)
    p=pan[sl] if isinstance(pan,np.ndarray) else pan
    track[a:b,0]+=wave[sl]*np.sqrt(.5-.49*p)
    track[a:b,1]+=wave[sl]*np.sqrt(.5+.49*p)
def noise(at,d,low,high,level,attack,release,pan=0,wander=0):
    count=round(sr*d);x=np.arange(count)/sr
    acc=env(x,d,attack,release)
    if wander:
        # A slowly changing wind speed or water pressure.
        points=max(4,int(d*wander))
        acc*=np.interp(x,np.linspace(0,d,points),rng.uniform(.35,1.2,points))
    if isinstance(pan,tuple):pan=pan[0]+smooth(x/d)*(pan[1]-pan[0])
    put(at,band(count,low,high)*level*acc,pan)
def field(at,end,lo,hi,level,attack,release,wander=.56):
    for p in [-.84,.84]:
        noise(at,end-at,lo,hi,level*.78,attack,release,p,wander)
def wash(at,d,power,pan,depth=1):
    # An object pushing a bow wave past the listener.
    noise(at,d,42,179*depth,power,.39*d,.57*d,pan,3.1)
    noise(at+.06*d,d*.85,163*depth,745*depth,power*.48,.36*d,.47*d,pan,4.2)
    noise(at+.23*d,d*.65,640*depth,2460*depth,power*.22,.21*d,.44*d,pan,7.4)
def hit(at,power,pan=0,scale=1):
    for dur,low,hi,gain in [(1.29,31,105,.84),(.34,122,580,.52),(.047,710,6050,.32)]:
        d=dur*scale;count=round(sr*d);x=np.arange(count)/sr
        put(at,band(count,low/scale,min(17600,hi/scale))*power*gain*np.exp(-5.4*x/d)*smooth(x/.0015),pan)
def bubble(at,size,gain,pan):
    # Minnaert resonance of a rising air pocket. Size in millimeters.
    f=3250/size;life=.009+.0028*size
    x=np.arange(round(6*life*sr))/sr
    curve=f*x*(1+.12*(1-np.exp(-x/life)))
    sig=(np.sin(np.pi*2*curve)+.095*np.sin(np.pi*4.07*curve))
    pressure=np.exp(-x/life)*smooth(x/.0012)
    put(at,sig*pressure*gain,pan)
def froth(at,d,count,power,pan=(-.96,.96),scale=1):
    for _ in range(count):
        u=rng.random()
        bubble(at+u*d,scale*np.exp(rng.uniform(-.91,1.78)),power*rng.uniform(.12,.85)*np.sin(u*np.pi)**.69,rng.uniform(*pan))
def creak(at,d,power,pan):
    # A hinge under load, with changing friction and a short metallic tail.
    raw=band(int(sr*d),395,5300)
    x=np.arange(len(raw))/sr
    g=np.interp(x,np.linspace(0,d,29),rng.uniform(.12,1.,29)**3)
    raw*=g*power*env(x,d,.009,.14*d)
    put(at,raw,pan)
    for delay,gain in [(.008,.46),(.019,.23),(.052,.13),(.102,.095)]:
        put(at+delay,raw*gain,pan*.76)
def motor(at,d,power,pan):
    noise(at,d,89,147,power,.25*d,.27*d,pan,1.15)
    noise(at,d,323,443,power*.33,.15*d,.29*d,pan,3.8)
    noise(at,d,1250,1840,power*.071,.24*d,.22*d,pan,1.94)
# Open sea, two overlapping breakers and the hiss of retreating foam.
field(0,9.23,48,355,.045,1.94,.69)
field(.16,9.35,510,5500,.015,1.3,.82)
for a,d,p in [(-.75,5.17,(-.6,.7)),(2.56,5.93,(.83,-.53)),(6.19,3.25,(-.8,.6))]:
    noise(a,d,93,717,.059,d*.46,d*.46,p,1.5)
    noise(a+.28*d,d*.73,900,7560,.035,d*.18,d*.49,p,3.)
    froth(a+.35*d,d*.61,92,.021,scale=.75)
# Water closes over the lens.
wash(8.31,1.77,.175,(-.75,.65),1.44)
hit(8.99,.32,.07,.83)
field(8.78,11.84,69,1280,.089,.26,2.67,6.)
froth(8.82,3.27,514,.098)
froth(10.12,5.85,235,.047,(-.64,.85),1.27)
# Water column and intermittent thruster noise.
for a,b in [(9,26),(22,42),(38,57),(52,74),(69,92),(86,104)]:
    field(a,b,28,118,.043,2.4,3.,.79)
    field(a,b,153,491,.013,2.8,3.76,1.6)
    field(a,b,680,2640,.0056,2.8,3.76,2.3)
for a,d,g,p in [(10,6.9,.054,(-.4,.46)),(15.58,8.,.038,(.4,-.38)),(23.,8.2,.058,(-.31,.24)),
                (30.4,6.31,.026,.18),(37.39,6.4,.014,.54),(44.15,6.5,.031,(.52,-.48)),
                (50.26,8.1,.045,-.38),(58.,4.,.024,.41),(64.74,7.35,.035,-.3),(71.4,8.57,.063,(.18,-.14)),
                (78.65,6.7,.026,-.48),(85.6,5.66,.048,-.24),(91.,7.03,.033,-.36),(97.52,6.49,.081,(-.32,.07))]:
    motor(a,d,g,p)
    froth(a,d,int(d*14),.031,scale=1.38)
for a,d,g,p in [(16.1,3.28,.072,(.78,-.87)),(21.8,3.41,.074,(-.94,.69)),(26.9,3,.068,(.62,-.43)),
                (30.85,5.79,.11,(-.88,.92)),(32.82,3.17,.077,(-.76,.98)),(35.11,1.82,.048,(-.83,.9)),
                (36.75,7.23,.096,(-.32,.38)),(43.74,4.9,.108,(.5,-.7)),(49.04,3.18,.082,(-.38,.71)),
                (52.32,4.49,.066,(.88,-.74)),(55.81,2.8,.054,(-.33,.72))]:
    wash(a,d,g,p)
# Fins, drifting colonies, tiny shrimp crackles and occasional hull sounds.
for _ in range(164):
    a=rng.uniform(31.14,36.88)
    noise(a,rng.uniform(.043,.19),661,4295,rng.uniform(.002,.014),.031,.06,np.clip((a-34)*.3,-.9,.9))
for _ in range(236):
    a=rng.uniform(57.7,72)
    noise(a,rng.uniform(.006,.033),1110,7950,rng.uniform(.004,.024),.0018,.012,rng.uniform(-.95,.95))
for a,d,g,p in [(57.39,4.31,.061,(.5,-.78)),(61.38,4.1,.074,(-.66,.76)),(64.9,3.61,.065,(-.78,.14)),(68.02,3.9,.061,(.92,-.9))]:
    wash(a,d,g,p,.68);froth(a,d,72,.032,scale=1.64)
for a,g,p in [(13.04,.05,.27),(26.18,.053,-.16),(48.6,.036,.23),(72.53,.077,-.19),(75.32,.052,.12),(77.88,.084,.09)]:
    creak(a,.32,g,p);hit(a+.3,g*.79,p,.38)
# Massive stone teeth turning under pressure. Scraping, detents, resonance.
field(77.89,104.2,26,68,.079,5.7,1.72)
field(84.41,101.5,93,286,.036,3.43,4.43,2.5)
for a,p,g in [(78.66,-.3,.17),(80.61,.48,.066),(85.93,.71,.139),(87.63,-.83,.074),(89.83,.14,.141),(91.08,-.53,.211),(93.42,.41,.103),(95.23,.7,.094),(97.83,-.14,.14)]:
    hit(a,g,p,1.48)
    creak(a+.016,rng.uniform(.54,1.49),g*.37,p)
    for _ in range(29):
        hit(a+rng.uniform(.01,.89),g*rng.uniform(.019,.077),np.clip(p+rng.uniform(-.29,.29),-.94,.94),rng.uniform(.29,.6))
wash(90.71,6.21,.097,(.8,-.75),1.17)
froth(90.9,7.8,347,.047)
field(92.48,104.27,210,1437,.043,8.75,.37,1.3)
field(96.48,104.24,1180,7275,.033,6.43,.3,1.9)
wash(98.91,5.9,.133,(-.35,.63),1.38)
hit(103.89,.28,.21,1.1)
field(103.87,110.16,36,224,.143,.56,.32,4.1)
for a,d,p in [(103.84,2.67,(.94,-.91)),(105.4,3.7,(-.83,.87)),(107.53,2.56,(.89,-.94))]:
    wash(a,d,.156,p,1.92)
field(108.01,110.12,1183,8310,.057,1.73,.14,3.2)
# The sudden drop to near-silence is part of the cut into orbit.
hit(109.97,.145,-.1,1.89)
field(111.13,143.62,28,83,.028,4.8,5.,.7)
field(112.56,142.79,156,578,.0075,4.8,4.75,1.2)
motor(112.29,7.41,.021,-.29);motor(119.43,7.61,.038,(.21,-.2))
creak(122.67,.48,.044,.06);hit(123.12,.047,.15,.42)
for a,d,g,p in [(114.63,4.78,.053,(-.88,.1)),(122.13,5.49,.06,(.69,-.88)),
              (126.2,6.2,.074,(-.67,.77)),(130.43,5.4,.059,(.81,-.71)),(134.22,6.38,.058,(-.46,.75))]:
    wash(a,d,g,p,.57)
# Return of the shore under the end card.
field(136.68,147.87,74,431,.036,4.71,2.96)
field(139.02,147.82,830,4600,.021,3.6,3.65)
noise(140.37,7.61,338,2610,.038,3.56,4.05,(-.68,.78),1.6)
froth(141.16,5.76,148,.019,scale=.85)
track=signal.sosfilt(signal.butter(2,27,fs=sr,btype='highpass',output='sos'),track,axis=0)
track*=1.6
track=np.tanh(track*1.65)*.88
track[:sr]*=np.linspace(0,1,sr)[:,None]
track[-sr:]*=np.linspace(1,0,sr)[:,None]
wavfile.write('build/foley.wav',sr,(track*32767).astype('int16'))
print('Stereo effects rendered,',len(track)/sr,'seconds.')
