import {describe,expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Line,MOST,overMiddle} from '../../src/test/drivable';
import {parseLocation,type Location,type Vec2} from '../../src/contracts';
import {decisionPath,laneGates,routeBlocks} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import {giveWayWhereWaited} from '../../src/decision/giveWay';
import {lightLine} from '../../src/decision/runner';
import {standsAtLine} from '../../src/decision/atLine';
import {linesOn,Way,withStops} from '../../src/decision/stopLines';
import {placeRoutePoints} from '../../src/decision/routePoints';
import {junctionMouths,mouthTriangles} from '../../src/world/junctionControls';
import {pointAtAlong,roadHalfWidth,sampleRoad} from '../../src/world/roadGeometry';
import {dividerOf,giveLanes,laneMiddle,lanesEach,lanesFor,lanesOn} from '../../src/world/roadLanes';
import {Traffic} from '../../src/actors/traffic';
import {TrafficSignals} from '../../src/world/trafficSignals';
import {centralReservations} from '../../src/world/dualCarriageway';
import {RoadNetwork} from '../../src/test/route';
import {routeLanePath} from '../../src/test/routePath';
import {drivingView,prepareRoundabouts} from '../../src/world/roundabouts';
import {oneStopLine} from '../../src/world/signalLines';
import {settleSpawn} from '../../src/world/settleSpawn';
import roadLanes from '../../content/roadLanes.json';

