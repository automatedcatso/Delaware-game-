import {T,PI,group,light,box,oval,bake,cyl,glow} from './shape.js'
import {outside} from './town.js'
import {person,spirit} from './cast.js'
import {room} from './rooms.js'
export const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,powerPreference:'high-performance'})
const scene=new T.Scene(),cam=new T.PerspectiveCamera(44,1,.037,140)
scene.background=new T.Color('#193c4b')
scene.fog=new T.FogExp2('#224856',.037)
const sky=new T.HemisphereLight('#b0dfff','#5f3435',1.04)
scene.add(sky)
const moon=new T.DirectionalLight('#99e7ff',1.94)
moon.position.set(-4,8,-9);scene.add(moon)
const town=outside(scene),player=person(scene,'Laurie'),miso=spirit(scene)
const key=light(scene,'#ffaf60',-1,3,4,14,6)
const fx=light(scene,'#75dcff',1,1,6,1.04,1.93)
const rooms=[]
const dropped=group(scene)
cyl(dropped,'#d0a46c',0,0,0,.165,.064).rotation.x=PI/2
cyl(dropped,'!#ffebb7',0,0,.034,.146,.01).rotation.x=PI/2
box(dropped,'#301720',0,.048,.048,.013,.112,.01)
box(dropped,'#301720',.045,0,.048,.09,.01,.01)
bake(dropped)
const pie=group(scene)
cyl(pie,'#ffe2ad',0,0,0,.195,.03)
cyl(pie,'#c2692c',0,.059,0,.149,.087,.14,9)
oval(pie,'#e34230',0,.117,0,.039)
bake(pie)
const eyes=group(scene)
for(const s of [-1,1]){
 oval(eyes,'!#ff5544',s*.069,0,.184,.031,.016,.015)
 glow(eyes,'#ff4e34',s*.069,0,.219,.33,.26,.93)
}
let frames=0,quality=1
export function resize(level=quality){
 quality=level;cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(devicePixelRatio,[.7,1,1.55][level],Math.sqrt([850000,1900000,3900000][level]/innerWidth/innerHeight)))
 renderer.setSize(innerWidth,innerHeight,false);town.street.userData.refresh=true
}
resize();addEventListener('resize',()=>resize())
function shot(x,y,z,a,b,c,fov=44){
 cam.position.set(x,y,z);cam.lookAt(a,b,c)
 if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
}
export function npcX(t,i=0){
 const speeds=[.36,.43,.267,.305,.28,.54,.113]
 const r=Math.sin(t*(speeds[i]||.34)+i*1.21)
 return Math.max(-1,Math.min(1,r*1.57))*[1.15,1.21,1.16,1.36,1.32,.52,.12,0][i]
}
export function draw(t,state={}){
 const {s,mode='menu',sceneId:cut,progress=0,who,mouth=0,reverse=false,action='',walk=0,pitch=0,monster,reduce=false}=state
 const menu=mode==='menu',memory=['sisters','home','gone','radio'].includes(cut)
 const place=menu||['arrival','reverse','awake'].includes(cut)?-1:memory?7:(s.dimension?5:s.place)
 const street=place===-1,deep=place===5||place===6,chat=mode==='talk'
 const stage=street?null:(rooms[place]??=room(scene,place))
 for(const r of rooms)if(r)r.root.visible=r===stage
 town.root.visible=street
 const slow=reduce?0:Math.sin(t*.25),sim=menu?t:s.time
 const xs=street||chat||cut?0:npcX(sim,place)
 const freeze=!menu&&s.frozen>0
 scene.fog.color.set(street?'#224856':deep?(place===5?'#421e29':'#34304f'):'#402c30')
 scene.fog.density=street?.037:deep?.087:.033
 scene.background.copy(scene.fog.color)
 const p=player.root
 let [x,z]=menu?[-3.86,7.19]:s.pos
 let yaw=menu?0:s.yaw
 const sit=mode==='sit'
 if(chat||memory){x=0;z=.46}
 if(sit){x=3.52;z=.827}
 let y=street&&z<0?.149:0
 if(cut==='reverse'||cut==='awake'){x=1.2;z=4.8}
 p.position.set(x,y,z);p.rotation.y=menu?PI-.32:chat||memory||sit?PI:PI+yaw+(state.heading||0)
 p.scale.setScalar(memory&&cut==='sisters'?.838:1)
 player.animate(t,walk,who==='Laurie'?mouth:0,sit)
 p.visible=cut!=='gone'
 sky.intensity=street?.94:deep?.69:.87
 moon.intensity=street?1.84:deep?1.54:.74
 key.color.set(freeze?'#73e7ff':street?'#ffb567':chat&&[2,5].includes(place)?'#9dd6da':'#ffd7ab')
 key.intensity=street?14:chat?2.74:6.2
 key.position.set(x-1.38,2.89,z+.4)
 const m=miso.root
 m.visible=state.mascot!==false&&(menu||s.awake||cut==='echo'||cut==='awake')&&!chat&&!memory&&!['reverse','betrayed'].includes(cut)
 m.position.set(x+.74*Math.cos(yaw),1.16+.077*Math.sin(t*2.71),z+.14-.74*Math.sin(yaw))
 m.rotation.y=yaw-.42+.17*Math.sin(t)
 miso.move(t,!menu&&s.fear>63,cut==='verified')
 fx.position.copy(m.position);fx.intensity=m.visible?.94:0
 eyes.visible=false
 dropped.visible=cut==='reverse'
 pie.visible=place===0&&!chat&&(sit||s.food)
 if(pie.visible)pie.position.set(s.food?3.82:3.56,.827,.131)
 if(street){
   if(rooms[2]?.npc.root.parent===scene)rooms[2].root.add(rooms[2].npc.root)
   town.rain.material.uniforms.time.value=cut==='reverse'?-t:sim
   town.rain.position.set(x,0,z)
   town.district.visible=!menu&&!cut
   if(town.district.visible)town.life(sim,p.position)
   town.street.userData.refresh ||= frames++%[10,4,2][quality]===0
   if(menu){
     m.position.set(-2.82,1.13+.078*Math.sin(t*2),7.21)
     m.rotation.y=-.99+.17*Math.sin(t);fx.position.copy(m.position)
     key.position.set(-3.64,2.39,5.99)
     const narrow=cam.aspect<1.46
     shot(-6.42+slow*.08,1.42,12,narrow?-1.13:-3.21,2.32+.04*slow,0,cam.aspect<1?60:42)
   }else if(cut==='arrival'){
     shot(-5.6+progress*4.4,1.46+progress*.45,10.83,2,2.42-progress*.52,-1,46)
   }else if(cut==='reverse'||cut==='awake'){
     dropped.position.set(x+.65,.18+progress*1.19,z+.3)
     dropped.rotation.y=-.17+progress*.27
     dropped.rotation.z=.36*(progress-1)
     p.rotation.y=PI-.73
     m.position.set(x+.954,1.29+.06*Math.sin(t*2.5),z+.22)
     m.rotation.y=-.46+.135*Math.sin(t*1.5)
     fx.position.copy(m.position);fx.position.z+=.57;fx.intensity=.28
     key.position.set(x-.72,2.32,z+1.27);key.intensity=5.8
     const push=cut==='awake'?1.14+progress*.36:progress*.64
     shot(x+.17+push*.31,1.36,z+3.06-push,x+.56+push*.11,cut==='awake'?1.35:.731+progress*.55,z,42)
   }else key.position.set(x+.78,2.41,z-1.81)
 }else{
   const {npc,ring,guests,lamp,particles}=stage
   if(particles)particles.rotation.y=sim*.028
   for(let j=0;j<guests.length;j++)guests[j].animate(sim+j,0,0,true)
   if(ring)ring.rotation.z=sim*.18
   lamp.intensity=freeze?14:deep&&!reduce?18+5*Math.sin(sim*4.6):23
   lamp.color.set(freeze?'#5bebff':s.dimension===1?'#da762c':place===5?'#fa3931':place===6?'#b759ef':'#ffaf5b')
   const pursuit=!!s.threat&&monster&&place===5
   const morph=cut==='rage'||cut==='betrayed'?progress:pursuit?1:0
   const actor=cut==='betrayed'||cut==='again'?(rooms[2]??=room(scene,2)).npc:npc
   if(actor!==npc){rooms[2].root.visible=false;scene.add(actor.root);npc.root.visible=false}
   else{
     if(rooms[2]?.npc.root.parent===scene)rooms[2].root.add(rooms[2].npc.root)
     npc.root.visible=true
   }
   const a=actor.root
   a.position.set(pursuit?monster[0]:xs,0,pursuit?monster[1]:-.85)
   const stride=(npcX(sim+.12,place)-npcX(sim,place))/.12
   const near=Math.hypot(x-a.position.x,z-a.position.z)<2.84
   const working=!cut&&!chat&&!pursuit&&!near&&place<5
   a.rotation.y=chat||cut?0:working?(Math.abs(stride)>.1?Math.sign(stride)*1.32:[2.84,1.43,1.18,1.69,2.72][place]*Math.sign(xs)):Math.atan2(x-a.position.x,z-a.position.z)
   if(cut==='portal')p.visible=false
   a.visible=!s.dimension&&!['home','gone','radio','end2','end4'].includes(cut)
   actor.animate(chat||cut?t:sim,chat||cut?0:pursuit?.78:Math.abs(stride)*.5,who===actor.name?mouth:0,false,chat?action:working&&Math.abs(stride)<.1?['serve','point','think','serve','point'][place]:'',morph)
   if(morph>.3){actor.head.add(eyes);eyes.visible=true}
   if(chat){
     const bob=reduce?0:.012*Math.sin(t*1.07)
     const h=actor.size*1.57
     const fov=cam.aspect<1?40:28
     if(reverse){
       key.position.set(-.632,2.08,-.539)
       shot(.56+bob,1.615,-1.508,-.346,1.418,.46,fov)
     }else{
       key.position.set(.642,2.184,.074)
       shot(.574+bob,h+.027,1.094,-.34,h-.113,-.85,fov)
     }
   }else if(memory){
     key.position.set(-1.268,2.44,1.02)
     a.position.set(.128,0,-.669);p.rotation.y=2.46
     if(cut==='radio')shot(2.73+progress*.81,1.69,1.975,3.24,1.528,-.16,34)
     else if(cut==='gone')shot(.61-progress*.688,1.984,-.553-progress*.31,-.7,.966,-3.466,48)
     else if(cut==='sisters')shot(1.852,1.387,1.59-progress*.84,0,1.332,-.209,35)
     else shot(-1.708+progress*.816,1.582,-2.026,0,1.312,.461,35)
   }else if(cut==='coat'||cut==='train'||cut==='lab'||cut==='broadcast'){
     shot(1.67+progress*.64,1.773,1.931-progress*.277,2.686,1.32,0,41)
   }else if(cut==='portal'){
     shot(1.886-progress*1.36,2.161,3.345-progress*2.291,0,1.266,-1.18,53)
   }else if(cut==='rage'||cut==='betrayed'||cut==='again'){
     shot(-.764,1.552,1.793-progress*.5,xs,1.39+morph*.64,-.82,42)
   }else if(cut?.startsWith('end')){
     p.position.set(-.4,0,.71);p.rotation.y=2.58;a.position.x=.286
     shot(2.48+progress,1.652+progress,-.571,.026,1.202,-.02,cut==='end3'?54:38)
   }else if(cut&&who!=='Miso'){
     shot(.945+progress*.36,1.745,1.631,xs,1.465,-.851,34)
   }else if(sit)shot(1.611,1.472,-.64,3.52,.958,.423,45)
 }
 if(!menu&&!chat&&!sit&&!cut){
    const dx=Math.sin(yaw),dz=Math.cos(yaw)
    const distance=street?Math.min(3.71,dz<0?(-1.65-z)/dz:dz>0?(40-z)/dz:99):Math.min(3.44,...[[x,dx,5.45],[z,dz,5.74]].map(([pos,dir,limit])=>Math.abs(dir)<.001?99:(Math.sign(dir)*limit-pos)/dir))
    const d=Math.max(.84,distance)
    shot(x+dx*d,2.02+pitch+.38*(1-d/3.71)+y,z+dz*d,x-dx*.97,1.014+y,z-dz*.97,cam.aspect<1?63:48)
 }
 if(!menu&&cut&&who==='Miso'&&!['awake'].includes(cut)){
   m.visible=state.mascot!==false
   shot(x+1.162,1.454,z+1.3,x+.49,1.27,z,42)
 }
 if(!menu&&s.dimension===1){scene.fog.color.set('#b87955');moon.color.set('#ffbb7d');sky.intensity=1.58}
 else moon.color.set('#99e7ff')
 if(!menu&&s.dimension===2)scene.fog.color.set('#882439')
 if(!menu&&mode==='play'&&walk&&!reduce)cam.position.y+=.026*Math.sin(t*11)
 renderer.render(scene,cam)
}
