"""Build the short and package the selected edition."""
import argparse,os,subprocess,sys
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
ap=argparse.ArgumentParser()
ap.add_argument('--uhd',action='store_true',help='Render 3840 x 2160 instead of Full HD')
ap.add_argument('--mux-only',action='store_true',help='Use the existing rendered picture and stereo effects')
opt=ap.parse_args()
size=3840 if opt.uhd else 1920
picture='build/uhd.mp4' if opt.uhd else 'build/picture.mp4'
final='out/The Other Sky - 4K.mp4' if opt.uhd else 'out/The Other Sky.mp4'
def run(*cmd):
    subprocess.run(cmd,check=True)
if not opt.mux_only:
    run(sys.executable,'render.py','--width','3840' if opt.uhd else '2560','--output-width',str(size),'--file',picture)
    run(sys.executable,'foley.py')
    run(sys.executable,'cover.py')
run('ffmpeg','-loglevel','error','-y','-i',picture,'-i','build/foley.wav','-map','0:v:0','-map','1:a:0',
    '-c:v','copy','-c:a','aac','-b:a','320k','-ar','48000','-movflags','+faststart',
    '-metadata','title=The Other Sky','-metadata','artist=Uio & Codex',
    '-metadata','comment=A little probe follows a manta ray beyond the last light of the ocean.',final)
print(final)
