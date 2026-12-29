import {describe,expect,it} from 'vitest';
import {gapBetween,loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {decisionPath,routeParking} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {Road} from '../../src/contracts';

type Leg={lane:number;lengths:number[]};
type Inside={drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number]}>;legOf(road:Road,dir:1|-1,at:undefined,kind:string):Leg;place(d:unknown):void;location:{roads:Road[]}};

/**
 * One everyday car on `road`, some `far` m ahead of the learner's, coming towards it at `speed`: how near it comes, whether it gets by,
 * how slowly at its slowest, how near it comes to one parked (its sides .15 m in). The learner's car stands on its way at the point of it nearest `at`, `over` m towards the middle.
 */
async function meet(id:string,at:{x:number;z:number},over:number,road:string,far:number,speed:number,bus=false){
  const route=ALL_ROUTES.find(r=>r.id===id)!,{place,kerb,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!;
  const off=(p:{x:number;z:number})=>Math.hypot(p.x-at.x,p.z-at.z),near=path.reduce((best,p,i)=>off(p)<off(path[best]!)?i:best,0),a=path[near]!,b=path[near+1]!;
  const along=path.slice(1,near+1).reduce((l,p,i)=>l+Math.hypot(p.x-path[i]!.x,p.z-path[i]!.z),0);
  const heading=Math.atan2(b.x-a.x,-(b.z-a.z)),me={x:a.x+Math.cos(heading)*over,z:a.z+Math.sin(heading)*over};
  const learner={pose:{position:{x:me.x,y:0,z:me.z},heading},speed:0};
  const traffic=new Traffic(place,{count:1,buses:bus?1:0,cycles:0,parked:[...kerb,...routeParking(route)],learner:()=>learner,seed:4,ways:()=>[],learnerWay:()=>({path,s:along}),oncoming:true,careful:true,motorbikes:false,range:180}),inside=traffic as unknown as Inside;
  traffic.fixedUpdate(1/60);
  const d=inside.drivers[0]!,on=inside.location.roads.find(r=>r.id===road)!,ahead=()=>{const p=d.car.pose.position;return (p.x-me.x)*Math.sin(heading)-(p.z-me.z)*Math.cos(heading)};
  const put=(leg:Leg,s:number)=>{Object.assign(d,{leg,next:null,upcoming:undefined,s,lat:leg.lane,backing:undefined,yieldTo:undefined,waited:0});inside.place(d)};
  let from:[Leg,number]|undefined;
  // (Its way may turn off before there, by chance: another, until it goes so far.)
  for(let k=0;k<9&&!from;k++)for(const dir of [1,-1] as const){
    const leg=inside.legOf(on,dir,undefined,bus?'bus':'car');
    for(let s=0;s<leg.lengths.at(-1)!;s++){put(leg,s);if(Math.abs(ahead()-far)<=1&&Math.cos(d.car.pose.heading-heading)<-.95)from=[leg,s]}
  }
  expect(from).toBeDefined();
  put(...from!);d.car.visible=true;d.car.speed=speed;
  const stood=[...kerb,...routeParking(route)];
  let gap=Infinity,slowest=Infinity,by=false,parked=Infinity;
  for(let k=0;k<15*60&&!by;k++){
    traffic.fixedUpdate(1/60);
    const {pose,halfWidth,halfLength,speed:v}=d.car;
    gap=Math.min(gap,gapBetween({...me,heading,halfWidth:.9,halfLength:2.15},{x:pose.position.x,z:pose.position.z,heading:pose.heading,halfWidth,halfLength}));
    slowest=Math.min(slowest,v);by=ahead()<-6;
    for(const q of stood)if(Math.hypot(q.x-pose.position.x,q.z-pose.position.z)<9)parked=Math.min(parked,gapBetween({x:q.x,z:q.z,heading:q.heading??0,halfWidth:q.halfWidth??.9,halfLength:q.halfLength??2.2},{x:pose.position.x,z:pose.position.z,heading:pose.heading,halfWidth:halfWidth-.15,halfLength}));
  }
  return {gap,slowest,by,parked};
}

describe('An everyday car meeting the learner\'s car',()=>{
  // Cumnock 1, Barrhill Road: it kept to its lane and went by a third of a metre off, with road to spare on its other side.
  it('moves over in good time where the road has the room, without stopping',async()=>{
    const r=await meet('cumnock-1',{x:-99.5,z:-391.3},.3,'barrhill-road-119901770',39,8);
    expect(r.by).toBe(true);
    expect(r.gap).toBeGreaterThan(.5);
    expect(r.slowest).toBeGreaterThan(1);
  },120_000);
  // Pembroke Dock 2, London Road: with the learner's car standing just past where the road splits, it stopped there and stayed.
  it('gets by one standing just past where the road splits',async()=>{
    const r=await meet('pembroke-dock-2',{x:708.1,z:274.3},0,'london-road-1415420096',24,9.8);
    expect(r.by).toBe(true);
    expect(r.gap).toBeGreaterThan(.3);
    expect(r.slowest).toBeGreaterThan(1);
  },120_000);
  // Knaresborough 1, York Road: past the split it came back to the middle of its half at once, its nose swinging round at the learner's car.
  it('stays out past a split until it is by',async()=>{
    const r=await meet('knaresborough-1',{x:421,z:-516.8},0,'york-road-634101674',12,3);
    expect(r.by).toBe(true);
    expect(r.gap).toBeGreaterThan(.32);
  },120_000);
  // Cookstown 1, Sandholes Road: kept over by the learner's car, it saw the parked one ahead of it from 4 m only, and drove into its back at 4.7 m/s.
  it('kept over for it with a parked car ahead, slows in time to stop behind that one',async()=>{
    const r=await meet('cookstown-1',{x:-474.5,z:461.5},0,'sandholes-road-1075604897',42,6);
    expect(r.by).toBe(true);
    expect(r.gap).toBeGreaterThan(.5);
    expect(r.parked).toBeGreaterThan(.1);
  },120_000);
  // Two one-way roads drawn to meet a two-way one at a point: both ways pinch in to it.
  it.each([['tilbury-1','Marshfoot Road',{x:394,z:-674.2},'marshfoot-road-103581677',26,10],['stafford-2','Doxey Road',{x:-336.2,z:224.7},'doxey-road-39358380',24,7.5],
    // (Where a one-way half runs into the two-way road: it stood .3 m off letting the learner by, who waited for it, 40 s.)
    ['bristol-kingswood-5','Station Road Link',{x:255.3,z:427.7},'station-road-link-4907930',24,8]] as const)('moves over where the two ways run closer than their lanes (%s, %s: stopped 0.1 m apart)',async(id,_,at,road,far,speed)=>{
    const r=await meet(id,at,0,road,far,speed);
    expect(r.by).toBe(true);
    expect(r.gap).toBeGreaterThan(.3);
    expect(r.slowest).toBeGreaterThan(1);
  },120_000);
  it('a bus does not put its nose into the learner\'s car there',async()=>{
    expect((await meet('tilbury-1',{x:397.1,z:-673.3},0,'marshfoot-road-103581677',32,9,true)).gap).toBeGreaterThan(.5);
  },120_000);
});

// Guildford 1, Old Farm Road: a van parked on its side and the learner's car standing beside it leave 1.5 m, and it went by through the van.
it('does not go by the learner\'s car through one parked at its side',async()=>{
  const r=await meet('guildford-1',{x:-152.7,z:162.3},0,'old-farm-road-14814377',7,.6);
  expect(r.parked).toBeGreaterThan(0);
  expect(r.gap).toBeGreaterThan(.25);
},120_000);

it('the gap between two cars is the shortest there is, corner to corner too',()=>{
  const car=(x:number,z:number,heading=0)=>({x,z,heading,halfWidth:.9,halfLength:2});
  expect(gapBetween(car(0,0),car(2.1,0))).toBeCloseTo(.3,6);
  expect(gapBetween(car(0,0),car(0,-4.5))).toBeCloseTo(.5,6);
  expect(gapBetween(car(0,0),car(2.1,-4.4))).toBeCloseTo(.5,6);
  expect(gapBetween(car(0,0),car(1.5,-1,.4))).toBe(0);
});

// Durham 2, the A690: its turn begins short of the end of its lane, and it waited there with its nose round in the learner's way.
it('waits to turn right with its nose out of the way the learner\'s car will go',async()=>{
  const route=ALL_ROUTES.find(r=>r.id==='durham-2')!,{place,kerb,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!,along=[0];
  for(let i=1;i<path.length;i++)along.push(along[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z));
  const near=path.reduce((best,p,i)=>Math.hypot(p.x-85.1,p.z+1650.8)<Math.hypot(path[best]!.x-85.1,path[best]!.z+1650.8)?i:best,0);
  const on=(s:number)=>{const i=Math.max(1,along.findIndex(l=>l>=s)),a=path[i-1]!,b=path[i]!,k=(s-along[i-1]!)/(along[i]!-along[i-1]!);return {position:{x:a.x+(b.x-a.x)*k,y:0,z:a.z+(b.z-a.z)*k},heading:Math.atan2(b.x-a.x,a.z-b.z)}};
  let s=along[near]!-45;
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[...kerb,...routeParking(route)],learner:()=>({pose:on(s),speed:9}),seed:4,ways:()=>[],learnerWay:()=>({path,s}),oncoming:true,careful:true,motorbikes:false,range:180}),inside=traffic as unknown as Inside&{sideRoads:Map<Road,Array<{road:Road;dir:1|-1;along:number}>>};
  traffic.fixedUpdate(1/60);
  const d=inside.drivers[0]!,road=inside.location.roads.find(r=>r.id==='a690-8132430')!;
  // (Its way by chance: until it is the one that turns off there.)
  let leg:Leg&{rightTurn?:boolean;exit?:{road:Road}};
  let tries=0;do leg=([1,-1] as const).map(dir=>inside.legOf(road,dir,undefined,'car') as typeof leg).find(l=>l.rightTurn&&l.exit?.road.id==='residential-433169899')??leg!;while(!leg&&++tries<200);
  expect(leg).toBeDefined();
  Object.assign(d,{leg,next:null,upcoming:undefined,s:Math.max(0,leg.lengths.at(-1)!-20),lat:leg.lane,backing:undefined,yieldTo:undefined,waited:0});inside.place(d);d.car.visible=true;d.car.speed=8;
  let gap=Infinity;
  for(let k=0;k<11*60;k++){
    s+=9/60;traffic.fixedUpdate(1/60);
    const me=on(s),{pose,halfWidth,halfLength}=d.car;
    gap=Math.min(gap,gapBetween({x:me.position.x,z:me.position.z,heading:me.heading,halfWidth:.9,halfLength:2.15},{x:pose.position.x,z:pose.position.z,heading:pose.heading,halfWidth,halfLength}));
  }
  expect(gap).toBeGreaterThan(.25);
  // (And goes once it is by.)
  expect(d.leg===leg).toBe(false);
},120_000);

