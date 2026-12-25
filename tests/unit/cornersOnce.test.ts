import {describe,expect,it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {rightBuildings} from '../../src/world/rightBuildings';
import {prepareRoundabouts} from '../../src/world/roundabouts';
import {centralReservations} from '../../src/world/dualCarriageway';
import {kerbCorners,lookedOver} from '../../src/world/kerbCorners';

/**
 * What the world keeps of a place's roads is worked out from the finished roads. The petrol stations' ground is laid before the
 * roundabouts are, and looks at the roads: kerbs round corners of roads that then moved were kept, on 291 of 405 scenes.
 */
const node=(m:string)=>import(/* @vite-ignore */ m);
const open=async(scene:string)=>{
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
  return parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${scene}.json.gz`)).toString()).location);
};
describe('the kerbs round corners',()=>{
  it('are those of the roads as they end up, where there is a petrol station',async()=>{
    const app=await open('burton-on-trent-route-1'),plain=await open('burton-on-trent-route-1');
    expect(app.furniture.some(f=>f.kind==='fuel-station')).toBe(true);
    rightBuildings(app,null);
    for(const l of [app,plain]){prepareRoundabouts(l);centralReservations(l)}
    expect(kerbCorners(app)).toEqual(kerbCorners(plain));
  });
  it('are left out while a place is only looked over, and all there after it',async()=>{
    const l=await open('burton-on-trent-route-1'),plain=await open('burton-on-trent-route-1');
    for(const x of [l,plain])prepareRoundabouts(x);
    expect(lookedOver(l,()=>kerbCorners(l).length)).toBe(0);
    expect(()=>lookedOver(l,()=>{throw new Error('no')})).toThrow();
    expect(kerbCorners(l).length).toBeGreaterThan(100);expect(kerbCorners(l)).toEqual(kerbCorners(plain));
  });
});
