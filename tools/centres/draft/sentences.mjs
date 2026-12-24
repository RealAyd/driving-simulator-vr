// node sentences.mjs <route-id>... : instructions these routes say that no other route says, and whether the examiner's clip exists.
import fs from 'node:fs';
import {engine} from './lib.mjs';
const ids=process.argv.slice(2);const E=await engine();
const {ALL_ROUTES:DECISION_ROUTES}=await E.L('/src/decision/routes/index.ts');
const ph=await E.L('/src/audio/phrases.ts');
const others=new Set(DECISION_ROUTES.filter(r=>!ids.includes(r.id)).flatMap(r=>r.challenges.map(c=>c.instruction)));
for(const id of ids){const r=DECISION_ROUTES.find(x=>x.id===id);const mine=[...new Set(r.challenges.map(c=>c.instruction))];
  const fresh=mine.filter(t=>!others.has(t));
  const clip=t=>{try{const f=ph.phraseFile(t);return fs.existsSync(`public/voice/examiner/${f}`)||fs.existsSync(`public/voice/${f}`)?'clip':'NO CLIP'}catch(e){return '?'}};
  console.log(id,'new sentences:',fresh.length?fresh.map(t=>`"${t}" (${clip(t)})`).join('; '):'none','| without a clip:',mine.filter(t=>clip(t)!=='clip').map(t=>`"${t}"`).join('; ')||'none')}
await E.vite.close();process.exit(0);
