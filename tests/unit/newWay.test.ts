import {describe,expect,it} from 'vitest';
import {EventLog} from '../../src/app/eventLog';
import {Examiner,planMock} from '../../src/test/examiner';
import {centreMap} from '../../src/generator/centreMaps';
import {openFreeDrive} from './freeDrivePlace';

// Driven on past "pull up on the left", the examiner gives a new way in the end. It began wherever the car was, with a turn a few metres
// in front of it at 28 mph, and nothing said: over the pavement (Hornchurch, Station Lane; Alnwick, the B1340).
const rad=(d:number)=>d*Math.PI/180;
describe('a new way past the end of a test',()=>{
  it('is not one down the cul-de-sac whose mouth the car is passing, nor one for which there is no room',async()=>{
    for(const [centre,x,z,heading,speed] of [['Hornchurch (London)',-30.5,115.2,184,11.5],['Alnwick',267.1,45.8,133,12.7]] as const){
      const fd=await openFreeDrive(centre,centreMap(centre)),car={x,z,heading:rad(heading),speed},events=new EventLog(()=>0);
      const examiner=new Examiner(fd.net,()=>car,{target:3000,seed:1,say:()=>{},events,onComplete:()=>{}});
      examiner.reset();
      const e=examiner as unknown as {phase:string;pullUpAsked:boolean;sincePullUp:number};
      Object.assign(e,{phase:'pull-up',pullUpAsked:true,sincePullUp:200});
      const way=examiner.legs;
      examiner.fixedUpdate(1/60);
      expect(e.phase,centre).toBe('pull-up');
      expect(examiner.legs===way,centre).toBe(true);
    }
  },60_000);
  it('asks for nothing nearer than the room it is given; without room it is as it was',async()=>{
    const fd=await openFreeDrive('Hornchurch (London)',centreMap('Hornchurch (London)')),{x,z}=fd.start.position,pos=fd.net.locate(x,z,fd.start.heading)!;
    let given=0;
    for(let seed=1;seed<=8;seed++)for(const room of [70,140]){
      const r=planMock(fd.net,pos,600,seed,room);
      if(r.steps.length){given++;expect(r.steps[0]!.distance).toBeGreaterThanOrEqual(room)}else expect(r.legs).toEqual([]);
    }
    expect(given).toBeGreaterThan(8);
  },60_000);
});

it('waiting for one coming the other way is not pulling up: not as they go by either (Ayr, Forbes Drive)',async()=>{
  const fd=await openFreeDrive('Ayr',centreMap('Ayr')),car={x:-196.3,z:82.4,heading:rad(294),speed:0,blocked:true},said:string[]=[];
  const examiner=new Examiner(fd.net,()=>car,{target:3000,seed:1,say:t=>said.push(t),events:new EventLog(()=>0),onComplete:()=>{}});
  examiner.reset();
  const e=examiner as unknown as {phase:string;pullUpAsked:boolean;sincePullUp:number},run=(s:number)=>{for(let t=0;t<s;t+=1/30)examiner.fixedUpdate(1/30)};
  Object.assign(e,{phase:'pull-up',pullUpAsked:true,sincePullUp:80});
  run(10);car.blocked=false;run(3.5);
  expect(e.phase).toBe('pull-up');
  // Still there well after: pulled up.
  run(3.5);
  expect(e.phase).toBe('stopping');
  // With nobody in the way, as before.
  Object.assign(e,{phase:'pull-up'});car.speed=5;run(.1);car.speed=0;run(2.2);
  expect(e.phase).toBe('stopping');
},60_000);
