import {PI,group,box,cyl,beam,oval,glow,rand} from './shape.js'

const gold='!#ffcc70',ink='#102330',iron='#345160',wood='#724134',coral='!#ff6852'
// Opposite the diner. Negative X faces the transmitter, positive X the rail spur.
import {sites} from './village.js'
export function northRoad(p,sign){
 const q=group(p,0,0,0)
 q.rotation.y=PI
 for(let i=1;i<sites.length;i++){
   const house=group(q,-sites[i][0],0,-sites[i][1]),h=[0,4.98,4.2,5.83,7.7,6.28][i]
   const face=[ink,'#283843','#804b32','#5a4a3d','#677879','#3a3835'][i]
   box(house,face,0,h*.5,-3.24,8.76,h,6.48)
   box(house,ink,0,h,-3.21,8.96,.217,6.67)
   box(house,ink,0,.106,.27,8.88,.204,.986)
   box(house,iron,0,.132,.649,8.91,.211,.271)
   for(let side of [-1,1]){
     if(i===2)box(house,'#352830',side*2.14,h+.866,-3.284,4.991,.241,7.078).rotation.z=-side*.438
     for(let j=0;j<2;j++)for(let f=0;f<=(i===4?2:i===3||i===5?1:0);f++){
       const x=side*(1.88+j*1.56),y=1.716+f*2.052
       box(house,ink,x,y,.043,1.346,1.716,.143)
       const on=rand()>.32
       box(house,on?'!#ac6232':'#405161',x,y,.12,1.173,1.524,.032)
       if(on)glow(house,'#ff8f3b',x,y,.207,2.08,2.81,.376)
       box(house,ink,x,y,.158,.065,1.552,.036)
       box(house,ink,x,y+.23,.164,1.215,.06,.047)
       for(let b=0;b<4;b++)box(house,iron,x,y+.72-b*.097,.154,1.194,.046,.056)
       box(house,iron,x,y-.86,.126,1.446,.095,.277)
     }
   }
   box(house,ink,0,1.503,.06,2.092,2.735,.167)
   box(house,i===2?wood:iron,0,1.474,.168,1.759,2.484,.082)
   box(house,i===2?gold:ink,0,1.974,.235,1.28,.903,.049)
   box(house,iron,0,1.95,.266,.085,.92,.044)
   oval(house,'#d09c58',.702,1.277,.252,.063)
   box(house,ink,0,3.254,.123,5.328,.915,.189)
   sign(house,['','W D L V    87.3','16   NORTH   ROAD','RAILWAY','HOSPITAL','TUNNEL    11'][i],0,3.262,.248,.372,i===1?coral:gold)
   box(house,ink,0,2.756,.512,3.79,.133,1.236)
   box(house,gold,0,2.671,.724,1.26,.061,.142)
   glow(house,'#ffb771',0,2.596,.982,4.66,2.29,.75)
   if(i===1){
     for(let j=0;j<9;j++)for(let side of [-1,1]){
       const x=(1-j*.11)*side,y=h+j
       beam(house,iron,[x,y,-1],[x-.11*side,y+1,-1],.061)
       beam(house,iron,[x,y,-1],[-x+.11*side,y+1,-1],.03)
     }
     oval(house,coral,0,h+9,-1,.133)
     glow(house,'#ff3e25',0,h+9,-1,2.4)
   }
   if(i===4){
     box(house,coral,0,5.8,.192,1.72,.415,.187)
     box(house,coral,0,5.8,.192,.415,1.72,.198)
     glow(house,'#ff4721',0,5.8,.39,5.24,5.24,.71)
   }
   if(i===3)for(let j=0;j<3;j++)cyl(house,wood,j*2-2,h+1.86,-1,.356,4.32,.617)
 }
}
