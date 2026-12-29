import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import {circleOf,holderIn} from '../../src/actors/circles';

/**
 * Two or more everyday cars standing for each other: they took turns, one back a metre or three and both on again, or neither back (their noses past
 * each other's, each was "behind" the other). The same two for 35 s at Lanark, 56 s at Sheffield, 79 s at Luton, their queues with them.
 */
it.each([['sheffield-handsworth-4',143,809,3],['lanark-2',-883,-565,1],['luton-1',-268,-153,3]] as const)('everyday cars standing for each other get by before long (%s)',async(id,x,z,seed)=>{
  const {place,kerb}=await loadScene(ALL_ROUTES.find(r=>r.id===id)!),learner={pose:{position:{x:x+25,y:0,z:z+25},heading:0},speed:0};
  const traffic=new Traffic(place,{count:24,buses:2,busStops:[],parked:kerb,learner:()=>learner,seed,range:200});
  const inside=traffic as unknown as {drivers:Array<{car:Traffic['cars'][number];why?:string;busyBy?:string}>},held=new Map<string,number>();
  for(let k=0;k<240*30;k++){
    traffic.fixedUpdate(1/30);
    const by=new Map(inside.drivers.filter(d=>d.car.visible).map(d=>[d.car.id,d])),now=new Set<string>();
    const holder=(q:string)=>{const d=by.get(q);return d&&d.car.speed<.3?holderIn(d.why,d.busyBy):undefined};
    for(const q of by.keys()){const ring=circleOf(q,holder);if(ring)now.add(ring.sort().join(' and '))}
    for(const q of now)held.set(q,(held.get(q)??0)+1/30);
  }
  const [who,long]=[...held].sort((a,b)=>b[1]-a[1])[0]??['',0];
  expect(long,`${who} (s)`).toBeLessThan(30);
},120_000);

it('one that backed off the learner\'s way is not told to go back for another',async()=>{
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='lanark-2')!),learner={pose:{position:{x:0,y:0,z:0},heading:0},speed:0};
  const told=(tries?:number)=>{
    const traffic=new Traffic(place,{count:2,buses:0,cycles:0,motorbikes:false,parked:[],learner:()=>learner,seed:4,range:400});
    const inside=traffic as unknown as {drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number]}>;settle(dt:number):void};
    traffic.fixedUpdate(1/30);
    const [a,b]=inside.drivers as [typeof inside.drivers[0],typeof inside.drivers[0]];
    if(tries!==undefined)a.yieldTo={for:'learner',waited:0,tries};
    for(let k=0;k<12*30;k++){
      for(const [d,o] of [[a,b],[b,a]] as const){d.car.visible=true;d.car.speed=0;d.waited=9;d.why=`blocked by ${o.car.id}`}
      inside.settle(1/30);
    }
    return inside.drivers.some(d=>d.gives!==undefined);
  };
  expect(told()).toBe(true);
  expect(told(0)).toBe(false);
},60_000);

it('one going back for another out of a circle goes on with that, asked by the learner to go',async()=>{
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='lanark-2')!),learner={pose:{position:{x:0,y:0,z:0},heading:0},speed:0};
  const traffic=new Traffic(place,{count:2,buses:0,cycles:0,motorbikes:false,parked:[],learner:()=>learner,seed:4,range:400});
  const inside=traffic as unknown as {drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number]}>;settle(dt:number):void};
  traffic.fixedUpdate(1/30);
  const [a,b]=inside.drivers as [typeof inside.drivers[0],typeof inside.drivers[0]];
  for(let k=0;k<12*30&&!inside.drivers.some(d=>d.gives!==undefined);k++){
    for(const [d,o] of [[a,b],[b,a]] as const){d.car.visible=true;d.car.speed=0;d.waited=9;d.why=`blocked by ${o.car.id}`}
    inside.settle(1/30);
  }
  const back=inside.drivers.find(d=>d.gives!==undefined)!,order=back.backing;
  expect(order).toBeDefined();
  // (Near the learner, or it is taken away unseen.)
  learner.pose.position={x:back.car.pose.position.x+12,y:0,z:back.car.pose.position.z+12};
  traffic.retire(back.car.id);
  expect(back.backing).toBe(order);
},60_000);
