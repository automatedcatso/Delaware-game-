import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,visit,converse,has,find,rewind,ending} from '../src/story.js'

test('both visit orders reach the finale, a rewind removes a lie, and the gate respects evidence',()=>{
 for(const first of [1,2]){
   let s=fresh()
   function ask(i,q){
     assert.ok(visit(s,i))
     converse(s,q)
     assert.ok(has(s,i),'Missing clue at '+i)
     if(i===2)s.awake=true
   }
   ask(0,'Do you remember my sister Meloni?')
   find(s,9,'Scarf')
   const prompts=['','Can we play the recording?','Where did you find her coat?']
   ask(first,prompts[first])
   const second=3-first
   assert.ok(visit(s,second))
   assert.equal(s.people[second].paranoia,first===1?25:10)
   converse(s,prompts[second])
   ask(3,'Who was on the last train?')
   converse(s,'Listen to this recording. Do you hear the bell?')
   ask(4,'What does the tattoo mean?')
   converse(s,'How old is Mary?')
   ask(5,'I need to find my sister.')
   const before=structuredClone(s)
   converse(s,'[lie] I am here alone.')
   const after=rewind(before,s)
   assert.deepEqual(after.people,before.people)
   assert.ok(after.strain>before.strain)
   s=after
   ask(6,'What happened to you?')
   assert.equal(ending(s,'take'),1)
   s.anchored=true
   assert.deepEqual(['take','chase','seal'].map(c=>ending(s,c)),[0,2,3])
 }
})
