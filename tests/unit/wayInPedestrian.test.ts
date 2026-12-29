import {describe,expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {EVERYDAY,asDriven,drive} from './decisionDrive';

describe('the pedestrian at the way in to the test centre (Brentwood 2)',()=>{
  // (Coming into being at the kerb, 8 m from a bus waiting to turn right opposite, they were held 8 s: the question on the move came as the learner
  // stood there. They wait at the kerb now. `late`: the learner held up on the way.)
  it.each([[8,0],[27,0],[8,3],[27,8]])('walks across as the learner comes, with a bus waiting opposite (pattern %i, %i s late)',async(seed,seconds)=>{
    const route=await asDriven(ALL_ROUTES.find(r=>r.id==='brentwood-2')!),n=route.challenges.findIndex(c=>c.id==='test-centre-entry');
    const {pauses,result}=await drive({},n,EVERYDAY,seed,route,false,seconds?{at:{x:503,z:108},seconds}:undefined);
    expect(pauses.map(p=>p.at.stage.id)).toEqual(['approach','clear']);
    expect(pauses[0]!.car.speed,'asked on the move').toBeGreaterThan(5);
    expect(result?.passed).toBe(true);
  },120_000);
});
