import {beforeAll,describe,expect,it} from 'vitest';
import {drive,loadScene} from './decisionDrive';
import {ALL_ROUTES} from '../../src/decision/routes';
import {decisionPath,routeParking} from '../../src/decision/plan';
import {drivingView} from '../../src/world/roundabouts';
import {boxesOverlap} from '../../src/world/obstacles';
import {NarrowPlaces,type Mover} from '../../src/actors/narrowPlaces';
import {pointAtAlong,sampleRoad} from '../../src/world/roadGeometry';
import type {Road,Vec2} from '../../src/contracts';

/**
 * The owner's report ("Ensure that there are no vehicles straying away"), Oban 1, Lynn Road: turning into it by the lights,
 * past a parked car with room for one, the learner's car met the cars coming the other way nose to nose beside it, one
 * after another, and stood there for 527 s, everyday cars run one into another round it.
 */
const OBAN=ALL_ROUTES.find(r=>r.id==='oban-1')!,LYNN=OBAN.challenges.findIndex(c=>c.id==='lynn-lights');

describe('Taking turns past parked cars (Lynn Road, Oban)',()=>{
  let places:NarrowPlaces,path:Vec2[],road:Road,parkedAt:number;
  // (Lynn Road by the lights: 6 m wide, a car parked on the side of those coming out.)
  const NEAR={x:332,z:529};
  beforeAll(async()=>{
    const {place,kerb,keepClear}=await loadScene(OBAN),roads=drivingView(place).roads;
    path=decisionPath(place,OBAN,keepClear)!;
    road=roads.find(r=>r.name==='Lynn Road'&&sampleRoad(r,NEAR.x,NEAR.z).distance<3)!;
    places=new NarrowPlaces(roads,[...kerb,...routeParking(OBAN)]);
    const both=places.places(road).filter(p=>!p.learner);
    expect(both).toHaveLength(1);
    parkedAt=(both[0]!.from+both[0]!.to)/2;
  },60_000);
  const reset=()=>{for(let i=0;i<3;i++)places.step(null,1/60)};
  /** One on Lynn Road, its middle `short` metres before the parked car going `dir` along the road. */
  const on=(id:string,dir:1|-1,short:number,speed=0,more:Partial<Mover>={}):Mover=>({id,halfLength:2.2,speed,ways:[{road,dir,at:parkedAt-dir*short,end:dir>0?1000:-1000,off:0}],...more});
  /** Path metres of the point of the learner's way nearest the parked car. */
  const wayAt=(along:number)=>{
    const p=pointAtAlong(road,along);let best=Infinity,at=0,s=0;
    path.forEach((q,i)=>{if(i)s+=Math.hypot(q.x-path[i-1]!.x,q.z-path[i-1]!.z);const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<best){best=d;at=s}});
    return at;
  };

  it('one going through is waited for short of it, where there is room for both; then the other goes',()=>{
    reset();
    places.step(null,1/60);
    expect(places.turn(on('a',1,4)).going).toBe(true);
    const wait=places.turn(on('b',-1,18));
    expect(wait.going).toBe(false);
    expect(wait.who).toBe('a');
    // (Its front stops with a car's length and more between it and the parked car.)
    expect(18-2.2-wait.room).toBeGreaterThan(5);
    // Out of it: now the other.
    places.step(null,1/60);places.turn(on('a',1,-12));
    places.step(null,1/60);places.step(null,1/60);
    expect(places.turn(on('b',-1,18)).going).toBe(true);
  });

  it('nobody goes in to stand beside the parked car: not with red lights, or a queue, just beyond it',()=>{
    reset();places.step(null,1/60);
    expect(places.turn(on('a',-1,16,0,{stopAt:()=>16+5})).who).toBe('queue');
    reset();places.step(null,1/60);
    expect(places.turn(on('a',-1,16,0,{queue:()=>({back:16+7,count:0})})).who).toBe('queue');
    reset();places.step(null,1/60);
    expect(places.turn(on('a',-1,16,0,{stopAt:()=>16+30,queue:()=>({back:16+30,count:0})})).going).toBe(true);
  });

  it('the learner waits for one already in it, before the junction; nobody else is let in, and it goes next',()=>{
    reset();
    const s=wayAt(parkedAt)-40,learner=(at:number,speed=6)=>({path,s:at,speed});
    places.step(learner(s-60),1/60);
    expect(places.turn(on('a',-1,4)).going).toBe(true);
    places.step(learner(s),1/60);places.turn(on('a',-1,4));
    const stop=places.learnerStop()!;
    expect(stop.who).toBe('a');
    // (Not in the junction it turns by, nor beside the parked car.)
    expect(wayAt(parkedAt)-stop.at).toBeGreaterThan(18);
    // (The next one coming stays outside; short of it, not up against the learner.)
    const next=places.turn(on('b',-1,24));
    expect(next.going).toBe(false);
    reset();places.step(learner(s),1/60);
    expect(places.learnerStop()).toBeNull();
    expect(places.turn(on('b',-1,22,4)).who).toBe('learner');
  });

  for(const seed of [5,8])it(`driven with everyday traffic (seed ${seed}), the learner's car is through in a few seconds, and no car is inside another`,async()=>{
    // (Before: stands of 18 s, a car taken off the road in view, 90 s for what now takes 50.)
    const inside:string[]=[];
    const g=globalThis as {__driveTrace?:(x:object)=>void};let n=0;
    g.__driveTrace=x=>{
      if(n++%15)return;
      const {car,everywhere}=x as {car:{position:Vec2};everywhere:()=>Array<{id:string;pose:{position:Vec2;heading:number};halfWidth:number;halfLength:number}>};
      const near=everywhere().filter(c=>Math.hypot(c.pose.position.x-car.position.x,c.pose.position.z-car.position.z)<100);
      const box=(c:typeof near[number])=>({id:c.id,cx:c.pose.position.x,cz:c.pose.position.z,heading:c.pose.heading,halfW:c.halfWidth-.03,halfD:c.halfLength-.03});
      near.forEach((a,i)=>near.slice(i+1).forEach(b=>{if(boxesOverlap(box(a),box(b)))inside.push(`${a.id} and ${b.id}`)}));
    };
    try{
      const r=await drive({},LYNN,30,seed,OBAN);
      expect(r.result).not.toBeNull();
      expect(r.longestStand,r.standAt).toBeLessThan(20);
      expect(r.driven).toBeLessThan(70);
      expect(r.retired).toEqual([]);
      expect([...new Set(inside)]).toEqual([]);
    }finally{delete g.__driveTrace}
  },300_000);
});
