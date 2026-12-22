import * as T from 'three'
const maps={},loader=new T.TextureLoader()
const kinds={
 painted_plaster_wall:['#47777b','#4e4438','#806053','#3b4b50','#617770','#293d44','#40324b','#6f7776'],
 red_brick:['#804b32','#724134','#5a4a3d','#753f32'],
 wood_planks:['#683a2b','#ac7144','#75483a','#865741','#653d2f','#613d2a','#944e34','#704238'],
 leather_white:['#b03e2b','#982624','#873b34','#453843'],
 rusty_metal_sheet:['#66838a','#345160','#66717a','#254851','#283843','#596269'],
 concrete_wall_006:['#333145','#34313a','#677879','#3a3835','#38424b','#263346','#323239','#523d4b','#50605d','#e1b88b'],
 rocky_terrain_02:['#455245','#40523d','#4c543f']
}
const lookup=Object.fromEntries(Object.entries(kinds).flatMap(([key,colors])=>colors.map(c=>[c,key])))
export const kind=c=>lookup['#'+c.getHexString()]||'paint'
export function worn(id){
 if(maps[id])return maps[id]
 const tile=type=>{
   const t=loader.load('/materials/'+id+'_'+type+'_1k.jpg')
   t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
   if(type==='diff')t.colorSpace=T.SRGBColorSpace
   return t
 }
 const metal=id==='rusty_metal_sheet'
 const m=new T.MeshStandardMaterial({vertexColors:true,map:tile('diff'),normalMap:tile('nor_gl'),roughness:metal?.43:id==='leather_white'?.39:.87,metalness:metal?.22:0})
 m.normalScale.setScalar(metal?.54:.72)
 m.color.setScalar(({concrete_wall_006:2.62,wood_planks:2.89,rocky_terrain_02:3.42,leather_white:1.08,rusty_metal_sheet:3.32,red_brick:3.48})[id]||1.73)
 maps[id]=m;return m
}
export function project(geo,key){
 const {position:p,normal:n}=geo.attributes
 const uv=new Float32Array(p.count*2)
 const width=key==='leather_white'?1.13:key==='red_brick'?3.62:2.46
 for(let i=0;i<p.count;i++){
   const x=Math.abs(n.getX(i)),y=Math.abs(n.getY(i)),z=Math.abs(n.getZ(i))
   uv[i*2]=(x>y&&x>z?p.getZ(i):p.getX(i))/width
   uv[i*2+1]=(y>x&&y>z?p.getZ(i):p.getY(i))/width
 }
 geo.setAttribute('uv',new T.BufferAttribute(uv,2))
}
