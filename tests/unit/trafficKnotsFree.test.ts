import {expect,it} from 'vitest';
import {auditDrive} from '../stress/freeDriveAudit';
import {openFreeDrive} from './freeDrivePlace';

/** Free drives in which the learner stood for good behind traffic that waited for it: the longest it stands behind anyone (seconds). */
async function longestHeld(centre:string,seed:number,seconds:number){
  let run=0,longest=0;
  auditDrive(await openFreeDrive(centre),seed,seconds,({car,held})=>{run=car.speed<.2&&/ahead/.test(held)?run+1/60:0;longest=Math.max(longest,run)});
  return longest;
}

// The learner turned in across the bows of a car at its give way line; that one took itself to be waiting at the line, and never backed.
it('one at its line with the learner turning in across it makes room (Airdrie, West Kirk Street)',async()=>{
  expect(await longestHeld('Airdrie',9,130)).toBeLessThan(25);
},120_000);

// The learner came down the street out past two parked cars as a bus turned in at the corner ahead of it, and neither could back.
it('a bus waits before the corner for the learner out past parked cars beyond it (Chesterfield, Infirmary Road)',async()=>{
  expect(await longestHeld('Chesterfield',2,220)).toBeLessThan(60);
},180_000);
