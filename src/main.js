import {ready,preload} from './cast.js'
import './style.css'
import './play.css'
import {button,icon} from './icons.js'
import {draw,resize,npcX} from './camera.js'
import {sites,walkable} from './village.js'
import {interests} from './rooms.js'
import {chapters,lines,cast,outcomes} from './script.js'
import {fresh,clamp,allowed,next,visit,request,converse,has,change,find,log,rewind,ending,evidence,greeting,phases} from './story.js'
import {unlock,sound,silence,speak,amplitude,ambience} from './audio.js'

const $=id=>document.getElementById(id),panel=$('panel'),home=$('home'),hud=$('hud'),chat=$('conversation')
const text=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const round=(id,label,symbol)=>button(id,label,symbol,'round')
const fmt=n=>String(n).padStart(2,'0')
const read=(id,fallback)=>{try{return JSON.parse(localStorage.getItem('dv1.'+id))??fallback}catch{return fallback}}
const write=(id,v)=>{try{localStorage.setItem('dv1.'+id,JSON.stringify(v))}catch{toast('Local storage unavailable. Keep this tab open.')}}
const opt={quality:1,sound:true,voice:true,volume:.93,subs:true,mascot:true,misoVoice:true,systemVoice:false,heartbeat:true,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,live:true,...read('settings',{})}
let saved=read('save',null),book=read('book',{}),s=fresh(),history=[],page='',previous='',mode='menu',tick=0,last=0,angle=0,keys={},drag,dir=[0,0],motion=0
let film=[],sceneId='',elapsed=0,duration=0,turn=0,who='',action='',reverse=false,monster=null,noticeTimer,lastHint='',hintTime=-99,focus='',applying=false,connection={},pending
const api=async (body,signal)=>{try{
 const r=await fetch('/api/game',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:signal||AbortSignal.timeout(14000)})
 return await r.json()
}catch{return {error:'Connection unavailable.'}}}
api({op:'status'}).then(a=>{connection=a})
const stop=()=>{silence();pending?.abort();pending=null;turn++;who='';$('caption').hidden=true}
function toast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('toast').hidden=true,3700)}
function save(){
 if(mode==='menu')return
 saved={s:structuredClone(s),history:structuredClone(history.slice(-8))}
 write('save',saved);write('book',book)
}
function mark(){
 history.push(structuredClone(s))
 if(history.length>14)history.shift()
}
function setMode(m){
 mode=m;home.hidden=m!=='menu';hud.hidden=m!=='play';chat.hidden=m!=='talk'
 $('film').hidden=m!=='film'
 $('tools').hidden=!['menu','play','sit'].includes(m)
 $('grade').className=m
 keys={};dir=[0,0];motion=0
 toolbar()
}
function toolbar(){
 $('tools').innerHTML=(mode==='play'?round('journal','Journal · J','book')+round('map','Map · M','map'):'')+round('audio',opt.sound?'Mute sound':'Enable sound',opt.sound?'sound':'mute')+(mode==='menu'?round('fullscreen','Fullscreen','expand'):round('pause','Pause · Esc','pause'))
}
function menu(){
 closePanel();stop();setMode('menu');sceneId='';film=[];monster=null
 $('choices').innerHTML=(saved?button('resume','Continue','play','primary'):'')+button('new','New Game',saved?'diamond':'play',saved?'':'primary')+button('chapters','Chapters','book')+button('settings','Settings','dial')+button('guide','Beyond the Game','story')+button('credits','Credits','people')
}
function begin(){
 closePanel();stop();book={};history=[];s=fresh();monster=null;angle=0
 setMode('play');save();cinema(['parents','war','adoption','door','sisters','run','gone','shot','aftermath','radio','arrival'])
}
function restore(data){
 closePanel();stop();s=structuredClone(data.s);history=structuredClone(data.history||[])
 film=[];sceneId='';monster=s.threat?[0,-.85]:null;angle=0
 setMode('play');paint();save()
 if(s.ending!==null)show('result')
}
function location(i){
 if(!allowed(s,i))return
 const departing=s.place
 const wake=has(s,2)&&!s.awake&&i!==2
 if(wake){s.awake=true;log(s,'The rain reversed. Miso woke up.')}
 mark();closePanel();stop()
 visit(s,i);monster=null;angle=0
 if(i===-1&&departing>=0&&departing<6){const [x,z]=sites[departing];s.pos=[x,z+(departing===0?2.4:-2.4)];s.yaw=departing===0?Math.PI:0}
 setMode('play');paint();sound('door')
 if(i>=0&&!book[i])book[i]={s:structuredClone(s)}
 save()
 cinema([...(wake?['reverse','awake']:[]),...(i===5?['danger']:i===6?[...(s.rewinds?['again']:[]),'betrayed','portal']:[])])
}
function heading(label,title){return '<small>'+label+'</small><h2>'+title+'</h2>'}
const nav=(id,title,sub)=>'<button class="row" data-do="'+id+'"><span>'+title+'<small>'+sub+'</small></span>'+icon('arrow')+'</button>'
const numbers=()=>['energy','fear','doubt','despair','hope','honesty','strain'].map(k=>'<span>'+((k==='doubt'&&s.doubt>=50)?'Suspicion':k)+' <b>'+Math.round(s[k])+'</b></span>').join('')
function closePanel(){
 if(panel.open)panel.close()
 page='';keys={};previous=''
}
function show(id){
 if(page!==id)previous=page
 page=id;keys={};dir=[0,0];stop()
 let h=''
 if(id==='confirm')h=heading('New game','Begin again?')+'<p>This replaces the local investigation and chapter checkpoints.</p>'+button('begin','Start over','play','primary')
 if(id==='pause')h=heading('Investigation paused',s.place<0?'North Road':chapters[s.place][1])+nav('close','Continue','Return to Laurie')+nav('settings','Settings','Audio, controls, visuals and Gemini')+nav('chapters','Chapters','Revisit a saved scene')+nav('guide','Beyond the Game','Miso’s real-world guide')+nav('home','Save & exit','Return to the title screen')
 if(id==='controls')h=heading('Field guide','Controls')+'<p><b>W A S D / arrows</b> &nbsp; Walk. Hold Shift to run. Drag the view to turn. On touchscreens, drag on the left to move, on the right to look.</p><p><b>E</b> &nbsp; Talk, inspect or sit. Type your own question and press Enter. Use the microphone if your browser supports dictation. Mark a deliberate lie with <b>[lie]</b> at the start. Say sorry to correct it.</p><p><b>J</b> &nbsp; Journal &nbsp; <b>M</b> &nbsp; Map &nbsp; <b>H</b> &nbsp; Miso &nbsp; <b>Esc</b> &nbsp; Back or pause.</p><p>After the awakening, <b>R</b> rewinds a decision. <b>F</b> freezes time for six seconds. Both increase strain.</p>'
 if(id==='chapters'){
    h=heading('Saved arrivals','Chapters')+chapters.map(([title,location],i)=>book[i]?nav('chapter-'+i,fmt(i+1)+'　'+title,location):'<div class="row locked">'+fmt(i+1)+'　'+(i===0?title:'Undiscovered')+'</div>').join('')+'<p>Replaying a chapter resumes its arrival checkpoint. It replaces your current progress and retains unlocked chapters.</p>'
 }
 if(id==='map'){
   h=heading('Delavere · Night route','Town map')+'<p>'+next(s)+'</p><div class="route">'+chapters.map(([,place,who],i)=>allowed(s,i)?'<button data-do="travel-'+i+'" '+(i===s.place?'disabled':'')+'><em>'+fmt(i+1)+'</em><span>'+place+'<small>'+(i===s.place?'You are here':has(s,i)?'Lead recorded':i===5?'A figure in the dark':i===6?'Beyond the gate':who)+'</small></span></button>':'<div class="locked">'+fmt(i+1)+'　Unknown</div>').join('')+'</div>'+nav('street','Walk outside','Explore the square, residential lanes and rail yard')
 }
 if(id==='journal'){
   h=heading('Timeline '+fmt(s.rewinds+1)+' · '+phases[s.phase],'Investigation journal')+'<div class="stats">'+numbers()+'</div><p>'+next(s)+'</p>'+ledger(false)+nav('events','Decision history','Trust, cause and effect')
   if(s.memory.some(i=>!has(s,i)))h+='<p>Remembered after rewind · '+s.memory.filter(i=>!has(s,i)).map(i=>evidence[i][0]).join(' · ')+'. Evidence must be found again.</p>'
 }
 if(id==='events')h=heading('Timeline '+fmt(s.rewinds+1),'Decision history')+timeline()
 if(id==='settings'){
   h=heading('Preferences','Settings')+nav('controls','Controls','Movement, conversation and time')+'<label>Graphics<select id="quality">'+['Low','Balanced','High'].map((v,i)=>'<option value="'+i+'" '+(opt.quality===i?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'
   h+=Object.entries({sound:'Sound',voice:'Spoken dialogue',subs:'Cinematic subtitles',misoVoice:'Miso’s voice',systemVoice:'Use device speech as a last resort',mascot:'Show Miso',reduce:'Reduced motion & softer effects',heartbeat:'Heartbeat',live:'Live Gemini conversations'}).map(([k,v])=>'<label>'+v+'<input id="'+k+'" type="checkbox" '+(opt[k]?'checked':'')+'></label>').join('')
   h+='<label>Voice volume<input type="range" id="volume" min="0" max="1" step=".01" value="'+opt.volume+'"></label>'+nav('gemini','Gemini API key','Save, test or remove a personal key')
 }
 if(id==='gemini'){
    h=heading('Live conversations','Gemini API key')+'<p id="status" role="status"></p><p>With live dialogue on, questions and recent exchanges go to Google. Responses and voice requests may use your quota. A personal key overrides the server key in this browser for 30 days.</p><input id="secret" aria-label="New Gemini API key" type="password" maxlength="180" placeholder="Paste your Gemini key" autocomplete="off" spellcheck="false"><div class="actions">'+button('saveKey','Save key','diamond','primary')+button('testKey','Test')+button('removeKey','Remove')+'</div><p>Your browser keeps an encrypted, HTTP-only cookie. Removing it restores the server default. Turn off live conversations to play locally.</p>'
    api({op:'status'}).then(updateConnection)
 }
 if(id==='guide'){
   h=heading('Larpathon · The real-world problem','Beyond the Game')+'<p class="lead">When someone you love is missing, how do you tell a convincing story from a reliable one?</p><p>Fear makes a quick explanation feel like relief. A familiar voice, a kind stranger and a torn sleeve all pull Laurie in different directions.</p><h3>What Miso helps you practise</h3><ol><li><b>Pause.</b> Freeze a frightening moment. Away from the game, step somewhere safe and name what you know.</li><li><b>Check the source.</b> A witness can be mistaken. Ask what they saw firsthand. Compare their account with an independent record before accusing anyone.</li><li><b>Repair a mistake.</b> Rewind a conversation here. In life, say what you got wrong, apologize and ask again.</li><li><b>Get support.</b> If someone goes missing, tell a trusted adult and contact local police promptly. Never enter dangerous places or confront a suspect alone.</li></ol><p>Laurie’s story is fictional. The meters describe her experience. They do not assess your mental health.</p><a href="https://www.missingkids.org/gethelpnow/isyourchildmissing" target="_blank" rel="noopener noreferrer">Missing child guidance · NCMEC ↗</a>'
 }
 if(id==='credits')h=heading('Larpathon submission','Created by')+'<p class="lead">streetninjasn<br>molliee0046_41578</p><p>Discord creators · Delavere — The Things We Leave Behind</p><h3>Craft & sound</h3><p>Original procedural models, lighting and Web Audio score. Built with Three.js (MIT). Type set in Cormorant Garamond and Manrope (SIL Open Font License).</p><p>Scripted speech rendered locally with Kokoro-82M. Live conversations use Google Gemini when connected. Full source and license notes accompany the game.</p><p>Contains themes of bereavement, family violence and disappearance. You can reduce motion and disable heartbeat audio in Settings.</p>'
 if(id==='final')h=heading('The last choice','What do you hold on to?')+'<p>'+ (s.anchored?'The second holds. You can feel two small squeezes.':'The minute hand keeps slipping. A frozen second could help.')+'</p>'+nav('take','Take her hand','Try to bring Meloni home')+nav('chase','Follow the radio voice','Leave the platform and trace the signal')+nav('seal','Give her the records','Trust Meloni to close the gate')
 if(id==='result'){
   const i=s.ending
   h=heading(i===4?'A pause in the search':'Ending '+fmt(i+1)+' of 04',outcomes[i])+'<p class="lead">'+lines['end'+i][1]+'</p><p>'+[
     'The log exposed the false account. The staff register, your bond with Elias and the scarf memory let you anchor the sisters’ past.',
     'You got Meloni out. Her memories slipped away. '+[!has(s,7)&&'The log went unchecked.',!has(s,8)&&'Mary’s history stayed hidden.',!has(s,9)&&'The scarf memory remained behind.',!s.anchored&&'Time kept moving at the gate.',s.strain>=68&&'Repeated changes strained the timeline.',(s.honesty<0||s.people[3].trust<50)&&'Trust was fragile.'].filter(Boolean).join(' '),
     'The signal led to an earlier moment. A voice on tape could never prove she was still there. Her death was beyond Laurie’s control.',
     'Meloni chose to protect you. The records escaped with you. Honouring another person’s choice can mean letting go.',
     'Repeated setbacks exhausted Laurie. She reached out for support. You can rest and try from a saved arrival.'
   ][i]+'</p>'+button('retry','Return to checkpoint','time','primary')+button('home','Main menu')+'<h3>What you learned</h3>'+ledger(true)+timeline()
 }
 const back=previous&&['settings','journal','pause','controls','events','gemini'].includes(previous)&&previous!==id?'back':'close'
 panel.innerHTML=(id==='result'?'':'<div class="close">'+round(back,'Back','close')+'</div>')+h
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
function updateConnection(a){
 if(!a.error)connection=a
 if(page!=='gemini')return
 $('status').textContent=a.error||(a.personal?'Personal key saved':a.configured?'Server key ready':'No key configured')+' · '+(a.model||'Gemini')
 panel.querySelector('[data-do="removeKey"]').disabled=!connection.personal
 panel.querySelector('[data-do="saveKey"]').disabled=!connection.canSave
}
function ledger(end){
 const conflict=has(s,1)&&has(s,2)
 return (conflict?'<p class="gold">'+(has(s,7)?'Resolved · The log confirms the tape. Mary’s accusation is unsupported.':'Conflict · Compare the tape and torn coat with a third source.')+'</p>':'')+
 (s.clues.length?s.clues.map(i=>'<details><summary>'+evidence[i][0]+'<small>'+evidence[i][2]+'</small></summary><p>'+evidence[i][1]+'</p></details>').join(''):'<p>The book is empty. Start with a question.</p>')+
 (end?'<p>Missed leads · '+(evidence.filter((_,i)=>!has(s,i)).map(c=>c[0]).join(', ')||'None')+'</p>':'')
}
function timeline(){
 return s.visited.map(i=>'<p>'+chapters[i][2]+'　Trust '+s.people[i].trust+' · Paranoia '+s.people[i].paranoia+'</p>').join('')+'<p>Rewinds '+s.rewinds+' · Honesty '+s.honesty+' · Strain '+s.strain+'</p><ol>'+s.events.slice().reverse().map(e=>'<li>'+text(e.text)+'</li>').join('')+'</ol>'
}
function narrate(name,line,pcm){
 stop();who=name
 $('caption').innerHTML='<b>'+name+'</b>'+text(line)
 $('caption').hidden=!opt.subs&&mode!=='talk'
 return speak(name,line,opt,pcm)
}
function cinema(ids){
 if(!ids.length)return
 if(s.ending!==null&&!ids.includes('end'+s.ending))ids=['end'+s.ending,'loss']
 film=[...ids];setMode('film')
 $('film').innerHTML='<div>'+round('hold','Pause scene','pause')+button('skip','Skip scene','arrow')+'</div>'
 applying=false
 shot()
}
function shot(){
 stop();elapsed=0;sceneId=film.shift()||''
 if(!sceneId){
   setMode('play');paint();save()
   if(s.ending!==null)show('result')
   return
 }
 const [name,line]=lines[sceneId]
 duration=Math.max(3.6,line.length/13.7+.62)
 if(['radio','broadcast','diner','rage','reverse','betrayed'].includes(sceneId))sound(sceneId)
 const speaking=narrate(name,line),id=turn
 speaking.then(ok=>{if(id===turn&&ok)duration=elapsed+.44})
}
function advise(force){
 if(force&&tick-hintTime<3.5)return
 const advice=s.despair>=50?'rest':s.fear>=66?'calm':s.place>=5?'danger':has(s,7)?'verified':has(s,1)&&has(s,2)?'doubt':has(s,2)?'kind':'support'
 if(!force&&(lastHint===advice||tick-hintTime<28))return
 lastHint=advice;hintTime=tick
 if(force&&s.time-(s.rested??-90)>30){change(s,{fear:-7,despair:-6});s.rested=s.time}
 narrate(...lines[advice])
}
function talk(){
 setMode('talk');reverse=false;action='';film=[];sceneId=''
 const i=s.place,name=chapters[i][2],p=s.people[i]
 const mic=window.SpeechRecognition||window.webkitSpeechRecognition
 chat.innerHTML='<div class="speaker"><small>'+cast[name][0]+'</small><h2>'+name+'</h2><div id="relation"></div></div><div class="leave">'+button('leave','Leave','close')+'</div><form id="ask"><div id="hints">Ask about　'+cast[name][2]+'</div><div><input id="question" autocomplete="off" maxlength="320" aria-label="Your question" placeholder="What do you want to ask?" required>'+(mic?'<button type="button" aria-label="Dictate" data-do="mic">'+icon('mic')+'</button>':'')+'<button aria-label="Send question" type="submit">'+icon('arrow')+'</button></div><small id="network"></small></form>'
 const q=$('question')
 const status=()=>{$('relation').textContent='Trust '+p.trust+'　·　Paranoia '+p.paranoia}
 status()
 $('network').textContent=opt.live&&connection.configured?'Gemini ready  ·  Enter to speak':'Local dialogue  ·  Enter to speak'
 function listen(line,pcm){
   const spoken=narrate(name,line,pcm),id=turn
   reverse=false
   const flip=()=>{if(id===turn&&mode==='talk')reverse=true}
   spoken.then(ok=>ok?flip():setTimeout(flip,3000))
   setTimeout(flip,12500)
 }
 listen(greeting(s))
 q.oninput=()=>{if(!pending)reverse=true}
 q.focus({preventScroll:true})
 $('ask').onsubmit=async e=>{
   e.preventDefault()
   const value=q.value.trim()
   if(!value||pending)return
   reverse=true;q.value='';q.disabled=true;action=''
   const online=opt.live&&connection.configured
   $('network').textContent=online?'Listening  ·  Gemini':'Listening…'
   stop()
   $('caption').hidden=false;$('caption').innerHTML='<b>Laurie</b>'+text(value)
   const id=turn
   pending=new AbortController()
   const live=online?api({...request(s,value),voice:opt.voice&&opt.sound},AbortSignal.any([pending.signal,AbortSignal.timeout(27500)])):Promise.resolve(null)
   const [reply]=await Promise.all([live,new Promise(r=>setTimeout(r,Math.min(2000,650+value.length*17)))])
   if(id!==turn||mode!=='talk')return
   pending=null
   mark()
   const result=converse(s,value,reply?.topic?reply:null)
   save();status();action=result.action
   film.push(...result.cut)
   $('network').textContent=(reply?.topic?'Gemini':online?'Gemini unavailable · Local reply':'Local reply')+(has(s,i)?'  ·  Lead noted. Leave when ready.':'  ·  Enter to speak')
   if(result.serve)toast('Pie ordered · Sit at the booth on the right.')
   q.disabled=false;q.focus({preventScroll:true})
   listen(result.reply,result.pcm)
   if(s.threat||s.ending!==null)leave()
 }
}
function leave(){
 stop();setMode('play');reverse=false;action=''
 if(s.threat)monster=[0,-.85]
 if(s.ending!==null)cinema(['end4','rest'])
 else if(film.length)cinema([...new Set(film)])
 else{paint();if(has(s,s.place))toast(next(s))}
}
function context(){
 const [x,z]=s.pos,dist=(a,b)=>Math.hypot(a-x,b-z)
 if(s.place===-1){
   const door=sites.findIndex(([a,b])=>dist(a,b)<2.32)
   return door<0?null:allowed(s,door)?['door'+door,'Enter '+chapters[door][1]]:['locked','Check the journal for leads']
 }
 if(s.threat)return Math.abs(x)>3.62?['hide','Hide behind the pillar']:['run','Reach either wall to hide']
 if(s.dimension)return dist(0,-2.19)<2?['past','Inspect the clock']:['return','Return to the present']
 if(s.place===6&&dist(0,-2.875)<1.75&&has(s,6))return ['decide','Hold the moment']
 if(s.place===3&&dist(-3.08,1.75)<1.48)return ['rift','Visit the old platform']
 if(x>1.56&&Math.abs(z)<1.78&&s.place<5)return ['look',interests[s.place]]
 if(dist(npcX(s.time,s.place),-.85)<2.76)return ['talk','Talk to '+(s.place===5?'the stranger':chapters[s.place][2])]
 if(s.place===5&&has(s,5)&&dist(0,-2.91)<2)return ['gate','Open the gate']
 if(z>3.81)return ['map','Leave through the front door']
 return null
}
function interact(){
 if(mode!=='play'||panel.open)return
 const type=context()?.[0]
 if(type?.startsWith('door')){location(Number(type.slice(-1)));return}
 if(type==='locked'){show('journal');return}
 if(type==='run')toast('Move sideways to a pillar or freeze time.')
 if(type==='talk')talk()
 if(type==='map')show('map')
 if(type==='decide'){
   if(s.frozen){s.anchored=true;log(s,'You held the second still beside Meloni.')}
   show('final')
 }
 if(type==='gate')location(6)
 if(type==='hide'){
   s.pos=[-3.96,2.78];s.threat=0;monster=null;s.people[5].paranoia=39
   log(s,'You broke the line of sight. The stranger calmed down.');change(s,{fear:-16});toast('He’s quiet again. Tell him why you came.')
 }
 if(type==='rift'){mark();s.dimension=s.strain>43?2:1;s.pos=[0,2.58];change(s,{strain:6});sound('rewind');toast(s.dimension===2?'Corrupted platform · Approach the clock':'The platform, three years ago')}
 if(type==='past'){mark();find(s,11,'Platform clock');s.dimension=0;toast('11:17 · You kept a fragment of the past.')}
 if(type==='return'){s.dimension=0;s.pos=[0,2.58]}
 if(type==='look'){
   if(s.place===0){setMode('sit');showTable();return}
   mark()
   const i=s.place
   if(!has(s,i)){find(s,i,'Inspected');cinema([[null,'broadcast','coat','train','lab'][i]])}
   else if(i===3&&has(s,1)){find(s,7,'Taped bell and log');cinema(['verified'])}
   else if(i===4){find(s,8,'The register');toast(evidence[8][1])}
   else if(i===2&&!has(s,9)){find(s,9,'Scarf inside the coat');cinema(['echo'])}
   else cinema([i===1?'broadcast':'coat'])
 }
 save()
}
function showTable(){
 chat.hidden=false
 chat.innerHTML='<div class="table">'+heading('Alfred’s diner','Cherry pie')+'<p>Warm cherries, butter crust, two forks.</p>'+button('eat',s.food?'Eat pie':'Order & eat','diamond','primary')+button('echo','Touch the scarf')+button('stand','Stand up')+'</div>'
}
function paint(){
 if(mode!=='play')return
 const c=context(),i=s.place,title=i<0?'North Road':chapters[i][1]
 const content='<div class="objective"><small>'+ (s.dimension?'Memory echo':fmt(Math.max(1,i+1))+' / 07　'+title)+'</small><div>'+next(s)+'</div></div>'+
 '<div class="vitals"><button data-do="journal" aria-label="Emotional details">'+numbers()+'</button></div>'+
 '<div class="powers">'+(s.awake?button('rewind','R　Rewind','time')+button('freeze',s.frozen?'Frozen '+Math.ceil(s.frozen):s.cool?'Wait '+Math.ceil(s.cool):'F　Freeze','pause'):'')+button('help','H　Miso','story')+'</div>'+
 (c?'<button data-do="interact" class="interact"><kbd>E</kbd>'+c[1]+'</button>':'<div class="help">WASD  Move　 ·　 Drag  Look　 ·　 M  Map</div>')
 if(focus!==content){hud.innerHTML=content;focus=content}
}
function power(id){
 if(!s.awake||mode!=='play')return
 if(id==='rewind'){
   if(!history.length)return toast('No earlier decision in this checkpoint.')
   const r=rewind(history.pop(),s)
   restore({s:r,history});sound('rewind');hintTime=tick;narrate(...lines.rewind)
 }else{
   if(s.cool||s.frozen)return
   mark();s.frozen=6;s.cool=16;change(s,{strain:5});log(s,'Time frozen for six seconds. Strain +5.');sound('rewind')
 }
 save()
}
async function command(id){
 unlock(opt)
 if(id==='audio'){opt.sound=!opt.sound;write('settings',opt);unlock(opt);toolbar();if(opt.sound)sound();return}
 if(id==='fullscreen'){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('Fullscreen is unavailable.')}return}
 if(id==='close'){closePanel();return}
 if(id==='back'){const dest=previous;closePanel();show(dest);return}
 if(['new','resume','begin'].includes(id)||id.startsWith('chapter-')){ $('start').hidden=false;await castReady;$('start').hidden=true }
 if(id==='new'){if(saved)show('confirm');else begin();return}
 if(id==='begin'){begin();return}
 if(id==='resume'){restore(saved);return}
 if(id==='retry'){
    const point=book[s.place]||book[0]
    if(point)restore(point);else begin()
    return
 }
 if(id==='home'){save();menu();return}
 if(id.startsWith('chapter-')){restore(book[id.split('-')[1]]);return}
 if(id.startsWith('travel-')){location(Number(id.split('-')[1]));return}
 if(id==='street'){location(-1);return}
 if(id==='skip'){applying=false;shot();return}
 if(id==='hold'){
   applying=!applying
   if(applying)silence();else if(sceneId){elapsed=0;narrate(...lines[sceneId])}
   $('film').querySelector('[data-do="hold"]').innerHTML=icon(applying?'play':'pause')
   return
 }
 if(id==='interact'){interact();return}
 if(id==='leave'){leave();return}
 if(id==='mic'){
   const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
   const rec=new Speech()
   rec.lang='en-US';rec.onresult=e=>{if(mode==='talk'){$('question').value=e.results[0][0].transcript.slice(0,320);$('question').focus();reverse=true}}
   rec.onerror=()=>toast('Microphone unavailable. You can keep typing.')
   rec.start();toast('Listening… Review the words before sending.');return
 }
 if(id==='stand'){setMode('play');return}
 if(id==='eat'){
    mark();s.food=false;change(s,{energy:100,fear:-12,despair:-6});log(s,'Rested in the diner with cherry pie.');sound()
    chat.querySelector('.table').innerHTML='<p>Two forks, just like always. Energy restored.</p>'+button('stand','Stand up')+button('echo','Touch the scarf')
    save();return
 }
 if(id==='echo'){mark();find(s,9,'The blue scarf');cinema(['echo']);return}
 if(id==='rewind'||id==='freeze'){power(id);return}
 if(id==='help'){advise(true);return}
 if(['take','chase','seal'].includes(id)){
   closePanel();s.ending=ending(s,id);log(s,'At the gate · '+({take:'Reached for Meloni',seal:'Trusted Meloni to close it',chase:'Followed the signal'})[id])
   save();cinema(['end'+s.ending,...(s.ending>=2?['loss']:[])]);return
 }
 if(id.endsWith('Key')){
   const op=id.slice(0,-3),key=$('secret').value.trim()
   if(op==='save'&&!key){$('status').textContent='Paste the new key first.';return}
   $('status').textContent='Checking connection…'
   const result=await api({op,key:op==='remove'?'':key})
   if(page==='gemini'){
     if(!result.error)$('secret').value=''
     if(op==='test'&&!result.error)$('status').textContent='Connection verified · '+result.model
     else updateConnection(result)
   }
   return
 }
 show(id)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]')
 if(b&&!b.disabled)command(b.dataset.do)
})
panel.onchange=e=>{
 const el=e.target
 if(!Object.hasOwn(opt,el.id))return
 opt[el.id]=el.type==='checkbox'?el.checked:Number(el.value)
 if(el.id==='quality')resize(opt.quality)
 write('settings',opt);unlock(opt);toolbar()
}
panel.oncancel=e=>{e.preventDefault();if(page!=='result')closePanel()}
window.addEventListener('keydown',e=>{
 if(panel.open)return
 if(e.key==='Escape'){
   if(mode==='play')show('pause')
   else if(mode==='talk')leave()
   else if(mode==='sit')setMode('play')
   else if(mode==='film')command('skip')
   return
 }
 if(mode==='film'&&e.code==='Space'&&!e.repeat){e.preventDefault();command('skip');return}
 if(mode!=='play')return
 const key=e.key.toLowerCase()
 keys[key]=true
 if(e.repeat)return
 const cmd={e:'interact',m:'map',j:'journal',f:'freeze',r:'rewind',h:'help'}[key]
 if(cmd){e.preventDefault();command(cmd)}
})
window.addEventListener('keyup',e=>delete keys[e.key.toLowerCase()])
window.addEventListener('blur',()=>{keys={};dir=[0,0];drag=null})
const canvas=$('world')
canvas.onpointerdown=e=>{
 if(mode!=='play'||panel.open)return
 canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,e.pointerType==='touch'&&e.clientX<innerWidth*.5]
}
canvas.onpointermove=e=>{
 if(!drag||mode!=='play'||panel.open)return
 if(drag[2])dir=[clamp((e.clientX-drag[0])/60,-1,1),clamp((e.clientY-drag[1])/60,-1,1)]
 else{s.yaw-=(e.clientX-drag[0])*.005;angle=clamp(angle+(e.clientY-drag[1])*.008,-.83,1.89);drag=[e.clientX,e.clientY,false]}
}
canvas.onlostpointercapture=()=>{drag=null;dir=[0,0]}
function legal(x,z){
 if(s.place===-1)return walkable(x,z)
 if(Math.abs(x)>4.82||z>4.87||z< -3.96)return false
 if(Math.hypot(x-npcX(s.time,s.place),z+.85)<.52)return false
 if(s.place===0)return Math.abs(x)<2.43&&z> -2.23
 if(s.place<5)return !(Math.abs(x)>2.023&&Math.abs(z+.1)<1.01)
 return true
}
function play(dt){
 const a=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft))+dir[0]
 const b=Number(!!(keys.s||keys.arrowdown))-Number(!!(keys.w||keys.arrowup))+dir[1]
 const len=Math.hypot(a,b),sprint=len&&keys.shift&&s.energy>3
 motion=len?sprint?1:.69:0
 const target=len?Math.atan2(-a,-b):0
 headingAngle+=Math.atan2(Math.sin(target-headingAngle),Math.cos(target-headingAngle))*Math.min(1,dt*13)
 const speed=(sprint?4.5:2.49)*dt/Math.max(1,len)
 const dx=(a*Math.cos(s.yaw)+b*Math.sin(s.yaw))*speed,dz=(b*Math.cos(s.yaw)-a*Math.sin(s.yaw))*speed
 const pos=s.pos
 if(legal(pos[0]+dx,pos[1]))pos[0]+=dx
 if(legal(pos[0],pos[1]+dz))pos[1]+=dz
 s.energy=clamp(s.energy+(sprint?-14:len?0:3)*dt)
 s.cool=Math.max(0,s.cool-dt);s.frozen=Math.max(0,s.frozen-dt)
 if(!s.frozen){
   s.time+=dt
   if(s.threat&&monster){
     const d=Math.max(.001,Math.hypot(pos[0]-monster[0],pos[1]-monster[1]))
     monster[0]+=(pos[0]-monster[0])/d*dt*.91;monster[1]+=(pos[1]-monster[1])/d*dt*.91
     if(d<.52){
        change(s,{fear:23,despair:21});s.threat=0;monster=null;s.people[5].paranoia=46
        s.pos=[0,3.31];if(s.ending!==null)cinema(['end4','rest']);else advise(true)
     }
   }
 }
 if(s.fear>=68&&tick-hintTime>35)advise(false)
 $('grade').className=s.frozen?'frozen':s.threat&&!opt.reduce?'danger':'play'
 paint()
}
let lastSave=0,headingAngle=0
function loop(ms){
 const delta=(ms-last)/1000,dt=Math.min(delta,.085);last=ms
 if(document.hidden){requestAnimationFrame(loop);return}
 if(!panel.open&&!applying){
   tick+=dt
   if(mode==='play'){
     play(dt)
     if(tick-lastSave>9){save();lastSave=tick}
   }
   if(mode==='film'){
     elapsed+=Math.min(delta,.25)
     if(elapsed>duration&&(!amplitude()||elapsed>duration+3))shot()
   }
   if(mode==='play'&&who&&tick-hintTime>11&&!amplitude()){$('caption').hidden=true;who=''}
   ambience(s,motion,opt)
   draw(tick,{mode,s,who,walk:motion,heading:mode==='play'?headingAngle:0,sceneId,progress:Math.min(1,elapsed/duration||0),reverse,action,monster,pitch:angle,mouth:amplitude(),reduce:opt.reduce,mascot:opt.mascot})
   $('start').hidden=true
 }
 requestAnimationFrame(loop)
}
window.addEventListener('pagehide',save)
await ready
resize(opt.quality);menu()
const castReady=preload()
castReady.catch(()=>toast('A cast file could not be loaded. Reload to retry.'))
requestAnimationFrame(loop)
