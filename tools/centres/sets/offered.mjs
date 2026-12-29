// Every scenario the builder would offer at a centre, whatever its sets have: a line of JSON each (its key, kind, where, what the screen says, the names put
// into its words, how far round it is kept clear and by how many circles from further back). For tests/unit/setBuilder.test.ts, and to see what a street gives.
//
//   node tools/centres/sets/offered.mjs <centre> [--ways 30]
import {ready,setEngine,survey} from './engine.mjs';
import {loops} from './loops.mjs';

const args=process.argv.slice(2),i=args.indexOf('--ways'),WAYS=i<0?30:+args.splice(i,2)[1],[key]=args;
if(!key){console.log('node tools/centres/sets/offered.mjs <centre> [--ways 30]');process.exit(2)}
const E=await setEngine(),C=await ready(E,key),seen=new Set();let ways=0;
for(const round of loops(C,C.G,{want:WAYS,seed:7919,tries:WAYS*60})){
  const v=survey(E,C,round,{carFrom:ways});if(!v)continue;ways++;
  for(const o of v.offers){
    const c=o.challenge,l=JSON.stringify({key:o.key,kind:o.kind,where:c.where,states:Object.values(c.place).map(p=>p.state),names:c.names??{},quiet:[c,...o.also?[o.also]:[]].map(q=>q.quiet.map(r=>r[2])),clear:(o.clear??[]).length});
    if(!seen.has(l)){seen.add(l);console.log(l)}
  }
}
console.error(`${ways} ways, ${seen.size} scenarios`);
await E.vite.close();process.exit(0);
