// The turns two sets of a centre have in common, whoever is met there: those the app comes with and those in a folder. (The builder lets two share
// one at the most: choose.mjs.)
//
//   node tools/centres/sets/shared.mjs <centre> <folder with its sets> [more set files]
import fs from 'node:fs';
import {setEngine} from './engine.mjs';
import {loadCentre} from './centre.mjs';

const E=await setEngine();
const [key,dir,...more]=process.argv.slice(2),C=await loadCentre(E,key,true),S=/zebra|pedestrian crossing|stepping|meeting|bus|roadworks|pulling|moving off/i;
const of=(id,ch)=>({id,t:ch.filter(c=>!S.test(c.title)).map(c=>{const p=Object.values(c.place).at(-1).pause,a=Array.isArray(p)?{x:p[1],z:p[2]}:p.at;return {c:c.id,turn:c.turn,...a}})}),sets=[...C.sets.map(r=>of(r.id,r.challenges)),...[...fs.readdirSync(dir).filter(f=>f.startsWith(`${key}-`)&&/-\d+\.json$/.test(f)).map(f=>`${dir}/${f}`),...more].map(f=>{const s=JSON.parse(fs.readFileSync(f));return of(f.split('/').at(-1).replace('.json',''),s.challenges)})];
for(let i=0;i<sets.length;i++)for(let j=0;j<i;j++){const h=sets[i].t.filter(a=>sets[j].t.some(b=>a.turn===b.turn&&Math.hypot(a.x-b.x,a.z-b.z)<12));if(h.length)console.log(sets[j].id,sets[i].id,h.length,h.map(q=>q.c).join(' '))}process.exit(0)
