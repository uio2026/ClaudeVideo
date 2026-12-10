"""Synthesize the stereo wind, calls, wing strokes and four-note flight score."""
import numpy as np
from scipy import signal
from scipy.io.wavfile import write

def score(path):
    sr=48000
    rng=np.random.default_rng(208)
    t=np.arange(sr*48)/sr
    audio=np.zeros((len(t),2))
    def add(start,mono,pan):
        index=round(start*sr)
        n=min(len(mono),len(audio)-index)
        audio[index:index+n]+=mono[:n,None]*np.sqrt([(1-pan)/2,(1+pan)/2])
    def tone(start,pitch,duration,pan,level):
        u=np.arange(round(duration*sr))/sr
        phase=2*np.pi*pitch*u
        env=(1-np.exp(-u*13))*np.exp(-u/(duration*.33))*np.minimum(1,(duration-u)*4)
        add(start,level*env*(np.sin(phase)+.32*np.sin(2.004*phase)+.13*np.sin(3*phase)),pan)
    for channel in range(2):
        wind=signal.sosfilt(signal.butter(2,[120,2350],fs=sr,btype='bandpass',output='sos'),rng.normal(size=len(t)))
        energy=.6+.13*np.sin(t*1.7+channel*.35)+.23*np.cos(t*5.4)**6
        air=np.clip((37-t)/2,0,1)
        audio[:,channel]=.12*wind*energy*air
    for scene,base in enumerate([146.83,174.61,164.81,146.83]):
        start=12*scene
        for j,mult in enumerate([1,1.5,2.25,2,1.5,1.125]):
            tone(start+.35+1.72*j,base*mult,3.15,(j%3-1)*.43,.16)
        for mult,pan in [(0.5,-.2),(.75,.24),(1.25,.35)]:
            tone(start+.1,base*mult,11.8,pan,.11)
    for start in [1.3,2.1,6.2,7.05,10,13.1,14.6,18.3,21.9]:
        u=np.arange(int(.49*sr))/sr
        phase=2*np.pi*(1550*u+560*u*u)+3*np.sin(2*np.pi*3.1*u)
        add(start,.084*np.sin(np.pi*u/.49)**2*(np.sin(phase)+.23*np.sin(phase*2)),rng.uniform(-.8,.8))
    for start in [25.1,29.8,32.9]:
        u=np.arange(2*sr)/sr
        add(start,.056*np.sin(np.pi*u/2)**2*np.sin(2*np.pi*(230*u-21*u*u)),rng.uniform(-.8,.8))
    audio*=np.minimum(1,t/.7)[:,None]*np.clip((48-t)/2.6,0,1)[:,None]
    write(path,sr,(audio/np.max(np.abs(audio))*27500).astype(np.int16))
