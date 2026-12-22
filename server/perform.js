// Keep direction separate from player text. Only sanitized NPC responses reach this step.
const profiles={
 Alfred:['Charon','A middle-aged waiter in a quiet diner. Warm, American, a little distracted by his work.'],
 Kacy:['Leda','Young radio operator, inquisitive. Speaking off mic to a visitor, wary, a little breathless.'],
 Mary:['Gacrux','An elderly neighbour. Warm, intimate and reassuring with the faintest hint of unease.'],
 Elias:['Algenib','A tired middle-aged mechanic. Deep, worn, reluctant. Keeping his voice down, haunted by a memory.'],
 Evelyn:['Sulafat','Older woman, a retired nurse. Understated, gentle, thoughtful.'],
 Witness:['Orus','A distant, unnervingly quiet man trying to remember. Hesitant, almost whispering.'],
 Laurie:['Callirrhoe','A young woman remembering her childhood. Confide in a friend softly. Intimate, fragile, steady.'],
 Miso:['Leda','A tiny reassuring companion. Soft and bright, curious, thoughtful.'],
 Meloni:['Aoede','A protective older sister speaking to her younger sister. Sincere, personal, a little afraid.']
}
export async function perform(google,key,who,line,tone){
 const [voiceName,direction]=profiles[who]
 const part=await google(key,process.env.GEMINI_TTS_MODEL||'gemini-3.1-flash-tts-preview',{
  contents:[{parts:[{text:'Audio drama, close microphone. '+direction+' Mood: '+tone+'. Keep a natural conversational pace with small pauses. No introduction or extra words. Perform only the dialogue below.\n\n'+line}]}],
  generationConfig:{responseModalities:['AUDIO'],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName}}}}
 },18000)
 if(!part?.inlineData?.data||!part.inlineData.mimeType?.toLowerCase().includes('audio/'))throw Error('Speech unavailable')
 return part.inlineData.data
}
