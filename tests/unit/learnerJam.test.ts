import {expect,it} from 'vitest';
import {Traffic,type TrafficCar} from '../../src/actors/traffic';
import {JAM_AFTER,Jam,RETIRE_AFTER,headOf} from '../../src/actors/jam';
import {openFreeDrive} from './freeDrivePlace';

// A mock test at Ayr, Moor Park Crescent: a bus with a queue behind it and the learner, one behind them too, stood nose to nose for five
// minutes, until the test was ended.
const DT=1/30;
/** The learner stands, and one car stands so far ahead of them and to the side, turned so from them (degrees), waiting for `why`: who is asked to make way, and when. */
async function stand(at:{on:number;side?:number;turned?:number;why?:string},options:{red?:boolean;moves?:boolean}={}){
  const fd=await openFreeDrive('Ayr'),start=fd.start,h=start.heading,f={x:Math.sin(h),z:-Math.cos(h)},pose={position:{...start.position},heading:h};
  const traffic=new Traffic(fd.place,{count:1,parked:[],learner:()=>({pose,speed:0}),seed:1});
  const inner=traffic as unknown as {drivers:Array<{car:TrafficCar;why?:string;backing?:unknown;yieldTo?:unknown}>;learnerQueued:boolean;clearJam(l:object,f:object,atRed:boolean,dt:number):void},d=inner.drivers[0]!;
  const put=()=>{const {on,side=0,turned=180}=at;d.car.pose={position:{x:pose.position.x+f.x*on-f.z*side,y:0,z:pose.position.z+f.z*on+f.x*side},heading:h+turned*Math.PI/180};d.car.speed=0;d.backing=d.yieldTo=undefined;d.why=at.why??'kept off'};
  d.car.visible=true;inner.learnerQueued=!!options.red;
  const asked:Array<{at:number;gone:boolean}>=[],was=traffic.retire.bind(traffic);let time=0;
  traffic.retire=(...a)=>{was(...a);asked.push({at:Math.round(time),gone:!d.car.visible})};
  for(;time<120&&d.car.visible;time+=DT){
    put();
    if(options.moves&&time>20&&time<20+DT*1.5)pose.position={...pose.position,x:pose.position.x+f.x*6,z:pose.position.z+f.z*6};
    inner.clearJam({pose,speed:0},f,!!options.red,DT);
  }
  return asked;
}

it('one nose to nose with the learner first makes way, and is gone by JAM_AFTER',async()=>{
  const asked=await stand({on:7});
  expect(asked[0]).toEqual({at:RETIRE_AFTER,gone:false});
  expect(asked.at(-1)!.gone).toBe(true);
  expect(asked.at(-1)!.at).toBeLessThanOrEqual(JAM_AFTER);
  expect(asked.slice(0,-1).some(a=>a.gone)).toBe(false);
  // Nor does one turning across in front of the learner, stopped for them, stay for good.
  expect((await stand({on:4,side:1,turned:110,why:'learner'})).at(-1)!.gone).toBe(true);
},60_000);
it('nobody is asked where the two do not hold each other up',async()=>{
  for(const [name,at,options] of [
    ['behind the learner',{on:-7,turned:0},{}],['ahead, going the same way',{on:7,turned:0},{}],['in the lane beside',{on:7,side:3.4},{}],['a way off',{on:14},{}],['crossing further on',{on:9,turned:90,why:'crossing traffic-9'},{}],
    ['at its own red light',{on:7,why:'lights'},{}],['behind another',{on:7,why:'behind traffic-9'},{}],['the learner queued at a red light',{on:7},{red:true}]
  ] as const)expect(await stand(at,options),name).toEqual([]);
  // The learner on again after 20 s: counted anew.
  expect((await stand({on:7},{moves:true}))[0]!.at).toBeGreaterThanOrEqual(20+RETIRE_AFTER);
},60_000);
it('the head of a jam is whoever holds the others; round a ring, the last of them',()=>{
  const why:Record<string,string>={a:'behind b',b:'waiting for c (gap)',c:'kept off',x:'behind y',y:'letting x by',z:'behind gone'};
  expect(['a','c','x','z'].map(id=>headOf(id,q=>why[q]))).toEqual(['c','c','y','z']);
  const jam=new Jam();jam.stood=RETIRE_AFTER;
  expect(jam.next('a',()=>'c')).toBeNull();
  jam.stood+=.1;expect(jam.next('a',()=>'c')).toBe('c');expect(jam.next('a',()=>'c')).toBeNull();
  jam.stood=JAM_AFTER-1;expect(jam.next('a',()=>'c')).toBe('a');
});
// Gosforth 1 and Winchester 1: the learner waited for one that waited for a car queued behind the learner's own, in a narrow place, and the
// first of that queue was asked to make way, who could not: 47 s.
it('where a jam comes back to the learner by the queue behind them, the one waited for in it is asked, not the first of it',()=>{
  const why:Record<string,string>={ahead:'behind meets',meets:'waiting for second',third:'behind second',second:'behind first',first:'learner'},asked=(behind:string[])=>headOf('ahead',q=>why[q],id=>behind.includes(id));
  expect(asked(['first','second','third'])).toBe('second');
  // Those before the learner, one of them waiting for the learner: the last of them, as ever.
  expect(asked([])).toBe('first');
  // The first of the queue waited for itself: nobody else to ask.
  expect(headOf('meets',q=>({meets:'waiting for first',first:'learner'})[q],id=>id==='first')).toBe('first');
});
it('the queue behind the learner is asked once in a stand, then the one ahead, whoever has rolled up into it since',()=>{
  const jam=new Jam(),queued=(id:string)=>id.startsWith('q'),asked=(stood:number,head:string)=>{jam.stood=stood;return jam.next('ahead',()=>head,queued)};
  expect(asked(RETIRE_AFTER+.1,'q1')).toBe('q1');
  expect(asked(RETIRE_AFTER+8.2,'q2')).toBe('ahead');
  // On its way, and stood again: anew.
  jam.over();
  expect(asked(RETIRE_AFTER+.1,'q3')).toBe('q3');
});
