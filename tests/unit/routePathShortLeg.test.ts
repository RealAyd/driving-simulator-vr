import {describe,expect,it} from 'vitest';
import type {Road,Vec2} from '../../src/contracts';
import {routeLanePath} from '../../src/test/routePath';

// A right turn off one one-way road on to another through a short stretch between two joins (the map's Bredbury,
// Stockport Road West into Ashton Road: 9 m of Ashton Road between them, all three one lane, 3.5 m). Both corners'
// curves are cut back 5 m either side of their joins, which took the whole of the short stretch: the corner into it was
// skipped, and the next corner's curve, from the road before, cut inside it over the pavement.
const oneway=(id:string,centreline:Vec2[])=>({id,name:id,oneway:true,lanes:{count:1,width:3.5},centreline}) as unknown as Road;
const len=(r:Road)=>r.centreline.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-r.centreline[i]!.x,p.z-r.centreline[i]!.z),0);
const HALF=1.75;
const toSegment=(p:Vec2,a:Vec2,b:Vec2)=>{
  const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));
  return Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z);
};
const from=oneway('from',[{x:-103.3,z:384.5},{x:-145.4,z:409},{x:-154.8,z:413.5},{x:-161.8,z:417.6}]);
const short=oneway('short',[{x:-161.8,z:417.6},{x:-164.1,z:409.1}]);
const into=oneway('into',[{x:-164.1,z:409.1},{x:-167,z:396.9},{x:-169.3,z:387.2},{x:-180.3,z:326.6}]);
const roads=[from,short,into];
const fromRoad=(p:Vec2)=>Math.min(...roads.flatMap(r=>r.centreline.slice(1).map((q,i)=>toSegment(p,r.centreline[i]!,q))));
const onRoad=(x:number,z:number)=>fromRoad({x,z})<=HALF;

describe('lane path through a short stretch between two corners',()=>{
  const path=routeLanePath(roads.map(r=>({road:r,dir:1 as const,from:0,to:len(r)})),[],[],onRoad);

  it('drives both corners: the line keeps on the carriageway through them',()=>{
    const near=path.filter(p=>Math.hypot(p.x+162,p.z-414)<12);
    expect(near.length).toBeGreaterThan(4);
    for(const p of near)expect(fromRoad(p),`(${p.x.toFixed(1)}, ${p.z.toFixed(1)})`).toBeLessThanOrEqual(HALF);
  });

  it('goes through the short stretch, not across the corner before it',()=>{
    expect(Math.min(...path.map(p=>toSegment(p,short.centreline[0]!,short.centreline[1]!)))).toBeLessThan(.5);
  });
});

describe('lane path past a stub the plan steps across',()=>{
  // The same short stretch moved 7 m off, so it meets neither road (as a plan can step across a stub of the other
  // carriageway): the line keeps to the two roads it joins.
  const stub=oneway('stub',short.centreline.map(p=>({x:p.x+7,z:p.z})));
  const path=routeLanePath([from,stub,into].map(r=>({road:r,dir:1 as const,from:0,to:len(r)})),[],[],onRoad);

  it('does not go to it',()=>{
    expect(Math.min(...path.map(p=>toSegment(p,stub.centreline[0]!,stub.centreline[1]!)))).toBeGreaterThan(.5);
  });
});
