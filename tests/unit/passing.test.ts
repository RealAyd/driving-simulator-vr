import {describe,expect,it} from 'vitest';
import {DECISION_ROUTES} from '../../src/decision/routes';
import {passingStage,STILL_TO_COME,withPassedTraffic} from '../../src/decision/passing';
import {decisionPath} from '../../src/decision/plan';
import {metresToMeet,samples} from '../../src/decision/gap';
import type {DecisionRoute} from '../../src/decision/route';
import {loadScene} from './decisionDrive';

const wayOf=async(r:DecisionRoute)=>{const {place,keepClear}=await loadScene(r);return decisionPath(place,r,keepClear)!};
const near=(path:readonly {x:number;z:number}[],q:{x:number;z:number})=>{let best=0,bd=Infinity,s=0;
  for(let i=0;i<path.length;i++){if(i)s+=Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z);const d=Math.hypot(path[i]!.x-q.x,path[i]!.z-q.z);if(d<bd){bd=d;best=s}}return best};

describe('give ways whose traffic has sometimes already passed',()=>{
  const route=DECISION_ROUTES.find(r=>r.id==='brentwood-4')!;
  it('Brentwood 4, The Drive mini-roundabout, is one',()=>{
    expect(passingStage(route.challenges.find(c=>c.id==='drive-mini')!)?.wait.id).toBe('approach');
  });
  it('waited for closer in when the dice say so, and asked to go at the line otherwise',async()=>{
    const waited=withPassedTraffic(route,()=>.9,await wayOf(route)).challenges.find(x=>x.id==='drive-mini')!,authored=route.challenges.find(x=>x.id==='drive-mini')!;
    expect(waited.stages).toEqual(authored.stages);
    const was=authored.place['approach']!.when!.at,now=waited.place['approach']!.when!.at;
    expect(Math.hypot(now.x-was.x,now.z-was.z)).toBeGreaterThan(3);
    const c=withPassedTraffic(route,()=>0).challenges.find(x=>x.id==='drive-mini')!;
    expect(c.stages.map(s=>s.id)).toEqual(['approach']);
    expect(c.stages[0]!.safe).toBe('go');
    expect(c.place['clear']).toBeUndefined();
  },120_000);
  it('waited for closer in, the road user is still to come: never alongside or gone on ahead of the car (Bredbury 1)',async()=>{
    const r=DECISION_ROUTES.find(x=>x.id==='bredbury-manchester-1')!,way=await wayOf(r),waited=withPassedTraffic(r,()=>.9,way);
    for(const c of r.challenges){
      const found=passingStage(c);if(!found)continue;
      const w=c.place[found.wait.id]!.when!,now=waited.challenges.find(x=>x.id===c.id)!.place[found.wait.id]!.when!,a=r.actors.find(x=>x.id===w.actor)!;
      const ls=near(way,c.place[found.wait.id]!.pause.at),m=metresToMeet(samples(way,ls,ls+35),a.path,near(a.path,now.at));
      const was=metresToMeet(samples(way,ls,ls+35),a.path,near(a.path,w.at))!;
      // (Brought closer only while it stays STILL_TO_COME from the car's way; where it is closer than that as depicted, left as it is.)
      expect(m,`${c.id}`).not.toBeNull();
      // (To within 2 m: the way measured here is the route's, not the app's rounded one.)
      expect(m!,`${c.id}`).toBeGreaterThanOrEqual(Math.min(was,a.speed*STILL_TO_COME)-2);
    }
    // The black car at the Interchange roundabout: brought in a little, still coming round; the white car on Lingard Lane, as depicted.
    const at=(id:string)=>waited.challenges.find(x=>x.id===id)!.place['approach']!.when!.at,authored=(id:string)=>r.challenges.find(x=>x.id===id)!.place['approach']!.when!.at;
    expect(Math.hypot(at('interchange-roundabout').x-authored('interchange-roundabout').x,at('interchange-roundabout').z-authored('interchange-roundabout').z)).toBeLessThan(6);
    expect(at('leave-test-centre')).toEqual(authored('leave-test-centre'));
  },120_000);
  it('without the car\'s way the road user is left where it is depicted',()=>{
    const c=withPassedTraffic(route,()=>.9).challenges.find(x=>x.id==='drive-mini')!;
    expect(c.place['approach']!.when!.at).toEqual(route.challenges.find(x=>x.id==='drive-mini')!.place['approach']!.when!.at);
  });
  it('every route stays consistent: each next names a stage that is there, with its place',()=>{
    let n=0;
    for(const r of DECISION_ROUTES)for(const c of withPassedTraffic(r,()=>0).challenges){
      const ids=new Set(c.stages.map(s=>s.id));
      for(const s of c.stages){expect(c.place[s.id],`${r.id}:${c.id}:${s.id}`).toBeDefined();for(const t of Object.values(s.next))if(t&&t!=='done')expect(ids.has(t)||t==='done',`${r.id}:${c.id}:${s.id}->${t}`).toBe(true)}
      if(r.challenges.find(x=>x.id===c.id)!.stages.length!==c.stages.length)n++;
    }
    expect(n).toBeGreaterThan(20);
    console.log('give ways that can be passed:',n);
  });
});
