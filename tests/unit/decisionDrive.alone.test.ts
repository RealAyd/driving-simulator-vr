import {describe,expect,it} from 'vitest';
import {decisionPath} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import {withPassedTraffic} from '../../src/decision/passing';
import {withStops} from '../../src/decision/stopLines';
import {drive,loadScene,misplaced} from './decisionDrive';

/**
 * Each challenge practised on its own (from the results), as the app starts it: 30 m before its instruction, so a road
 * user set going further back has a shorter run-up than on the whole route. Each pause must still come as depicted.
 *
 *   ALONE=chelmsford-1,chelmsford-2 npx vitest run tests/unit/decisionDrive.alone.test.ts      (about 2 minutes a route)
 */
const wanted=(globalThis as {process?:{env:Record<string,string|undefined>}}).process?.env.ALONE?.split(',').map(s=>s.trim()).filter(Boolean)??[];
const ROUTES=ALL_ROUTES.filter(r=>wanted.includes(r.id));

(ROUTES.length?describe:describe.skip)('decision challenges practised on their own',()=>{
  for(const authored of ROUTES)it(`${authored.id}: every challenge comes as depicted`,async()=>{
    const {place,keepClear}=await loadScene(authored);
    const path=decisionPath(place,authored,keepClear),route=withPassedTraffic(withStops(place,authored,path),()=>1,path);
    const wrong:string[]=[];
    // (The first challenge starts where the route does: driven by decisionDrive.centre.test.ts.)
    for(let i=1;i<route.challenges.length;i++){
      const c=route.challenges[i]!,r=await drive({},i,0,undefined,route);
      if(!r.result||r.pauses.length!==c.stages.length)wrong.push(`${c.id}: ${r.pauses.length} of ${c.stages.length} pauses`);
      // (Touching anything fixed, the app's car stops there and never moves off.)
      for(const h of r.fixedHits)wrong.push(`${c.id}: touches ${h}`);
      for(const p of r.pauses){
        const w=p.at.place.when;
        if(!w||p.at.challenge.passed)continue;
        const out=misplaced(p);
        if(out)wrong.push(out);
      }
    }
    expect(wrong).toEqual([]);
  },3_000_000);
});
