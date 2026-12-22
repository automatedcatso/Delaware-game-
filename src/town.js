import {T,PI,TAU,rand,group,box,cyl,oval,cord,beam,mesh,bake,shadow,light,glow} from './shape.js'
import {village} from './village.js'
import {northRoad} from './street.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {FontLoader} from 'three/addons/loaders/FontLoader.js'
import data from 'three/examples/fonts/helvetiker_regular.typeface.json' with { type: 'json' }
const font=new FontLoader().parse(data)
const metal='#66838a',dark='#162633',red='#982624',wood='#653d2f',wall='#cb9463',cream='#ffdfaa',glass='!#ffbb61',neon='!#ff6345'
export function sign(p,text,x,y,z,size,c='!#ffe7ab'){
 const g=new T.ShapeGeometry(font.generateShapes(text,size),5)
 g.computeBoundingBox()
 g.translate(-g.boundingBox.max.x*.5,-size*.5,0)
 return mesh(p,g,c,x,y,z)
}
function road(p){
 const shader={...Reflector.ReflectorShader}
 shader.vertexShader='varying vec2 floorPos;\n'+shader.vertexShader.replace('vUv =','floorPos = position.xy; vUv =')
 shader.fragmentShader=`
 uniform sampler2D tDiffuse;
 varying vec4 vUv;varying vec2 floorPos;
 float hash(vec2 a){ vec3 p=fract(a.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float noise(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);}
 void main(){
 vec2 pt=floorPos*vec2(1.,3.);
 float stone=noise(pt*31.)*.45+noise(pt*12.)*.35+noise(pt*4.)*.2;
 float puddle=smoothstep(.27,.68,noise(pt*.82)*.46+noise(pt*.25)*.35+stone*.19);
 vec2 uv=vUv.xy/vUv.w;
 uv.y+= (stone-.5)*(.22-.17*puddle)+.007*noise(pt);
 uv.x+=(noise(pt*21.)-.5)*.009;
 vec3 col=texture2D(tDiffuse,uv).rgb*.5;
 for(int i=1;i<=3;i++){vec2 d=vec2(.001,.007)*float(i);col+=(texture2D(tDiffuse,uv+d).rgb+texture2D(tDiffuse,uv-d).rgb)/12.;}
 float line=(1.-smoothstep(.025,.048,abs(abs(floorPos.y+4.)-.095)))*step(.35,stone);
 col=col*(.12+.41*puddle)*(.32+stone)+vec3(.009,.016,.022)*stone*stone+line*vec3(.092,.054,.012);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`
 const m=new Reflector(new T.PlaneGeometry(170,150),{textureWidth:720,textureHeight:420,multisample:0,shader})
 m.rotation.x=-PI/2;p.add(m)
 const render=m.onBeforeRender
 m.onBeforeRender=function(...args){if(m.userData.refresh){render.apply(this,args);m.userData.refresh=false}}
 return m
}
function pines(p){
 const pos=[],colors=[]
 function tri(a,b,c,lum){
   pos.push(...a,...b,...c)
   for(let i=0;i<3;i++)colors.push(.004*lum,.013*lum,.016*lum)
 }
 for(let y=.09;y<1;y+=.048){
   const radius=.264*(1-y)*(.8+rand()*.5)
   for(let j=0;j<13;j++){
     const a=(j+rand()*.6)/13*TAU,r=radius*(.6+rand()*.5)
     const tip=[Math.sin(a)*r,y+.045-r*.59,Math.cos(a)*r]
     const b=[Math.sin(a+.42)*r*.68,y+.025-r*.5,Math.cos(a+.42)*r*.68]
     tri([0,y+.133,0],tip,b,.6+rand())
     tri([0,y+.097,0],tip,[tip[0]*.76,y+.05-r*.56,tip[2]*.76],.7)
     tri(tip,b,[tip[0]*.87,tip[1]+.037,tip[2]*.87],1)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const trees=new T.InstancedMesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),152)
 const d=new T.Object3D()
 for(let i=0;i<152;i++){
   const side=i>106,h=5+rand()*15
   d.position.set(side?(i%2?1:-1)*(41+rand()*11):rand()*92-46,-.5,side?rand()*40-22:-13-rand()*29)
   d.scale.set(h,h,h);d.rotation.y=rand()*TAU;d.updateMatrix();trees.setMatrixAt(i,d.matrix)
   cyl(p,'#17252a',d.position.x,h*.26,d.position.z,.045,h*.65,.18,5)
 }
 p.add(trees)
}
function lamp(p,x,z,height=6.2){
 const q=group(p,x,0,z)
 cyl(q,dark,0,height*.5,0,.067,height,.117)
 cyl(q,metal,0,.39,0,.13,.82,.17)
 cord(q,dark,[[0,height-.45,0],[0,height,0],[.32,height+.29,0],[1.26,height+.3,0],[1.42,height,0]],.057)
 cyl(q,dark,1.42,height,0,.086,.234,.36)
 oval(q,'!#fff7ce',1.42,height-.116,0,.28,.125,.28)
 glow(q,'#ffb155',1.42,height-.2,0,4.8,4.8,.85)
 glow(q,'#ffbc58',1.42,height-1.64,0,3.9,6,.19)
 if(x===-6)light(q,'#ffbd71',1.42,height-.5,0,32,11)
}
function neighborhood(q){
 for(let i=-3;i<=3;i++){
   if(!i)continue
   const x=i*10+3,h=4+rand()*3
   box(q,'#293d44',x,h/2,-8,8,h,7)
   for(let f=0;f<2;f++)for(let j=-2;j<=2;j++){
     const y=.31*h+f*2.25
     box(q,dark,x+j*1.53,y,-4.5,1.13,1.55,.19)
     box(q,rand()>.55?'!#d58649':'#30414b',x+j*1.53,y,-4.39,.95,1.31,.01)
     box(q,dark,x+j*1.53,y,-4.36,.052,1.31,.021)
     box(q,dark,x+j*1.53,y,-4.36,.95,.061,.021)
   }
   for(const s of [-1,1])box(q,dark,x+s*2.14,h+.82,-8,4.96,.21,7.66).rotation.z=-s*.41
   cyl(q,dark,x+2,h+1.7,-7,.34,2)
 }
 for(let i=-2;i<=2;i++){
   const x=i*18.3-7.7,z=i%2===0?-1.28:-1.45
   cyl(q,'#36282b',x,4.15,z,.081,8.3,.144,10)
   for(let j=0;j<2;j++)box(q,dark,x,7.97-j*.55,z,.14,.095,2.24)
   for(let j=-1;j<=1;j++){
     cyl(q,dark,x,8.11,z+j*.86,.066,.27)
     cord(q,'#101927',[[x,8.18,z+j*.86],[x+9.15,6.77+.22*j,z+j*.81],[x+18.3,8.18,z+j*.86]],.019,14,4)
   }
 }
 for(let i=-4;i<=4;i++){
   box(q,'#38424b',i*8,.046,-1.76,7.96,.19,3.36)
   box(q,'#596269',i*8,.113,-.072,7.98,.16,.23)
 }
 lamp(q,-6,.35,5.41);lamp(q,12,-.2);lamp(q,-17,-.2)
 // Old signal tower.
 const t=group(q,-10,0,-12)
 for(let i=0;i<12;i++){
   const r=1-i*.074
   for(const s of [-1,1]){
     beam(t,dark,[s*r,i*1.28,0],[s*(r-.074),(i+1)*1.28,0],.044)
     beam(t,dark,[s*r,i*1.28,0],[-s*(r-.074),(i+1)*1.28,0],.032)
   }
 }
 oval(t,neon,0,15.4,0,.114);glow(t,'#ff3427',0,15.4,0,2.2)
}
function car(p,x,z){
 const q=group(p,x,0,z);q.rotation.y=-.31
 const teal='#266069'
 box(q,teal,0,.625,0,4.53,.734,1.875,.196)
 box(q,'#122735',.15,1.118,0,2.56,.786,1.606,.26)
 box(q,teal,.15,1.499,0,2.34,.12,1.56,.055)
 for(const s of [-1,1]){
   box(q,metal,s*2.235,.47,0,.18,.18,1.89,.08)
   box(q,metal,0,.76,s*.938,4.29,.055,.046)
   box(q,metal,.24,1.217,s*.801,.086,.521,.08)
   for(const j of [-1,1]){
     cyl(q,'#111822',s*1.437,.41,j*.879,.382,.22).rotation.x=PI/2
     cyl(q,metal,s*1.437,.41,j*.994,.214,.048).rotation.x=PI/2
     oval(q,s===1?neon:'!#ffdb91',s*2.262,.763,j*.67,.052,.135,.139)
     glow(q,s===1?'#ff3922':'#ffd98c',s*2.31,.754,j*.67,1.44)
     box(q,teal,s*1.105+.15,1.214,j*.721,.104,.613,.098).rotation.z=s*.307
   }
 }
 shadow(q,0,.021,0,6.2,2.6)
}
export function booth(q,x,z){
 box(q,wood,x,.697,z,1.46,.09,1.01)
 box(q,cream,x,.758,z,1.5,.061,1.02,.028)
 cyl(q,metal,x,.346,z,.112,.7)
 for(let s of [-1,1]){
   box(q,red,x,.325,z+s*.85,1.57,.46,.612,.092)
   box(q,red,x,.81,z+s*1.131,1.57,1.036,.179,.083)
   box(q,cream,x,.913,z+s*1.131,1.598,.18,.191,.047)
 }
 for(let i=0;i<2;i++){cyl(q,i?red:cream,x-.34+i*.12,.915,z,.036,.251,.056);cyl(q,metal,x-.34+i*.12,1.05,z,.021,.05)}
 cyl(q,cream,x+.375,.81,z,.142,.026)
 cyl(q,cream,x+.378,.886,z,.074,.14)
}
export function pendant(p,x,z,h=2.71){
 cyl(p,dark,x,h+.67,z,.017,1.34)
 cyl(p,'#5b3b32',x,h,z,.088,.22,.364)
 oval(p,'!#fff7cf',x,h-.129,z,.231,.105,.231)
 glow(p,'#ffb765',x,h-.189,z,1.81,1.81,.56)
}
function diner(p){
 const q=group(p,3,.15,-2.15)
 for(let i=0;i<2;i++){
   box(q,dark,0,.056+i*.095,.54-i*.24,14.95,.11,1.34,.04)
   box(q,metal,0,.11+i*.09,1.228-i*.24,14.95,.028,.03)
 }
 box(q,wall,0,1.78,-4.24,14.42,3.62,.23)
 box(q,'!#ce7038',0,1.77,-4.09,14.3,2.51,.065)
 for(let j=-3;j<=3;j++){
   const x=j*2.05
   box(q,wood,x,1.955,-3.974,1.836,1.516,.08)
   box(q,j%2?'!#864334':'!#e58e45',x,1.955,-3.905,1.68,1.35,.06)
   for(let k=-1;k<=1;k++)box(q,'!#ffb75e',x,1.91+k*.301,-3.858,1.19,.037,.023)
   pendant(q,x,-1.39,2.61)
   if(j!==0)booth(q,x,-1.675)
   if(j!==0)box(q,'#98432e',x,.996,-.176,1.76,.25,.12)
   box(q,metal,x+.98,1.924,0,.111,2.443,.17)
   box(q,dark,x+.901,1.924,.03,.036,2.443,.176)
 }
 for(let s of [-1,1]){
   box(q,metal,s*4.074,.58,0,6.23,1.07,.25)
   for(let i=0;i<7;i++)box(q,i%3?metal:dark,s*4.077,.218+i*.119,.164,6.19,.047,.084)
   box(q,'!#ab5128',s*7.145,1.753,-2.02,.1,3.24,4.13)
   for(let j=0;j<5;j++)box(q,metal,s*7.217,1.64,-j, .122,3.24,.11)
   box(q,metal,s*7.27,.61,-2.05,.124,1.24,4.19)
   box(q,metal,s*.924,1.55,.17,.149,2.85,.136)
   box(q,'#6f2e29',s*.452,.79,.092,.886,1.25,.114)
   box(q,metal,s*.43,1.349,.211,.813,.079,.05)
   box(q,dark,s*.061,1.88,.175,.074,2.034,.079)
   box(q,cream,s*.161,1.35,.227,.054,.528,.051)
   glow(q,'#ff8b37',s*3.708,1.988,.183,8.93,3.95,.37)
   for(let k=0;k<2;k++)box(q,k===0?'!#ff9561':'!#ffcf88',s*4.1,1.063+k*.056,.196,6.23,.033,.032)
 }
 const pane=new T.MeshBasicMaterial({color:'#ffad60',transparent:true,opacity:.168,depthWrite:false})
 box(q,pane,0,1.918,.002,14.17,1.86,.02)
 box(q,metal,0,2.972,.103,14.46,.156,.219)
 box(q,metal,0,2.394,.103,14.46,.062,.17)
 box(q,dark,0,3.533,-1.789,15.326,.939,5.96,.242)
 for(let i=0;i<7;i++){
   let y=3.159+i*.121
   box(q,[1,5].includes(i)?neon:i===3?'#7a2d25':metal,0,y,-1.791,15.48,.061,6.136,.03)
   if(i===1||i===5)glow(q,'#ff461c',0,y,1.35,25,.84,.76)
 }
 for(let j=-6;j<=6;j++)oval(q,'!#ffde91',j*1.14,3.52,1.295,.042)
 sign(q,'O P E N',-2.16,1.931,.168,.222,'!#ffb091')
 box(q,'#542e2d',-2.16,1.93,.12,1.491,.469,.062,.03)
 glow(q,'#ff361a',-2.16,1.926,.285,2.5,1.3,.68)
 for(let i=-1;i<=1;i++)box(q,metal,i*3.16,4.489,-.258,.078,1.31,.071)
 const panel=group(q,0,4.712,.307)
 box(panel,'#561c22',0,0,-.218,8.33,1.728,.325,.156)
 for(let j=0;j<2;j++)box(panel,j?dark:'#d05136',0,0,-.064+j*.066,8.25-j*.164,1.64-j*.147,.068,.05)
 const shapes=[
   [[0,0],[0,1],[.54,1],[.84,.91],[1,.69],[1,.31],[.84,.092],[.54,0],[0,0]],
   [[.5,0],[.5,1]],[[0,0],[0,1],[1,0],[1,1]],[[1,1],[0,1],[0,0],[1,0]],
   [[0,0],[0,1],[.76,1],[.97,.91],[1,.72],[.93,.59],[.73,.51],[.035,.51],[.57,.51],[1,0]]]
 for(let i=0;i<5;i++){
   const x=[-3.43,-2.21,-.92,.737,2.334][i]
   const tube=path=>{
     const a=path.map(([u,v])=>[x+u*1.045,(v-.5)*1.094,.133])
     for(let k=1;k<a.length;k++)beam(panel,'!#ffd2a5',a[k-1],a[k],.046)
     for(const pt of a)oval(panel,'!#ffd2a5',...pt,.047)
   }
   tube(shapes[i]);if(i===3)tube([[0,.5],[.83,.5]])
   glow(panel,'#ff3714',x+.5,0,.208,4.53,3.44,.946)
 }
 for(let s of [-1,1])for(let i=0;i<3;i++){
   box(panel,neon,s*(5.23-.211*i),.248-i*.256,-.109,2.47-.443*i,.054,.057)
   glow(panel,'#ff471f',s*5,.24-i*.24,.054,4.93,.77,.43)
 }
 light(q,'#ff9d48',-4.18,1.73,-1.85,25,5);light(q,'#ff8637',0,1.712,-1.637,78,10)
 light(q,'#ff5727',-2.07,3.4,1.62,19,7)
}
export function weather(scene){
 const count=2100,array=new Float32Array(count*6)
 for(let i=0;i<count;i++){
    const x=rand()*36-18,y=rand()*16,z=rand()*27-11
    array.set([x,y,z,x+.029,y-.153-rand()*.224,z],i*6)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(array,3))
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0}},
    vertexShader:'uniform float time;varying float vis;void main(){vec3 p=position; p.y=mod(p.y-time*10.,16.);p.x-=p.y*.064;vec4 v=modelViewMatrix*vec4(p,1.);vis=.213*smoothstep(0.,1.,-v.z)*smoothstep(19.,1.,-v.z);gl_Position=projectionMatrix*v;}',
    fragmentShader:'varying float vis;void main(){gl_FragColor=vec4(.76,.9,1.,vis);}'})
 const rain=new T.LineSegments(g,m);rain.frustumCulled=false;scene.add(rain)
 return rain
}
export function outside(scene){
 const root=group(scene),q=group(root)
 const street=road(root)
 const sky=mesh(root,new T.SphereGeometry(95,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 dir;void main(){vec3 n=normalize(dir);vec3 h=vec3(.052,.15,.2);vec3 c=mix(h,vec3(.002,.009,.027),smoothstep(.02,.69,n.y));float a=distance(n,normalize(vec3(.21,.38,-1.)));gl_FragColor=vec4(c+vec3(.13,.21,.26)*exp(-6.*a),1.);\n#include <colorspace_fragment>\n}'}),0,0,0)
 sky.renderOrder=-1
 pines(q);neighborhood(q);northRoad(q,sign);diner(q);car(q,-8.6,1.765);car(q,11.4,1.44)
 const district=group(root),blocks=group(district)
 const life=village(district,blocks,sign,lamp,car)
 bake(blocks)
 const rain=weather(root)
 bake(q)
 return {root,street,rain,life,district}
}


