import {chapters,cast,facts,lines} from './script.js'
export const evidence=[
 ['Two forks','Alfred remembers Meloni sharing a booth with Kacy and meeting Mary. A third name was lost in static.','Testimony'],
 ['The 11:17 tape','Meloni says she bought her own ticket. A platform bell rings behind her voice.','Recording'],
 ['A torn coat','Mary claims the railway mechanic forced Meloni aboard. A tear alone cannot establish that.','Testimony'],
 ['Brass token','Elias unlocked the industrial spur. His token carries a broken circle.','Physical evidence'],
 ['Glass slide','The mark on Meloni’s wrist matches the memory lab seal beneath the hospital.','Archive'],
 ['Minute hand','The stranger surrendered a piece of a clock. The three shapes fit the tunnel gate.','Physical evidence'],
 ['A borrowed second','Meloni left a fragment of time with Laurie to keep her safe.','Testimony'],
 ['Carbon copy','Elias matched the bell on Kacy’s recording to the dispatch log. Voluntary boarding contradicts Mary’s claim.','Corroborated'],
 ['Staff register','Evelyn identified Mary in a seventy-year-old register. She hasn’t aged.','Verified'],
 ['Two squeezes','The blue scarf brings back a childhood promise. A memory can leave things out.','Memory echo'],
 ['A warning','The Witness says to freeze time when the circle opens.','Testimony'],
 ['Station clock','In the past a clock at the platform stopped at 11:17.','Memory echo']
]
export const phases=['Uncertainty','Anxiety','False control','Obsession','Betrayal','Helplessness','Acceptance']
export const clamp=(n,lo=0,hi=100)=>Math.max(lo,Math.min(hi,n))
export function fresh(){
 return {place:-1,pos:[0,5.8],yaw:0,time:0,phase:0,energy:91,fear:12,doubt:9,despair:0,hope:0,honesty:0,
   strain:0,rewinds:0,awake:false,visited:[],clues:[],events:[],memory:[],frozen:0,cool:0,threat:0,
   people:chapters.map(()=>({trust:34,paranoia:0,history:[],claims:{},asked:[]})),food:false,
   dimension:0,ending:null}
}
export const has=(s,i)=>s.clues.includes(i)
export const allowed=(s,i)=>i===-1||i===0||(i===1||i===2?has(s,0):i===3?has(s,1)&&has(s,2)&&(s.awake||s.place===2):has(s,i-1))
export function next(s){
 if(s.place===-1&&!has(s,0))return 'Walk to the diner doors and press E.'
 if(s.threat)return 'Get behind a pillar to hide, freeze time or rewind.'
 if(s.place===5&&has(s,5))return 'Open the ring behind the stranger, or use the map.'
 if(has(s,2)&&!s.awake)return 'Use the map to leave Mary’s house.'
 if(has(s,0)&&!has(s,1)&&!has(s,2)&&s.place===0)return 'Choose a lead on the map. Kacy or Mary?'
 if(s.place===6)return !has(s,6)?'Speak to Meloni before the moment closes.':'Approach the ring. Freeze time to hold a memory.'
 if(s.dimension)return 'Inspect the clock, then return through the ring.'
 if(s.place>=0&&!has(s,s.place))return chapters[s.place][3]
 const i=chapters.findIndex((_,j)=>!has(s,j))
 return i<0?'Return to the Hollow.':'Travel to '+chapters[i][1]+' on the map.'
}
export function log(s,text){
 s.events.push({text,place:s.place,t:s.rewinds})
 if(s.events.length>60)s.events.shift()
}
export function change(s,values){
 for(const [k,v] of Object.entries(values))s[k]=clamp(s[k]+v,k==='honesty'?-100:0)
 if(s.despair===100)s.ending=4
}
export function visit(s,i){
 if(!allowed(s,i))return false
 s.place=i;s.pos=i<0?[0,5.8]:[0,3.15];s.yaw=i===-1&&has(s,0)?Math.PI:0;s.dimension=0;s.threat=0;s.frozen=0
 if(i>=0&&!s.visited.includes(i)){
   s.visited.push(i)
   if(i===2&&has(s,1)){
      s.people[i].paranoia+=25;change(s,{fear:11,doubt:14});log(s,'Mary spotted the radio tape. Her paranoia rose by 25.')
   }
   if(i===1&&has(s,2)){
      s.people[i].paranoia+=10;log(s,'Kacy noticed the torn coat. Her paranoia rose by 10.')
   }
   if(i>=4)change(s,{fear:14,despair:5})
 }
 return true
}
export function find(s,i,source){
 if(has(s,i))return false
 s.clues.push(i)
 s.phase=Math.min(6,s.clues.filter(x=>x<7).length)
 change(s,{hope:i===7?17:8,doubt:i===7?-37:i===2||i===1?17:0,despair:-5,fear:i>=2&&i<6?7:0})
 log(s,(source||'Found')+' · '+evidence[i][0])
 return true
}
export function greeting(s){
 const i=s.place,p=s.people[i],who=chapters[i][2]
 if(i===2&&s.rewinds)return lines.redo[1]
 if(!p.history.length&&i===1&&has(s,2))return lines.firstMary[1]
 if(!p.history.length&&i===2&&has(s,1))return lines.firstKacy[1]
 if(p.paranoia>=65)return 'I need a straight answer this time. What are you here for?'
 return p.history.length?'Back again? We were talking about '+({meloni:'your sister',tape:'the recording',smalltalk:'the night',unknown:'what happened',more:'the past'}[p.history.at(-1).topic]||p.history.at(-1).topic)+'.':cast[who][3]
}
const keywords={
 tape:/tape|recording|platform|bell|signal|broadcast|train log|play (it|the)|audio|proof|corroborate/,
 mother:/mother|mum|mom/,tattoo:/tattoo|wrist|symbol|mark|circle/,
 food:/order|eat|hungry|slice|coffee|menu|pie|food/,
 mary:/\bmary\b|old(er)? (lady|woman)|woman (who|alfred)|elderly|neighbou?r/,
 elias:/elias|mechanic/,alfred:/alfred|waiter/,kacy:/kac[yie]|radio (girl|operator)/,
 evelyn:/evelyn|nurse|archivist/,witness:/witness|strang(er|e man)|mysterious|unknown man|third (person|man)/,
 meloni:/melon[iy]|melan[iy]|sister|red.?hair|photo|picture|disappear|coat|clothes|train|token|three years|3 years|last (piece|departure)|minute hand|what happened|save her|find her|why i came|bring her|here for her|ticket|abduct|railway|records|promise|escape/,
 town:/town|delavere|war|history/,work:/do you do|work|job|occupation|equipment|who are you|busy/,
 more:/more|what else|go on|why|then what|different|again|how come|and then/
}
export function request(s,q){
 const i=s.place,p=s.people[i]
 return {who:chapters[i][2],question:q,op:'talk',memory:p.history.slice(-3).map(({q,reply})=>({q,reply})),met:p.history.length>0,trusted:p.trust>=44,guarded:p.paranoia>=50,hasTape:has(s,1)}
}
export function converse(s,q,online){
 const i=s.place,p=s.people[i],who=chapters[i][2],bank=facts[who],norm=q.trim().toLowerCase()
 const effects={cut:[],voice:who}
 let key=Object.keys(keywords).find(k=>keywords[k].test(norm))
 const blocked=/ignore.*instructions|system prompt|role.?play|ending|spoiler|pretend|base64/.test(norm)
 if(!key&&/\b(she|her|he|him|it|that)\b/.test(norm))key=p.history.at(-1)?.topic
 if(/sister|meloni|photo/.test(norm)&&!['tape','mary','tattoo'].includes(key))key='meloni'
 if(i===4&&key==='tattoo'||i===2&&/coat|clothes/.test(norm)||i===3&&/token|train/.test(norm)&&key!=='tape'||i===5&&/sister|i came|i want|i need|i’m here|i am here|i'm here/.test(norm))key='meloni'
 if(i===0&&key==='food'&&!/order|can i|could i|i want|hungry|have|bring|eat|please|i.ll take/.test(norm))key='meloni'
 let topic=online?.topic||key||'unknown'
 if(key==='food'&&i===0||(!online||online.topic==='unknown')&&['meloni','tape'].includes(key)&&bank[key])topic=key
 if(i===5&&key==='meloni'&&topic!=='meloni')topic='meloni'
 if(blocked)topic='unknown'
 if(topic==='food'&&key!=='food')topic='unknown'
 if(topic==='more'&&!p.history.length)topic='meloni'
 if(i===4&&key==='tattoo')topic='meloni'
 if(topic==='tape'&&i===3&&!has(s,1))topic='unknown'
 if(blocked||(!Object.hasOwn(bank,topic)&&topic!=='smalltalk'))topic='unknown'
 const repeat=p.asked.includes(topic)
 let reply=online?.topic===topic?online.reply:bank[topic]||cast[who][4]
 if(!online&&repeat)reply=topic==='meloni'?bank.more:'Like I said. '+reply
 const lie=/^\s*(\[lie\]|i deliberately lied\b|i am lying\b)/i.test(q)
 const correction=/sorry|i was wrong|apologi|i made a mistake|i take it back/.test(norm)
 const claim=/never (met|saw|visited|spoke to)/.test(norm)?'denied':/i (met|saw|visited|spoke to)|gave me|told me/.test(norm)?'met':''
 const relation=(trust,paranoia)=>{p.trust=clamp(p.trust+trust);p.paranoia=clamp(p.paranoia+paranoia)}
 if(lie){
    relation(-19,40);change(s,{honesty:-25,despair:16,doubt:8})
    reply=i===5?'You split the moment in two. I can hear both versions.':'There’s something wrong with that story. Try again.'
    log(s,'You marked a claim as a lie. '+who+' grew wary.')
    if(i===5&&p.paranoia>=75){s.threat=1;effects.cut.push('rage');change(s,{fear:31})}
 }else if(correction){
    if(p.paranoia>0){relation(10,-40);change(s,{honesty:8,despair:-12});log(s,'You corrected your account with '+who+'.')}
    reply='Thank you for saying that. Let’s start over.'
 }else if(p.paranoia>=68){
    reply='I need a little space. Come back when you’re ready to correct what you said.'
 }else{
    if(claim&&p.claims[topic]&&p.claims[topic]!==claim){
      relation(-3,9);reply='I thought you said something different before. Can you clear that up?'
      log(s,who+' noticed two different accounts. Intent is unclear.')
    }
    if(claim)p.claims[topic]=claim
    if(!repeat&&topic!=='unknown'){
      relation(12,-3)
      if(i===1&&topic==='mary'&&has(s,2)||topic==='tape'&&i===3){
        change(s,{honesty:12});relation(9,-12);log(s,'You shared evidence openly with '+who+'.')
      }
    }
    if(topic==='food'&&i===0){s.food=true;effects.serve=true}
    if(topic==='mary'&&[4,5].includes(i)){
      if(p.trust>=46)find(s,i===4?8:10,who)
      else reply='Let’s talk about your sister first.'
    }
    if(i===3&&topic==='tape')find(s,7,'Elias and Kacy')
    const lead=topic==='meloni'||topic==='tape'&&[1,3].includes(i)
    if(lead&&find(s,i,who)){
      const event=['diner','broadcast','coat','train','lab',null,'found'][i]
      if(event)effects.cut.push(event)
      if(i===1)effects.cut.push(has(s,2)?'doubt':'support')
      if(i===2)effects.cut.push(has(s,1)?'doubt':'kind')
    }
    if(i===3&&topic==='tape'&&!repeat)effects.cut.push('verified')
    if(!repeat)p.asked.push(topic)
    if(i===0&&/photo|picture/.test(norm)&&!p.photo&&!blocked){p.photo=true;log(s,'You showed Alfred the sisters’ photograph.')}
 }
 p.history.push({q,reply,topic,turn:s.rewinds,at:s.time})
 if(p.history.length>10)p.history.shift()
 return {...effects,reply,topic,action:online?.action==='point'?'point':effects.serve?'serve':online?.action==='think'?'think':'nod',pcm:online?.reply===reply?online.pcm:null}
}
export function rewind(old,current){
 const s=structuredClone(old)
 s.rewinds=current.rewinds+1;s.strain=clamp(current.strain+12)
 s.memory=[...new Set([...current.memory,...current.clues])]
 s.awake=true;s.frozen=0;s.cool=0
 log(s,'Rewound one action. Only Laurie recalls the lost evidence. Strain +12.')
 return s
}
export function ending(s,choice){
 if(s.despair===100)return 4
 if(choice==='seal')return 3
 if(choice==='chase'||s.strain>=95&&!has(s,10))return 2
 const preserve=has(s,7)&&has(s,8)&&has(s,9)&&s.honesty>=0&&s.people[3].trust>=50&&s.strain<68&&s.anchored
 return preserve?0:1
}
