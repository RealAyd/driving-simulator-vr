import {beforeAll,describe,expect,it} from 'vitest';
import {Traffic,type TrafficCar} from '../../src/actors/traffic';
import {VAN_LOOKS,WORK,WORK_IDS,bigRoad,isBig,isTall,setWork,vanLook,workMix,type WorkId} from '../../src/actors/vehicleKinds';
import {TOWN_BUSES,LONDON_RED,busColours} from '../../src/assets/busColours';
import {CAR_MODELS,parkedSize} from '../../src/assets/carSpecs';
import {looksOf,policeMarks,workShape,type Geometry} from '../../src/assets/workShapes';
import {ALL_ROUTES} from '../../src/decision/routes';
import {routeParking,startRoads} from '../../src/decision/plan';
import {boxesOverlap,overlapDepth} from '../../src/world/obstacles';
import {SEEN,parkVans,vanToLine} from '../../src/world/parkedVans';
import {pointAtAlong,surfaceAt} from '../../src/world/roadGeometry';
import {roadLength} from '../../src/world/roadParts';
import type {Works} from '../../src/world/roadworks/works';
import {kerbFootprints} from '../../src/world/townscape';
import {TrafficSignals} from '../../src/world/trafficSignals';
import centres from '../../content/centres/test-centres.json';
import {loadScene} from './decisionDrive';
import {openFreeDrive} from './freeDrivePlace';

const count=(ids:readonly (WorkId|undefined)[],kind:string)=>ids.filter(id=>id&&(kind==='emergency'?/police|ambulance|fire/.test(WORK[id].kind):WORK[id].kind===kind)).length;

describe('what the everyday traffic is',()=>{
  it('one in eight a van, one in twenty-five a lorry, one in forty an emergency vehicle',()=>{
    const all=Array.from({length:200},(_,k)=>workMix(`set-${k}`,26)).flat(),part=(kind:string)=>count(all,kind)/all.length;
    expect(part('van')).toBeCloseTo(1/8,2);expect(part('lorry')).toBeCloseTo(1/25,2);expect(part('emergency')).toBeCloseTo(1/40,2);
    // Each kind comes, sooner or later.
    expect(WORK_IDS.filter(id=>!all.includes(id))).toEqual([]);
  });
  it('in every set of 26: two to four vans, no more than two lorries and two emergency vehicles',()=>{
    for(let k=0;k<200;k++){
      const m=workMix(`set-${k}`,26);
      expect(count(m,'van')).toBeGreaterThanOrEqual(2);expect(count(m,'van')).toBeLessThanOrEqual(4);
      expect(count(m,'lorry')).toBeLessThanOrEqual(2);expect(count(m,'emergency')).toBeLessThanOrEqual(2);
    }
  });
  it('the same for the same name, and not for another',()=>{
    expect(workMix('hull-1',26)).toEqual(workMix('hull-1',26));
    expect(new Set(Array.from({length:20},(_,k)=>JSON.stringify(workMix(`set-${k}`,26)))).size).toBeGreaterThan(15);
  });
  it('no van is of a colour that a question calls somebody by',()=>{
    for(const named of [['white'],['blue'],['red','white'],['green']] as const)for(let i=0;i<30;i++)
      expect(VAN_LOOKS[vanLook(i,named)]!.says.some(s=>(named as readonly string[]).includes(s))).toBe(false);
  });
});

