import {expect,it} from 'vitest';
import {Traffic,type TrafficCar} from '../../src/actors/traffic';
import {JAM_AFTER,Jam,RETIRE_AFTER,headOf} from '../../src/actors/jam';
import {openFreeDrive} from './freeDrivePlace';
import {driveMock} from '../stress/mockDrive';
import {centreMap} from '../../src/generator/centreMaps';
import {parseLocation} from '../../src/contracts';
import {kerbFootprints,layoutTownscape} from '../../src/world/townscape';
import goodmayesJson from '../../content/locations/goodmayes.json';

// A mock test at Ayr, Moor Park Crescent: a bus with a queue behind it and the learner, one behind them too, stood nose to nose for five
// minutes, until the test was ended.
const DT=1/30;
/** The learner stands, and one car stands so far ahead of them and to the side, turned so from them (degrees), waiting for `why`: who is asked to make way, and when. */
async function stand(at:{on:number;side?:number;turned?:number;why?:string},options:{red?:boolean;moves?:boolean;idle?:boolean;redAt?:number}={}){
  const fd=await openFreeDrive('Ayr'),start=fd.start,h=start.heading,f={x:Math.sin(h),z:-Math.cos(h)},pose={position:{...start.position},heading:h};
  const traffic=new Traffic(fd.place,{count:1,parked:[],learner:()=>({pose,speed:0}),seed:1});
  const inner=traffic as unknown as {drivers:Array<{car:TrafficCar;why?:string;backing?:unknown;yieldTo?:unknown}>;learnerQueued:boolean;learnerIdle:number;time:number;clearJam(l:object,f:object,atRed:boolean,dt:number,redAt?:number):void},d=inner.drivers[0]!;
  const put=()=>{const {on,side=0,turned=180}=at;d.car.pose={position:{x:pose.position.x+f.x*on-f.z*side,y:0,z:pose.position.z+f.z*on+f.x*side},heading:h+turned*Math.PI/180};d.car.speed=0;d.backing=d.yieldTo=undefined;d.why=at.why??'kept off'};
  d.car.visible=true;inner.learnerQueued=!!options.red;
  const asked:Array<{at:number;gone:boolean}>=[],was=traffic.retire.bind(traffic);let time=0;
  traffic.retire=(...a)=>{was(...a);asked.push({at:Math.round(time),gone:!d.car.visible})};
  for(;time<120&&d.car.visible;time+=DT){
    put();
    if(options.moves&&time>20&&time<20+DT*1.5)pose.position={...pose.position,x:pose.position.x+f.x*6,z:pose.position.z+f.z*6};
    if(options.idle)inner.learnerIdle=time;
    inner.time=time;
    inner.clearJam({pose,speed:0},f,!!options.red,DT,options.redAt);
  }
  return asked;
}

/** How long one with no way back is asked before it goes in view (seconds, from the first asking). It went on the second asking, 5 to 12 m in front of the
 * learner: 120 in 132 mock tests. Now it backs well off first, those behind it too, and goes only where it cannot, as nobody may be stuck for good. */
const NO_WAY_BACK=20;

