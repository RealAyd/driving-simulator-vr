import {describe,expect,it} from 'vitest';
import {AUTHORED_ROUTES} from '../../src/decision/routes';
import {drive} from './decisionDrive';

/** Where the answer is to go and speaks of someone on their way who gives no reason to wait, they are in the picture. */
describe('a road user the answer names is shown, though there is no need to wait for them',()=>{
  it('the silver car coming from the left in the far lane (Glasgow 2, out of the test centre)',async()=>{
    const route=AUTHORED_ROUTES.find(r=>r.id==='glasgow-baillieston-2')!;
    const run=await drive({},0,0,undefined,route),line=run.pauses.find(p=>p.at.stage.id==='line')!,car=line.actors['parkway-car']!;
    expect(line.subject?.gone).toBeFalsy();
    expect(Math.hypot(line.subject!.at.x-car.x,line.subject!.at.z-car.z)).toBeLessThan(1);
  },120000);
});