/** The streets of a set with the learner standing beside them, and what drives there. */
async function streets(id:string,work:string|readonly (WorkId|undefined)[],n:number,options:Partial<ConstructorParameters<typeof Traffic>[1]>={}){
  const route=ALL_ROUTES.find(r=>r.id===id)!,{place,kerb}=await loadScene(route),lights=new TrafficSignals(place);
  const c=route.challenges[route.challenges.length>>1]!,stop=Object.values(c.place)[0]!.pause.at,pose={position:{x:stop.x+14,y:0,z:stop.z+14},heading:0};
  const traffic=new Traffic(place,{count:n,work,parked:[...kerb,...routeParking(route)],learner:()=>({pose,speed:0}),signals:()=>lights.stops,ways:()=>[],oncoming:true,careful:true,motorbikes:false,range:180,offLimits:startRoads(place,route),seed:7,...options});
  const run=(seconds:number,each?:(t:number)=>void)=>{for(let k=0;k<seconds*30;k++){traffic.fixedUpdate(1/30);lights.fixedUpdate(1/30);if(k%6===0)each?.(k/30)}};
  return {place,route,traffic,run,stop,challenge:c};
}
const legOf=(t:Traffic,c:TrafficCar)=>(t as unknown as {drivers:{car:TrafficCar;leg:{road:Parameters<typeof bigRoad>[0]|null}}[]}).drivers.find(d=>d.car===c)!.leg;
const box=(c:TrafficCar)=>({id:c.id,cx:c.pose.position.x,cz:c.pose.position.z,heading:c.pose.heading,halfW:c.halfWidth,halfD:c.halfLength});
const LORRIES:WorkId[]=['lorry-rigid','lorry-box','lorry-refuse','lorry-tipper','fire-engine','ambulance'];

