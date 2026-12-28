import {describe,expect,it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {drivingView,prepareRoundabouts,roundaboutRings} from '../../src/world/roundabouts';
import {aroundRing,laneAfter,laneAt,lanesFor,makeRingLanes,ringLanes,project,stretchAt} from '../../src/world/roundaboutLanes';
import {decisionPath,ringWays} from '../../src/decision/plan';
import {AYLESBURY_ROUTE_1} from '../../src/decision/routes/aylesburyRoute1';
import {loadScene} from './decisionDrive';

const node=(m:string)=>import(/* @vite-ignore */ m);

/**
 * Lanes at roundabouts bigger than a mini, by the owner's rules (an approved driving instructor; roundaboutLanes.ts)
 * and Highway Code rule 186; and the way round in them, on Brentwood's Brook Street roundabout (M25 junction 28: a
 * ring of three lanes, about 600 m round).
 */
describe('roundabout lanes',()=>{
  // (Its last stretch, up to where it starts again, had the first piece's lanes: cars moved out there, over the pavement's tip, before the ring was
  // wider. King's Lynn, Hardwick.)
  it('each piece of a ring has its own lanes up to its very end, the last one too',()=>{
    const on=(from:number,to:number)=>Array.from({length:7},(_,i)=>{const a=from+(to-from)*i/6;return {x:40*Math.sin(a),z:-40*Math.cos(a)}});
    const ring=makeRingLanes([{centreline:on(0,Math.PI),lanes:{count:4,width:3.6}},{centreline:on(Math.PI,2*Math.PI),lanes:{count:3,width:3.6}}],[]);
    const lanes=[1,ring.length/2-1,ring.length/2+1,ring.length-10,ring.length-1].map(m=>stretchAt(ring,m).count);
    expect(lanes).toEqual([4,4,3,3,3]);
  });
  it('the lane for each exit',()=>{
    // Two lanes: the first exit on the left; straight on (the second exit) and to the right on the right.
    expect(lanesFor(2,1,3,'left')).toEqual([1]);
    expect(lanesFor(2,2,3,'ahead')).toEqual([2]);
    expect(lanesFor(2,3,3,'right')).toEqual([2]);
    // Three lanes: straight on in the middle; the third of five exits (about twelve o'clock) in the middle or right;
    // the third of three (to the right) on the right.
    expect(lanesFor(3,2,4,'ahead')).toEqual([2]);
    expect(lanesFor(3,3,5,'right')).toEqual([2,3]);
    expect(lanesFor(3,3,3,'right')).toEqual([3]);
    // From the third exit on, the right lane, whichever way the exit points (all the way round to the road beside the
    // way in reads as a left turn by its direction).
    expect(lanesFor(2,4,4,'left')).toEqual([2]);
    expect(lanesFor(2,3,4,'ahead')).toEqual([2]);
    expect(lanesFor(2,2,4,'left')).toEqual([1]);
    // Lane arrows on the map decide.
    expect(lanesFor(2,2,3,'ahead',[1,2])).toEqual([1,2]);
    // Out a lane at a time as the exits before go by: the third exit from the right lane of three, the middle lane
    // past the first, the left lane past the second.
    expect([0,1,2].map(p=>laneAfter(3,3,p))).toEqual([3,2,1]);
    expect([0,1,2,3].map(p=>laneAfter(2,4,p))).toEqual([2,2,2,1]);
  });

  it('Brook Street roundabout: found, three lanes, and round it in the right lane',async()=>{
    const {readFileSync}=await node('node:fs');
    const loc=parseLocation(JSON.parse(readFileSync('content/locations/brook-street-roundabout.json','utf8')));
    prepareRoundabouts(loc);
    const ring=roundaboutRings(loc).find(g=>[...g.roads].some(r=>r.name==='Brook Street Roundabout'));
    expect(ring).toBeDefined();
    const j=drivingView(loc).junctions.find(x=>x.id.startsWith('ring-'))!,r=ringLanes(j)!;
    expect(r.lanes).toBe(3);
    expect(r.length).toBeGreaterThan(550);
    // From Brook Street (from Brentwood, the A1023 westbound) to each way out: on in the lane for it, in the left lane
    // by the exit.
    const brook=loc.roads.find(x=>x.name==='Brook Street'&&x.oneway&&Math.hypot(x.centreline.at(-1)!.x-ring!.position.x,x.centreline.at(-1)!.z-ring!.position.z)<ring!.reach+4)!;
    const a=brook.centreline.at(-1)!,p=brook.centreline.at(-2)!,l=Math.hypot(a.x-p.x,a.z-p.z),inDir={x:(a.x-p.x)/l,z:(a.z-p.z)/l};
    const seen=new Set<string>();
    for(const e of r.exits){
      const b=drivingView(loc).roads.map(x=>x.centreline[0]!).find(q=>Math.abs(project(r,q).along-e)<1);
      if(!b)continue;
      const way=aroundRing(r,a,b,inDir,{x:0,z:-1});
      seen.add(`${way.exit}:${way.lane}`);
      // A quarter of the way along (on the ring, before any exit is passed for the first exit) it is in its lane;
      // just before the exit, in the left lane.
      const end=way.points.at(-Math.max(2,Math.round(way.points.length*.08)))!;
      expect(laneAt(r,end),`exit ${way.exit}`).toBe(1);
    }
    // The first exit from the left lane; further round from the right lanes.
    expect([...seen].some(s=>s==='1:1')).toBe(true);
    expect([...seen].some(s=>/^[3-9]:3$/.test(s))).toBe(true);
  });

  it('Haydon Road roundabout, fourth exit: the right lane in and round, left signal past the exit before',async()=>{
    const {place,keepClear}=await loadScene(AYLESBURY_ROUTE_1);
    const path=decisionPath(place,AYLESBURY_ROUTE_1,keepClear)!;
    const j=drivingView(place).junctions.filter(x=>ringLanes(x)).reduce((a,b)=>Math.hypot(a.position.x-684,a.position.z+78)<Math.hypot(b.position.x-684,b.position.z+78)?a:b),r=ringLanes(j)!;
    const on=path.map((p,i)=>({p,i})).filter(({p})=>Math.hypot(p.x-684,p.z+78)<30&&laneAt(r,p)>0);
    const first=on[0]!.i,last=on.at(-1)!.i;
    // The approach along Bicester Road (one way, two lanes): right of its middle 20 m before the ring.
    const road=place.roads.find(x=>x.id==='bicester-road-4626130')!,q=path[first-7]!;
    let left=0,near=Infinity;
    for(let k=1;k<road.centreline.length;k++){
      const a=road.centreline[k-1]!,b=road.centreline[k]!,dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;
      const t=Math.max(0,Math.min(1,((q.x-a.x)*dx+(q.z-a.z)*dz)/l/l)),d=Math.hypot(a.x+dx*t-q.x,a.z+dz*t-q.z);
      if(d<near){near=d;left=(q.x-a.x)*dz/l-(q.z-a.z)*dx/l}
    }
    expect(left).toBeLessThan(-1);
    // Round in the right lane past Haydon Road, Bicester Road east and Gatehouse Road; the left lane to leave.
    const gatehouse=r.exits[1]!,lanes=on.map(({p})=>({lane:laneAt(r,p),along:project(r,p).along}));
    for(const x of lanes.slice(3))if(x.along>95||x.along<gatehouse-2)expect(x.lane,`at ${x.along.toFixed(0)}`).toBe(2);
    expect(lanes.at(-3)!.lane).toBe(1);
    // The left signal: from just past Gatehouse Road until off the ring.
    const s=[0];for(let i=1;i<path.length;i++)s.push(s[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z));
    const way=ringWays(place,path).find(x=>x.on>s[first]!-3&&x.on<s[last]!)!;
    expect(way?.left).toBeDefined();
    const at=path[s.findIndex(c=>c>=way.left!)]!,round=project(r,at).along;
    expect(round).toBeGreaterThan(gatehouse);
    expect(round).toBeLessThan(gatehouse+8);
    expect(Math.abs(way.off-s[last]!)).toBeLessThan(4);
  },30000);
});
