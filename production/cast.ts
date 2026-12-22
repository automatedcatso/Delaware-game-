import {mkdirSync,writeFileSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {nodeLibrary} from '../.tools/ara/scripts/node-assets'
import {DEFAULT_PARAMS,yearsToAge} from '../.tools/ara/src/core/params'
import {buildHuman,textureFiles} from '../.tools/ara/src/core/human'
import {Animator} from '../.tools/ara/src/core/anim/evaluate'
import {clipById} from '../.tools/ara/src/core/anim/clips'
import {exportGLB} from '../.tools/ara/src/export/glb'
import {createRequire} from 'node:module'; const sharp = createRequire(import.meta.url)('../.tools/ara/node_modules/sharp')
const source='.tools/ara/public/full'
while(!existsSync(source+'/catalog.json'))await new Promise(r=>setTimeout(r,3000))
const lib=await nodeLibrary(source)
const jacket=(color:string)=>({outfit:'none',top:'techwear_jacket',bottom:'uniform_trousers',shoes:'combat_boots',garmentStyles:{techwear_jacket:{color,color2:'#482719',pattern:'solid'},uniform_trousers:{color:'#242636',color2:'#483f39',pattern:'solid'}}})
const f={gender:0,muscle:.4,weight:.43,hair:'ponytail01',eyebrows:'eyebrow010',eyelashes:'eyelashes02',eyes:'green',outfit:'male_casualsuit01',shoes:'shoes03'}
const people:any={
 Laurie:[16,{...f,outfit:'male_casualsuit05',hair:'ponytail01',hairTint:'#814433',eyes:'bluegreen',height:.51}],
 Meloni:[19,{...f,hair:'long01',hairTint:'#ff5932',eyes:'green',outfitTint:'#687c86',earrings:'studs',skin:'young_caucasian_female2'}],
 Alfred:[49,{hair:'short04',muscle:.4,weight:.61,eyes:'grey',facialHair:'mustache',outfit:'male_casualsuit03',top:'uniform_shirt',bottom:'uniform_trousers',accessories:['watch'],garmentStyles:{uniform_shirt:{color:'#ddd1b6',color2:'#613429',pattern:'solid'}},modifiers:{'chin/chin-width':.34,'head/head-fat':.21}}],
 Mary:[78,{...f,outfit:'female_elegantsuit01',hair:'short04',eyes:'ice',outfitTint:'#9a6b68',skin:'old_caucasian_female',skinTint:'#dddce0',earrings:'studs',weight:.34,muscle:.23}],
 Kacy:[26,{...f,hair:'afro01',hairTint:'#40241d',eyes:'brown',african:.81,caucasian:.12,asian:.07,skin:'young_african_female',outfit:'female_casualsuit01',earrings:'hoops'}],
 Elias:[52,{outfit:'male_worksuit01',hair:'short02',hairTint:'#684d37',weight:.48,facialHair:'short_beard',beardColor:'#46352a',shoes:'shoes04',accessories:['watch']}],
 Evelyn:[64,{...f,hair:'ponytail01',hairTint:'#b0a197',african:.74,caucasian:.18,asian:.08,skin:'old_african_female',outfit:'female_elegantsuit01',outfitTint:'#86a8bc',eyes:'brown'}],
 Witness:[58,{hair:'none',skinTint:'#abb3bc',outfit:'male_elegantsuit01',outfitTint:'#52485a',hat:'fedora01',height:.74,weight:.26,muscle:.29,eyes:'ice'}],
 Father:[37,{outfit:'none',top:'fatigue_shirt',bottom:'fatigue_pants',accessories:['belt'],hair:'buzz',shoes:'combat_boots',facialHair:'stubble'}],
 Mother:[36,{...f,hair:'braid01',outfit:'female_elegantsuit01',eyes:'bluegreen'}],
 Cal:[44,{hair:'short01',outfit:'male_casualsuit02',weight:.62,facialHair:'goatee',eyes:'blue'}],
 Stranger:[32,{outfit:'male_casualsuit05',hair:'buzz',hat:'fedora01'}],
 Lou:[10,{...f,outfit:'male_casualsuit05',hair:'ponytail01',hairTint:'#814433',eyes:'bluegreen'}],
 Sister:[13,{...f,hair:'long01',hairTint:'#ff5932',outfitTint:'#687c86',eyes:'green'}]
}
mkdirSync('public/cast',{recursive:true})
for(const [name,[age,def]] of Object.entries(people) as any){
 const file='public/cast/'+name+'.glb'
 if(existsSync(file)&&!process.argv.slice(2).includes(name))continue
 const ch=await buildHuman(lib,{...DEFAULT_PARAMS,name,age:yearsToAge(age),faceBones:true,detail:'medium',...def})
 const engine=new Animator(ch.rig!)
 const animations=['idle','walk','run','sit_passenger','death_forward','crouch','wave'].map(id=>{
    const c=clipById.get(id)!
    return {name:id,loop:c.loop,...engine.bake(c,24,{rootMotion:false})}
 })
 const tex=new Map()
 for(const key of textureFiles(ch.mesh)){
   const original=await lib.texture(key)
   const size=/skin/i.test(key)?1536:640
   const image=sharp(original).resize({width:size,withoutEnlargement:true})
   tex.set(key,key.endsWith('.png')?await image.png({palette:true}).toBuffer():await image.jpeg({quality:84}).toBuffer())
 }
 const glb=exportGLB(ch.mesh,name,tex,ch.rig,animations)
 const f='.tools/'+name+'.glb'
 writeFileSync(f,glb)
 execFileSync(process.execPath,['.tools/mesh/node_modules/gltfpack/cli.js','-i',f,'-o',file,'-c','-kn','-km','-ke','-af','24'])
 console.log(name,ch.height,glb.length)
}