describe('how they drive',()=>{
  let drivenPlace:Awaited<ReturnType<typeof loadScene>>;
  beforeAll(async()=>{drivenPlace=await loadScene(ALL_ROUTES.find(r=>r.id==='islay-island-1')!)},60_000);
  it('the same seed and name give the same traffic',async()=>{
    const [a,b]=[await streets('aylesbury-1','aylesbury-1',18),await streets('aylesbury-1','aylesbury-1',18)];
    a.run(25);b.run(25);
    expect(a.traffic.cars).toEqual(b.traffic.cars);
    expect(a.traffic.cars.some(c=>c.as)).toBe(true);
  },120_000);
  it('each is as long and as wide as it is, for giving way and for touching: nobody is ever in anybody',async()=>{
    const {traffic,run}=await streets('aylesbury-1',[...LORRIES,'van-large','van-medium','van-small','police-car'],22);
    for(const c of traffic.cars)if(c.as)expect([c.kind,c.halfLength,c.halfWidth]).toEqual([WORK[c.as].kind,WORK[c.as].halfLength,WORK[c.as].halfWidth]);
    let deepest=0,near=0;
    run(120,()=>{
      const on=traffic.cars.filter(c=>c.visible);
      for(const [i,a] of on.entries())if(a.as)for(const [j,b] of on.entries())if(j!==i&&Math.hypot(a.pose.position.x-b.pose.position.x,a.pose.position.z-b.pose.position.z)<12){near++;if(boxesOverlap(box(a),box(b)))deepest=Math.max(deepest,overlapDepth(box(a),box(b)))}
    });
    expect(near).toBeGreaterThan(50);
    expect(deepest).toBeLessThan(.05);
  },240_000);
  it.each(['aylesbury-1','dorchester-1'])('lorries keep to wide roads, all of each over the road, round every corner (%s)',async id=>{
    const {place,traffic,run}=await streets(id,LORRIES,6);
    const on=(x:number,z:number)=>surfaceAt(place,x,z)?.kind==='carriageway';
    let seen=0,over=0;const narrow=new Set<string>();
    run(150,()=>{
      for(const c of traffic.cars){
        if(!c.visible||!isBig(c.kind))continue;
        seen+=.2;
        const road=legOf(traffic,c).road;if(road&&!bigRoad(road))narrow.add(road.id);
        const p=c.pose.position,x=Math.sin(c.pose.heading),z=-Math.cos(c.pose.heading),a=WORK[c.as!].axle,w=c.halfWidth-.17;
        if([[a,w],[-a,w],[c.halfLength-.1,w-.45],[.1-c.halfLength,w-.45]].some(([a,w])=>[w!,-w!].some(s=>!on(p.x+x*a!-z*s,p.z+z*a!+x*s))))over+=.2;
      }
    });
    expect(seen).toBeGreaterThan(200);
    expect([...narrow]).toEqual([]);
    expect(over/seen).toBeLessThan(.005);
  },240_000);
  it.each(['aylesbury-1','bletchley-1'])('a lorry is never sent to where its wide road ends in narrow ones; put there, it brakes for the end (%s)',async id=>{
    type Way={road:Parameters<typeof bigRoad>[0];dir:1|-1};
    type Inside={location:{roads:Way['road'][]};legOf(r:Way['road'],d:1|-1,at:undefined,kind:'lorry'):{road:Way['road'];lengths:number[];lane:number;cruise:number};waysOn(leg:unknown,kind:'lorry'):Way[];bigWays(leg:unknown,on:Way[]):Way[];
      clearAt(d:null,r:Way['road'],dir:1|-1,p:{x:number;z:number},kind:'lorry',off:boolean,follow:number):boolean;drivers:{car:TrafficCar;leg:unknown;s:number;lat:number;next:unknown;upcoming?:unknown}[];place(d:unknown):void};
    const learner={x:1e5,z:1e5},{traffic,run}=await streets(id,['lorry-box'],1,{learner:()=>({pose:{position:{x:learner.x,y:0,z:learner.z},heading:0},speed:0})}),t=traffic as unknown as Inside;
    const legs=t.location.roads.filter(r=>bigRoad(r)&&roadLength(r)>30).flatMap(r=>(r.oneway?[1] as const:[1,-1] as const).map(d=>({road:r,dir:d as 1|-1,leg:t.legOf(r,d,undefined,'lorry')})));
    const ends=legs.filter(l=>{const on=t.waysOn(l.leg,'lorry');return on.length>0&&!t.bigWays(l.leg,on).length});
    expect(ends.length).toBeGreaterThan(0);
    // From wherever one may come in, by every way it may take: none of those.
    const key=(l:Way)=>`${l.road.id}/${l.dir}`,shut=new Set(ends.map(key)),from=legs.filter(l=>t.clearAt(null,l.road,l.dir,{x:-1e5,z:-1e5},'lorry',false,40)),been=new Set(from.map(key)),todo=[...from] as Way[];
    expect(from.length).toBeGreaterThan(5);
    while(todo.length){const l=todo.pop()!,leg=t.legOf(l.road,l.dir,undefined,'lorry');for(const o of t.bigWays(leg,t.waysOn(leg,'lorry')))if(!been.has(key(o))){been.add(key(o));todo.push(o)}}
    expect([...been].filter(k=>shut.has(k))).toEqual([]);
    // Set down on the way to one all the same, the learner looking on: no quicker to a stand than brakes make it.
    const {road,dir,leg}=ends.find(l=>l.leg.lengths.at(-1)!>45)!,end=dir>0?road.centreline.at(-1)!:road.centreline[0]!,d=t.drivers[0]!;
    const back=dir>0?road.centreline.at(-2)!:road.centreline[1]!,far=Math.hypot(end.x-back.x,end.z-back.z);
    learner.x=end.x+(end.x-back.x)/far*30;learner.z=end.z+(end.z-back.z)/far*30;
    Object.assign(d,{leg,s:Math.max(5,leg.lengths.at(-1)!-120),lat:leg.lane,next:null,upcoming:undefined});d.car.visible=true;d.car.speed=leg.cruise*.8;t.place(d);
    let drop=0,v=d.car.speed;
    // (Out of the learner's sight before it gets there, it turns off.)
    for(let k=0;k<1200;k++){run(1/30);if(!d.car.visible||(d.leg as typeof leg).road!==road)break;drop=Math.max(drop,v-d.car.speed);v=d.car.speed}
    expect(v).toBeLessThan(leg.cruise*.8);
    expect(drop).toBeLessThan(.5);
  },240_000);
  it('lorries keep off a road half closed by roadworks, one they use otherwise',async()=>{
    const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='aylesbury-1')!),used=async(works:Works[])=>{
      const {traffic,run}=await streets('aylesbury-1',LORRIES,6,{works}),on=new Map<string,number>();
      run(120,()=>{for(const c of traffic.cars)if(c.visible&&isBig(c.kind)){const id=legOf(traffic,c).road?.id;if(id)on.set(id,(on.get(id)??0)+1)}});
      return on;
    };
    const free=await used([]),[id]=[...free].filter(([id])=>!place.roads.find(r=>r.id===id)!.oneway).sort((a,b)=>b[1]-a[1])[0]!,road=place.roads.find(r=>r.id===id)!;
    const shut=await used([{id:'works',road,from:roadLength(road)/2,dir:1,length:20,lights:false,things:[]}]);
    expect(shut.size).toBeGreaterThan(0);
    expect(shut.get(id)??0).toBe(0);
  },240_000);
  it.each(['aylesbury-1','salisbury-2'])('in a set, small vans and police cars only, and everybody moves as without them (%s)',async id=>{
    const work=['van-large','van-medium','van-small','police-car',...LORRIES] as WorkId[],n=16,options={buses:2,cycles:2};
    const [a,b]=[await streets(id,work,n,{...options,asCars:true}),await streets(id,[],n,options)],at=(t:Traffic)=>t.cars.map(c=>[c.id,c.kind,c.visible,c.speed,c.pose.position.x,c.pose.position.z,c.pose.heading,c.halfLength,c.halfWidth]);
    expect(a.traffic.cars.flatMap(c=>c.as??[])).toEqual(['van-small','van-small','van-small','police-car']);
    for(let k=0;k<6;k++){a.run(15);b.run(15);expect(at(a.traffic)).toEqual(at(b.traffic))}
  },240_000);
  it('no police car, white as it is, in a set that calls somebody by white or silver; in others there is, now and then',()=>{
    const {place}=drivenPlace,police=(r:(typeof ALL_ROUTES)[number])=>new Traffic(place,{count:18,buses:2,cycles:2,motorbikes:false,...setWork(r),parked:[],learner:()=>({pose:{position:{x:1e5,y:0,z:1e5},heading:0},speed:0}),signals:()=>[],range:180}).cars.some(c=>c.as==='police-car');
    const pale=(r:(typeof ALL_ROUTES)[number])=>r.actors.some(a=>/\b(white|silver)\b/i.test(a.name)),due=ALL_ROUTES.filter(r=>workMix(r.id,14).includes('police-car'));
    expect(due.filter(pale).length).toBeGreaterThan(20);
    expect(due.filter(pale).filter(police).map(r=>r.id)).toEqual([]);
    expect(due.filter(r=>!pale(r)&&!police(r)).map(r=>r.id)).toEqual([]);
  },120_000);
  it.each([['car'],['van-large']] as const)('at the edge of the area a %s stops short of the hedge across the road, not in it',async what=>{
    const {place,kerb,obstacles}=await openFreeDrive('Newtown'),road=place.roads.find(r=>r.id.startsWith('stone-street')&&place.blocks.some(b=>/^edge-barrier-\d/.test(b.id)&&Math.hypot(b.position.x-r.centreline.at(-1)!.x,b.position.z-r.centreline.at(-1)!.z)<8))!;
    const end=road.centreline.at(-1)!,back=road.centreline.at(-2)!,l=Math.hypot(end.x-back.x,end.z-back.z),pose={position:{x:end.x-(end.x-back.x)/l*45,y:0,z:end.z-(end.z-back.z)/l*45},heading:Math.atan2(end.x-back.x,back.z-end.z)};
    const t=new Traffic(place,{count:1,motorbikes:false,work:what==='car'?[]:[what],parked:kerb,learner:()=>({pose,speed:0}),signals:()=>[],seed:7});
    const inside=t as unknown as {legOf(r:typeof road,d:1,at:undefined,kind:string):{lengths:number[];lane:number;cruise:number};place(d:unknown):void;drivers:{car:TrafficCar;why?:string}[]},d=inside.drivers[0]!,leg=inside.legOf(road,1,undefined,d.car.kind);
    Object.assign(d,{leg,s:Math.max(5,leg.lengths.at(-1)!-35),lat:leg.lane,next:null,upcoming:undefined});d.car.visible=true;d.car.speed=4;inside.place(d);
    for(let k=0;k<900;k++)t.fixedUpdate(1/30);
    expect([d.car.visible,d.car.parked]).toEqual([true,true]);
    expect(obstacles.firstCollision(d.car.pose,d.car.halfWidth,d.car.halfLength)).toBeNull();
  },120_000);
  it('a close, a residential street and a narrow one-way street are not wide roads',async()=>{
    const {place}=await streets('aylesbury-1',[],0),of=(name:string)=>place.roads.filter(r=>r.id.startsWith(name));
    for(const name of ['fletcher-close','egypt-way','residential'])for(const r of of(name))expect(bigRoad(r),r.id).toBe(false);
    expect(of('bicester-road').some(bigRoad)).toBe(true);
  });
  it('nothing tall comes into a junction in hand, nor on to the way the learner is about to drive',async()=>{
    const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='aylesbury-1')!),main=place.roads.filter(r=>r.id.startsWith('bicester-road')&&!r.oneway&&bigRoad(r)).sort((a,b)=>b.centreline.length-a.centreline.length)[0]!;
    const at=main.centreline[main.centreline.length>>1]!,quiet=[{x:at.x,z:at.z,radius:45}],path=main.centreline;
    const {traffic,run}=await streets('aylesbury-1',['van-large',...LORRIES],7,{learner:()=>({pose:{position:{x:at.x+60,y:0,z:at.z+60},heading:0},speed:0}),keepClear:()=>quiet,ways:()=>[{x:at.x,z:at.z,t:2}],learnerWay:()=>({path,s:0}),range:320});
    let seen=0;const inIt:string[]=[],leading:string[]=[];
    run(90,t=>{
      for(const c of traffic.cars){
        if(!c.visible||!isTall(c.as))continue;
        seen++;const p=c.pose.position;
        if(Math.hypot(p.x-at.x,p.z-at.z)<45-1)inIt.push(`${c.as} ${t.toFixed(1)}`);
        const s=legOf(traffic,c).road;
        if(s===main){const d=pointAtAlong(main,10).direction;if(Math.sin(c.pose.heading)*d.x-Math.cos(c.pose.heading)*d.z>.7&&!traffic.canSee(p))leading.push(`${c.as} ${t.toFixed(1)}`)}
      }
    });
    expect(seen).toBeGreaterThan(100);
    expect(inIt).toEqual([]);
    expect(leading).toEqual([]);
  },240_000);
});

