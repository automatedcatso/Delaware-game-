import {lines,cast,facts} from '../src/script.js'
import {pitch} from './narration.js'
const takes = Object.values(lines)
for(const [name,bio] of Object.entries(cast)) for(const line of [...bio.slice(3), ...Object.values(facts[name])]) takes.push([name,line])
console.log(JSON.stringify([...pitch.map(([,line])=>['Pitch',line]),...takes]))
