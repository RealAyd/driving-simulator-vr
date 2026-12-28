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
// A bus stood half round its turn as the learner came by to turn in: its tail would have swung into the learner.
it('a bus does not start its turn into a road the learner is coming along (Chesterfield, Sheffield Road)',async()=>{
  expect(await longestHeld('Chesterfield',7,200)).toBeLessThan(30);
},180_000);

// Backed round the corner it came by, the learner was no longer ahead of it: it came straight up again, over and over.
it('one that backs round a corner for the learner waits there until the learner has gone (Hawick, Kenilworth Avenue)',async()=>{
  expect(await longestHeld('Hawick',2,260)).toBeLessThan(30);
},180_000);

// Its only way on was a few metres out to the edge of the area, where one stood already: it stood in the learner's way on.
it('nobody takes a street that only leads to a full way out at the edge of the area (Londonderry, Gortin Manor)',async()=>{
  expect(await longestHeld('Londonderry (Newbuildings)',1,130)).toBeLessThan(30);
},180_000);

// The same with the learner coming across from another arm of the junction.
it('a bus does not start its turn as the learner comes across the junction beside it (Scarborough, Seamer Road)',async()=>{
  expect(await longestHeld('Scarborough',2,130)).toBeLessThan(30);
},180_000);

// It stood at the edge of the area on a piece of road shorter than itself, its tail across the junction.
it('a bus does not leave the area by a road shorter than itself (Abergavenny, Monmouth Road)',async()=>{
  expect(await longestHeld('Abergavenny',1,150)).toBeLessThan(40);
},180_000);

// The closed end of the old Birmingham Road (noexit on the map) was drawn near enough to the A425 to be taken for a junction with it: traffic and
// the learner's guide went out over its pavement, round and round, and met there.
it('nobody drives out through the closed end of a street (Warwick, Birmingham Road)',async()=>{
  expect(await longestHeld('Warwick (Wedgenock House)',55,240)).toBeLessThan(30);
},180_000);
