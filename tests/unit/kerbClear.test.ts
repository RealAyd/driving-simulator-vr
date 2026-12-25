import {describe,expect,it} from 'vitest';
import {decisionPath} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import kept from '../../src/decision/kerbClear.json';
import type {DecisionRoute} from '../../src/decision/route';
import type {KerbFootprint} from '../../src/world/townscape';
import {loadScene,segDistance} from './decisionDrive';

type P={x:number;z:number};
const env=(globalThis as {process?:{env:Record<string,string|undefined>}}).process?.env??{};
const wanted=env['KERB']?.split(',').map(s=>s.trim());
const routes=ALL_ROUTES.filter(r=>wanted&&(wanted.includes('all')||wanted.includes(r.id)));
/** Room the learner's car needs either side of its planned way (it cuts a little inside it), and a road user of its path. */
const LEARNER=1.35,USER=1.1;

/** The parked cars standing in the way of a line: as the drive checks measure it (to the car's middle), or its box within `room`. */
function inWay(kerb:readonly KerbFootprint[],line:readonly P[],room:number):KerbFootprint[]{
  return kerb.filter(k=>{
    const fx=Math.sin(k.heading),fz=-Math.cos(k.heading);
    const spine=[-1,-.5,0,.5,1].map(t=>({x:k.x+fx*t*(k.halfLength-k.halfWidth),z:k.z+fz*t*(k.halfLength-k.halfWidth)}));
    return line.some((p,i)=>{
      if(!i)return false;
      const a=line[i-1]!;
      if(Math.min(Math.hypot(a.x-k.x,a.z-k.z),Math.hypot(p.x-k.x,p.z-k.z))>12+Math.hypot(a.x-p.x,a.z-p.z))return false;
      return segDistance(a,p,k)<k.halfWidth+1.2||spine.some(q=>segDistance(a,p,q)<k.halfWidth+room);
    });
  });
}
/** Room a post leaves the learner's car (the middle of its way to the post's side), and a road user; and the biggest a post is. */
const POST={learner:1.05,car:.95,pedestrian:.3},POST_SIZE=.6;
async function standing(route:DecisionRoute):Promise<{taken:P[];of:number}>{
  const {place,layout,signs,kerb,furniture}=await loadScene(route,false);
  let posts=[...(layout?.colliders??[]),...signs.colliders].filter(c=>c.kind==='wall'&&Math.max(c.size.width,c.size.depth)<=POST_SIZE)
    .map(c=>({x:c.position.x,z:c.position.z,half:Math.max(c.size.width,c.size.depth)/2}));
  let left=kerb;const taken:P[]=[];
  const h=route.start.headingDeg*Math.PI/180,start=[-2.3,2.3].map(d=>({x:route.start.x+Math.sin(h)*d,z:route.start.z-Math.cos(h)*d}));
  // (Planned again without those taken away: the way passes parked cars wide, so it changes a little.)
  for(let n=0;n<8;n++){
    const path=decisionPath(place,route,[...left,...furniture.filter(f=>!taken.some(t=>t.x===f.x&&t.z===f.z))])!;
    const near=(line:readonly P[],room:number)=>posts.filter(q=>line.some((p,i)=>i>0&&segDistance(line[i-1]!,p,q)<q.half+room));
    const down=new Set([...near(path,POST.learner),...route.actors.flatMap(a=>near(a.path,a.kind==='pedestrian'?POST.pedestrian:POST.car))]);
    taken.push(...[...down].map(q=>({x:q.x,z:q.z})));posts=posts.filter(q=>!down.has(q));
    // (And the start itself: the way is planned round a car parked on it, but the learner's car is put down there.)
    const gone=new Set([...inWay(left,path,LEARNER),...inWay(left,start,LEARNER),...route.actors.flatMap(a=>inWay(left,a.path,a.kind==='pedestrian'?.4:USER))]);
    if(!gone.size&&!down.size)break;
    taken.push(...[...gone].map(k=>({x:k.x,z:k.z})));left=left.filter(k=>!gone.has(k));
  }
  return {taken,of:kerb.length};
}

describe('parked cars and posts taken out of the way of decision routes',()=>{
  it('names scenes the routes use, each place once',()=>{
    const scenes=new Set(ALL_ROUTES.map(r=>r.scene));
    for(const [scene,at] of Object.entries(kept as unknown as Record<string,[number,number][]>)){
      expect(scenes.has(scene),scene).toBe(true);
      expect(new Set(at.map(String)).size,scene).toBe(at.length);
    }
  });
  for(const route of routes)it(`${route.id}: those in the way`,async()=>{
    const {taken,of}=await standing(route);
    const {appendFileSync}=await import(/* @vite-ignore */ 'node:fs' as string);
    appendFileSync(env['OUT']??'kerbClear.jsonl',JSON.stringify({route:route.id,scene:route.scene,of,at:taken.map(p=>[+p.x.toFixed(1),+p.z.toFixed(1)])})+'\n');
  },300_000);
});