describe('buses by town',()=>{
  const LONDON=['Barnet','Belvedere','Bromley','Chingford','Enfield (Innova','Erith','Goodmayes','Greenford','Hendon','Hornchurch','Isleworth','Mill Hill','Morden','Pinner','Sidcup','Southall','Tolworth','Tottenham','Uxbridge','Wanstead','West Wickham','Wood Green','Yeading'];
  it('red in London, in no other town',()=>{
    for(const {name} of centres as {name:string}[])expect(busColours(name)===LONDON_RED,name).toBe(LONDON.some(l=>name.startsWith(l))||name.startsWith('Mitcham')||/^Enfield/.test(name));
    for(const b of TOWN_BUSES)expect(b.body).not.toBe(LONDON_RED.body);
  });
  it('a town has the same every time, however the place is called; the towns between them have them all',()=>{
    expect(busColours('Morden')).toBe(LONDON_RED);
    expect(busColours('Hull test centre')).toEqual(busColours('Hull'));
    expect(busColours('Birmingham (Kings Heath)')).toEqual(busColours('Birmingham (Shirley) test centre'));
    expect(busColours('Brook Street, Brentwood')).toEqual(busColours('Brentwood'));
    expect(new Set((centres as {name:string}[]).map(c=>busColours(c.name))).size).toBe(TOWN_BUSES.length+1);
  });
});

