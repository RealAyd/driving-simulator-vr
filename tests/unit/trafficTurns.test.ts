import {describe,expect,it} from 'vitest';
import {parseLocation,type Location,type Pose} from '../../src/contracts';
import {loadScene} from './decisionDrive';
import {ALL_ROUTES} from '../../src/decision/routes';
import {Traffic} from '../../src/actors/traffic';
import goodmayesJson from '../../content/locations/goodmayes.json';

// Tolworth 3, pattern 14: a cycle had made up its mind to turn right with the learner 50 m off, was held up behind another car, and
// turned four seconds later across the learner's bows, 9 m off at 11 m/s: touched.
describe('everyday traffic turning right off its road',()=>{
  const base=parseLocation(goodmayesJson),like=base.roads.find(r=>r.name&&!r.oneway&&r.lanes.count===2)!;
  const road=(id:string,at:ReadonlyArray<readonly [number,number]>)=>({...structuredClone(like),id,name:id==='side'?'side':'main',oneway:false,speedLimitMph:30,ends:undefined,centreline:at.map(([x,z])=>({x,z}))});
  const place={...structuredClone(base),buildings:[],junctions:[],signals:[],crossings:[],furniture:[],parkedCars:[],areas:[],
    roads:[road('west',[[-200,0],[0,0]]),road('east',[[0,0],[200,0]]),road('side',[[0,0],[0,120]])],spawn:{position:{x:0,y:0,z:0},headingDeg:270}} as unknown as Location;
  type Leg={road:{id:string};lane:number;lengths:number[];points:Array<{x:number;z:number}>};
  type Inside={location:{roads:Array<{id:string}>};drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number];leg:Leg;s:number}>;legOf(r:unknown,dir:1|-1):Leg;waysOn(l:Leg,kind:string):Array<{make():Leg}>;place(d:unknown):void};
  /** One going east, `short` of the junction, that has decided to turn right; held to walking pace for 2 s. The learner comes the other
   * way from `from` metres beyond, at `speed`. When it turned, how near the two came, and where the learner was. */
  const turn=(from:number,speed:number,short=7,count=1)=>{
    const learner={pose:{position:{x:from,y:0,z:1.6},heading:-Math.PI/2} as Pose,speed};
    const traffic=new Traffic(place,{count,buses:0,cycles:0,parked:[],learner:()=>learner,seed:1,careful:true,oncoming:true,motorbikes:false,range:400}),inside=traffic as unknown as Inside;
    traffic.fixedUpdate(1/60);
    const set=(d:Inside['drivers'][number],leg:Leg,s:number)=>{
      const side=inside.waysOn(leg,'car').map(o=>o.make()).find(l=>l.road.id==='side');
      Object.assign(d,{leg,next:null,upcoming:side??undefined,via:undefined,bend:undefined,s,lat:leg.lane,waited:0,atLine:'going',signal:'right'});d.car.visible=true;d.car.speed=1.5;inside.place(d);
    };
    const west=inside.location.roads.find(r=>r.id==='west')!,d=inside.drivers[0]!,leg=([1,-1] as const).map(k=>inside.legOf(west,k)).find(l=>l.points.at(-1)!.x>l.points[0]!.x)!;
    set(d,leg,leg.lengths.at(-1)!-short);
    for(const o of inside.drivers.slice(1))o.car.visible=false;
    let near=Infinity,turned=NaN,learnerAt=NaN;
    for(let t=0;t<30;t+=1/60){
      learner.pose.position.x-=learner.speed/60;
      if(t<2)d.car.speed=Math.min(d.car.speed,1.5);
      traffic.fixedUpdate(1/60);
      const p=d.car.pose.position;
      near=Math.min(near,Math.hypot(Math.max(0,Math.abs(p.x-learner.pose.position.x)-2.15),Math.max(0,Math.abs(p.z-learner.pose.position.z)-.9)));
      if(Number.isNaN(turned)&&p.z>.5){turned=t;learnerAt=learner.pose.position.x}
      if(p.z>12)break;
    }
    return {near,turned,learnerAt};
  };
  it('looks again before it turns: the learner comes on from 60 m at 11 m/s, and is let by',()=>{
    for(const from of [70,60,50,45]){
      const r=turn(from,11);
      expect(r.turned,`${from} m: it turns`).toBeGreaterThan(0);
      expect(r.learnerAt,`${from} m: the learner past the junction by then`).toBeLessThan(-1);
    }
  });
  it('goes on with the learner a long way off, or standing there for it',()=>{
    expect(turn(190,5).learnerAt).toBeGreaterThan(60);
    const r=turn(20,0);
    expect(r.turned).toBeGreaterThan(0);
    expect(r.turned).toBeLessThan(15);
  });
});

