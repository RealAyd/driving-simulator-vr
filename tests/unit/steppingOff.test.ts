import {expect,it} from 'vitest';
import {PassingVehicle} from '../../src/actors/passingVehicle';
import {PEDESTRIAN_RADIUS,onwardFrom} from '../../src/actors/pedestrian';
import type {PassingVehicleActorDef} from '../../src/contracts';
import {actorDefs} from '../../src/decision/actors';
import {decisionPath} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import {withStops} from '../../src/decision/stopLines';
import {surfaceAt} from '../../src/world/roadGeometry';
import {loadScene} from './decisionDrive';

// "Someone was stepping off the kerb": they stood 4 to 5 m back from it, one of them behind a fence (src/decision/onFootAt.ts).
it.each([['inverness-longman-drive-1','longman-pedestrian'],['inverness-longman-drive-1','henderson-pedestrian'],['macclesfield-1','hibel-crossing']])('%s, %s: whoever is stepping off the kerb has just left it',async(id,scenario)=>{
  const written=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(written);
  const app=withStops(place,written,decisionPath(place,written,keepClear)),find=(r:typeof written)=>r.challenges.find(c=>c.id===scenario)!.place.approach!;
  const at=find(app).when!.at,was=find(written).when!.at,on=(p:{x:number;z:number})=>surfaceAt(place,p.x,p.z)?.kind;
  // (A step out in the road, further along their way than where the route has them.)
  expect(on(at)).toBe('carriageway');
  expect(Array.from({length:16},(_,k)=>k*Math.PI/8).some(t=>on({x:at.x+2*Math.cos(t),z:at.z+2*Math.sin(t)})!=='carriageway')).toBe(true);
  expect(Math.hypot(at.x-was.x,at.z-was.z)).toBeGreaterThan(3);
},120_000);

// "Go: the pedestrian was across" came with them still in the road (111 questions), at Belfast 1 where their way stopped, and they
// were gone from sight half a metre on to the pavement.
it.each([['goodmayes-london-1','goodmayes-lights'],['wood-green-london-2','lordship-zebra'],['belfast-1','stockmans-pedestrian']])('%s, %s: the learner goes once they are across, and they walk on',async(id,scenario)=>{
  const written=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear,obstacles}=await loadScene(written),app=withStops(place,written,decisionPath(place,written,keepClear));
  const go=(r:typeof written)=>{const c=r.challenges.find(q=>q.id===scenario)!;return c.place[c.stages.find(s=>s.safe==='go')!.id]!.when!},on=(p:{x:number;z:number})=>surfaceAt(place,p.x,p.z)?.kind;
  expect(on(go(written).at)).toBe('carriageway');
  expect(on(go(app).at)).toBe('pavement');
  const def=actorDefs(app).find(d=>d.id===go(app).actor) as PassingVehicleActorDef,walker=new PassingVehicle({...def,delaySeconds:0});
  // (Round a lamp post, a bin or a sign, not through it.)
  const clear=(p:{x:number;z:number})=>!obstacles.firstCollision({position:{x:p.x,y:0,z:p.z},heading:0},PEDESTRIAN_RADIUS,PEDESTRIAN_RADIUS);
  walker.goneAtEnd=true;walker.onward=onwardFrom(place,def.path,clear);
  for(let i=0;i<60*60&&walker.present;i++)walker.fixedUpdate(1/60);
  const kerb={...walker.pose.position};let far=0;
  expect([walker.present,walker.seen]).toEqual([false,true]);
  for(let i=0;i<60*40;i++){walker.fixedUpdate(1/60);far=Math.max(far,Math.hypot(walker.pose.position.x-kerb.x,walker.pose.position.z-kerb.z));expect(on(walker.pose.position)).toBe('pavement')}
  expect(far).toBeGreaterThan(10);
  expect([walker.seen,walker.walkingOn]).toEqual([true,false]);
  const [a,b]=walker.onward.slice(-2) as [{x:number;z:number},{x:number;z:number}],post={x:a.x,z:a.z};
  expect(walker.onward.slice(1).every(clear)).toBe(true);
  expect(onwardFrom(place,def.path,p=>clear(p)&&Math.hypot(p.x-post.x,p.z-post.z)>.5)).not.toContainEqual(b);
},120_000);
