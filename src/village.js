import {T,PI,group,box,cyl,oval,beam,glow,rand,shadow,mesh,bake} from './shape.js'
import {person} from './cast.js'
const dark='#16232b',wood='#704238',silver='#66838a',warm='!#ffca75',stone='#38424b'
export const sites=[[3,-1],[-27,-.24],[-28,24],[28,24],[10,38],[29,38]]
const plots=[]
export function walkable(x,z){
 if(Math.abs(x)>39||z<-.91||z>39.48||Math.hypot(x,z-21)<3.45)return false
 if(Math.abs(x+8.6)<2.59&&Math.abs(z-1.74)<1.68||Math.abs(x-11.4)<2.63&&Math.abs(z-1.44)<1.78)return false
 return !plots.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)
}
function house(p,x,z,w,h,angle,brand,sign){
 const q=group(p,x,0,z);q.rotation.y=angle
 const brick=rand()<.41?'#753f32':'#6f7776'
 box(q,brick,0,h*.5,0,w,h,7.41)
 box(q,stone,0,.267,0,w+.213,.543,7.59)
 for(let s of [-1,1]){
   box(q,dark,s*w*.25,h+.93,0,w*.59,.24,8.333).rotation.z=-s*Math.atan2(3.8,w)
   box(q,wood,0,h-.13,s*3.719,w+.14,.253,.16)
   for(let k=1;k<=3;k++){
     box(q,wood,s*w*.49,h*.5,3.71,.201,h,.109)
     const a=s*(.91+k*.721)
     if(Math.abs(a)>w*.5-.53)continue
     for(let floor=0;floor<(h>5.3?2:1);floor++){
       const y=1.773+floor*2.496
       box(q,wood,a,y,3.744,.69,1.474,.181)
       box(q,rand()>.38?'!#a86832':dark,a,y,3.84,.556,1.289,.039)
       box(q,dark,a,y,3.884,.059,1.34,.069)
       box(q,dark,a,y+.14,3.884,.657,.063,.063)
       box(q,stone,a,y-.75,3.86,.756,.121,.319)
     }
   }
 }
 // Timber ends close the triangular space below the eaves.
 for(let k=0;k<10;k++)box(q,wood,0,h+.087+.19*k,0,w*(1-k*.1),.203,7.42)
 box(q,'#804b32',w*.31,h+1.07,-1,.68,3.79,.604)
 box(q,wood,0,1.35,3.745,1.469,2.74,.185)
 box(q,dark,0,1.235,3.855,1.245,2.46,.085)
 box(q,wood,0,2.918,4.02,2.38,.141,1.315)
 oval(q,warm,0,2.782,4.337,.098)
 glow(q,'#ff964c',0,2.53,4.45,2.52,3.74,.488)
 if(brand){box(q,dark,0,3.11,4.564,4.457,.644,.17);sign(q,brand,0,3.117,4.679,.235)}
 plots.push([x,z,w*.5+.33,4.04])
}
function tree(q,x,z,h){
 const p=group(q,x,0,z);p.scale.setScalar(h)
 cyl(p,wood,0,.4,0,.011,.8,.039,7)
 for(let j=0;j<12;j++){
    const a=j*2.4,w=.229*(1-j*.044),y=.224+j*.05
    const tip=[w*Math.cos(a),y+.168,w*Math.sin(a)]
    beam(p,wood,[0,y,0],tip,.006,.019,5)
    for(let k=0;k<3;k++)beam(p,wood,tip,[tip[0]+.112*Math.cos(a+k),tip[1]+.117+rand()*.115,tip[2]+.146*Math.sin(a+k)],.001,.008,4)
 }
}
export function village(root,p,sign,lamp,car){
 for(let i=1;i<sites.length;i++){
   const [x,z]=sites[i];plots.push([x,z+3.75,4.691,3.74])
 }
 for(const [x,z,h,brand] of [[-29,14,5.54,'THE  MILL'],[-36,28,4.23,''],[-36,14,4.23,''],[-21,14,6.13,'BAKERY'],[-34,42,6.3,''],[-24,42,4.3,'POST'],[-10,42,7.2,'ORPHANAGE'],[0,42,5.86,''],[20,42,4.46,'GOODS'],[29,14,5.13,'DEPOT'],[21,14,6.32,'BOARDING'],[37,14,5.64,''],[37,28,4.46,''],[-6,14,4.1,'BOOKS'],[6,14,6.12,'PHARMACY']]){
   house(p,x,z,7.48,h,PI,brand,sign)
 }
 for(const x of [-31,-21,0,21,31])for(const z of [14,28,42]){
   box(p,'#40523d',x,.027,z,13.5,.089,9.16)
   for(let i=-2;i<=2;i++)box(p,stone,x+i*2.59,.084,z-4.977,2.55,.175,1.163)
 }
 for(const x of [-12,12,-18,18])for(const z of [11,22,33]){
   lamp(p,x,z,4.81)
   tree(p,x+.84,z+.714,4.1+rand()*2.51)
 }
 for(let i=0;i<20;i++){const x=-39+rand()*78;tree(p,x,46+rand()*6,4+rand()*7.3)}
 const square=group(p,0,0,21)
 cyl(square,stone,0,.063,0,5.24,.145,5.24,32)
 cyl(square,'#66717a',0,.31,0,3.156,.409,3.334,28)
 cyl(square,dark,0,.533,0,2.971,.044,2.972,28)
 cyl(square,stone,0,1.337,0,.454,1.669,.851)
 cyl(square,silver,0,2.137,0,1.631,.43,.516,27)
 cyl(square,stone,0,3.07,0,.273,1.989,.344)
 for(let i=0;i<18;i++){
   const a=i*PI/9
   beam(square,'#47777b',[Math.cos(a)*1.523,2.21,Math.sin(a)*1.523],[Math.cos(a)*1.864,.52,Math.sin(a)*1.864],.017,.036,5)
 }
 for(let j=0;j<4;j++){
   const q=group(square);q.rotation.y=j*PI/2
   box(q,wood,0,4.072,.646,1.523,1.506,.194)
   cyl(q,'!#f3be7d',0,4.08,.767,.635,.118,.635,32).rotation.x=PI/2
   for(let i=0;i<12;i++)box(q,dark,.553*Math.sin(i*PI/6),4.08+.553*Math.cos(i*PI/6),.846,.03,.112,.03).rotation.z=-i*PI/6
   beam(q,wood,[0,4.08,.866],[-.21,4.463,.866],.031)
   beam(q,wood,[0,4.08,.866],[.475,3.987,.866],.024)
   glow(q,'#ffc977',0,4.08,.996,3.88,3.88,.316)
   for(let a=0;a<3;a++)box(q,wood,0,.6,-5+a*.16,2.26,.098,.144)
   for(const s of [-1,1])box(q,dark,s*.87,.344,-4.84,.113,.572,.404)
 }
 cyl(square,dark,0,5.49,0,.013,1.631,1.377,4).rotation.y=PI/4
 for(const x of [-35,-8,8,34]){
   const z=28
   if(Math.abs(x)<15){
     tree(p,x,z,6)
     lamp(p,x,z-1.61,4.91)
     for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
       const a=x+i*1.373,b=z+j*1.146
       box(p,stone,a,.452,b,.612,.78,.216)
       box(p,stone,a,.961,b,.108,.524,.12)
       box(p,stone,a,1.017,b,.379,.113,.122)
     }
   }
 }
 for(let j=0;j<24;j++)box(p,wood,16+j,0,32.586,.382,.096,3.028)
 for(let j of [-1,1])box(p,silver,27,.073,32.586+j*.983,24,.105,.135)
 for(const side of [-1,1])for(let k=0;k<10;k++)box(p,wood,side*(11.3+k*.071),.511,28+k*.71,.087,1.021,.113)
 for(let side of [-1,1])for(let j=0;j<2;j++)box(p,wood,side*11.64,.36+j*.523,31.2,.093,.093,6.86)
 const citizens=['Mother','Father','Stranger','Cal'].map(name=>person(root,name))
 const auto=group(root)
 car(auto,0,0);bake(auto)
 return (t,player)=>{
    const paths=[[-11,8,10,8],[14,10,14,35],[-15,34,-15,4],[28,20,21,20]]
    for(let j=0;j<citizens.length;j++){
      const [x,z,a,b]=paths[j],duration=Math.hypot(x-a,z-b)/1.145
      const part=(t/duration+j*.28)%2,u=part>1?2-part:part
      const actor=citizens[j]
      actor.root.position.set(x+(a-x)*u,.065,z+(b-z)*u)
      actor.root.rotation.y=Math.atan2(a-x,b-z)+(part>1?PI:0)
      actor.root.visible=actor.root.position.distanceTo(player)<23
      if(actor.root.visible)actor.animate(t,.48)
    }
    auto.position.set((t*3.52+21)%100-50,0,6.11)
    auto.rotation.y=PI+.31
 }
}
