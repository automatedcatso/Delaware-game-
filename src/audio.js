let ctx,out,bed,cutoff,src,analyser,turn=0,nextNote=0,nextBeat=0,nextFoot=0,note=0,done,noise,muted=false
const downloads=new Map()
const index=fetch('/voice/index.json').then(r=>r.json()).catch(()=>({}))
const byVoice={Alfred:2,Kacy:1,Mary:3,Meloni:0,Laurie:4,Evelyn:5,Elias:6,Witness:8,Miso:7}
const sample=new Uint8Array(128)
export function unlock(opt){
 if(!window.AudioContext)return
 if(!ctx){
   ctx=new AudioContext()
   out=ctx.createGain();out.connect(ctx.destination)
   analyser=ctx.createAnalyser();analyser.fftSize=256;analyser.connect(out)
   noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
   const buf=noise.getChannelData(0)
   for(let j=0;j<buf.length;j++)buf[j]=Math.random()*2-1
   bed=ctx.createBufferSource();bed.buffer=noise;bed.loop=true
   cutoff=ctx.createBiquadFilter();cutoff.type='lowpass';cutoff.frequency.value=1250
   bed.connect(cutoff);const low=ctx.createGain();low.gain.value=.064;cutoff.connect(low);low.connect(out);bed.start()
 }
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 muted=!opt.sound
 out.gain.setTargetAtTime(muted?0:.82,ctx.currentTime,.036)
 if(muted)silence()
}
function tone(freq,seconds,level,end=freq,kind='sine',pan=0,delay=0){
 if(!ctx||muted)return
 const start=ctx.currentTime+delay,node=ctx.createOscillator(),g=ctx.createGain(),pos=ctx.createStereoPanner()
 node.type=kind;node.frequency.value=freq;node.frequency.exponentialRampToValueAtTime(end,start+seconds)
 g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(level,start+.023);g.gain.exponentialRampToValueAtTime(.0001,start+seconds)
 pos.pan.value=pan;node.connect(g);g.connect(pos);pos.connect(out)
 node.start(start);node.stop(start+seconds)
}
export function sound(id){
 if(id==='rewind'||id==='reverse'){for(let i=0;i<5;i++)tone(127+i*11,1.45,.063,1150-i*73,'sine',i*.38-.76,i*.066)}
 else if(id==='radio'||id==='diner'||id==='broadcast'){
   if(!ctx)return
   const hiss=ctx.createBufferSource(),g=ctx.createGain();hiss.buffer=noise;g.gain.value=.093
   hiss.connect(g);g.connect(out);hiss.start();hiss.stop(ctx.currentTime+.537)
 }else if(id==='betrayed'||id==='rage'){tone(106,2.3,.12,32,'triangle');tone(78,3,.08,32)}
 else if(id==='door'){tone(251,.25,.1,64,'triangle');tone(1074,.99,.035,1074,'sine',-.48,.22)}
 else {tone(517,.45,.068);tone(775,.73,.046,775,'sine',.23,.06)}
}
export function ambience(s,walking,opt){
 if(!ctx||muted)return
 const t=ctx.currentTime,deep=s.place>=5
 cutoff.frequency.setTargetAtTime(s.frozen?188:s.place===-1?1630:s.place===1?980:450,t,.2)
 if(walking&&t>=nextFoot){tone(s.place===-1?166:129,.172,.093,42,'triangle');nextFoot=t+.36}
 if(t>nextNote){
   const scale=[293.66,440,493.88,369.99,329.63,220,293.66,246.94,196,293.66,440,369.99]
   const f=scale[note++%scale.length]*(deep?.5:1)
   tone(f,3.68,.034,f*.997,'sine',.38*Math.sin(t));tone(f*2.002,1.18,.009)
   if(note%4===1)tone(f*.25,6,.052,f*.248)
   if(s.place===3)tone(1729,1.25,.012,1660,'sine',.77,.52)
   nextNote=t+(note%4===0?3.37:1.025)
 }
 if(t>nextBeat&&s.fear>46&&opt.heartbeat&&!s.frozen){
   tone(71,.23,.136,32);tone(74,.18,.069,39,'sine',0,.22)
   nextBeat=t+1.353-.007*s.fear
 }
}
export function silence(){
 turn++
 if(src){src.onended=null;src.stop();src=null}
 if(window.speechSynthesis?.speaking)speechSynthesis.cancel()
 done?.();done=null
}
export function amplitude(){
 if(!ctx||muted)return 0
 if(!src)return window.speechSynthesis?.speaking?.valueOf()?Math.abs(Math.sin(ctx.currentTime*19))*.68:0
 analyser.getByteTimeDomainData(sample)
 return Math.min(1,sample.reduce((a,x)=>a+Math.abs(x-128),0)/1450)
}
export async function speak(who,line,opt,pcm){
 silence()
 const id=turn
 if(!opt.sound||!opt.voice||!ctx||who==='Miso'&&!opt.misoVoice)return false
 try{
   const file=(await index)[line]
   let buffer
   if(file&&!pcm){
     if(!downloads.has(file)){
       if(downloads.size>=24)downloads.delete(downloads.keys().next().value)
       downloads.set(file,fetch('/voice/'+file).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)))
     }
     buffer=await downloads.get(file)
   }else if(pcm){
     const b=atob(pcm),samples=new Int16Array(Uint8Array.from(b,c=>c.charCodeAt(0)).buffer)
     buffer=ctx.createBuffer(1,samples.length,24000)
     const f=buffer.getChannelData(0)
     for(let j=0;j<f.length;j++)f[j]=samples[j]/32768
   }
   if(id!==turn)return false
   if(buffer){
     const amp=ctx.createGain()
     amp.gain.value=opt.volume
     src=ctx.createBufferSource();src.buffer=buffer;src.connect(amp);amp.connect(analyser)
     return new Promise(resolve=>{done=resolve;src.onended=()=>{src=null;done=null;resolve(true)};src.start()})
   }
 }catch{/* Use installed voices if a clip fails. */}
 if(id!==turn||!opt.systemVoice||!window.speechSynthesis)return false
 const u=new SpeechSynthesisUtterance(line),male=['Alfred','Elias','Witness'].includes(who)
 const voices=speechSynthesis.getVoices().filter(v=>v.lang.startsWith('en')).sort((a,b)=>Number(/natural|online/i.test(b.name))-Number(/natural|online/i.test(a.name)))
 const chosen=voices.filter(v=>male===/male\b|david|mark|guy|george|daniel|liam|james/i.test(v.name)&&!(/female/i.test(v.name)&&male))
 u.voice=chosen[byVoice[who]%chosen.length]||voices[0]||null
 u.volume=opt.volume;u.rate=who==='Witness'?.84:.97;u.pitch=male?.91:1.05
 return new Promise(resolve=>{done=resolve;u.onend=()=>resolve(true);u.onerror=()=>resolve(false);speechSynthesis.speak(u)})
}
