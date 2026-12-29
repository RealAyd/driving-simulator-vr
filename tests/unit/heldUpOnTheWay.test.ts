import {describe,expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {asDriven,drive} from './decisionDrive';

/** One scenario practised by itself, the learner stood `seconds` on the last 11 m before its first question. */
async function heldUp(id:string,name:string,seconds:number){
  const route=await asDriven(ALL_ROUTES.find(r=>r.id===id)!),n=route.challenges.findIndex(c=>c.id===name),c=route.challenges[n]!,first=c.stages[0]!,at=c.place[first.id]!;
  const free=(await drive({},n,0,undefined,route)).pauses[0]!,h=free.car.heading,back={x:at.pause.at.x-Math.sin(h)*8,z:at.pause.at.z+Math.cos(h)*8};
  const p=seconds?(await drive({},n,0,undefined,route,false,{at:back,seconds})).pauses[0]!:free,a=p.actors[at.when!.actor]!;
  // (How far ahead of the learner's car the other is, along the way that faces.)
  return {t:p.t,stage:p.at.stage.id,ahead:(a.x-p.car.position.x)*Math.sin(p.car.heading)-(a.z-p.car.position.z)*Math.cos(p.car.heading)};
}
describe('a learner held up just before a question on the move about a car coming',()=>{
  // (It slid past its place, told to slow too late, and drove on: "hold back, it is coming" was asked with it level with the learner.)
  it.each([['brentwood-5','warley-hill-bus'],['brentwood-5','drive-meeting'],['widnes-2','liverpool-bus']])('is asked while it is still to come (%s, %s)',async(id,name)=>{
    const free=await heldUp(id,name,0),held=await heldUp(id,name,3);
    expect(free.ahead).toBeGreaterThan(20);
    expect(held.stage).toBe(free.stage);
    expect(held.ahead).toBeGreaterThan(20);
  },120_000);
});
