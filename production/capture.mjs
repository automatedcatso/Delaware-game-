// Direct the game's renderer at a fixed step for clean cuts, independent of capture speed.
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {writeFileSync,readFileSync,mkdirSync,existsSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const server=await createServer({server:{host:'127.0.0.1',port:5198,strictPort:true,hmr:false},logLevel:'error'})
await server.listen()
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1280,height:720}})
page.on('pageerror',e=>console.error(e.message))
page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,200))})
const take=readFileSync('production/director.txt','utf8')
await page.route('**/src/main.js*',async route=>{
 const r=await route.fetch()
 const code=(await r.text()).replaceAll('requestAnimationFrame(loop)','void 0')
 await route.fulfill({response:r,body:code+'\n'+take})
})
mkdirSync('.tools/film',{recursive:true})
const fps=24
try{
 await page.goto('http://127.0.0.1:5198/')
 await page.waitForFunction(()=>window.takeFrame)
 await page.evaluate(async()=>{await document.fonts.ready})
 const cuts=await page.evaluate(()=>window.shots)
 for(let k=0;k<cuts.length;k++){
   let start=cuts[k],end=cuts[k+1]??90
   const file='.tools/film/'+String(k).padStart(2,'0')
   if(process.env.TAKES&&!process.env.TAKES.split(',').includes(String(k)))continue
   if(process.argv.includes('--resume')&&existsSync(file+'.done'))continue
   const frames=Math.round((end-start)*fps)
   const args=['-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','-','-an','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-vf','fade=in:0:5,fade=out:'+Math.max(0,frames-6)+':6',file+'.mp4']
   const encoder=spawn('ffmpeg',args,{stdio:['pipe','inherit','inherit']})
   const ex=once(encoder,'exit')
   for(let n=0;n<frames;n++){
     await page.evaluate(args=>window.takeFrame(...args),[k,start+n/fps,n/frames])
     const buf=await page.screenshot({type:'jpeg',quality:94})
     if(n===Math.floor(frames/2))writeFileSync(file+'.jpg',buf)
     if(!encoder.stdin.write(buf))await once(encoder.stdin,'drain')
   }
   encoder.stdin.end()
   if((await ex)[0]!==0)throw Error('Encoding failed')
   writeFileSync(file+'.done','ok');console.log(new Date().toTimeString(),k,start,end)
 }
 writeFileSync('.tools/film/reel.txt',cuts.map((_,k)=>"file '"+String(k).padStart(2,'0')+".mp4'").join('\n'))
}finally{await browser.close();await server.close()}
