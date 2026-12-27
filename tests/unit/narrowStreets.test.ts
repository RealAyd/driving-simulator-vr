import {beforeAll,describe,expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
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
const OBAN=ALL_ROUTES.find(r=>r.id==='oban-1')!;

describe('Taking turns past parked cars (Lynn Road, Oban)',()=>{
  let places:NarrowPlaces,path:Vec2[],road:Road,parkedAt:number;
  // (Lynn Road by the lights: 6 m wide. Whatever the map parks there now, one car on the side of those coming out.)
  const NEAR={x:332,z:529};
  beforeAll(async()=>{
    const {place,kerb,keepClear}=await loadScene(OBAN),roads=drivingView(place).roads;
    path=decisionPath(place,OBAN,keepClear)!;
    road=roads.find(r=>r.name==='Lynn Road'&&sampleRoad(r,NEAR.x,NEAR.z).distance<3)!;
    const at=pointAtAlong(road,21),side=2.1,others=[...kerb,...routeParking(OBAN)].filter(q=>sampleRoad(road,q.x,q.z).distance>4);
    places=new NarrowPlaces(roads,[...others,{x:at.x-at.direction.z*side,z:at.z+at.direction.x*side,heading:Math.atan2(at.direction.x,-at.direction.z),halfWidth:.9,halfLength:2.2}]);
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

  it('one that comes out of a side road part way along it waits at the end of that for one already in it, and goes once that is out',()=>{
    // (Before: in it already, wherever it was, and nobody ever held it. Durham 2, St John's Road: 50 s.)
    reset();places.step(null,1/60);
    // (On the road beside the parked car, 4 m from where it is; the end of its own road 2.5 m off.)
    const joins=():Mover=>({id:'b',halfLength:2.2,speed:0,ways:[{road,dir:-1,at:parkedAt+1,end:-1000,off:4,mouth:2.5}]});
    places.turn(on('a',1,4));
    const wait=places.turn(joins());
    expect(wait.going).toBe(false);
    expect(wait.who).toBe('a');
    expect(wait.room).toBeCloseTo(2.5-2.2);
    places.step(null,1/60);places.turn(on('a',1,-12));
    places.step(null,1/60);places.step(null,1/60);
    expect(places.turn(joins()).going).toBe(true);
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

});

describe('Everyday traffic on a scenario\'s streets (Oban 1)',()=>{
  it('no vehicle drives into another, on narrow streets, at junctions or in a queue',async()=>{
    // (Before, round the learner's car standing in Lynn Road: 16 pairs in these four runs.)
    const {place,kerb}=await loadScene(OBAN),inside=new Set<string>();
    const learner={pose:{position:{x:325.3,y:0,z:526.9},heading:287*Math.PI/180},speed:0};
    for(const seed of [1,2,3,4]){
      const traffic=new Traffic(place,{count:30,buses:2,cycles:2,busStops:[],parked:[...kerb,...routeParking(OBAN)],learner:()=>learner,seed,ways:()=>[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:180});
      const box=(c:(typeof traffic.cars)[number])=>({id:c.id,cx:c.pose.position.x,cz:c.pose.position.z,heading:c.pose.heading,halfW:c.halfWidth-.03,halfD:c.halfLength-.03});
      for(let n=0;n<90*60;n++){
        traffic.fixedUpdate(1/60);
        if(n%15)continue;
        const cars=traffic.cars.filter(c=>c.visible);
        cars.forEach((a,i)=>cars.slice(i+1).forEach(b=>{if(Math.hypot(a.pose.position.x-b.pose.position.x,a.pose.position.z-b.pose.position.z)<12&&boxesOverlap(box(a),box(b)))inside.add(`${seed}: ${a.id} and ${b.id}`)}));
      }
    }
    expect([...inside]).toEqual([]);
  },180_000);
});

describe('A narrow place the learner waits at (Baldinnie Road, Glasgow Baillieston 2)',()=>{
  it('is not filled again and again with traffic put on the road inside it: those in it come out, and the learner goes',async()=>{
    // (Before, one was put there every 3 s, on its way to the learner: it stood for 734 s.)
    const route=ALL_ROUTES.find(r=>r.id==='glasgow-baillieston-2')!,{place,kerb,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!;
    const learner={pose:{position:{x:-71.1,y:0,z:-45.9},heading:130*Math.PI/180},speed:0},way={path,s:2457};
    for(const seed of [1,2,3]){
      const traffic=new Traffic(place,{count:30,buses:2,cycles:2,busStops:[],parked:[...kerb,...routeParking(route)],learner:()=>learner,seed,ways:()=>[],learnerWay:()=>way,oncoming:true,careful:true,motorbikes:false,range:180});
      let free=0;
      for(let n=0;n<60*60;n++){traffic.fixedUpdate(1/60);if(n>=20*60&&!traffic.learnerStop())free++}
      expect(free/60,`seed ${seed}`).toBeGreaterThan(30);
    }
  },180_000);
});

describe('Two narrow places close after each other on the learner\'s way (Beaumont Road and Countess Road, Nuneaton 1)',()=>{
  // The second filled up while the learner stood at the first: then it stood there again, for eight cars one after another (50 s).
  it('while the learner stands at the first for one in it, nobody new goes into the second; with nobody in the first, they do',async()=>{
    const route=ALL_ROUTES.find(r=>r.id==='nuneaton-1')!,{place,kerb,keepClear}=await loadScene(route),roads=drivingView(place).roads,path=decisionPath(place,route,keepClear)!;
    const places=new NarrowPlaces(roads,[...kerb,...routeParking(route)]);
    places.step({path,s:0,speed:0},1/60);
    type Part={place:object;from:number;to:number;way:1|-1};
    const inside=places as unknown as {own:Array<{learner:{line:number;to:number}}>;on(r:Road):Part[]};
    const k=inside.own.findIndex((p,i)=>{const next=inside.own[i+1];return !!next&&next.learner.line-p.learner.to<30&&next.learner.line-p.learner.line>24}),[first,second]=[inside.own[k]!,inside.own[k+1]!];
    /** One coming the learner's way through a place, its middle `short` metres before it (below 0: in it). */
    const comes=(id:string,p:object,short:number,speed:number):Mover=>{
      const road=roads.find(r=>inside.on(r).some(q=>q.place===p))!,q=inside.on(road).find(q=>q.place===p)!,dir=-q.way as 1|-1;
      return {id,halfLength:2.2,speed,ways:[{road,dir,at:dir>0?q.from-short:q.to+short,end:dir>0?1e4:-1e4,off:0}]};
    };
    const at=(taken:boolean)=>{
      for(let i=0;i<4;i++){places.step({path,s:first.learner.line-2.2,speed:0},1/60);if(taken)places.turn(comes('a',first,-2,2))}
      return places.turn(comes('b',second,14,4));
    };
    expect(at(true).who).toBe('learner');
    expect(at(false).going).toBe(true);
  },60_000);
});
