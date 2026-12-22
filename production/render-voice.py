"""Run from project root with kokoro-onnx, FFmpeg and model files in .tools."""
import pathlib, subprocess, json, os, sys
sys.path.insert(0, '.tools/py')
os.environ['OMP_NUM_THREADS']='4'
import numpy as np
from kokoro_onnx import Kokoro
voice = dict(Laurie='af_bella', Meloni='af_heart', Alfred='am_michael', Kacy='af_nova',
             Mary='bf_emma', Elias='am_onyx', Evelyn='bf_alice', Witness='bm_george',
             Miso='af_sky', Pitch='af_heart')
speaker=Kokoro('.tools/kokoro.onnx','.tools/voices.bin')
takes=json.loads(subprocess.check_output(['node','production/lines.js']))
out=pathlib.Path('public/voice')
out.mkdir(parents=True, exist_ok=True)
index=json.loads((out/'index.json').read_text(encoding="utf-8")) if (out/'index.json').exists() else {}
for i,(name,words) in enumerate(takes):
    filename=index.get(words,f'v2-{i:03}.mp3')
    index[words]=filename
    path=out/filename
    if path.exists() and path.stat().st_size and not (name=='Laurie' and filename.startswith('v2-')): continue
    script=words.replace('Delavere','Della veer').replace('Meloni','Melanie').replace('Laurie','Lori').replace('Miso','Mee so').replace('Kacy','Casey').replace('Larpathon','Larp a thon')
    audio,hz=speaker.create(script,voice[name],speed={'Miso':1.07,'Mary':0.94,'Witness':0.91,'Pitch':1.035}.get(name,1.0),lang='en-gb' if voice[name][0]=='b' else 'en-us')
    print(i,name,round(len(audio)/hz,2),flush=True)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(hz),'-ac','1','-i','-','-af','loudnorm=I=-17:TP=-2:LRA=10','-ar','24000','-b:a','80k',str(path)],input=audio.astype(np.float32).tobytes(),check=True)
(out/'index.json').write_text(json.dumps(index),encoding='utf-8')

