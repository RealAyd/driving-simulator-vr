import {expect,it} from 'vitest';
import {parseLocation,type Location} from '../../src/contracts';
import {prepareRoundabouts} from '../../src/world/roundabouts';
import {STUD,paintSteps,studRow} from '../../src/world/roadPaint';
import {all} from '../../src/world/steps';

const node=(m:string)=>import(/* @vite-ignore */ m);
it('the studs of a signal crossing are as the Traffic Signs Manual has them',async()=>{
  expect(STUD.size).toBeGreaterThanOrEqual(.095);expect(STUD.size).toBeLessThanOrEqual(.11);
  for(let half=1.5;half<9;half+=.13){
    const row=studRow(half);
    expect(half+row[0]!).toBeLessThanOrEqual(1.3);expect(half-row.at(-1)!).toBeLessThanOrEqual(1.3);
    for(let i=1;i<row.length;i++){expect(row[i]!-row[i-1]!).toBeGreaterThanOrEqual(.25);expect(row[i]!-row[i-1]!).toBeLessThanOrEqual(.72)}
  }
  // And so they are painted: two rows from kerb to kerb.
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
  const l=parseLocation(JSON.parse(gunzipSync(readFileSync('public/scenes/swansea-route-1.json.gz')).toString()).location) as Location;prepareRoundabouts(l);
  const painted=all(paintSteps(l)).markings.filter(m=>m.kind==='crossing');
  expect(painted.length).toBeGreaterThan(5);
  for(const m of painted)for(const s of m.strokes){expect(s.width).toBeCloseTo(STUD.size);expect(Math.hypot(s.b.x-s.a.x,s.b.z-s.a.z)).toBeLessThanOrEqual(.111)}
},60_000);