it('one nose to nose with the learner makes way, and is gone in view only where it has no way back',async()=>{
  const asked=await stand({on:7});
  expect(asked[0]).toEqual({at:RETIRE_AFTER,gone:false});
  expect(asked.at(-1)!.gone).toBe(true);
  const after=asked.at(-1)!.at-asked[0]!.at;
  expect(after).toBeGreaterThanOrEqual(NO_WAY_BACK);
  expect(after).toBeLessThanOrEqual(NO_WAY_BACK+8);
  expect(asked.slice(0,-1).some(a=>a.gone)).toBe(false);
  // Nor does one turning across in front of the learner, stopped for them, stay for good.
  expect((await stand({on:4,side:1,turned:110,why:'learner'})).at(-1)!.gone).toBe(true);
},60_000);
// Before: the count began anew each time the learner had backed 5 m, and the two stood nose to nose for 18 minutes (King's Lynn, Beveridge Way).
it('nor does one stay for good before a learner who backs to make room, comes on, and backs again',async()=>{
  const fd=await openFreeDrive('Ayr'),h=fd.start.heading,f={x:Math.sin(h),z:-Math.cos(h)},at={...fd.start.position},pose={position:{...at},heading:h};let speed=0;
  const traffic=new Traffic(fd.place,{count:1,parked:[],learner:()=>({pose,speed}),seed:1});
  const inner=traffic as unknown as {drivers:Array<{car:TrafficCar;why?:string;backing?:unknown;yieldTo?:unknown}>;clearJam(l:object,f:object,atRed:boolean,dt:number):void},d=inner.drivers[0]!;
  const asked:number[]=[],was=traffic.retire.bind(traffic);
  traffic.retire=(...a)=>{was(...a);asked.push(time)};
  d.car.visible=true;let time=0,back=0;
  // (17 s at the front, 7 m back at a walk, 9 s there, and on again: as the learner did there.)
  for(;time<180&&d.car.visible;time+=DT){
    const t=time%38;speed=t<17?0:t<23?-7/6:t<32?0:7/6;back=Math.max(0,Math.min(7,back-speed*DT));
    pose.position={...at,x:at.x-f.x*back,z:at.z-f.z*back};
    d.car.pose={position:{x:at.x+f.x*7,y:0,z:at.z+f.z*7},heading:h+Math.PI};d.car.speed=0;d.backing=d.yieldTo=undefined;d.why='learner';
    inner.clearJam({pose,speed},f,false,DT);
  }
  // (Asked to make way in good time, and again while it is still there; how it does that, and when it goes at last, is retire()'s.)
  expect(asked[0]).toBeGreaterThan(RETIRE_AFTER);expect(asked[0]).toBeLessThan(90);
  expect(asked.length).toBeGreaterThan(1);
},60_000);
it('nobody is asked where the two do not hold each other up',async()=>{
  for(const [name,at,options] of [
    ['behind the learner',{on:-7,turned:0},{}],['ahead, going the same way',{on:7,turned:0},{}],['in the lane beside',{on:7,side:3.4},{}],['a way off',{on:14},{}],['crossing further on',{on:9,turned:90,why:'crossing traffic-9'},{}],
    ['at its own red light',{on:7,why:'lights'},{}],['behind another',{on:7,why:'behind traffic-9'},{}],['the learner queued at a red light',{on:7},{red:true}]
  ] as const)expect(await stand(at,options),name).toEqual([]);
  // The learner on again after 20 s: counted anew.
  expect((await stand({on:7},{moves:true}))[0]!.at).toBeGreaterThanOrEqual(20+RETIRE_AFTER);
},60_000);
it('nor does anyone else stand for good ahead of a learner who has stood long, whatever for',async()=>{
  for(const [name,at,options] of [
    ['waiting for a junction, turned across',{on:6,side:-3,turned:104,why:'junction busy'},{}],['at the end of its road',{on:7,turned:-69,why:'dead end'},{}],['before the line of a red light',{on:6,why:'junction busy'},{red:true,redAt:20}]
  ] as const){
    const asked=await stand(at,{idle:true,...options});
    // (Asked first as the learner has stood JAM_AFTER, and first to make way.)
    expect(asked[0]!.at,name).toBeGreaterThanOrEqual(JAM_AFTER);expect(asked[0]!.gone,name).toBe(false);
    expect(asked.at(-1)!.gone,name).toBe(true);expect(asked.at(-1)!.at,name).toBeLessThanOrEqual(JAM_AFTER+20+NO_WAY_BACK);
  }
  for(const [name,at,options] of [
    ['at its red light',{on:7,turned:0,why:'lights'},{}],['the learner at its own, one beyond the line',{on:7,turned:90,why:'junction busy'},{red:true,redAt:3}],['behind the learner',{on:-7,turned:0,why:'dead end'},{}],['a way off',{on:14,why:'dead end'},{}]
  ] as const)expect(await stand(at,{idle:true,...options}),name).toEqual([]);
},60_000);
it('a mock test does not end behind a bus that waits for others (Warwick, Haywood Road; Wanstead, Spratt Hall Road)',async()=>{
  for(const [centre,seed,seconds] of [['Warwick (Wedgenock House)',2,240],['Wanstead (London)',1,400]] as const)
    expect(driveMock(await openFreeDrive(centre,centreMap(centre)),seed,{seconds}).stood,centre).toEqual([]);
},180_000);
it('a learner who stands of their own will, the road ahead free as they stopped, loses nobody from sight, however long and whoever comes by (Goodmayes, Gartmore Road: queued about them, gone 5 to 10 m off)',()=>{
  const place=parseLocation(goodmayesJson),parked=kerbFootprints(layoutTownscape(place)!),learner={pose:{position:{x:-463,y:0,z:325},heading:Math.PI},speed:0};
  for(const seed of [4,6,10]){
    const traffic=new Traffic(place,{count:14,buses:2,busStops:place.furniture.map(f=>f.position),parked,learner:()=>learner,seed}),gone:string[]=[];let before=new Set<string>();
    for(let t=0;t<180;t+=DT){
      traffic.fixedUpdate(DT);
      for(const c of traffic.cars)if(before.has(c.id)&&!c.visible)gone.push(`${c.id} at ${t.toFixed(0)} s`);
      // (Ahead of them and within 70 m: north is -z, and they look south.)
      before=new Set(traffic.cars.filter(c=>c.visible&&c.pose.position.z>325&&Math.hypot(c.pose.position.x+463,c.pose.position.z-325)<70).map(c=>c.id));
    }
    expect(gone,`seed ${seed}`).toEqual([]);
  }
},120_000);
it('a bus turns off at the last side road where what is left of its road is too short for it to stand in (Wanstead, New Wanstead at Spratt Hall Road: its back across that, and the learner behind those it held)',async()=>{
  const fd=await openFreeDrive('Wanstead (London)',centreMap('Wanstead (London)')),off:string[]=[];
  for(const seed of [1,2,3]){
    const traffic=new Traffic(fd.place,{count:1,parked:[],learner:()=>({pose:fd.start as never,speed:0}),seed}) as unknown as {legOf(r:unknown,dir:1|-1,from:undefined,kind:string):{exit?:{road:{name?:string}}};probe(r:unknown,dir:1|-1):unknown;waysOn(l:unknown,kind:string):unknown[]};
    for(const r of fd.place.roads.filter(r=>r.name==='New Wanstead'&&!traffic.waysOn(traffic.probe(r,1),'bus').length))off.push(traffic.legOf(r,1,undefined,'bus').exit?.road.name??'on to the end');
  }
  expect(off.length).toBeGreaterThan(0);
  expect(new Set(off)).toEqual(new Set(['Spratt Hall Road']));
},60_000);
it('at a crossroads with no line on either road an everyday car lets the learner by who comes along the other (Leeds, Sutherland Road at Clifton Terrace)',async()=>{
  expect(driveMock(await openFreeDrive('Leeds',centreMap('Leeds')),1,{seconds:235}).hit).toEqual([]);
},120_000);
it('the head of a jam is whoever holds the others; round a ring, the last of them',()=>{
  const why:Record<string,string>={a:'behind b',b:'waiting for c (gap)',c:'kept off',x:'behind y',y:'letting x by',z:'behind gone'};
  expect(['a','c','x','z'].map(id=>headOf(id,q=>why[q]))).toEqual(['c','c','y','z']);
  const jam=new Jam();jam.stood=RETIRE_AFTER;
  expect(jam.next('a',()=>'c')).toBeNull();
  jam.stood+=.1;expect(jam.next('a',()=>'c')).toBe('c');expect(jam.next('a',()=>'c')).toBeNull();
  jam.stood=JAM_AFTER-1;expect(jam.next('a',()=>'c')).toBe('a');
});
