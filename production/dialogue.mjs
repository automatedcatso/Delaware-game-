// Author voiced scenes locally. A saved performance is reused even when the game is offline.
import {readFileSync,existsSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {lines,cast} from '../src/script.js'
import {google} from '../api/game.js'
import {perform} from '../server/perform.js'
import {createHash} from 'node:crypto'
const key=process.env.GEMINI_API_KEY
if(!key)throw Error('GEMINI_API_KEY required')
const dir='public/voice/',index=JSON.parse(readFileSync(dir+'index.json','utf8'))
const voices=[...Object.entries(cast).map(([name,d])=>[name,d[3]]),
 ...['doubt','awake','radio','sisters','parents','war','adoption','door','run','gone','shot','aftermath','arrival','coat','train','lab','betrayed','found','diner','verified'].map(k=>lines[k])]
for(const [name,line] of voices){
  const f='scene-'+createHash('sha256').update(line).digest('hex').slice(0,12)+'.mp3'
  if(existsSync(dir+f))continue
  try{
    const raw=name==='Alfred'&&existsSync('.tools/alfred.raw')?readFileSync('.tools/alfred.raw'):Buffer.from(await perform(google,key,name,line,name==='Miso'?'quietly comforting':name==='Laurie'?'trying to hold back tears':'guarded but curious'),'base64')
    if(raw.length<20000)continue
    execFileSync('ffmpeg',['-loglevel','error','-y','-f','s16le','-ar','24000','-ac','1','-i','-','-af','silenceremove=start_periods=1:start_duration=0.05:start_threshold=-54dB:start_silence=0.1,areverse,silenceremove=start_periods=1:start_duration=0.04:start_threshold=-54dB:start_silence=0.25,areverse,loudnorm=I=-17:TP=-2:LRA=10','-ar','24000','-b:a','96k',dir+f],{input:raw})
    index[line]=f;writeFileSync(dir+'index.json',JSON.stringify(index))
    console.log(name,f,(raw.length/48000).toFixed(2))
  }catch(e){
    console.log(name,e.name,/^\d+$/.test(e.message)?e.message:'unavailable')
    if(['400','401','403','429'].includes(e.message))break
  }
}
