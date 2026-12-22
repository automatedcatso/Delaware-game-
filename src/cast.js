import {T,PI,group,box,oval,cyl,cord,loft,bake,glow,shadow} from './shape.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'

const gold='#c4964b',black='#14111b',leather='#512f23'
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const templates=new Map()
const heights={Laurie:1.66,Alfred:1.82,Mary:1.63,Evelyn:1.67,Witness:1.93,Kacy:1.68,Meloni:1.71,Elias:1.84,Lou:1.32,Sister:1.49,Mother:1.7,Father:1.82,Cal:1.81,Stranger:1.84}
export function prepare(name){
 if(!templates.has(name))templates.set(name,loader.loadAsync('/cast/'+name+'.glb').then(asset=>{
    const bones={}
    asset.scene.updateMatrixWorld(true)
    asset.scene.traverse(m=>{
      if(m.isBone)bones[m.name]=m
      if(!m.isMesh)return
      m.frustumCulled=false
      m.castShadow=true;m.receiveShadow=true
      const mat=m.material
      if(mat.name==='Hair'){
        mat.alphaTest=.28;mat.depthWrite=true;mat.transparent=false;mat.roughness=.76
        if(['Sister','Meloni'].includes(name))mat.color.setRGB(3.25,.54,.21)
        if(name==='Mary')mat.color.setRGB(3.35,3.22,3.28)
      }
      if(mat.name==='Outfit'&&['Laurie','Lou'].includes(name)){
        mat.color.setRGB(2.35,1.02,.36)
        mat.roughness=.89
      }
      if(mat.name==='Outfit'&&name==='Alfred')mat.color.setRGB(1.18,1.42,1.6)
      if(mat.name==='Skin'){
        mat.roughness=.68
        if(['Mary','Witness','Elias','Alfred'].includes(name))mat.color.multiply(new T.Color('#dee2df'))
      }
    })
    const height=bones.HeadTop_End.getWorldPosition(new T.Vector3()).y
    return {...asset,height}
 }))
 return templates.get(name)
}
export const ready=prepare('Laurie')
export const preload=()=>Promise.all(Object.keys(heights).map(prepare))
function pack(bone){
 const bag=group(bone,0,.004,-.144)
 bag.rotation.x=.068
 box(bag,'#52291e',0,0,0,.319,.371,.144,.049)
 box(bag,'#783b23',0,.081,-.059,.331,.146,.084,.031)
 box(bag,'#6c3521',0,-.084,-.079,.247,.108,.041,.017)
 for(const s of [-1,1]){
    box(bag,leather,.09*s,.023,-.106,.033,.235,.018,.006)
    box(bag,gold,.09*s,.038,-.117,.039,.037,.009,.004)
    box(bag,leather,.09*s,.038,-.123,.027,.023,.005)
    cord(bag,leather,[[s*.122,.029,-.013],[s*.129,.212,.078],[s*.125,.194,.203],[s*.139,.083,.259],[s*.162,-.061,.226],[s*.142,-.118,.065]],.015)
 }
 const pin=cyl(bag,gold,0,.082,-.11,.024,.009);pin.rotation.x=PI/2
 bake(bag)
}
const axis=new T.Vector3(1,0,0)
export function person(parent,name){
 const root=group(parent),size=heights[name]/1.76
 root.name=name
 const head=group(root,0,heights[name]-.129,.009)
 shadow(root,0,.019,0,1.17,.86)
 let rig,mixer,actions={},bones={},last,base={},pose=0,amount=0,collapse=false
 const loaded=prepare(name).then(({scene,animations,height})=>{
   rig=clone(scene);root.add(rig);rig.scale.setScalar(heights[name]/height)
   rig.traverse(b=>{if(b.isBone){bones[b.name]=b;base[b.name]=b.quaternion.clone()}})
   if(name==='Laurie')pack(bones.Spine2)
   mixer=new T.AnimationMixer(rig)
   for(const clip of animations){
     const action=mixer.clipAction(clip)
     action.setEffectiveWeight(0).play()
     if(clip.name==='death_forward'){action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true}
     actions[clip.name]=action
   }
   actions.idle.setEffectiveWeight(1)
   mixer.update(0)
 })
 function animate(t,gait=0,speak=0,sit=false,gesture='',morph=0){
    if(!mixer)return
    const first=last==null,delta=first?.001:Math.max(0,Math.min(t-last,.085));last=t
    const k=1-Math.exp(-delta*12)
    const id=gesture==='fall'?'death_forward':gesture==='kneel'?'crouch':sit?'sit_passenger':gait>.86?'run':gait>.08?'walk':'idle'
    for(const key in bones)bones[key].quaternion.copy(base[key])
    if(id==='death_forward'&&!collapse)actions[id].reset().play()
    collapse=id==='death_forward'
    for(const [key,a] of Object.entries(actions)){
      const w=key===id?1:0
      a.setEffectiveWeight(first||sit||collapse?w:T.MathUtils.lerp(a.weight,w,k))
      a.timeScale=key==='walk'?Math.min(1.66,Math.max(.69,gait*2.14)):key==='run'?1.03:1
    }
    mixer.update(delta)
    // Preserve the evaluated pose for tracks that stay constant between keyframes.
    for(const key in bones)base[key].copy(bones[key].quaternion)
    const strange=name==='Witness'||name==='Mary'
    const eyeTime=strange?Math.floor(t*1.45)*.69:t
    const beat=Math.sin(t*1.18)
    const nod=.021*beat+speak*.062+.011*Math.sin(t*4.2)
    bones.Head.rotateY((strange?.092:.047)*Math.sin(t*.84))
    bones.Head.rotateX(nod+(gesture==='think'?.078:0))
    bones.Head.rotateZ((strange?.075:.026)*Math.sin(t*.68)+morph*.61)
    for(const b of [bones.LeftEye,bones.RightEye])b.rotateY(.043*Math.sin(eyeTime*2.19))
    const jaw=bones.Jaw
    if(jaw)jaw.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(axis,speak*.166+.008+morph*.32))
    amount=T.MathUtils.lerp(amount,gesture==='serve'||gesture==='point'||gesture==='reach'?1:0,k)
    pose=T.MathUtils.lerp(pose,speak>.02?1:0,k)
    bones.RightForeArm.rotateX(-amount*.81-pose*(.28+.16*beat))
    bones.RightArm.rotateX(-amount*.44-pose*.18)
    bones.LeftForeArm.rotateX(-pose*(.27-.23*beat))
    if(gesture==='sign'){bones.RightArm.rotateX(-.95);bones.RightForeArm.rotateX(-.42);bones.Spine.rotateX(.263)}
    if(gesture==='shield'){bones.LeftArm.rotateZ(-.94);bones.LeftForeArm.rotateX(-.52)}
    if(sit){bones.Spine1.rotateX(.15+.047*beat);bones.RightForeArm.rotateX(-.32-.29*beat)}
    bones.Neck.scale.y=1+morph*1.39
    bones.RightArm.scale.y=bones.LeftArm.scale.y=1+morph*.82
    bones.Spine2.scale.y=1+.39*morph
    bones.Spine1.rotateX(morph*.455)
    rig.position.y=0
 }
 return {root,head,animate,size,name,loaded}
}
export function spirit(parent){
 const root=group(parent),face=group(root),tail=group(root,0,-.064,-.074)
 const fur='#fff2cc',eyes=[]
 oval(face,fur,0,-.044,0,.154,.17,.138)
 oval(face,fur,0,.105,.011,.211,.182,.173)
 for(const s of [-1,1]){
   const ear=group(face,s*.135,.23,0);ear.rotation.z=-s*.36
   loft(ear,fur,[[-.065,.074,.069],[.02,.078,.062],[.109,.036,.036],[.15,.01,.01]])
   oval(ear,'#ea9873',0,.04,.05,.037,.079,.013)
   const eye=group(root,s*.081,.111,.17);eyes.push(eye)
   oval(eye,'#16253b',0,0,0,.036,.047,.021)
   oval(eye,'!#ffffff',-.009,.015,.02,.012)
   oval(eye,'!#96f9ff',.012,-.015,.02,.005)
   oval(face,'#ffae82',s*.124,.061,.143,.029,.014,.012)
   cord(face,'#693538',[[0,.066,.193],[s*.017,.054,.188],[s*.031,.066,.18]],.004)
   oval(face,fur,s*.14,-.095,.076,.046,.065,.062)
   oval(face,fur,s*.078,-.184,0,.049,.057,.06)
 }
 oval(face,black,0,.074,.189,.016,.011,.01)
 cyl(face,'#2084d9',0,-.028,0,.174,.072,.152)
 oval(face,'#4daff8',.126,-.084,.092,.052,.095,.038).rotation.z=.35
 oval(face,gold,0,-.048,.167,.026)
 cord(tail,'!#9befff',[[0,0,0],[.117,-.027,-.131],[.196,.046,-.21],[.18,.143,-.241]],.043)
 oval(tail,'!#e1ffff',.179,.153,-.241,.067,.093,.068)
 glow(tail,'#65eaff',.179,.154,-.24,.89,.89,.95)
 glow(root,'#65dbff',0,0,-.1,1.30,1.3,.45)
 bake(face);bake(tail)
 return {root,move(t,worried=false,cheer=false){
   face.rotation.z=.07*Math.sin(t*2)
   root.rotation.z=worried?-.27:cheer?.25*Math.sin(t*9):.06*Math.sin(t*1.5)
   eyes.forEach(e=>e.scale.y=t%3.1<.14?.1:worried?.72:1)
   tail.rotation.z=.46*Math.sin(t*3)
 }}
}


