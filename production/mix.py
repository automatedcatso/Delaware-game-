"""Mix the original score, dialogue, ambience and captions for the pitch."""
import json, subprocess, sys, wave
from pathlib import Path
sys.path.insert(0,'.tools/py')
import numpy as np
pitch=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {pitch} from './production/narration.js';console.log(JSON.stringify(pitch))"]))
script=json.loads(subprocess.check_output(['node','production/lines.js']))
hz=24000
N=90*hz
rng=np.random.default_rng(1127)
mix=np.zeros((N,2))
def add(at,buf,level=1,pan=0):
    i=int(at*hz)
    take=buf[:N-i,None]
    mix[i:i+len(take)]+=take*np.array([1-pan,1+pan])*level
def chime(at,f,dur,level=.028,pan=0):
    t=np.arange(round(dur*hz))/hz
    sig=(np.sin(2*np.pi*f*t)+.27*np.sin(4.005*np.pi*f*t)+.114*np.sin(6.01*np.pi*f*t))
    sig*=np.minimum(1,t*55)*np.exp(-4.7*t/dur)*np.minimum(1,(dur-t)*8)
    add(at,sig,level,pan)
    add(at+.385,sig,.32*level,-pan)
    add(at+.78,sig,.123*level,pan)
def hiss(at,dur,level,pan):
    t=np.arange(int(dur*hz))/hz
    sig=rng.normal(0,level,len(t))*np.minimum(1,t*9)*np.minimum(1,(dur-t)*7)
    add(at,sig,1,pan)
for p in [-.42,.42]:
    hiss(0,90,.00145,p)
    for start,length in [(0,17.8),(50,10),(75.5,5.5),(85.5,4.5)]:
        hiss(start,length,.0039,p)
for j in range(18):
    f=[146.832,116.54,130.813,110,98,116.54][j%6]
    tt=np.arange(8*hz)/hz
    pad=np.sin(np.pi*tt/8)**2
    for m,ratio in enumerate([.5,1,1.501,2.001]):
        add(5*j,pad*np.sin(2*np.pi*tt*ratio*f),.021 if m==0 else .010,(-1)**m*.31)
    for k,r in enumerate([2,3,4,3] if j%3 else [3,4,2]):
        chime(j*5+k*1.25,f*r,3.9,.022 if k==0 else .014,(-1)**k*.31)
for at in [5.65,7.39,9.61,45.15,47.08,50.12,75.41]:
    hiss(at,.344,.023,0)
for at in [50,69,75.5,80]:
    tt=np.arange(hz*2)/hz
    for j in range(4):
        add(at,np.sin(np.pi*tt/2)**3*np.sin(2*np.pi*((64+j*5)*tt+20*tt**3)),.015,(-1)**j*.35)
for at in [28,32.5,41.5,54.5,64,85.5]:
    chime(at,880,2.38,.024)
for at in [13,23]:
    for i in range(9):
        t=np.arange(round(.2*hz))/hz
        add(at+i*.463,np.sin(2*np.pi*(115*t-190*t*t))*np.exp(-t*27),.044,(-1)**i*.28)
schedule=[(time,i) for i,(time,_) in enumerate(pitch)]
def stamp(t):
    ms=round(t*1000)
    return f'00:{ms//60000:02}:{ms//1000%60:02},{ms%1000:03}'
subs=[]
for start,i in sorted(schedule):
    voice=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',f'public/voice/v2-{i:03}.mp3','-ac','1','-ar',str(hz),'-f','f32le','-']),dtype=np.float32)
    if i==12:
        voice=voice-np.convolve(voice,np.ones(52)/52,mode='same')
        voice=np.tanh(voice*2)*.58
        add(start+.19,voice,.22,-.17)
    if i==30: add(start+.23,voice,.103,.21)
    add(start,voice,.92)
    name,line=script[i]
    words=line.split()
    chunks=max(1,round(len(words)/12))
    for j in range(chunks):
        a=round(j*len(words)/chunks)
        b=round((j+1)*len(words)/chunks)
        phrase=' '.join(words[a:b])
        if name!='Pitch' and not j:phrase=name+' — '+phrase
        subs.append(f'{len(subs)+1}\n{stamp(start+len(voice)/hz*a/len(words))} --> {stamp(start+len(voice)/hz*b/len(words))}\n{phrase}\n')
Path('Delavere-Pitch.srt').write_text('\n'.join(subs),encoding='utf-8')
mix[-2*hz:]*=np.linspace(1,0,2*hz)[:,None]
with wave.open('.tools/mix.wav','wb') as f:
    f.setparams((2,2,hz,0,'NONE','NONE'))
    f.writeframes((np.tanh(mix)*32000).astype('<i2').tobytes())
if Path('.tools/film/reel.txt').exists():
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i','.tools/film/reel.txt','-i','.tools/mix.wav','-i','Delavere-Pitch.srt','-map','0:v','-map','1:a','-map','2:s','-metadata:s:s:0','language=eng','-metadata','title=Delavere | Larpathon','-metadata','artist=streetninjasn & molliee0046_41578','-c:v','copy','-c:a','aac','-ar','48000','-b:a','192k','-c:s','mov_text','-t','90','-movflags','+faststart','Delavere-Pitch.mp4'],check=True)
