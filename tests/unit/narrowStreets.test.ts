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

describe('Two narrow places close after each other, traffic coming both ways (Charlestown Road, Craigavon 1)',()=>{
  // The way out of each filled with those waiting for the other, and two queues stood head-on for five minutes, the learner in one of them.
  const ROAD='charlestown-road-187096605';
  const scene=async()=>{
    const route=ALL_ROUTES.find(r=>r.id==='craigavon-1')!,s=await loadScene(route);
    return {route,place:s.place,parked:[...s.kerb,...routeParking(route)],path:decisionPath(s.place,route,s.keepClear)!};
  };
  it('one coming round the bend sees two stand between them, and waits before the second',async()=>{
    const {place,parked,path}=await scene(),learner={pose:{position:{x:path[0]!.x,y:0,z:path[0]!.z},heading:0},speed:0},way={path,s:0};
    const traffic=new Traffic(place,{count:3,buses:0,cycles:0,busStops:[],parked,learner:()=>learner,seed:1,ways:()=>[],learnerWay:()=>way,oncoming:true,careful:true,motorbikes:false,range:20_000});
    type Leg={endAlong:number;lengths:number[];lane:number};
    type Driver=Record<string,unknown>&{car:Traffic['cars'][number];leg:Leg;s:number};
    const inside=traffic as unknown as {location:{roads:Road[]};narrow:NarrowPlaces;drivers:Driver[];legOf(r:Road,dir:1|-1):Leg;place(d:Driver):void};
    traffic.fixedUpdate(1/60);
    const road=inside.location.roads.find(r=>r.id===ROAD)!,[first,second]=inside.narrow.places(road).filter(p=>!p.learner) as unknown as [{from:number;to:number},{from:number;to:number}];
    expect(second.from-first.to).toBeLessThan(25);
    // (Now and then a way turns off part way along: one that goes to the road's end.)
    const through=()=>{for(;;){const leg=inside.legOf(road,-1);if(leg.endAlong===0)return leg}},legs=new Map(inside.drivers.map(d=>[d,through()]));
    const at=(d:Driver,along:number,speed:number)=>{
      const leg=legs.get(d)!;
      Object.assign(d,{leg,next:null,upcoming:undefined,via:undefined,bend:undefined,waited:0,s:leg.lengths.at(-1)!+(leg.endAlong-along),lat:leg.lane});
      d.car.speed=speed;d.car.visible=true;inside.place(d);
    };
    const [a,b,c]=inside.drivers as [Driver,Driver,Driver];
    at(c,second.to+42,10);
    for(let n=0;n<10*60;n++){at(a,first.to+11,0);at(b,first.to+17,0);traffic.fixedUpdate(1/60)}
    const {along}=sampleRoad(road,c.car.pose.position.x,c.car.pose.position.z);
    expect(c.car.speed,'it stands').toBeLessThan(.2);
    expect(along-c.car.halfLength,'short of the second').toBeGreaterThan(second.to+2);
    expect(along,'not far short of it').toBeLessThan(second.to+20);
  },60_000);
  it('nobody goes into the second with two in it already and one coming through the first: on the learner\'s way as elsewhere',async()=>{
    const {place,parked,path}=await scene(),roads=drivingView(place).roads,road=roads.find(r=>r.id===ROAD)!;
    for(const planned of [null,{path,s:0,speed:0}]){
      const places=new NarrowPlaces(roads,parked),step=()=>places.step(planned,1/60);
      step();
      const [first,second]=places.places(road).filter(p=>!p.learner) as unknown as [{from:number;to:number},{from:number;to:number}];
      const on=(id:string,dir:1|-1,at:number):Mover=>({id,halfLength:2.2,speed:1,ways:[{road,dir,at,end:dir>0?1e4:-1e4,off:0}]});
      for(let i=0;i<3;i++){step();places.turn(on('coming',1,(first.from+first.to)/2));places.turn(on('one',-1,second.from));places.turn(on('two',-1,second.to))}
      expect(places.turn(on('three',-1,second.to+14)).who,planned?'on the learner\'s way':'elsewhere').toBe('queue');
    }
  },60_000);
});
