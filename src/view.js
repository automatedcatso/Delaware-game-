import {T,PI,group,light} from './shape.js'
import {outside} from './town.js'
import {person,spirit} from './cast.js'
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
export function draw(t,state={}){
 const swing=Math.sin(t*.25)
 town.rain.material.uniforms.time.value=t
 town.street.userData.refresh ||= frames++%[8,4,2][quality]===0
 player.root.position.set(-3.86,0,7.19)
 player.root.rotation.y=PI-.32
 player.animate(t)
 miso.root.position.set(-2.82,1.13+.078*Math.sin(t*2),7.21)
 miso.root.rotation.y=-.99+.17*Math.sin(t)
 miso.move(t);fx.position.copy(miso.root.position)
 key.position.set(-3.64,2.39,5.99)
 shot(-6.42+swing*.08,1.42,12,-3.21,2.32+.04*swing,0,cam.aspect<1?58:42)
 renderer.render(scene,cam)

}

