import {describe,expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes/index';
import {asked,plainGreen} from '../../src/decision/plainGreen';
import {drive} from './decisionDrive';

type Seen={car:{position:{x:number;z:number};speed:number};actors:{id:string;travelled:number;path:{x:number;z:number}[]}[]};

/** Asked at the line as the lights turn green, someone on the crossing round the corner: the car turns in, waits for them, and goes by itself. */
describe('one still crossing round the corner as the lights turn green',()=>{
  const all=ALL_ROUTES.flatMap(r=>r.challenges.filter(c=>c.stages.length>asked(c).length&&!c.stages.some(s=>plainGreen(c,s.id))).map(c=>({r,c})));
  it('is asked about once',()=>{
    expect(all.length).toBeGreaterThan(2);
    for(const {c} of all){expect(asked(c).map(s=>s.safe),c.id).toEqual(['wait']);expect(c.place[asked(c)[0]!.id]!.lights,c.id).toBe('green')}
  });
  it('and waited for, however slowly they walk, before the car goes on (Tottenham 1, Wilbury Way)',async()=>{
    const {r,c}=all.find(x=>x.r.id==='tottenham-1')!,at=c.place[c.stages.at(-1)!.id]!,who=at.when!.actor,route={...r,actors:r.actors.map(a=>a.id===who?{...a,speed:.35}:a)};
    const here=(p:{x:number;z:number},q:{x:number;z:number})=>Math.hypot(p.x-q.x,p.z-q.z);
    let stood=0,over:number|null=null;
    const trace=globalThis as {__driveTrace?:(x:Seen)=>void};
    trace.__driveTrace=x=>{
      const them=x.actors.find(a=>a.id===who),away=here(x.car.position,at.pause.at);
      if(!them||away>8)return;
      const from=them.path[0]!,left=here(from,at.when!.at)-them.travelled;
      if(x.car.speed<.05&&left>0)stood+=1/60;
      if(stood&&x.car.speed>.3)over??=left;
    };
    const run=await drive({},r.challenges.indexOf(c),0,undefined,route).finally(()=>{delete trace.__driveTrace});
    expect(run.pauses.map(p=>p.at.stage.id)).toEqual(asked(c).map(s=>s.id));
    expect(stood,'waited for them').toBeGreaterThan(2);
    expect(over,'went on').not.toBeNull();
    expect(over!,'once they were past').toBeLessThanOrEqual(.1);
  },120_000);
});
