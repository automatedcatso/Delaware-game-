import {defineConfig, loadEnv} from 'vite'
import {randomBytes} from 'node:crypto'
import {mkdirSync,existsSync,readFileSync,writeFileSync} from 'node:fs'
import handle from './api/game.js'

export default defineConfig(({mode})=>{
  Object.assign(process.env,loadEnv(mode,process.cwd(),['GEMINI_','GAME_']))
  const attach=server=>{
    mkdirSync('.tools',{recursive:true})
    if(!existsSync('.tools/cookie.local'))writeFileSync('.tools/cookie.local',randomBytes(32).toString('hex'),{flag:'wx'})
    process.env.GAME_COOKIE_SECRET ||= readFileSync('.tools/cookie.local','utf8')
    server.middlewares.use('/api/game',handle)
  }
  return {plugins:[{name:'delavere',configureServer:attach,configurePreviewServer:attach}],
    server:{fs:{deny:['.env','.env.*','**/.tools/**','**/.git/**','**/*.local','**/*.{crt,pem}']}},
    build:{chunkSizeWarningLimit:650}}
})