// Hastings 1, Elphinstone Road: from 20 m out at 11 m/s it was over where it waits to turn right, its nose in the learner's way.
// Knaresborough 1, York Road: one that led the learner into the lights stopped half way round the turn, for the junction kept clear for the learner.
describe('An everyday car on the learner\'s own route',()=>{
  const scene=async(id:string)=>{
    const route=ALL_ROUTES.find(r=>r.id===id)!,{place,kerb,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!,along=[0];
    for(let i=1;i<path.length;i++)along.push(along[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z));
    const nearest=(p:{x:number;z:number})=>along[path.reduce((best,q,i)=>Math.hypot(q.x-p.x,q.z-p.z)<Math.hypot(path[best]!.x-p.x,path[best]!.z-p.z)?i:best,0)]!;
    const on=(s:number)=>{const i=Math.max(1,along.findIndex(l=>l>=s)),a=path[i-1]!,b=path[i]!,k=(s-along[i-1]!)/(along[i]!-along[i-1]!);return {position:{x:a.x+(b.x-a.x)*k,y:0,z:a.z+(b.z-a.z)*k},heading:Math.atan2(b.x-a.x,a.z-b.z)}};
    return {route,place,parked:[...kerb,...routeParking(route)],path,nearest,on};
  };
  it('slows for a right turn in time to wait clear of the learner\'s way',async()=>{
    const {place,parked,path,nearest,on}=await scene('hastings-ore-1');
    let s=nearest({x:-606,z:111})-48;
    const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked,learner:()=>({pose:on(s),speed:11.2}),seed:4,ways:()=>[],learnerWay:()=>({path,s}),oncoming:true,careful:true,motorbikes:false,range:180}),inside=traffic as unknown as Inside;
    traffic.fixedUpdate(1/60);
    const d=inside.drivers[0]!,road=inside.location.roads.find(r=>r.id==='elphinstone-road-26802955')!;
    let leg:Leg&{rightTurn?:boolean;exit?:{road:Road}}|undefined;
    for(let k=0;k<400&&!leg;k++)leg=([1,-1] as const).map(dir=>inside.legOf(road,dir,undefined,'car') as NonNullable<typeof leg>).find(l=>l.rightTurn&&l.exit?.road.id==='beynon-way-222233956');
    expect(leg).toBeDefined();
    Object.assign(d,{leg,next:null,upcoming:undefined,s:leg!.lengths.at(-1)!-35,lat:leg!.lane,backing:undefined,yieldTo:undefined,waited:0});inside.place(d);d.car.visible=true;d.car.speed=9.4;
    let gap=Infinity;
    for(let k=0;k<8*60;k++){
      s+=11.2/60;traffic.fixedUpdate(1/60);
      const me=on(s),{pose,halfWidth,halfLength}=d.car;
      gap=Math.min(gap,gapBetween({x:me.position.x,z:me.position.z,heading:me.heading,halfWidth:.9,halfLength:2.15},{x:pose.position.x,z:pose.position.z,heading:pose.heading,halfWidth,halfLength}));
    }
    expect(gap).toBeGreaterThan(.25);
  },120_000);
  // Isleworth 1, Mogden Lane: drawn in two pieces that meet at Summerwood Road. It stood in the learner's lane, and the learner's car ran into it at 5 m/s.
  it.each([9.6,12.6])('and where its road is drawn in two pieces that meet at the turn, coming at %s m/s',async speed=>{
    const {place,parked,path,nearest,on}=await scene('isleworth-fleming-way-1');
    const turn=nearest({x:246,z:336.5});let least=Infinity,stood=false;
    // (The learner's car anywhere from 40 to 75 m short of the turn as it comes up to it.)
    for(const off of [40,50,60,75]){
      let s=turn-off;
      const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked,learner:()=>({pose:on(s),speed:11.2}),seed:4,ways:()=>[],learnerWay:()=>({path,s}),oncoming:true,careful:true,motorbikes:false,range:400}),inside=traffic as unknown as Inside;
      traffic.fixedUpdate(1/60);
      const d=inside.drivers[0]!,lane=(id:string)=>inside.location.roads.find(r=>r.id===id)!;
      // (One that goes to the end of its piece, and has made up its mind to turn right there, from where it does so.)
      type L=Leg&{rightTurn?:boolean;exit?:unknown};let leg:L;do leg=inside.legOf(lane('mogden-lane-5014291'),1,undefined,'car') as L;while(leg.exit);
      const into=inside.legOf(lane('summerwood-road-23340631'),-1,undefined,'car');
      Object.assign(d,{leg,next:null,upcoming:into,s:leg.lengths.at(-1)!-(speed>10?44:27),lat:leg.lane,backing:undefined,yieldTo:undefined,waited:0});inside.place(d);d.car.visible=true;d.car.speed=speed;
      for(let k=0;k<(off+15)/11.2*60;k++){
        s+=11.2/60;traffic.fixedUpdate(1/60);
        const me=on(s),{pose,halfWidth,halfLength}=d.car;stood||=d.car.speed<.5;
        least=Math.min(least,gapBetween({x:me.position.x,z:me.position.z,heading:me.heading,halfWidth:.9,halfLength:2.15},{x:pose.position.x,z:pose.position.z,heading:pose.heading,halfWidth,halfLength}));
      }
      expect(d.leg===leg||d.leg===into,'still on its way there').toBe(true);
    }
    expect(stood,'it waited').toBe(true);
    expect(least).toBeGreaterThan(.25);
  },120_000);
  // Isleworth 2, London Road: on to a last piece of 18 m at 12.9 m/s, and only then slowing for its turn: it stopped half round, in the learner's lane,
  // 4 m ahead of the learner's car, which ran into it.
  it('and where the last piece of its road is short, before it comes to that',async()=>{
    const {place,parked,path,nearest,on}=await scene('isleworth-fleming-way-2');
    const turn=nearest({x:-296.6,z:-411.6});let least=Infinity,stood=false;
    for(const off of [40,50,60,75]){
      let s=turn-off;
      const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked,learner:()=>({pose:on(s),speed:10.2}),seed:4,ways:()=>[],learnerWay:()=>({path,s}),oncoming:true,careful:true,motorbikes:false,range:400}),inside=traffic as unknown as Inside;
      traffic.fixedUpdate(1/60);
      const d=inside.drivers[0]!,lane=(id:string)=>inside.location.roads.find(r=>r.id===id)!;
      type L=Leg&{points:{x:number;z:number}[];rightTurn?:boolean;exit?:{road:{id:string}}};
      const legs=(id:string,want:(l:L)=>boolean)=>{for(let k=0;k<600;k++)for(const dir of [1,-1] as const){const l=inside.legOf(lane(id),dir,undefined,'car') as L;if(want(l))return l}return undefined};
      const ends=(l:L,x:number,z:number)=>Math.hypot(l.points.at(-1)!.x-x,l.points.at(-1)!.z-z)<3;
      const leg=legs('london-road-1018620659',l=>!l.exit&&ends(l,-279.9,-419.3)),into=legs('london-road-868347052',l=>!!l.rightTurn&&l.exit?.road.id==='spring-grove-road-4740523'&&ends(l,-296.6,-411.6));
      expect(leg&&into).toBeTruthy();
      Object.assign(d,{leg,next:null,upcoming:into,s:leg!.lengths.at(-1)!-28,lat:leg!.lane,backing:undefined,yieldTo:undefined,waited:0});inside.place(d);d.car.visible=true;d.car.speed=11;
      for(let k=0;k<(off+15)/10.2*60;k++){
        s+=10.2/60;traffic.fixedUpdate(1/60);
        const me=on(s),{pose,halfWidth,halfLength}=d.car;stood||=d.car.speed<.5;
        least=Math.min(least,gapBetween({x:me.position.x,z:me.position.z,heading:me.heading,halfWidth:.9,halfLength:2.15},{x:pose.position.x,z:pose.position.z,heading:pose.heading,halfWidth,halfLength}));
      }
    }
    expect(stood,'it waited').toBe(true);
    expect(least).toBeGreaterThan(.25);
  },120_000);
  // Leicester Cannock Street 1, Waterside Road: a street so narrow that it is by the learner's way all along. It stood with its nose round into the turn, and was run into.
  it('and where the street is narrow, short of where its turn begins',async()=>{
    const {place,parked,path,nearest,on}=await scene('leicester-cannock-street-1');
    let s=100,slowest=Infinity,least=Infinity;
    const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked,learner:()=>({pose:on(s),speed:11.2}),seed:4,ways:()=>[],learnerWay:()=>({path,s}),oncoming:true,careful:true,motorbikes:false,range:4000}),inside=traffic as unknown as Inside;
    traffic.fixedUpdate(1/60);
    const d=inside.drivers[0]!,road=inside.location.roads.find(r=>r.id==='waterside-road-4805587')!;
    type L=Leg&{points:{x:number;z:number}[];rightTurn?:boolean;exit?:{road:{id:string}}};let leg:L;do leg=inside.legOf(road,-1,undefined,'car') as L;while(leg.exit?.road.id!=='highcliffe-road-34871483'||!leg.rightTurn);
    s=nearest(leg.points.at(-1)!)-60;
    Object.assign(d,{leg,next:null,upcoming:undefined,s:leg.lengths.at(-1)!-48,lat:leg.lane,backing:undefined,yieldTo:undefined,waited:0});inside.place(d);d.car.visible=true;d.car.speed=12.7;
    for(let k=0;k<72/11.2*60;k++){
      s+=11.2/60;traffic.fixedUpdate(1/60);
      const me=on(s),{pose,halfWidth,halfLength}=d.car;slowest=Math.min(slowest,d.car.speed);
      least=Math.min(least,gapBetween({x:me.position.x,z:me.position.z,heading:me.heading,halfWidth:.9,halfLength:2.15},{x:pose.position.x,z:pose.position.z,heading:pose.heading,halfWidth,halfLength}));
    }
    expect(slowest,'it waited').toBeLessThan(1.5);
    expect(least).toBeGreaterThan(.25);
  },120_000);
  // Cardigan 1, Aberystwyth Road into Feidr Henffordd: waiting for others there, the learner's car behind it, it stopped dead where its turn begins or half round
  // it, in the lane of the one it waited for: neither moved, and the drive took four and a half minutes longer.
  it('but waiting for others, with the learner behind it, it goes on to the end of its lane',async()=>{
    const {place,parked,path,on}=await scene('cardigan-1');
    // (Where the learner's way comes along the same lane, 70 m before the turn.)
    let l=0,s=0;for(let i=1;i<path.length&&!s;i++){l+=Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z);if(Math.hypot(path[i]!.x-609,path[i]!.z+376)<4&&path[i]!.x>path[i-1]!.x)s=l-70}
    expect(s).toBeGreaterThan(0);
    for(const speed of [0,11.2]){
      let me=s;
      const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked,learner:()=>({pose:on(me),speed}),seed:4,ways:()=>[],learnerWay:()=>({path,s:me}),oncoming:true,careful:true,motorbikes:false,range:4000}),inside=traffic as unknown as Inside&{oncomingComing():boolean};
      traffic.fixedUpdate(1/60);
      inside.oncomingComing=()=>true;
      const d=inside.drivers[0]!,road=(id:string)=>inside.location.roads.find(r=>r.id===id)!;
      type L=Leg&{exit?:unknown};let leg:L;do leg=inside.legOf(road('aberystwyth-road-591087479'),-1,undefined,'car') as L;while(leg.exit);
      const into=inside.legOf(road('feidr-henffordd-72491009'),-1,undefined,'car'),end=leg.lengths.at(-1)!;
      Object.assign(d,{leg,next:null,upcoming:into,s:end-22,lat:leg.lane,backing:undefined,yieldTo:undefined,waited:0});inside.place(d);d.car.visible=true;d.car.speed=7;
      // (The learner's car comes up behind it, or stands.)
      for(let k=0;k<4.5*60;k++){me+=speed*Math.max(0,1-k/300)/60;traffic.fixedUpdate(1/60)}
      expect(d.leg,'it waits').toBe(leg);
      expect(end-(d.s as number),`from the end of its lane, the learner at ${speed} m/s`).toBeLessThan(4);
    }
  },120_000);
  // Campbeltown 1, Kinloch Road into the Esplanade: the learner's car still 100 m off, it stopped with its nose in the learner's lane and crept further in, and the learner stopped for it.
  it('and with the learner still well off, out of the learner\'s lane',async()=>{
    const {place,path,nearest,on}=await scene('campbeltown-1'),turn=nearest({x:27.5,z:37.9});let most=Infinity;
    for(const off of [90,100,110,120]){
      let s=turn-off;
      const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>({pose:on(s),speed:11.2}),seed:4,ways:()=>[],learnerWay:()=>({path,s}),oncoming:true,careful:true,motorbikes:false,range:4000}),inside=traffic as unknown as Inside&{oncomingComing():boolean};
      traffic.fixedUpdate(1/60);
      // (Others coming, one after another: it waits for them all the while.)
      inside.oncomingComing=()=>true;
      const d=inside.drivers[0]!,road=(id:string)=>inside.location.roads.find(r=>r.id===id)!;
      const leg=inside.legOf(road('kinloch-road-26606267'),-1,undefined,'car'),into=[1,-1].map(dir=>inside.legOf(road('esplanade-1372601075'),dir as 1|-1,undefined,'car') as Leg&{points:{x:number;z:number}[]}).find(l=>Math.hypot(l.points[0]!.x-26.2,l.points[0]!.z-39.1)<6)!;
      Object.assign(d,{leg,next:null,upcoming:into,s:leg.lengths.at(-1)!-12,lat:leg.lane,backing:undefined,yieldTo:undefined,waited:0});inside.place(d);d.car.visible=true;d.car.speed=6.7;
      // (Until the learner's car is 12 m short of the turn: nothing of it in the way that car will take.)
      for(;s<turn-12;s+=11.2/60)traffic.fixedUpdate(1/60);
      const {pose,halfWidth,halfLength}=d.car;
      for(let k=-10;k<8;k++){const w=on(turn+k);most=Math.min(most,gapBetween({x:w.position.x,z:w.position.z,heading:w.heading,halfWidth:.9,halfLength:.5},{x:pose.position.x,z:pose.position.z,heading:pose.heading,halfWidth,halfLength}))}
    }
    expect(most).toBeGreaterThan(.1);
  },120_000);
  it('leads it on round a turn, not stopping there for the junction kept clear',async()=>{
    const {route,place,path,nearest,on}=await scene('knaresborough-1'),quiet=route.challenges.find(c=>c.id==='york-road-lights')!.quiet,s=nearest({x:-706,z:-306.3}),turn=nearest({x:-758.4,z:-302.7});
    const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>({pose:on(s),speed:4.5}),seed:4,ways:()=>[],learnerWay:()=>({path,s}),keepClear:()=>quiet,oncoming:true,careful:true,motorbikes:false,range:400}),inside=traffic as unknown as {onItsWay(pose:unknown,planned:unknown):boolean};
    const round=on(turn),back={position:round.position,heading:round.heading+Math.PI},aside={position:{...round.position,x:round.position.x+4,z:round.position.z+4},heading:round.heading};
    expect(Math.cos(round.heading-on(s).heading),'pointing another way than the learner').toBeLessThan(.7);
    expect(inside.onItsWay(round,{path,s})).toBe(true);
    expect(inside.onItsWay(back,{path,s})).toBe(false);
    expect(inside.onItsWay(aside,{path,s})).toBe(false);
  },120_000);
  // Salisbury 1, Kelsey Road over Wessex Road, no lines for either: neither looked for the other, and they met at 9 and 11 m/s.
  it('waits short of an unmarked crossing for the learner\'s car coming through it, and goes on once it is by',async()=>{
    const {place,parked,path,on}=await scene('salisbury-1');
    // (The second time the way comes by there.)
    const meets=path.reduce((best,p,i)=>i>path.length/2&&Math.hypot(p.x+71,p.z-718.7)<Math.hypot(path[best]!.x+71,path[best]!.z-718.7)?i:best,path.length-1);
    let s=path.slice(1,meets+1).reduce((l,p,i)=>l+Math.hypot(p.x-path[i]!.x,p.z-path[i]!.z),0)-67;
    const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked,learner:()=>({pose:on(s),speed:11.2}),seed:4,ways:()=>[],learnerWay:()=>({path,s}),oncoming:true,careful:true,motorbikes:false,range:400}),inside=traffic as unknown as Inside;
    traffic.fixedUpdate(1/60);
    const d=inside.drivers[0]!,road=inside.location.roads.find(r=>r.id==='wessex-road-98673127')!;
    let leg:Leg&{points?:Array<{x:number;z:number}>}|undefined;
    for(let k=0;k<200&&!leg;k++){const l=inside.legOf(road,1,undefined,'car');if(l.lengths.at(-1)!>200)leg=l}
    const put=(at:number)=>{Object.assign(d,{leg,next:null,upcoming:undefined,s:at,lat:leg!.lane,backing:undefined,yieldTo:undefined,waited:0});inside.place(d)};
    let start=0;for(let at=0;at<leg!.lengths.at(-1)!;at++){put(at);if(Math.abs(d.car.pose.position.z-(718+52))<1)start=at}
    put(start);d.car.visible=true;d.car.speed=8.9;
    let gap=Infinity;
    for(let k=0;k<14*60;k++){
      s+=11.2/60;traffic.fixedUpdate(1/60);
      const me=on(s),{pose,halfWidth,halfLength}=d.car;
      gap=Math.min(gap,gapBetween({x:me.position.x,z:me.position.z,heading:me.heading,halfWidth:.9,halfLength:2.15},{x:pose.position.x,z:pose.position.z,heading:pose.heading,halfWidth,halfLength}));
    }
    expect(gap).toBeGreaterThan(1);
    expect(d.car.pose.position.z,'on past it').toBeLessThan(712);
  },120_000);
});
