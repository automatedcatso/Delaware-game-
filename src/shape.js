import {kind,project,worn} from './surface.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export {T}
export const PI=Math.PI, TAU=PI*2
let seed=478
export const rand=()=>((seed=seed*16807%2147483647)/2147483647)
export function group(parent,x=0,y=0,z=0){
  const g=new T.Group();parent?.add(g);g.position.set(x,y,z);return g
}
const materials=new Map()
export function surface(c){
  if(c.isMaterial)return c
  if(!materials.has(c)){
    const lit=typeof c==='string'&&c.startsWith('!')
    const mat=lit?new T.MeshBasicMaterial({color:c.slice(1)}):new T.MeshStandardMaterial({color:c,roughness:.72})
    mat.name=lit?'lamp':'paint'
    materials.set(c,mat)
  }
  return materials.get(c)
}
export function mesh(p,geo,c,x,y,z){
  const m=new T.Mesh(geo,surface(c));m.position.set(x,y,z);p.add(m);return m
}
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,16,12),circle=new T.PlaneGeometry()
export function box(p,c,x,y,z,w,h,d,r=0){
  const m=mesh(p,r?new RoundedBoxGeometry(w,h,d,2,r):cube,c,x,y,z)
  if(!r)m.scale.set(w,h,d)
  return m
}
export function oval(p,c,x,y,z,w,h=w,d=w){
  const m=mesh(p,ball,c,x,y,z);m.scale.set(w,h,d);return m
}
export function cyl(p,c,x,y,z,r,h,b=r,n=20){
  return mesh(p,new T.CylinderGeometry(r,b,h,n),c,x,y,z)
}
export function cord(p,c,coords,r,steps=0,segments=7){
  const curve=new T.CatmullRomCurve3(coords.map(a=>new T.Vector3(...a)))
  return mesh(p,new T.TubeGeometry(curve,steps||Math.max(2,coords.length*3),r,segments,false),c,0,0,0)
}
export function beam(p,c,a,b,r,bottom=r,n=9){
  const dir=new T.Vector3(...b).sub(new T.Vector3(...a))
  const m=cyl(p,c,...a,r,dir.length(),bottom,n)
  m.position.addScaledVector(dir,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
  return m
}
// Rings are ordered from foot to crown. Optional displacement sculpts the facial planes.
export function loft(p,c,rings,n=28,shape){
  const points=[],idx=[]
  for(const [j,[y,w,d,z=0,x=0]] of rings.entries())for(let i=0;i<n;i++){
    const a=TAU*i/n,u=x+w*Math.sin(a),v=z+d*Math.cos(a)
    points.push(u,y,shape?shape(u,y,v,a):v)
    if(j){const k=j*n+i,b=j*n+(i+1)%n;idx.push(k-n,b-n,k,k,b-n,b)}
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(idx);g.computeVertexNormals()
  return mesh(p,g,c,0,0,0)
}
const baked={}
export function bake(root){
  // Collapse rigid details in local space, retaining smooth normals and linear albedo.
  root.updateWorldMatrix(true,true)
  const inv=root.matrixWorld.clone().invert(),piles=new Map(),remove=[]
  root.traverse(m=>{
    if(!m.isMesh||m.isInstancedMesh||!['lamp','paint'].includes(m.material.name))return
    const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
    g.deleteAttribute('uv');g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,m.matrixWorld))
    const count=g.attributes.position.count,cols=new Float32Array(count*3)
    for(let i=0;i<count;i++)m.material.color.toArray(cols,i*3)
    g.setAttribute('color',new T.BufferAttribute(cols,3))
    const type=m.material.name==='lamp'?'lamp':kind(m.material.color)
    if(type!=='paint'&&type!=='lamp')project(g,type)
    if(!piles.has(type))piles.set(type,[])
    piles.get(type).push(g);remove.push(m)
  })
  for(const m of remove)m.removeFromParent()
  for(const [key,geos] of piles){
    baked[key]??=key!=='paint'&&key!=='lamp'?worn(key):key==='lamp'?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true,roughness:.6})
    const m=mesh(root,mergeGeometries(geos),baked[key],0,0,0);m.receiveShadow=true
  }
  return root
}
const glowVertex='varying vec2 v;void main(){v=uv-.5;vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.); center.xy+=position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));gl_Position=projectionMatrix*center;}'
export function glow(p,c,x,y,z,w,h=w,alpha=.5){
  const mat=new T.ShaderMaterial({uniforms:{tint:{value:new T.Color(c)},alpha:{value:alpha}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:glowVertex,fragmentShader:'varying vec2 v;uniform vec3 tint;uniform float alpha;void main(){float r=length(v)*2.;gl_FragColor=vec4(tint,alpha*pow(max(0.,1.-r),3.));}'})
  const m=mesh(p,circle,mat,x,y,z);m.scale.set(w,h,1);return m
}
const shade=new T.ShaderMaterial({transparent:true,depthWrite:false,
 vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.001,.004,.008,.76*smoothstep(.5,.04,length(v)));}'})
export function shadow(p,x,y,z,w,d){
  const m=mesh(p,circle,shade,x,y,z);m.rotation.x=-PI/2;m.scale.set(w,d,1);return m
}
export function light(p,c,x,y,z,power,distance){
  const m=new T.PointLight(c,power,distance,1.65);m.position.set(x,y,z);p.add(m);return m
}