// Herne Bay 1, Gorse Lane: a car turning in stopped half way round for one coming out, its tail across the road, and the learner ran into it.
describe('everyday traffic turning left where one stands coming out',()=>{
  type At={position:{x:number;y:number;z:number};heading:number};
  type Leg={road:{id:string};dir:1|-1;exit?:{road:{id:string}};lane:number;lengths:number[]};
  type Inside={location:{roads:Array<{id:string}>};drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number];leg:Leg;s:number;lat:number}>;legOf(r:unknown,dir:1|-1):Leg;place(d:unknown):void};
  /** One comes out, standing for 9 s, `over` metres towards the middle of the side road from its lane. Where the one turning in is after 8 s, and at the end. */
  const turnIn=async(over:number)=>{
    const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='herne-bay-1')!),learner={pose:{position:{x:120,y:0,z:300},heading:0} as Pose,speed:0};
    const traffic=new Traffic(place,{count:2,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,careful:true,oncoming:true,motorbikes:false,range:20_000}),inside=traffic as unknown as Inside;
    traffic.fixedUpdate(1/60);
    const road=(id:string)=>inside.location.roads.find(r=>r.id===id)!,side=road('gorse-lane-4541721'),main=road('hunters-forstal-road-4001251');
    let leg:Leg|undefined;
    for(let k=0;k<400&&!leg;k++){const l=inside.legOf(main,-1);if(l.exit?.road===side)leg=l}
    const out=inside.legOf(side,-1),[a,b]=inside.drivers as [Inside['drivers'][number],Inside['drivers'][number]],fresh={next:null,upcoming:undefined,via:undefined,bend:undefined,waited:0,atLine:undefined};
    Object.assign(a,fresh,{leg,s:leg!.lengths.at(-1)!-30,lat:leg!.lane});Object.assign(b,fresh,{leg:out});
    a.car.speed=9;a.car.visible=b.car.visible=true;inside.place(a);
    let then:At|undefined;
    for(let t=0;t<30;t+=1/60){
      if(t<9){b.s=out.lengths.at(-1)!-7;b.lat=out.lane-over;b.car.speed=0;inside.place(b)}
      traffic.fixedUpdate(1/60);
      if(!then&&t>=8)then=structuredClone(a.car.pose) as At;
    }
    return {then:then!,end:a.car.pose};
  };
  const HEADING_WEST=250*Math.PI/180;
  it('waits in its own lane while the way in is taken, and then goes in',async()=>{
    const r=await turnIn(1.8);
    expect(Math.abs(r.then.heading-HEADING_WEST+(r.then.heading<0?2*Math.PI:0)),'barely turned').toBeLessThan(.35);
    expect(r.end.position.z,'in the side road').toBeGreaterThan(260);
  },60_000);
  it('goes straight on in past one that stands in its own lane',async()=>{
    expect((await turnIn(0)).then.position.z).toBeGreaterThan(251);
  },60_000);
});

