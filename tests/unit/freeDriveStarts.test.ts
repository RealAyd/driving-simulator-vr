import {describe,expect,it} from 'vitest';
import {openFreeDrive} from './freeDrivePlace';
import {auditDrive,auditStart} from '../stress/freeDriveAudit';

// A free drive at each of 350 test centres (tests/stress/freeDriveAll.test.ts) found the car set down in junctions, on
// roundabouts, across a kerb and on a crossing, and drives that ended at a hairpin or the map's edge, on a bollard or over a
// kerb. A place or two for each cause; each fails without its rule.
const faults=async(centre:string,seconds=90)=>{const fd=await openFreeDrive(centre);return {start:auditStart(fd),drive:auditDrive(fd,1,seconds)}};

describe('a free drive begins where a car could stand',()=>{
  for(const [centre,was] of [['Salisbury','in a side road\'s mouth'],['Fort William','on a roundabout'],['Cardigan','half on the pavement'],['Northallerton','on a crossing']] as const)
    it(`${centre} (it began ${was})`,async()=>{expect(auditStart(await openFreeDrive(centre))).toEqual([])},60_000);
  it('Goodmayes stays where it was: it was clear',async()=>{
    const {start}=await openFreeDrive('Goodmayes (London)');
    expect(Math.hypot(start.position.x-50.8,start.position.z+13.6)).toBeLessThan(1);
  },60_000);
});

describe('and drives on for its 90 seconds',()=>{
  // (Isleworth began 3 m before the end of a road; Upton came to a hairpin after 132 m, with another way beside it; Swindon LGV and
  // Scunthorpe the same, further on; Bishops Stortford took roads that only end.)
  for(const centre of ['Isleworth (Fleming Way)','Upton','Swindon LGV','Scunthorpe','Bishops Stortford'])
    it(`${centre}: no end of the road`,async()=>{
      const {drive}=await faults(centre);
      expect(drive.faults.filter(f=>f.what==='the way stops at the end of a road')).toEqual([]);
      expect(drive.metres).toBeGreaterThan(300);
    },120_000);
  for(const centre of ['Plymouth','Isle of Skye (Portree)'])
    it(`${centre}: past the bollard of a traffic island`,async()=>{expect((await faults(centre)).drive.faults.filter(f=>f.what==='hits something fixed')).toEqual([])},120_000);
  for(const centre of ['Llantrisant','Greenford (Horsenden Lane)'])
    it(`${centre}: round a sharp turn on the road`,async()=>{expect((await faults(centre)).drive.faults.filter(f=>f.what==='a wheel over the kerb')).toEqual([])},120_000);
});
