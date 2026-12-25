import {describe,expect,it} from 'vitest';
import {parseLocation,type Vec2} from '../../src/contracts';
import {ALL_ROUTES} from '../../src/decision/routes';
import {decisionPath} from '../../src/decision/plan';
import {DecisionRunner} from '../../src/decision/runner';
import {drivable,Line,MOST} from '../../src/test/drivable';
import {LEARNER_CAR} from '../../src/vehicle/kinematics';
import {surfaceAt} from '../../src/world/roadGeometry';
import {loadScene} from './decisionDrive';

/** The way planned for the learner's car turns no more sharply than the car goes round (drivable.ts). */
describe('a way the car can drive',()=>{
  const road=(id:string,centreline:Vec2[])=>({id,name:id,centreline,lanes:{count:2,width:3},pavementWidth:2});
  const place=(...roads:object[])=>parseLocation({schemaVersion:1,id:'corner',name:'Corner',description:'',fidelity:'representative',drivingSide:'left',sources:[],reviewStatus:'unreviewed',
    roads,crossings:[],buildings:[],spawn:{position:{x:-1.5,z:190},headingDeg:0,roadId:'high'}});
  const HALF=.875;
  /** The sharpest turn of a way within the length it is measured over, from `from` to `to` (metres along it). */
  const sharpest=(way:Vec2[],from=4,to=Infinity)=>{const l=new Line(way);let most=0;for(let s=from;s<Math.min(l.length-4,to);s+=.25)most=Math.max(most,l.turn(s));return most};
  /** The first place where a side of the car is off the road. */
  const off=(p:ReturnType<typeof place>,way:Vec2[],from=2,to=Infinity)=>{
    const l=new Line(way);
    for(let s=from;s<Math.min(l.length-2,to);s+=.5){
      const m=l.at(s),f=l.dir(s);
      for(const u of [-1.6,0,1.6])for(const v of [-HALF,HALF]){const x=m.x+f.x*u-f.z*v,z=m.z+f.z*u+f.x*v;if(surfaceAt(p,x,z)?.kind!=='carriageway')return `${s.toFixed(1)} m: ${x.toFixed(1)}, ${z.toFixed(1)}`}
    }
    return '';
  };
  const run=(...pts:Vec2[]):Vec2[]=>pts.flatMap((p,i)=>{const q=pts[i+1];if(!q)return [p];const n=Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)/3);return Array.from({length:n},(_,k)=>({x:p.x+(q.x-p.x)*k/n,z:p.z+(q.z-p.z)*k/n}))});

  it('is left as it is where the car can go round it',()=>{
    const way=run({x:-1.5,z:180},{x:-1.5,z:60},{x:20,z:0},{x:20,z:-100});
    expect(drivable(place(road('high',[{x:0,z:200},{x:0,z:-200}])),way)).toBe(way);
  });

  const right=[road('high',[{x:0,z:200},{x:0,z:-200}]),road('side',[{x:0,z:0},{x:200,z:0}])],left=[road('high',[{x:0,z:200},{x:0,z:-200}]),road('side',[{x:0,z:0},{x:-200,z:0}])];
  // (Left, in lanes 3 m wide, no curve as wide as the car's fits the road from the middle of the lane: the gentlest that does.)
  it.each([['left',1.2,left,run({x:-1.5,z:180},{x:-1.5,z:1.5},{x:-180,z:1.5})],['right',MOST+.03,right,run({x:-1.5,z:180},{x:-1.5,z:-1.5},{x:180,z:-1.5})]] as const)('goes round a right-angled corner to the %s, all of it on the road',(_,most,roads,way)=>{
    const p=place(...roads),round=drivable(p,[...way]);
    expect(sharpest(way as Vec2[])).toBeGreaterThan(1.4);
    expect(sharpest(round)).toBeLessThan(most);
    expect(off(p,round)).toBe('');
    // (Back on the way before and after it.)
    expect(round[0]).toEqual(way[0]);expect(round.at(-1)).toEqual(way.at(-1));
    expect(round.filter(q=>way.includes(q)).length).toBeGreaterThan(way.length-10);
  });

  it('keeps clear of a car parked by the corner, or leaves the way as it was',()=>{
    const p=place(...right),way=run({x:-1.5,z:180},{x:-1.5,z:-1.5},{x:180,z:-1.5}),car={x:5.5,z:2.1,heading:Math.PI/2,halfWidth:.9,halfLength:2.2};
    const round=drivable(p,way,[car]);
    for(const q of round)expect(Math.hypot(Math.max(0,Math.abs(q.x-car.x)-2.2),Math.max(0,Math.abs(q.z-car.z)-.9)),`${q.x.toFixed(1)}, ${q.z.toFixed(1)}`).toBeGreaterThan(HALF);
  });

  // (On to a mini-roundabout and off it, where the way had a kink at each end of the ring; the car cut inside, over the kerb.)
  it.each([['brentwood-1',1108,-995],['brentwood-1',751,-783],['loughborough-2',-570,-439],['pembroke-dock-1',-749,90],['west-wickham-london-3',798,-288],['gateshead-1',183,811]] as const)('%s at %i, %i',async(id,x,z)=>{
    const {place:p,keepClear}=await loadScene(ALL_ROUTES.find(r=>r.id===id)!),way=decisionPath(p,ALL_ROUTES.find(r=>r.id===id)!,keepClear)!,l=new Line(way);
    let at=0;for(let s=0;s<l.length;s+=1){const a=l.at(s),b=l.at(at);if(Math.hypot(a.x-x,a.z-z)<Math.hypot(b.x-x,b.z-z))at=s}
    expect(Math.hypot(l.at(at).x-x,l.at(at).z-z)).toBeLessThan(6);
    expect(sharpest(way,at-12,at+12)).toBeLessThan(MOST+.05);
    // (Nor for a moment: over any 2 m no more than full lock takes it round, and a little. Past that the steering cuts across.)
    let moment=0;for(let s=at-12;s<at+12;s+=.25){const f=l.dir(s-1),g=l.dir(s+1);moment=Math.max(moment,Math.abs(Math.atan2(f.x*g.z-f.z*g.x,f.x*g.x+f.z*g.z)))}
    expect(moment).toBeLessThan(.6);
    expect(off(p,way,at-12,at+12)).toBe('');
  });

  // (Put down on the middle of the road, it set off over the line and across to its lane: 72 of the 172 places on 411 routes where
  // the car as driven was over a line or a kerb.)
  it.each(['belfast-1','slough-london-1','brecon-1','macclesfield-1','tolworth-london-3'])('%s: starts on its way, along it',async id=>{
    const r=ALL_ROUTES.find(r=>r.id===id)!,{place:p,keepClear}=await loadScene(r),way=decisionPath(p,r,keepClear)!,l=new Line(way);
    const at=new DecisionRunner(r,way,LEARNER_CAR,{car:()=>({x:0,z:0,heading:0,speed:0,steerAngle:0}),actor:()=>undefined,setSignal(){},say(){},freeze(){},paused(){},finished(){}}).startPose();
    let off=Infinity,f=l.dir(1);for(let s=0;s<20;s+=.1){const q=l.at(s),d=Math.hypot(q.x-at.x,q.z-at.z);if(d<off){off=d;f=l.dir(Math.max(1,s))}}
    expect(off).toBeLessThan(.15);
    expect(Math.sin(at.heading)*f.x-Math.cos(at.heading)*f.z).toBeGreaterThan(.95);
  });
  it('moving off from the kerb first, it starts at the kerb as written (Tilbury 1)',async()=>{
    const r=ALL_ROUTES.find(r=>r.id==='tilbury-1')!,{place:p,keepClear}=await loadScene(r);
    const at=new DecisionRunner(r,decisionPath(p,r,keepClear)!,LEARNER_CAR,{car:()=>({x:0,z:0,heading:0,speed:0,steerAngle:0}),actor:()=>undefined,setSignal(){},say(){},freeze(){},paused(){},finished(){}}).startPose();
    expect({x:at.x,z:at.z}).toEqual({x:r.start.x,z:r.start.z});
  });
});
