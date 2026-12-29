import {expect,it} from 'vitest';
import {centreMap} from '../../src/generator/centreMaps';
import {driveMock} from '../stress/mockDrive';
import {openFreeDrive} from './freeDrivePlace';

// The driver of the mock test drives (tests/stress), not the app's: moving off from the right-hand side beside a queue that crawled by, it stopped
// half out in it and was touched as it went on.
it('the test drives\' own driver lets a slow queue go by before it moves off beside it (Sheffield, Marion Road)',async()=>{
  const centre='Sheffield (Middlewood Road)';let after=0;
  const drive=driveMock(await openFreeDrive(centre,centreMap(centre)),1,{seconds:640,watch:({t,car})=>{if(t>390)after=Math.max(after,car.speed)}});
  expect(drive.hit).toEqual([]);
  // (And then it does go: nobody leaves it a gap for three minutes.)
  expect(after).toBeGreaterThan(5);
},120_000);
