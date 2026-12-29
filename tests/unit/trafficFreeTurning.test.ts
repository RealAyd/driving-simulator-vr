import {expect,it} from 'vitest';
import {centreMap} from '../../src/generator/centreMaps';
import {auditDrive} from '../stress/freeDriveAudit';
import {openFreeDrive} from './freeDrivePlace';

/** What a free drive of so many seconds touches, for each of these patterns of everyday traffic. */
const touched=async(centre:string,patterns:readonly number[],seconds:number)=>{
  const fd=await openFreeDrive(centre,centreMap(centre));
  return patterns.flatMap(k=>auditDrive(fd,k,seconds).faults.filter(f=>/road user/.test(f.what)).map(f=>`${k}: ${f.what} ${f.where}`));
};

it('a car turning right waits clear of the learner coming the other way (Penzance, Penalverne Place)',async()=>{
  expect(await touched('Penzance',[1],35)).toEqual([]);
},120_000);

it('one at its give way line does not set off as the learner turns in by its nose (Leeds, Brander Approach)',async()=>{
  expect(await touched('Leeds (The Old Fire Station)',[1,2],25)).toEqual([]);
},120_000);

it('the free drives\' own driver sees one coming the way it is about to turn (Omagh, Mullaghmenagh Park Road)',async()=>{
  expect(await touched('Omagh',[1,2],25)).toEqual([]);
},120_000);

it('the free drives\' own driver leaves a cyclist room as it goes by, or stays behind (Stranraer, Cairnryan Road)',async()=>{
  expect(await touched('Stranraer',[1],57)).toEqual([]);
},120_000);

it('one waits short of where a road parts in two at a point for the learner coming out of the other half (Exeter LGV, Yeoford Way)',async()=>{
  expect(await touched('Exeter LGV',[1],37)).toEqual([]);
},120_000);

it('one that met the learner nose to nose, askew at a corner, backs off it until the learner is by (Barnet, Raydean Road; Ashford, Albert Road)',async()=>{
  let stood=0,longest=0;
  auditDrive(await openFreeDrive('Barnet (London)',centreMap('Barnet (London)')),2,60,({t,car})=>{stood=t>5&&car.speed<.1?stood+1/60:0;longest=Math.max(longest,stood)});
  expect(longest).toBeLessThan(15);
  expect(await touched('Ashford (London Middlesex)',[1],50)).toEqual([]);
},120_000);

it('one turning off beside the learner, close behind it, leans away and goes, its back swinging out no nearer (Exeter LGV, Yeoford Way)',async()=>{
  for(const k of [8,19]){
    let stood=0,longest=0;
    auditDrive(await openFreeDrive('Exeter LGV',centreMap('Exeter LGV')),k,85,({t,car})=>{stood=t>5&&car.speed<.1?stood+1/60:0;longest=Math.max(longest,stood)});
    expect(longest,`${k}`).toBeLessThan(15);
  }
},120_000);

it('no one goes by a cyclist with the learner coming round the bend ahead (Warwick, Birmingham Road)',async()=>{
  expect(await touched('Warwick (Wedgenock House)',[17],50)).toEqual([]);
},120_000);

it('the free drives\' own driver does not roll on into one beside it where the road narrows (Worcester, Woodgreen Drive)',async()=>{
  expect(await touched('Worcester',[1],58)).toEqual([]);
},120_000);

it('one at its stop line sees the learner come along the road it joins, on from the short piece of that at its end (Galashiels, Greenbank Street)',async()=>{
  expect(await touched('Galashiels',[1],70)).toEqual([]);
},120_000);

it('a free drive begins where the map has a road of no length (Camborne; Hereford)',async()=>{
  for(const c of ['Camborne','Hereford'])expect((await openFreeDrive(c,centreMap(c)).then(fd=>auditDrive(fd,1,5))).metres).toBeGreaterThan(0);
},120_000);