// Leicester 1, New Star Road over both halves of Thurmaston Lane: cars followed each other into the gap between them, one after another
// across the learner's half, and it stood there for good.
describe('everyday traffic at a road across its own',()=>{
  type Leg={road:{id:string};dir:1|-1;lane:number;endAlong:number;lengths:number[]};
  type Inside={location:{roads:Array<{id:string}>};drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number];s:number}>;legOf(r:unknown,dir:1|-1):Leg;place(d:unknown):void};
  it('waits short of it until there is room past it, and then goes over',async()=>{
    const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='leicester-cannock-street-1')!),learner={pose:{position:{x:-340,y:0,z:60},heading:0} as Pose,speed:0};
    const traffic=new Traffic(place,{count:2,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,careful:true,oncoming:true,motorbikes:false,range:20_000}),inside=traffic as unknown as Inside;
    traffic.fixedUpdate(1/60);
    const leg=inside.legOf(inside.location.roads.find(r=>r.id==='new-star-road-320559294'),-1),[a,b]=inside.drivers as [Inside['drivers'][number],Inside['drivers'][number]],fresh={leg,lat:leg.lane,next:null,upcoming:undefined,via:undefined,bend:undefined,waited:0,atLine:undefined};
    const end=leg.lengths.at(-1)!,middle={x:-401.74,z:180.22},off=()=>Math.hypot(a.car.pose.position.x-middle.x,a.car.pose.position.z-middle.z);
    Object.assign(a,fresh,{s:end-60});Object.assign(b,fresh);a.car.speed=9;a.car.visible=b.car.visible=true;inside.place(a);
    let then=0;
    for(let t=0;t<40;t+=1/60){
      if(t<14){b.s=end-5;b.car.speed=0;inside.place(b)}
      traffic.fixedUpdate(1/60);
      if(t<14)then=off();
    }
    expect(then,'its middle short of the middle of the road across').toBeGreaterThan(4);
    expect(then,'up to it').toBeLessThan(9);
    expect(a.s>end-10||(a as {leg?:Leg}).leg!==leg,'over it').toBe(true);
  },60_000);
});

// Dundee 1, Coupar Angus Road: it came to its right turn at 12 m/s, slowed from 20 m off, and stood with its nose round in the oncoming
// lane, a hand's width from the learner's car.
describe('everyday traffic waiting to turn right at the end of its road',()=>{
  type Leg={road:{id:string};dir:1|-1;lane:number;lengths:number[];points:Array<{x:number;z:number}>};
  type Inside={location:{roads:Array<{id:string}>};drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number];s:number}>;legOf(r:unknown,dir:1|-1):Leg;waysOn(l:Leg,kind:string):Array<{make():Leg}>;place(d:unknown):void};
  for(const known of [true,false])it(`stands in its own lane while the learner comes, however fast it came to the turn (${known?'their way known':'a free drive'})`,async()=>{
    const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='dundee-1')!),from={x:-575.7,z:-184.8},to={x:-579.9,z:-218.1},learner={pose:{position:{x:0,y:0,z:0},heading:0} as Pose,speed:7};let along=0;
    const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,careful:known,oncoming:true,motorbikes:false,range:20_000,...known?{learnerWay:()=>({path,s:along+30})}:{}}),inside=traffic as unknown as Inside;
    const l=Math.hypot(to.x-from.x,to.z-from.z),u={x:(to.x-from.x)/l,z:(to.z-from.z)/l},path=Array.from({length:30},(_,i)=>({x:from.x+u.x*(i*5-30),z:from.z+u.z*(i*5-30)})),on=(s:number)=>{along=s;learner.pose={position:{x:from.x+u.x*s,y:0,z:from.z+u.z*s},heading:Math.atan2(u.x,-u.z)}};
    on(-20);traffic.fixedUpdate(1/60);
    const road=inside.location.roads.find(r=>r.id==='coupar-angus-road-23961860')!,leg=([1,-1] as const).map(k=>inside.legOf(road,k)).find(q=>Math.hypot(q.points.at(-1)!.x+577,q.points.at(-1)!.z+220)<12)!,end=leg.points.at(-1)!,back=leg.points.at(-2)!;
    const way=Math.atan2(end.x-back.x,back.z-end.z),turned=(p:{x:number;z:number},q:{x:number;z:number})=>{const h=Math.atan2(q.x-p.x,p.z-q.z)-way;return Math.atan2(Math.sin(h),Math.cos(h))};
    const upcoming=inside.waysOn(leg,'car').map(o=>o.make()).find(n=>turned(n.points[0]!,n.points[1]!)>.8)!;
    const d=inside.drivers[0]!;
    Object.assign(d,{leg,s:leg.lengths.at(-1)!-45,lat:leg.lane,next:null,upcoming,via:undefined,bend:undefined,waited:0,atLine:undefined});d.car.speed=12;d.car.visible=true;inside.place(d);
    let most=0;
    for(let t=0;t<7;t+=1/60){on(-20+7*t);traffic.fixedUpdate(1/60);const h=d.car.pose.heading-way;most=Math.max(most,Math.abs(Math.atan2(Math.sin(h),Math.cos(h))))}
    expect(d.s,'up to the turn').toBeGreaterThan(leg.lengths.at(-1)!-16);
    expect(most,'turned (radians)').toBeLessThan(.35);
  },60_000);
});