describe('vans at the kerb',()=>{
  let scene:Awaited<ReturnType<typeof loadScene>>,before='';
  beforeAll(async()=>{scene=await loadScene(ALL_ROUTES.find(r=>r.id==='morden-london-1')!);before=JSON.stringify(kerbFootprints(scene.layout));parkVans(scene.place,scene.layout!,scene.signs)},60_000);
  it('some of the long cars are vans, no bigger on the ground, and no car has moved',()=>{
    const cars=scene.layout!.cars.filter(c=>c.id.startsWith('kerb-car')),vans=cars.filter(c=>c.van);
    expect(vans.length).toBeGreaterThan(3);
    expect(vans.length/cars.length).toBeLessThan(.2);
    for(const c of vans){const s=parkedSize(CAR_MODELS[c.model]),v=WORK[c.van!.as];expect(v.halfLength*2).toBeLessThanOrEqual(s.length+.01);expect(v.halfWidth*2).toBeLessThanOrEqual(s.width+.01)}
    expect(JSON.stringify(kerbFootprints(scene.layout).map(({height:_,...k})=>k))).toBe(before);
  });
  it('none near lights, a crossing or a road sign on its side',()=>{
    const {place,layout,signs}=scene,roads=new Map(place.roads.map(r=>[r.id,r])),vans=layout!.cars.filter(c=>c.van);
    const at=[...place.crossings,...place.signals.flatMap(g=>g.stops)].flatMap(q=>{const r=roads.get(q.roadId);return r?[pointAtAlong(r,q.along)]:[]});
    for(const c of vans)for(const p of at)expect(Math.hypot(p.x-c.x,p.z-c.z)).toBeGreaterThan(29);
    // (A sign with a face to the traffic: give way, stop, a limit.)
    const faces=signs.panels.filter(p=>/^(give-way|stop|speed-limit|mini-roundabout|roundabout-ahead|school)$/.test(p.face.kind));
    expect(faces.length).toBeGreaterThan(10);
    for(const c of vans)for(const p of faces)expect(Math.hypot(p.x-c.x,p.z-c.z),p.id).toBeGreaterThan(19);
  });
});

