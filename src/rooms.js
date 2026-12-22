import {T,PI,rand,TAU,group,box,cyl,oval,cord,beam,mesh,bake,shadow,light,glow} from './shape.js'
import {booth,pendant,sign} from './town.js'
import {person} from './cast.js'
import {chapters} from './script.js'
const red='#b03e2b',wood='#683a2b',lightWood='#ac7144',ink='#1b222b',steel='#66717a',paper='#f2d7a3',gold='#c29454',warm='!#ffdc8a'
const walls=['#47777b','#4e4438','#806053','#3b4b50','#617770','#323239','#40324b']
const labels=['COFFEE   &   PIE','W D L V     87.3','NORTH  ROAD','EASTERN  RAIL','R E C O R D S']
export const interests=['Read menu  /  sit','Play Kacy’s tape','Inspect the coat','Check dispatch log','Read staff register','Inspect the time gate','Hold the moment']
function clock(q,x,y,z,size=.41){
 const p=group(q,x,y,z);p.scale.setScalar(size)
 cyl(p,ink,0,0,0,1,.21,1,48).rotation.x=PI/2
 cyl(p,'!#ffe5a6',0,0,.11,.9,.032,.9,48).rotation.x=PI/2
 for(let i=0;i<12;i++)box(p,wood,Math.sin(i*PI/6)*.734,Math.cos(i*PI/6)*.734,.146,.044,.162,.043).rotation.z=-i*PI/6
 beam(p,ink,[0,0,.16],[-.19,.453,.16],.042);beam(p,ink,[0,0,.16],[.58,-.15,.16],.028)
 oval(p,red,0,0,.188,.066)
 return p
}
function books(p,x,z,len,h){
 box(p,wood,x,h/2,z,len,h,.459)
 for(let i=0;i<6;i++){
   const y=.192+i*(h-.22)/6
   box(p,lightWood,x,y,z+.028,len+.09,.066,.524)
   for(let b=x-len*.5+.13;b<x+len*.5-.1;b+=.165){
     const size=.28+rand()*.128
     box(p,[paper,red,'#294b53',gold,'#493545'][Math.floor(rand()*5)],b,y+size/2+.04,z+.2,.147,size,.359)
     box(p,gold,b,y+.14,z+.389,.124,.023,.018)
   }
 }
}
function radio(q,x,y,z){
 const p=group(q,x,y,z)
 box(p,wood,0,.414,0,1.83,.825,.47,.072)
 box(p,ink,0,.412,.236,1.632,.665,.035)
 box(p,'!#ffa251',0,.586,.269,1.434,.181,.035)
 for(let i=-15;i<=15;i++)box(p,wood,i*.042,.567,.291,.009,i%5===0?.106:.063,.012)
 for(let s of [-1,1]){
    cyl(p,steel,.588*s,.245,.29,.121,.113).rotation.x=PI/2
    cyl(p,ink,.588*s,.245,.351,.093,.022).rotation.x=PI/2
 }
 for(let i=0;i<5;i++)box(p,steel,0,.16+i*.039,.271,.772,.018,.012)
 glow(p,'#ffac47',0,.59,.321,2.6,.867,.32)
}
function boothRoom(q,extras){
 for(let j=-1;j<=1;j++)for(let s of [-1,1]){
   booth(q,3.54*s,j*2.49)
   pendant(q,3.54*s,j*2.49,2.94)
   shadow(q,3.54*s,.017,j*2.49,2.49,3.09)
 }
 for(let x=-4;x<=4;x+=1.09){
   cyl(q,steel,x,.388,-2.882,.056,.79)
   cyl(q,red,x,.789,-2.882,.281,.144)
   cyl(q,ink,x,.065,-2.882,.238,.078)
 }
 box(q,'#254851',0,.511,-3.703,9.9,1,.85)
 box(q,paper,0,1.064,-3.703,10.14,.127,.98,.046)
 box(q,steel,0,.89,-3.269,9.94,.089,.069)
 for(let j=0;j<4;j++)for(let s of [-1,1]){
   const x=s*(1.11+j*.37)
   cyl(q,paper,x,1.24,-3.63,.097,.211,.087)
   cyl(q,wood,x,1.351,-3.63,.076,.009)
 }
 for(let i=0;i<2;i++){
   const guest=person(extras,i?'Evelyn':'Elias')
   guest.root.position.set(i?-3.5:3.56,0,i?-.77:-1.63)
   guest.root.rotation.y=i?0:PI
   extras.userData.guests.push(guest)
 }
 box(q,red,3.39,.806,.043,.486,.044,.349,.021)
 sign(q,'PIE    24h',-3.917,2.253,-5.19,.235)
}
function portal(parent,x,z,r){
 const p=group(parent,x,1.59,z)
 for(let j=0;j<3;j++){
   const m=mesh(p,new T.TorusGeometry(r+j*.109,j===1?.028:.012,9,84),j===1?'!#b8fbfa':'!#73cfe8',0,0,0)
   m.rotation.y=j*.113
 }
 for(let i=0;i<48;i++){
   const a=i*TAU/48
   box(p,i%4?'!#95ebff':warm,(r+.19)*Math.sin(a),(r+.19)*Math.cos(a),0,.023,i%4?.074:.202,.03).rotation.z=-a
 }
 glow(p,'#56b1fa',0,0,.138,5,5,.512)
 return p
}
export function room(scene,i){
 const root=group(scene),q=group(root),extras=group(root)
 extras.userData.guests=[]
 const spooky=i>=5,home=i===7
 if(!spooky||home){
   // Return wall and transom in the over-the-shoulder reverse shot.
   const back=group(q,0,0,6.26);back.rotation.y=PI
   box(back,walls[home?2:i],0,2.107,0,12.1,4.232,.19)
   box(back,wood,0,1.582,.106,2.381,3.16,.26)
   for(const side of [-1,1]){
     box(back,'!#214056',side*.527,1.989,.241,.872,1.72,.039)
     box(back,ink,side*.527,2.21,.281,.934,.084,.068)
     box(back,gold,side*.177,1.381,.304,.051,.541,.054)
     box(back,wood,side*3.68,1.974,.141,2.669,1.856,.184)
     box(back,ink,side*3.68,1.974,.257,2.451,1.694,.069)
     for(let j=0;j<4;j++)box(back,j%2?paper:lightWood,side*(2.862+j*.51),1.884+.14*(j%2),.327,.457,.701,.018).rotation.z=Math.sin(j)*.19
     pendant(back,side*2.26,.715)
   }
   box(q,walls[home?2:i],0,2.09,-5.6,12.1,4.22,.25)
   box(q,wood,0,4.318,0,12.42,.211,13)
   for(let j=-2;j<=2;j++){
     box(q,wood,j*2.36,3.99,0,.18,.298,12)
     box(q,wood,j*2.36,2,-5.416,.152,4.1,.176)
   }
   for(let s of [-1,1]){
     box(q,walls[home?2:i],s*5.98,2.125,0,.132,4.25,12)
     for(let j=-1;j<=1;j++){
       const p=group(q,s*5.787,1.929,j*3.45);p.rotation.y=-s*PI/2
       box(p,wood,0,0,0,3.219,2.403,.208)
       box(p,'!#25506a',0,0,.117,2.999,2.174,.06)
       for(let k=-1;k<=1;k++)box(p,steel,k*.76,0,.19,.072,2.21,.062)
       box(p,steel,0,.132,.19,3.05,.071,.096)
       box(p,lightWood,0,-1.138,.178,3.382,.159,.346)
       for(let k=0;k<3;k++)box(p,ink,0,1.046-k*.122,.256,3.052,.084,.066)
       glow(p,'#8dbdf4',0,.03,.313,3.49,3.04,.204)
     }
     if(i!==0)pendant(q,s*2.42,-1.92,3.125)
     if([1,2,4,7].includes(i))books(q,s*3.55,-4.94,2.78,3.25)
     if([1,2,3,4,7].includes(i)){
       box(q,wood,s*3.82,.482,-.119,2.93,.962,1.235,.057)
       box(q,lightWood,s*3.82,1.019,-.119,3.039,.157,1.311,.046)
       shadow(q,s*3.82,.021,-.117,4.78,2.6)
       for(let j=0;j<6;j++)box(q,paper,s*4.35,1.104+j*.033,0,.6,.031,.386).rotation.y=.29*j
     }
   }
   if(!home){
     box(q,ink,0,2.41,-5.257,4.348,.823,.111)
     box(q,gold,0,1.977,-5.193,4.42,.038,.021)
     sign(q,labels[i],0,2.41,-5.174,.282)
     glow(q,'#ffb259',0,2.45,-5.073,6,1.77,.28)
   }
   clock(q,0,3.432,-5.254)
   if(i===0){
     for(let j=-9;j<=9;j++)for(let k=-9;k<=9;k++)box(q,(j+k)%2?'#50605d':'#e1b88b',k*.65,-.063,j*.65,.644,.121,.644)
     boothRoom(q,extras)
   }else{
     for(let k=-17;k<=17;k++)box(q,k%3?'#75483a':'#865741',k*.357,-.068,0,.35,.135,13)
     if(i!==3){
       box(q,i===1?'#453843':'#873b34',0,.006,0,4.228,.014,7.69)
       for(let s of [-1,1])for(let j=0;j<2;j++)box(q,gold,s*(2.02-j*.056),.015,0,.023,.006,7.51)
     }
   }
   if(i===1||home)radio(q,3.289,1.104,-.139)
   if(home){
     box(q,wood,-.743,.391,-3.515,2.113,.666,3.228,.098)
     box(q,paper,-.743,.784,-3.515,2.206,.288,3.295,.117)
     box(q,'#497489',-.743,.955,-3.012,2.231,.163,2.383,.059)
     for(let b=0;b<6;b++)box(q,'#7f97a8',-.743,1.043,-2.049-b*.334,2.175,.017,.045)
     box(q,paper,-.743,1.053,-4.588,1.364,.245,.692,.113)
     for(let i=0;i<9;i++){
       const x=-1.86+i*.46,y=2.826-.76*Math.sin(i*PI/8)
       oval(q,warm,x,y,-5.167,.065)
       glow(q,'#ffb951',x,y,-5.066,.91,.91,.648)
       if(i<8)beam(q,wood,[x,y,-5.189],[x+.46,2.826-.76*Math.sin((i+1)*PI/8),-5.189],.014)
     }
   }
   if(i===1){
     box(q,red,0,1.49,-5.243,1.74,.439,.133)
     sign(q,'ON  AIR',0,1.49,-5.155,.244,'!#fff397')
     for(let s of [-1,1]){
       const p=group(q,-3.543,1.57,-.169)
       box(p,ink,0,0,0,2.08,1.04,.24)
       cyl(p,steel,s*.481,0,.164,.404,.067,.404,32).rotation.x=PI/2
       for(let k=0;k<5;k++)cyl(p,ink,s*.481+.244*Math.sin(k*TAU/5),.244*Math.cos(k*TAU/5),.209,.089,.039).rotation.x=PI/2
     }
   }
   if(i===2){
     for(let s of [-1,1])clock(q,1.453*s,1.516,-5.212,.569)
     box(q,'#6e2931',3.18,1.159,.097,.821,.132,.632,.059)
     box(q,'#a84b36',3.18,1.237,.103,.653,.116,.589,.048)
     for(let j=0;j<4;j++)oval(q,gold,3.119+j*.089,1.298,.071,.021)
     for(let s of [-1,1]){cyl(q,paper,-3.452+s*.34,1.209,0,.108,.213,.07);cyl(q,paper,-3.452+s*.34,1.12,0,.164,.027)}
     oval(q,steel,-3.538,1.358,-.287,.241,.274,.241)
   }
   if(i===3){
     for(let s of [-1,1]){
       const wheel=group(q,s*3.622,1.55,-4.95)
       mesh(wheel,new T.TorusGeometry(1.254,.157,12,40),ink,0,0,0)
       for(let j=0;j<8;j++)box(wheel,steel,0,0,0,.104,2.597,.149).rotation.z=j*PI/8
       cyl(wheel,red,0,0,0,.332,.453).rotation.x=PI/2
     }
     for(let k=0;k<7;k++)beam(q,steel,[-4.9+k*.31,1.139,.27],[-4.98+k*.31,1.139,-.513],.042)
     cyl(q,gold,3.19,1.162,.25,.218,.117)
   }
   if(i===4){
     for(let j=0;j<5;j++)for(let k=0;k<5;k++){
       box(q,steel,.804*(j-2),.224+k*.316,-4.94,.78,.302,.826)
       box(q,paper,.804*(j-2),.225+k*.316,-4.514,.322,.108,.04)
     }
     box(q,red,0,1.47,-5.12,.592,.174,.049)
     box(q,red,0,1.47,-5.11,.171,.589,.068)
   }
   if(i===3||i===4){
     box(q,ink,3.381,1.144,0,1.273,.069,.842,.03)
     for(let s of [-1,1])box(q,paper,3.381+s*.289,1.191,0,.559,.043,.789).rotation.z=s*.048
   }
 }else{
   box(q,'#263346',0,-.122,0,12,.236,15)
   for(let j=-7;j<8;j++){
     box(q,'#473939',0,.017,j*.885,3.73,.058,.317)
     for(let s of [-1,1])box(q,steel,s*1.162,.069,j*.885,.129,.127,.896)
   }
   for(let j=-4;j<=4;j++){
     const z=j*2.07
     for(let s of [-1,1]){
       box(q,'#333145',s*4.586,1.042,z,.621,2.84,.728)
       box(q,steel,s*4.586,2.25,z,.781,.23,.869)
       box(q,i===5?neonRed:'!#88ccff',s*4.236,2,z,.122,.875,.138)
       glow(q,i===5?'#ff3c23':'#4a95ff',s*4.056,2,z,1.631,2.38,.92)
     }
     mesh(q,new T.TorusGeometry(4.587,.321,8,29,PI),i===5?'#34313a':'#523d4b',0,2.479,z)
   }
   if(i===6)for(let j=0;j<32;j++){
     const r=group(q,(j%2?-1:1)*(2.19+rand()*4),rand()*5,-rand()*8)
     if(j%3===0)clock(r,0,0,0,.2+rand()*.472)
     else box(r,j%2?paper:gold,0,0,0,.374,.507,.026)
     r.rotation.set(rand(),rand(),rand()*PI)
   }
 }
 let ring,particles
 if((spooky&&!home)||i===3){
   const buf=new Float32Array(720)
   for(let b=0;b<buf.length;b+=3){buf[b]=rand()*10-5;buf[b+1]=rand()*4.9;buf[b+2]=rand()*11-6}
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(buf,3))
   particles=new T.Points(geo,new T.PointsMaterial({color:i===6?'#a7fbff':'#ffc58f',size:.031,transparent:true,opacity:.81,depthWrite:false,blending:T.AdditiveBlending}))
   extras.add(particles)
 }
 if(spooky&&!home||i===3)ring=portal(extras,i===3?-3.19:0,i===3?1.66:-3.468,1.442)
 const npc=person(extras,chapters[home?6:i][2])
 const lamp=light(extras,i===5?'#fa3931':i===6?'#b759ef':'#ffaf5b',-1.72,2.899,-2.486,23,9)
 light(extras,i===6?'#56c6ff':'#ffca91',3.5,2.72,1.165,12,6)
 bake(q)
 return {root,ring,npc,lamp,particles,guests:extras.userData.guests}
}
const neonRed='!#ff6541'

