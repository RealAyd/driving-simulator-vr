import {describe,expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {asDriven,drive} from './decisionDrive';

describe('a learner held up on the last stretch before a line',()=>{
  // (Set going with the first, well before the line, the second car came on while the first waited for the learner: both were before
  // the learner at once. Set going at the line but too near, it was asked about with the first still in front of the learner.)
  it.each([0,5,10,15])('is asked about the second car once the first is well past (Hendon London 2, Aerodrome Road; %i s late)',async seconds=>{
    const route=await asDriven(ALL_ROUTES.find(r=>r.id==='hendon-london-2')!),{pauses}=await drive({},0,30,undefined,route,false,{at:{x:560,z:425},seconds});
    const asked=pauses.filter(p=>p.at.challenge.id==='leave-test-centre'),left=asked.find(p=>p.at.stage.id==='left')!;
    const off=(id:string)=>{const a=left.actors[id]!;return Math.hypot(a.x-left.car.position.x,a.z-left.car.position.z)};
    expect(asked.map(p=>p.at.stage.id)).toEqual(['line','left','clear']);
    expect(off('aero-w-car')).toBeLessThan(18);
    expect(off('aero-e-car')).toBeGreaterThan(30);
    expect(left.actors['aero-e-car']!.x,'gone by, to the left').toBeGreaterThan(left.car.position.x);
  },300000);
});