describe('vans at the kerb and the questions',()=>{
  // (Nuneaton 1, a van stood right across the line to the one about to cross; Newtownards 1, a metre from it.)
  it.each(['nuneaton-1','newtownards-1'])('none between the car and what a question is about, nor close by that line (%s)',async id=>{
    const {place,layout,signs}=await loadScene(ALL_ROUTES.find(r=>r.id===id)!);
    parkVans(place,layout!,signs);
    const vans=layout!.cars.filter(c=>c.van),seen=place.gather!.seen!;
    expect(vans.length).toBeGreaterThan(5);
    expect(seen.length).toBeGreaterThan(10);
    expect(vans.filter(c=>seen.some(([a,b])=>vanToLine(c,c.van!.as,a,b)<SEEN)).map(c=>c.id)).toEqual([]);
  },120_000);
});

describe('their shapes',()=>{
  const tris=(g:Geometry)=>g.indices.length/3,least=(v:number[],k:number)=>v.reduce((m,x,i)=>i%3===k?Math.min(m,x):m,Infinity),most=(v:number[],k:number)=>v.reduce((m,x,i)=>i%3===k?Math.max(m,x):m,-Infinity);
  it.each(WORK_IDS.filter(id=>id!=='police-car'))('%s: as big as it drives, light enough for a phone',id=>{
    for(let look=0;look<looksOf(id);look++){
      const near=workShape(id as never,look,'near'),far=workShape(id as never,look,'far'),v=WORK[id];
      expect(tris(near.body)+near.axles.reduce((n,a)=>n+tris(a.geometry),0)).toBeLessThan(25_000);
      expect(tris(far.body)).toBeLessThanOrEqual(3000);
      for(const g of [near.body,far.body]){
        expect(-least(g.positions,2)).toBeLessThan(v.halfLength+.13);expect(most(g.positions,2)).toBeLessThan(v.halfLength+.13);
        expect(most(g.positions,1)).toBeGreaterThan(v.height-.25);expect(most(g.positions,1)).toBeLessThan(v.height+.15);
        expect(least(g.positions,1)).toBeGreaterThan(-.01);
        expect(g.positions.every(Number.isFinite)&&g.normals.every(Number.isFinite)).toBe(true);
        expect(g.colors.every(c=>c>=0&&c<=1)&&g.uvs.every(c=>c>=0&&c<=1)).toBe(true);
      }
      // (Its wheels stand on the ground, and the lamps are on it.)
      for(const a of near.axles)expect(a.y).toBeCloseTo(a.radius,5);
      for(const s of near.lamps.tail)expect(Math.abs(s.z-v.halfLength)).toBeLessThan(.15);
      for(const s of near.lamps.head)expect(Math.abs(s.z+v.halfLength)).toBeLessThan(.15);
    }
  });
  it('a police car is marked on its own sides, a few millimetres out',()=>{
    // (A plain box of a car: one side and the back.)
    const side=[-.9,.2,-2, -.9,.2,2, -.9,1.1,2, -.9,.2,-2, -.9,1.1,2, -.9,1.1,-2],back=[-.9,.2,2, .9,.2,2, .9,1.1,2],g=policeMarks([...side,...back],1.5,false);
    expect(tris(g)).toBeGreaterThan(20);
    expect(least(g.positions,0)).toBeCloseTo(-.905,3);expect(most(g.positions,2)).toBeCloseTo(2.005,3);
  });
});
