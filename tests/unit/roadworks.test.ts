import {beforeAll,describe,expect,it} from 'vitest';
import type {Location} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import {finishPlace} from '../../src/decision/finishPlace';
import {RoadNetwork} from '../../src/test/route';
import {routeLanePath} from '../../src/test/routePath';
import {pointAtAlong,roadHalfWidth,sampleRoad} from '../../src/world/roadGeometry';
import {roadLength} from '../../src/world/roadParts';
import {lightsFor} from '../../src/world/roadworks/lights';
import {FROM_START,pickWorks,placeOnStretch,seededRandom,worksProblems} from '../../src/world/roadworks/place';
import {EDGE,WAIT,edgeAt,holeOf,layWorks,sOf,worksFootprints,worksPoint,type Works} from '../../src/world/roadworks/works';
import {AMBER,TrafficSignals} from '../../src/world/trafficSignals';
import {loadCentre} from './trafficDrive';
import {PLACES} from './roadworksPlaces';

const AYR=PLACES[0];let place:Location,works:Works;
beforeAll(async()=>{place=await loadCentre(AYR.centre);finishPlace(place);works=placeOnStretch(place,AYR,{parked:[]}).works!});

describe('where roadworks may stand',()=>{
  it('takes a straight stretch with nothing near, and writes it down so that it comes back the same',()=>{
    expect(works).toBeTruthy();
    const {written}=placeOnStretch(place,AYR,{parked:[]}),again=placeOnStretch(place,written,{parked:[]}).works!;
    expect(again.road).toBe(works.road);expect(again.dir).toBe(works.dir);expect(Math.abs(again.from-works.from)).toBeLessThan(.2);
  });
  it('turns down a junction, a bus stop, a crossing, lights, a drive, parked cars, a road too narrow, one-way or fast, and says why',()=>{
    const wrong=(l:Location,at={parked:[] as {x:number;z:number}[],drives:[] as {x:number;z:number}[]})=>worksProblems(l,works,at).join('; ');
    const p=worksPoint(works,20,roadHalfWidth(works.road)+2),mid=(works.from+works.dir*20);
    expect(wrong(place)).toBe('');
    expect(wrong({...place,furniture:[...place.furniture,{id:'s',kind:'bus-stop',position:{x:p.x,z:p.z}} as unknown as Location['furniture'][number]]})).toMatch(/bus stop/);
    expect(wrong({...place,crossings:[...place.crossings,{...(place.crossings[0]??{id:'c',kind:'zebra',width:4,giveWayOffset:1,zigzagMarks:0}),roadId:works.road.id,along:mid} as Location['crossings'][number]]})).toMatch(/crossing/);
    expect(wrong({...place,signals:[{id:'g',kind:'crossing',position:p,crossings:[],stops:[{roadId:works.road.id,along:mid,dir:1,line:true}]}]})).toMatch(/lights/);
    expect(wrong(place,{parked:[worksPoint(works,-10,2)],drives:[]})).toMatch(/parked/);
    expect(wrong(place,{parked:[],drives:[p]})).toMatch(/drive/);
    const on=(road:Partial<Works['road']>)=>worksProblems(place,{...works,road:{...works.road,...road}},{parked:[]}).join('; ');
    expect(on({oneway:true})).toMatch(/two-way/);expect(on({lanes:{count:2,width:2.6}})).toMatch(/no room to pass/);expect(on({speedLimitMph:60})).toMatch(/60 mph/);
    expect(worksProblems(place,{...works,from:works.dir>0?6:roadLength(works.road)-6},{parked:[]}).join()).toMatch(/clear of the road's ends/);
  });
  it('near a side road, slides along to the nearest good place where it may',()=>{
    let bad:{x:number;z:number;headingDeg:number;length:number}|null=null;
    for(let s=works.from;s>40&&!bad;s-=2){const w={...works,from:s,dir:1 as const};if(worksProblems(place,w,{parked:[]}).some(q=>/junction/.test(q))){const p=worksPoint(w,0,1);bad={x:p.x,z:p.z,headingDeg:Math.atan2(p.dir.x,-p.dir.z)*180/Math.PI,length:works.length}}}
    expect(bad).toBeTruthy();
    expect(placeOnStretch(place,bad!,{parked:[]})).toMatchObject({works:null,problems:[expect.stringMatching(/junction/)]});
    expect(placeOnStretch(place,bad!,{parked:[]},80).works).toBeTruthy();
  });
  it('is on about one drive in three, on the way, never on its first 150 m nor by a junction it is examined at',()=>{
    const net=new RoadNetwork(place),sp=place.spawn,at=net.locate(sp.position.x,sp.position.z,sp.headingDeg*Math.PI/180)!;
    const {legs}=net.wayAhead(at,null,1500),random=seededRandom(4);let some=0;const n=300;
    const start=pointAtAlong(legs[0]!.road,legs[0]!.from);
    const all=(turns:number[],always=false)=>pickWorks(place,{legs,turns},{parked:[]},random,undefined,always);
    for(let k=0;k<n;k++){
      const w=all([]);if(!w)continue;
      some++;
      expect(worksProblems(place,w,{parked:[]})).toEqual([]);
      const p=worksPoint(w,-WAIT.closed,0);expect(Math.hypot(p.x-start.x,p.z-start.z)).toBeGreaterThan(FROM_START-1);
    }
    expect(some/n).toBeGreaterThan(.25);expect(some/n).toBeLessThan(.42);
    const every=Array.from({length:160},(_,i)=>i*10);
    expect(all(every,true)).toBeNull();
    expect(all([],true)).toBeTruthy();
  });
});

describe('how they are laid',()=>{
  it('closes the one side from cone to cone, everything inside the line and the way past left clear',()=>{
    for(const lights of [false,true]){
      const w=layWorks('w',works.road,works.from,works.dir,lights?60:38,lights),half=roadHalfWidth(w.road);
      const lat=(t:{x:number;z:number})=>-sampleRoad(w.road,t.x,t.z).lateral*w.dir;
      for(const t of w.things){
        const v=lat(t),r=Math.max(t.halfWidth,t.kind==='digger'?t.halfWidth:Math.min(t.halfWidth,t.halfLength));
        if(['road-works','end','signal','wait-here'].includes(t.kind))expect(Math.abs(v),t.id).toBeGreaterThan(half+.3);
        else expect(v-(t.kind==='barrier'?.05:r),t.id).toBeGreaterThan(EDGE-.03);
      }
      expect(w.things.filter(t=>t.kind==='signal')).toHaveLength(lights?2:0);
      const h=holeOf(w);expect(h.to).toBeLessThan(w.length-4);expect(h.left-h.right).toBeGreaterThan(1.5);
      expect(edgeAt(w,-1)).toBeNull();expect(edgeAt(w,20)).toBe(EDGE);
    }
  });
});

describe('the temporary lights',()=>{
  const states=(s:TrafficSignals)=>s.stops.filter(q=>q.group==='roadworks-lights').map(q=>q.state);
  it('are never green at both ends, give both ends their turn, and keep both red between',()=>{
    const s=new TrafficSignals(place,[lightsFor({...works,length:60,lights:true},()=>false)]),seen=[0,0],changes:number[]=[];let red=0,was='';
    for(let t=0;t<600;t+=.05){
      s.fixedUpdate(.05);const now=states(s);
      expect(now.filter(q=>q!=='red').length).toBeLessThan(2);
      now.forEach((q,i)=>{if(q==='green')seen[i]!+=.05});
      if(now.every(q=>q==='red'))red+=.05;else{if(red&&was!==now.join())changes.push(red);red=0}
      was=now.join();
    }
    expect(Math.min(...seen)).toBeGreaterThan(100);expect(Math.min(...changes.slice(1))).toBeGreaterThan(10);
  });
  it('stay red at both ends while somebody is still between them, though not for ever; and can be held for a scenario',()=>{
    let busy=true;const s=new TrafficSignals(place,[lightsFor({...works,length:60,lights:true},()=>busy)]);let red=0,most=0;
    for(let t=0;t<300;t+=.05){s.fixedUpdate(.05);red=states(s).every(q=>q==='red')?red+.05:0;most=Math.max(most,red)}
    expect(most).toBeGreaterThan(30);expect(most).toBeLessThan(45);
    busy=false;s.reset();
    const stop=s.stops.find(q=>q.group==='roadworks-lights')!;
    s.hold(stop.lane,'green',[],true);expect(states(s).sort()).toEqual(['green','red']);expect(stop.state).toBe('green');
    s.hold(null);
  });
  it('taken in hand for a question they change as lights do, one end at a time, once nobody is between them',()=>{
    let busy=false;const lights=lightsFor({...works,length:60,lights:true},()=>busy),s=new TrafficSignals(place,[lights]);
    const [a,b]=s.stops.filter(q=>q.group==='roadworks-lights') as [typeof s.stops[number],typeof s.stops[number]];
    const run=(seconds:number)=>{const seen:string[]=[];for(let t=0;t<seconds;t+=.05){s.fixedUpdate(.05);const now=states(s);expect(now.filter(q=>q!=='red').length).toBeLessThan(2);if(seen.at(-1)!==now.join())seen.push(now.join())}return seen};
    // (A road user on its way from the other end, asked for as well, and the whole set asked for: still one end.)
    s.hold(a.lane,'green',[b.lane]);run(60);expect(states(s)).toEqual(['green','red']);
    s.hold(b.lane,'green',[a.lane]);expect(run(60)).toEqual(['amber,red','red,red','red,red-amber','red,green']);
    s.hold(a.lane,'all-green');expect(run(60).at(-1)).toBe('green,red');
    busy=true;s.hold(b.lane,'green');expect(run(lights.allRed+AMBER+lights.most-1).at(-1)).toBe('red,red');
    busy=false;expect(run(5).at(-1)).toBe('red,green');
    s.hold(null);run(200);
  });
  it('leave the place\'s own lights as they were',()=>{
    const a=new TrafficSignals(place),b=new TrafficSignals(place,[lightsFor({...works,length:60,lights:true},()=>false)]);
    for(let k=0;k<400;k++){a.fixedUpdate(.25);b.fixedUpdate(.25);expect(b.stops.slice(0,a.stops.length).map(q=>q.state)).toEqual(a.stops.map(q=>q.state))}
  });
});

describe('the learner\'s lane',()=>{
  const way=(w:Works|null)=>routeLanePath([{road:works.road,dir:works.dir,from:works.from-works.dir*90,to:works.from+works.dir*(works.length+110)}],w?worksFootprints(w):[]);
  const across=(path:{x:number;z:number}[],from:number,to:number)=>path.flatMap(p=>{const q=sampleRoad(works.road,p.x,p.z),s=sOf(works,q.along);return s>=from&&s<=to?[-q.lateral*works.dir]:[]});
  it('is closed while the works are there: the assisted way goes round them and back in; and open again without',()=>{
    const closed=across(way(works),12,works.length-4),open=across(way(null),12,works.length-4);
    expect(Math.max(...closed)).toBeLessThan(EDGE-.9-.4);
    expect(Math.min(...closed)-.9).toBeGreaterThan(-roadHalfWidth(works.road)+.2);
    expect(Math.min(...open)).toBeGreaterThan(1);
    // (Back on its own side before the line where those coming wait.)
    expect(Math.min(...across(way(works),works.length+WAIT.open-1,works.length+90))).toBeGreaterThan(.7);
    expect(Math.min(...across(way(works),-60,-WAIT.closed))).toBeGreaterThan(.7);
  });
  it('has the learner take a turn on a free drive: those coming wait while they are on the way through, and go once they stand back',()=>{
    const learner={pose:{position:{x:0,y:0,z:0},heading:0},speed:0};
    const put=(s:number,lat:number,speed:number)=>{const p=worksPoint(works,s,lat);learner.pose={position:{x:p.x,y:0,z:p.z},heading:Math.atan2(p.dir.x,-p.dir.z)};learner.speed=speed};
    put(-40,1.6,0);
    const traffic=new Traffic(place,{count:1,parked:[],works:[works],learner:()=>learner,seed:3});
    // One car set down on its way to them from the other side.
    type Inner={drivers:Array<{car:{visible:boolean;speed:number;pose:{position:{x:number;z:number}}};leg:unknown;s:number;lat:number;upcoming:unknown;next:unknown}>;legOf(r:unknown,d:number):{lengths:number[];endAlong:number};place(d:unknown):void;location:Location};
    const inner=traffic as unknown as Inner,d=inner.drivers[0]!,leg=inner.legOf(inner.location.roads.find(r=>r.id===works.road.id),-works.dir),coming=works.from+works.dir*(works.length+70);
    d.leg=leg;d.s=leg.lengths.at(-1)!-Math.abs(leg.endAlong-coming);d.lat=1.6;d.next=null;d.upcoming=undefined;d.car.visible=true;d.car.speed=8;inner.place(d);
    const at=()=>sOf(works,sampleRoad(works.road,d.car.pose.position.x,d.car.pose.position.z).along);
    // The learner is in there, at a crawl: it waits short of them.
    for(let k=0;k<20*30;k++){put(6+k/600*24,-1.2,1.2);traffic.fixedUpdate(1/30)}
    expect(at()).toBeGreaterThan(works.length+WAIT.open+1.5);expect(d.car.speed).toBeLessThan(.2);
    // The learner stands back before the works: it comes through.
    for(let k=0;k<30*30;k++){put(-20,1.6,0);traffic.fixedUpdate(1/30)}
    expect(d.car.visible?at():-99).toBeLessThan(0);
  });
});