const node=(m:string)=>import(/* @vite-ignore */ m);
const places=new Map<string,Promise<{place:Location;path:Vec2[]}>>(),route=(id:string)=>ALL_ROUTES.find(r=>r.id===id)!;
/** A route's roads and lines (no houses or parked cars: the lanes do not turn on them), and its car's way. */
const roadsOf=(id:string)=>places.get(id)??places.set(id,(async()=>{
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs'),r=route(id);
  const place=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${r.scene}.json.gz`)).toString()).location);
  giveLanes(place,roadLanes);place.blocks.push(...routeBlocks(r));prepareRoundabouts(place);giveWayWhereWaited(place,ALL_ROUTES.filter(q=>q.scene===r.scene));centralReservations(place);oneStopLine(place);settleSpawn(place);
  return {place,path:decisionPath(place,r)!};
})()).get(id)!;
/** The lane the car is in 6 m before the line nearest a point, of how many; and how far it is from the middle of it (metres). */
async function laneBefore(id:string,x:number,z:number){
  const {place,path}=await roadsOf(id),way=new Way(path),line=linesOn(place,way).map(l=>({l,d:Math.hypot(way.at(l.s).x-x,way.at(l.s).z-z)})).sort((a,b)=>a.d-b.d)[0]!.l;
  const p=way.at(line.s-6),f=way.dir(line.s-6);
  const on=place.roads.map(road=>({road,k:sampleRoad(road,p.x,p.z)})).filter(({road,k})=>k.distance<roadHalfWidth(road)&&Math.abs(k.direction.x*f.x+k.direction.z*f.z)>.9).sort((a,b)=>a.k.distance-b.k.distance)[0]!;
  const dir=on.k.direction.x*f.x+on.k.direction.z*f.z>0?1:-1,left=-on.k.lateral*dir,lanes=lanesOn(on.road,dir);
  const off=Array.from({length:lanes},(_,i)=>Math.abs(left-laneMiddle(on.road,dir,i+1))),lane=off.indexOf(Math.min(...off))+1;
  return {lane,lanes,off:Math.min(...off)};
}

describe('the lane the learner\'s car is in at a line',()=>{
  // (Up to .6 m from the middle of a lane 3.3 m wide or more: the whole car between its lines.)
  it.each([
    ['the left-hand one straight on at a roundabout','brentwood-3',12.7,6.1,1,2],
    ['the left-hand one of three for the first exit','chesterfield-1',333.2,-210.1,1,3],
    ['the left-hand one of three, as its words say','swindon-1',-80.6,882.9,1,3],
    ['the right-hand one for a right turn at lights','ashford-kent-1',420.2,539,2,2],
    ['the one the map\'s arrow gives','kendal-oxenholme-road-1',-255,-141,1,2]
  ] as const)('%s: %s',async(_,id,x,z,lane,lanes)=>{
    const at=await laneBefore(id,x,z);
    expect({lane:at.lane,lanes:at.lanes}).toEqual({lane,lanes});
    expect(at.off).toBeLessThan(.6);
  },60000);

  it('goes by what the scenario\'s title says at its roundabout, which is what is marked',async()=>{
    const {place}=await roadsOf('darlington-1'),gate=laneGates(place,route('darlington-1')).filter(g=>Math.hypot(g.x+191,g.z+333)<12)[0]!;
    expect(gate.points).toBe('ahead');
    expect(gate.lane).toBe(1);
  },60000);

  it('is across before the queue at the line, gently, where the road is long enough',async()=>{
    // (Bury St Edmunds, Parkway South: 100 m of two lanes to a roundabout, third exit.)
    const {place,path}=await roadsOf('bury-st-edmunds-1'),way=new Way(path),gate=laneGates(place,route('bury-st-edmunds-1')).find(g=>g.line&&g.lane===2&&g.lanes===2&&/^parkway-south/.test(g.road.id)&&g.s-g.from<26)!;
    expect(gate).toBeTruthy();
    const line=linesOn(place,way).find(l=>Math.hypot(way.at(l.s).x-gate.x,way.at(l.s).z-gate.z)<6)!;
    const across=(s:number)=>{const p=way.at(s),k=sampleRoad(gate.road,p.x,p.z);return k.lateral*gate.dir};
    expect(Math.abs(across(line.s-20)-across(line.s-6))).toBeLessThan(.3);
    for(let s=line.s-80;s<line.s-10;s+=4)expect(Math.abs(across(s+4)-across(s))/4).toBeLessThan(1/13);
  },60000);
});

describe('the lanes each way',()=>{
  it('are the map\'s: on a road of three the line between the two ways is not in the middle',async()=>{
    const {place}=await roadsOf('kings-lynn-2'),road=place.roads.find(r=>r.id==='hansa-road-533908686')!;
    expect(lanesEach(road)).toMatchObject({ahead:1,back:2});
    // (One lane to the left of it, two to the right.)
    expect(dividerOf(road)).toBeCloseTo(road.lanes.width/2);
    expect(lanesFor(road,-1,'left')).toEqual([1]);
    expect(lanesFor(road,-1,'ahead')).toEqual([2]);
  },60000);

  it('each have a give way triangle, and a stop line across all of them',async()=>{
    const {place}=await roadsOf('bishopbriggs-1'),mouth=junctionMouths(place).find(m=>m.road.id==='crosshill-road-1221577804')!;
    const tips=mouthTriangles(place,mouth).map(([tip])=>{const k=sampleRoad(mouth.road,tip.x,tip.z);return -k.lateral*mouth.dir});
    const middles=[2,1].map(n=>laneMiddle(mouth.road,mouth.dir,n));
    expect(tips).toHaveLength(2);
    tips.sort((a,b)=>a-b).forEach((t,i)=>expect(t).toBeCloseTo(middles[i]!,0));
    const lit=(await roadsOf('kings-lynn-2')).place,stops=new TrafficSignals(lit).stops.filter(s=>!s.road.oneway&&lanesOn(s.road,s.dir)>1);
    expect(stops.length).toBeGreaterThan(0);
    for(const s of stops)for(let n=1;n<=lanesOn(s.road,s.dir);n++){
      // (Every lane's middle is near enough the stop to be held by its lights.)
      const p=pointAtAlong(s.road,s.along),d={x:p.direction.x*s.dir,z:p.direction.z*s.dir},left=laneMiddle(s.road,s.dir,n);
      expect(Math.hypot(p.x+d.z*left-s.lane.x,p.z-d.x*left-s.lane.z)).toBeLessThan(s.reach);
    }
  },60000);

  it('are lights for a car swinging left right at their line, which it comes to near the kerb',async()=>{
    // (West Wickham 4, Monks Orchard Road left into Wickham Road: 3 m from the middle of the lanes, it went on at red.)
    const {place,path}=await roadsOf('west-wickham-london-4'),stop=new TrafficSignals(place).stops.find(q=>Math.hypot(q.x+886.9,q.z-364.2)<2)!;
    const over=path.find((p,i)=>i>0&&Math.hypot(p.x-stop.x,p.z-stop.z)<8&&(p.x-stop.x)*Math.sin(stop.heading)-(p.z-stop.z)*Math.cos(stop.heading)>=0)!;
    expect(Math.hypot(over.x-stop.lane.x,over.z-stop.lane.z)).toBeLessThan(stop.reach);
  },60000);

  it('are waited at in one lane where the road only just widens to two or three (Bedford 2, Manton Lane; Kings Lynn 2, Lynn Road)',async()=>{
    for(const [id,line] of [['bedford-2','signals-7-1'],['kings-lynn-2','signals-26-7']] as const){
      const {place,path}=await roadsOf(id),way=new Way(path),st=standsAtLine(place,way,linesOn(place,way).find(l=>l.line.id===line)!)!;
      expect(Math.min(...Array.from({length:st.lanes},(_,i)=>Math.abs(st.left-laneMiddle(st.road,st.dir,i+1)))),id).toBeLessThan(.45);
    }
  },60000);

  it('are seen in time from the lane at the side of a wide road, and turning left at the line',async()=>{
    const seen=(path:Vec2[],stop:{x:number;z:number;lane:{x:number;z:number};reach?:number;heading:number},back:number)=>{
      const way=new Way(path);let at=0,least=Infinity;for(let s=0;s<way.length;s+=.5){const p=way.at(s),d=Math.hypot(p.x-stop.x,p.z-stop.z);if(d<least){least=d;at=s}}
      return lightLine(d=>way.at(Math.min(way.length,at-back+d)),stop);
    };
    const {place,path}=await roadsOf('tottenham-1'),wide=new TrafficSignals(place).stops.find(q=>q.id==='signals-7-0')!;
    expect(seen(path,wide,30)).not.toBeNull();
    expect(seen(path,{x:wide.x,z:wide.z,lane:wide.lane,heading:wide.heading},30),'by its lanes\' middle alone').toBeNull();
    // (Goodmayes Road north, left into High Road.)
    const {place:goodmayes}=await roadsOf('goodmayes-london-1'),stop=new TrafficSignals(goodmayes).stops.find(q=>q.id==='signals-4-0')!,f={x:Math.sin(stop.heading),z:-Math.cos(stop.heading)};
    const net=new RoadNetwork(goodmayes),plan=net.planThrough(net.locate(stop.x-f.x*60,stop.z-f.z*60,stop.heading)!,[{x:stop.x+f.x*12+f.z*40,z:stop.z+f.z*12-f.x*40}],20,600)!;
    for(const back of [25,40])expect(Math.abs(seen(routeLanePath(plan.legs,[],drivingView(goodmayes).junctions),stop,back)!-back)).toBeLessThan(6);
  },60000);
});

describe('the other cars',()=>{
  it('stand and drive in the lane for where they go next',async()=>{
    // (Swindon: roundabouts with two and three lanes in. The learner stands at Tewkesbury Cross's line.)
    const {place}=await roadsOf('swindon-1');
    // (Four patterns of traffic, counted together: one alone says little. Over twenty, two in a hundred are between two lanes; nine were, when a car could
    // come in near the end of a road in the wrong one.)
    const at={x:-82.8,y:0,z:881.1},seen={middle:0,between:0},lanes=new Set<number>();
    type Driven={car:{visible:boolean;pose:{position:{x:number;z:number}}};s:number;lat:number;leg:{road:Location['roads'][number]|null;dir:1|-1;lengths:number[];lane:number;laneFor?:unknown};upcoming?:unknown};
    for(let seed=1;seed<=4;seed++){
      const lights=new TrafficSignals(place),traffic=new Traffic(place,{count:24,buses:0,cycles:0,parked:[],learner:()=>({pose:{position:at,heading:128*Math.PI/180},speed:0}),signals:()=>lights.stops,range:180,seed} as ConstructorParameters<typeof Traffic>[1]);
      traffic.reset();
      const drivers=()=>(traffic as unknown as {drivers:Driven[]}).drivers;
      for(let t=0;t<120;t+=1/30){
        lights.fixedUpdate(1/30);traffic.fixedUpdate(1/30);
        if(Math.round(t*30)%15)continue;
        for(const d of drivers()){
          const {road,dir}=d.leg,left=d.leg.lengths.at(-1)!-d.s;
          // (Not one going round the learner, which stands there the whole time.)
          if(!d.car.visible||!road||lanesOn(road,dir)<2||left>9||left<2||Math.hypot(d.car.pose.position.x-at.x,d.car.pose.position.z-at.z)<15)continue;
          const off=Array.from({length:lanesOn(road,dir)},(_,i)=>Math.abs(d.lat-laneMiddle(road,dir,i+1))),near=Math.min(...off);
          if(near<.6)seen.middle++;else seen.between++;
          lanes.add(off.indexOf(near)+1);
        }
      }
    }
    expect(seen.middle).toBeGreaterThan(200);
    expect(seen.between/(seen.middle+seen.between)).toBeLessThan(.05);
    expect(lanes.size).toBeGreaterThan(1);
  },300_000);
});

describe('the way at a line and past what is parked',()=>{
  // Before, by more than it had to be: 1.57 m over the middle at Hendon 2 to be in its lane at a line; out past parked cars on to an island's
  // hatching (Wood Green 1, Erith 1).
  for(const [id,x,z,was] of [['hendon-london-2',179.2,163.1,1.57],['dumfries-1',-251.4,-120.5,.41],['wood-green-london-1',418,-106,1.04],['erith-london-1',-113,753,.79]] as const)it(`stays off the middle line and the hatching (${id})`,async()=>{
    const route=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(route),line=new Line(decisionPath(place,route,keepClear)!);
    let near=0,most=0;
    for(let s=1;s<line.length-1;s+=.5){const p=line.at(s);if(Math.hypot(p.x-x,p.z-z)<4){near++;most=Math.max(most,overMiddle(place,p,line.dir(s)))}}
    expect(near).toBeGreaterThan(0);
    expect(most,`over by ${most.toFixed(2)} m, ${was} before`).toBeLessThan(.06);
  },60_000);

  // Before: out round a car parked just before it, 1.9 m from its middle.
  it('goes by a car waiting to turn with room between (Exeter 1, Thorverton Road)',async()=>{
    const route=ALL_ROUTES.find(r=>r.id==='exeter-1')!,{place,keepClear}=await loadScene(route),line=new Line(decisionPath(place,route,keepClear)!);
    let least=Infinity;for(let s=1;s<line.length-1;s+=.25){const p=line.at(s);least=Math.min(least,Math.hypot(p.x-152.2,p.z-25.1))}
    expect(least).toBeGreaterThan(2.4);
  },60_000);

  // Before: moving over from 35 m before it, .04 m from the middle line where it stopped for the one coming (Brentwood 1), .5 m out of its lane
  // for someone stepping out (Ullapool 1).
  for(const [id,challenge,x,z,lane] of [['brentwood-1','queens-road-meeting',862.8,-849.2,1.55],['ullapool-1','terrace-pedestrian',-299.7,317.4,1.4]] as const)it(`stops in its lane behind what is parked, and goes out round it from there (${id})`,async()=>{
    const route=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!,line=new Line(path);
    const s=placeRoutePoints(route,path).get(route.challenges.find(c=>c.id===challenge)!.place['held']!.pause.at)!,p=line.at(s),f=line.dir(s);
    const at=place.roads.map(r=>sampleRoad(r,p.x,p.z)).filter(k=>Math.abs(k.direction.x*f.x+k.direction.z*f.z)>.9).sort((a,b)=>a.distance-b.distance)[0]!;
    expect(at.distance,'from the middle of the road where it stops').toBeGreaterThan(lane);
    let least=Infinity,turn=0;for(let u=s;u<s+45;u+=.25){const q=line.at(u);least=Math.min(least,Math.hypot(q.x-x,q.z-z));turn=Math.max(turn,line.turn(u))}
    expect(least,'from the middle of what is parked').toBeGreaterThan(2.3);
    expect(turn,'the sharpest it turns on the way out').toBeLessThan(.3);
  },60_000);
  // Before: out of the right turn over the end of the side road's middle line, 1.2 m for 4 m (Alness 1), .5 m for 4 m (Hull 1).
  for(const [id,x,z] of [['alness-1',811.4,-631.9],['hull-1',-534.7,586.5]] as const)it(`turns right into a side road on its own half (${id})`,async()=>{
    const route=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(route),line=new Line(decisionPath(place,route,keepClear)!);
    let near=0,most=0;for(let s=1;s<line.length-1;s+=.25){const p=line.at(s);if(Math.hypot(p.x-x,p.z-z)<1.5){near++;most=Math.max(most,overMiddle(place,p,line.dir(s)))}}
    expect(near).toBeGreaterThan(0);expect(most).toBeLessThan(.3);
  },60_000);
  // Before: about .4 m further in, where the two halves of Kingsway join: a car coming the other way was passed .21 m off.
  it('keeps to its side where two halves of a road join (rochdale-manchester-1)',async()=>{
    const route=ALL_ROUTES.find(r=>r.id==='rochdale-manchester-1')!,{place,keepClear}=await loadScene(route),line=new Line(decisionPath(place,route,keepClear)!);
    // (Kingsway's halves meet here: how far to the left of that point the middle of the car goes by.)
    let near=Infinity;for(let s=0;s<line.length;s+=.25){const p=line.at(s);near=Math.min(near,Math.hypot(p.x-104.2,p.z-326.9))}
    expect(near,'from where the halves meet').toBeGreaterThan(1.1);
  },60_000);
  // Before: still coming back in, .10 m from the middle line where it is asked on the move, 19 to 30 m past a parked car.
  for(const [id,challenge] of [['burgess-hill-1','charles-pedestrian'],['featherstone-1','legs-pedestrian'],['guildford-1','moorfield-lights'],['telford-1','hortonwood-37-pull-up']] as const)it(`is back in its lane by a question on the move past what is parked (${id})`,async()=>{
    const route=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!,line=new Line(path);
    const s=placeRoutePoints(route,path).get(route.challenges.find(c=>c.id===challenge)!.place['approach']!.pause.at)!;
    expect(-overMiddle(place,line.at(s),line.dir(s),-9),'from the middle line').toBeGreaterThan(.5);
  },60_000);
  // Before: beside a parked car or just past it, it waited for them over the middle line, by up to 1.5 m, and was asked on the move as it passed another.
  for(const [id,challenge] of [['nuneaton-1','earls'],['ballater-1','invercauld'],['banff-1','bellevue'],['galashiels-1','currie'],['heckmondwike-1','birkhead'],['leicester-cannock-street-1','waterside'],['ludlow-1','foldgate'],['middlesbrough-1','south-bank'],['middlesbrough-1','telford'],['newport-gwent-1','avenue'],['oban-1','glenshellach'],['newton-abbot-1','quay'],['kirkcaldy-1','miller']] as const)it(`waits in its lane for someone crossing (${id}, ${challenge})`,async()=>{
    const route=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!,line=new Line(path);
    for(const stage of ['approach','held']){
      const s=placeRoutePoints(route,path).get(route.challenges.find(c=>c.id===`${challenge}-pedestrian`)!.place[stage]!.pause.at)!;
      expect(-overMiddle(place,line.at(s),line.dir(s),-9),`${stage}: from the middle line`).toBeGreaterThan(.4);
    }
  },60_000);
  // Before: moved out for the turn, it stood .10 m from the middle line (Middlesbrough 1 .27).
  for(const [id,challenge,stage] of [['bodmin-4','fore-left','approach'],['derby-alvaston-2','coleman-lights','clear'],['enfield-innova-2','queens-drive-emerge','line'],['middlesbrough-1','sotherby-left','approach'],['warrington-1','leave-test-centre','approach']] as const)it(`stands in its lane before it turns left (${id})`,async()=>{
    const route=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!,line=new Line(path),stops=withStops(place,route,path);
    const s=placeRoutePoints(stops,path).get(stops.challenges.find(c=>c.id===challenge)!.place[stage]!.pause.at)!;
    expect(-overMiddle(place,line.at(s-1),line.dir(s-1),-9),'from the middle line').toBeGreaterThan(.45);
    for(let k=s-10;k<s+20;k+=.5)expect(line.turn(k),`turning ${(k-s).toFixed(1)} m on`).toBeLessThan(MOST+.05);
  },60_000);
  // Before: over to the middle line, .1 m from it, 10 to 20 m before the road parts into two halves.
  for(const [id,challenge] of [['birmingham-kingstanding-1','dyas-crossing'],['tunbridge-wells-1','meadow-lights'],['norwich-peachman-way-1','peachman-north-pedestrian'],['sheffield-handsworth-1','furnace-lane-lights'],['arbroath-1','westway-crossing'],['stranraer-1','lewis-mini'],['barry-1','mileniwm-lights'],['salisbury-2','castle-roundabout'],['bedford-2','manton-crossing']] as const)it(`keeps to its lane up to where the road parts (${id})`,async()=>{
    const route=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!,line=new Line(path);
    const c=route.challenges.find(c=>c.id===challenge)!,points=placeRoutePoints(route,path);
    // (The nearest it is at any of its questions.)
    const near=Math.min(...c.stages.map(st=>{const s=points.get(c.place[st.id]!.pause.at)!;return -overMiddle(place,line.at(s),line.dir(s),-9)}));
    expect(near,'from the middle line').toBeGreaterThan(.25);
  },60_000);
  // Before: still coming back in, .10 and .04 m from the middle of the road where it stopped, 15 to 19 m past a parked car.
  for(const [id,challenge,stage] of [['chelmsford-2','primrose-emerge','line'],['isle-of-skye-portree-1','home-farm-pedestrian','held']] as const)it(`is back in its lane at a stop past what is parked (${id})`,async()=>{
    const route=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!,line=new Line(path);
    const s=placeRoutePoints(route,path).get(route.challenges.find(c=>c.id===challenge)!.place[stage]!.pause.at)!;
    expect(-overMiddle(place,line.at(s),line.dir(s),-9),'from the middle line').toBeGreaterThan(.5);
    let turn=0;for(let u=s-14;u<=s;u+=.25)turn=Math.max(turn,line.turn(u));
    expect(turn,'the sharpest it turns coming in (.85: as tight as it goes)').toBeLessThan(.5);
  },60_000);
});

describe('a question on the move',()=>{
  // Before: asked while the car was still crossing into its lane before the lights, .5 to 1 m over the line between two lanes.
  for(const [id,challenge] of [['kendal-oxenholme-road-1','burton-lights'],['newport-isle-of-wight-1','medina-lights'],['melton-mowbray-1','norman-lights'],['derby-alvaston-3','raynesway-park-lights'],['west-didsbury-manchester-1','princess-lights-east'],['greenock-1','brougham-lights'],
    ['exeter-1','hennock-lights'],['belfast-1','boucher-crossing'],['middlesbrough-1','cargo-fleet-lights'],['huddersfield-1','fartown-lights']] as const)it(`is asked with the car in one lane (${id})`,async()=>{
    const route=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!,line=new Line(path);
    const app=withStops(place,route,path),c=app.challenges.find(c=>c.id===challenge)!,s=placeRoutePoints(app,path).get(c.place[c.stages[0]!.id]!.pause.at)!,p=line.at(s),f=line.dir(s);
    const [road,at]=place.roads.map(r=>[r,sampleRoad(r,p.x,p.z)] as const).filter(([,k])=>Math.abs(k.direction.x*f.x+k.direction.z*f.z)>.9).sort((a,b)=>a[1].distance-b[1].distance)[0]!;
    const dir=at.direction.x*f.x+at.direction.z*f.z>0?1:-1,left=-dir*at.lateral,half=roadHalfWidth(road);
    let over=0;for(let i=1;i<lanesOn(road,dir);i++){const edge=half-i*road.lanes.width;over=Math.max(over,Math.min(left+.875-edge,edge-left+.875))}
    expect(over).toBeLessThan(.3);
  },60_000);
  // Before: two cars parked further back had it 1.3 m over the middle when asked to hold back for the one coming.
  it('about someone coming the other way is asked on the car\'s own side (Herne Bay 2, King Edward Avenue)',async()=>{
    const route=ALL_ROUTES.find(r=>r.id==='herne-bay-2')!,{place,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!,line=new Line(path);
    const s=placeRoutePoints(route,path).get(route.challenges.find(c=>c.id==='kea-meeting')!.place['approach']!.pause.at)!;
    expect(overMiddle(place,line.at(s),line.dir(s))).toBeLessThan(.1);
  },60_000);
});
