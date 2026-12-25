import fs from 'node:fs';
/** How long words take to say (seconds): their recordings (48 kbit/s), or by their length where there is none. */
export const long=(text,phraseFile,sentences)=>sentences(text).reduce((sum,s)=>{const f=`public/voice/examiner/${phraseFile(s)}`;return sum+(fs.existsSync(f)?fs.statSync(f).size/6000:s.length*.065)},0);
