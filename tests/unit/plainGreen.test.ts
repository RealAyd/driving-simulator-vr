import {describe,expect,it} from 'vitest';
import {ALL_ROUTES,DECISION_ROUTES,atRed} from '../../src/decision/routes/index';
import {STILL_CROSSING} from '../../src/decision/stillCrossingAt';
import {asked,plainGreen} from '../../src/decision/plainGreen';
import {drive} from './decisionDrive';

/** Every scenario with a light that turns green with nobody there. */
const plain=DECISION_ROUTES.flatMap(r=>r.challenges.filter(c=>c.stages.some(s=>plainGreen(c,s.id))).map(c=>({r,c})));

describe('a light that has just turned green, nobody there',()=>{
  it('asks nothing: the question is on the way up to it, at red, and it has the signal for the turn',()=>{
    expect(plain.length).toBeGreaterThan(50);
    for(const {r,c} of plain){
      const at=`${r.id} ${c.id}`,questions=asked(c),model=questions[0]!.accepted[0]!;
      expect(questions.length,at).toBe(c.stages.length-1);
      expect(questions.at(-1)!.safe,at).toBe('wait');
      expect(c.place[questions.at(-1)!.id]!.lights,at).toBe('red');
      if(c.turn)expect(model,at).toContain(`signal-${c.turn}`);
    }
  });
  it('still asks where someone is crossing, or the junction is not clear',()=>{
    const named=DECISION_ROUTES.flatMap(r=>r.challenges.flatMap(c=>c.stages.filter(s=>s.safe==='wait'&&['red','green'].includes(c.place[s.id]!.lights!)&&c.place[s.id]!.when).map(s=>[c,s] as const)));
    expect(named.length).toBeGreaterThan(50);
    for(const [c,s] of named)expect(asked(c),c.id).toContain(s);
  });
  it('at red lights one thing is asked, to stop, and nothing once whoever crossed is over; at green only while someone is in the way',()=>{
    let red=0,green=0;
    for(const r of ALL_ROUTES)for(const c of r.challenges){
      const at=(s:{id:string})=>c.place[s.id]!.lights,questions=asked(c);
      if(!c.stages.some(s=>at(s)==='red'||at(s)==='green'))continue;
      for(const s of questions)if(at(s)==='red'||at(s)==='green')expect(s.safe,`${r.id} ${c.id}/${s.id}`).toBe('wait');
      expect(questions.at(-1)!.safe,`${r.id} ${c.id}`).toBe('wait');
      if(at(questions[0]!)==='green')green++;else red++;
    }
    expect(red).toBeGreaterThan(300);expect(green).toBeGreaterThan(100);
  });
  it('half the crossings turn green with someone still on the way over, walked from the far side',()=>{
    const before=atRed();
    for(const [id,[x,z,back]] of STILL_CROSSING){
      const [route,challenge]=id.split('/'),now=ALL_ROUTES.find(r=>r.id===route)!,was=before.find(r=>r.id===route)!,c=now.challenges.find(q=>q.id===challenge)!;
      expect(c.stages.map(s=>s.id),id).toEqual(['green']);
      const who=c.place['green']!.when!.actor,way=(r:typeof now)=>r.actors.find(a=>a.id===who)!.path;
      expect(way(now),id).toEqual(back?[...way(was)].reverse():way(was));
      expect(way(now).some((p,i)=>i>0&&Math.hypot(p.x-x,p.z-z)+Math.hypot(way(now)[i-1]!.x-x,way(now)[i-1]!.z-z)<Math.hypot(p.x-way(now)[i-1]!.x,p.z-way(now)[i-1]!.z)+.1),`${id}: on their way`).toBe(true);
    }
  });
  it('the car waits at red, then drives on by itself, with nothing to mark at green',async()=>{
    const {r,c}=plain.find(x=>x.r.id==='chelmsford-1')!,run=await drive({},r.challenges.indexOf(c),0,undefined,r);
    expect(run.pauses.map(p=>p.at.stage.id)).toEqual(asked(c).map(s=>s.id));
    expect(run.redRun).toBe(0);
    expect(run.longestStand).toBeGreaterThan(2);
    expect(run.result?.records.map(x=>x.stageId)).toEqual(asked(c).map(s=>s.id));
  },60_000);
});
