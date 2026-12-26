import {describe,expect,it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {hides,lightViews} from '../../src/world/lightView';
import {prepareRoundabouts} from '../../src/world/roundabouts';
import {oneStopLine} from '../../src/world/signalLines';
import {layoutSignage} from '../../src/world/signage';

const node=(m:string)=>import(/* @vite-ignore */ m);

describe('the near light can be read (every scene: tools/centres/light_view.mjs)',()=>{
  it('no sign stands before it, and the speed limit is still signed (Chelmsford, Victoria Road)',async()=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    const l=parseLocation(JSON.parse(gunzipSync(readFileSync('public/scenes/chelmsford-route-3.json.gz')).toString()).location);
    prepareRoundabouts(l);oneStopLine(l);
    const views=lightViews(l),signs=layoutSignage(l,null).panels.filter(p=>p.posts.length);
    expect(views.length).toBeGreaterThan(50);
    const before=signs.filter(p=>views.some(v=>Math.hypot(v.light.x-p.x,v.light.z-p.z)<45&&hides(v,{x:p.x,z:p.z,half:p.width/2,from:p.y-p.height/2,to:p.y+p.height/2,normal:p.normal})>0));
    expect(before.map(p=>p.id)).toEqual([]);
    expect(signs.some(p=>p.id==='speed-victoria-road-1061534465-start-l')).toBe(true);
  },30_000);
  it('nor before the one across the junction, for a driver stopped in either lane (Aberdeen, Charleston Road North)',async()=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    const l=parseLocation(JSON.parse(gunzipSync(readFileSync('public/scenes/aberdeen-south-cove-route-2.json.gz')).toString()).location);
    prepareRoundabouts(l);oneStopLine(l);
    const views=lightViews(l).filter(v=>v.eyes.length===2),signs=layoutSignage(l,null).panels.filter(p=>p.posts.length);
    expect(views.length).toBeGreaterThan(0);
    expect(signs.filter(p=>views.some(v=>hides(v,{x:p.x,z:p.z,half:p.width/2,from:p.y-p.height/2,to:p.y+p.height/2,normal:p.normal})>0)).map(p=>p.id)).toEqual([]);
  },30_000);
  it('a sign between a driver and the lamps hides them, one beside or below them does not',()=>{
    const view={stop:null as never,light:{x:0,z:0},eyes:[{x:0,z:20}]},sign=(x:number,from:number)=>({x,z:4,half:.3,from,to:from+.6,normal:{x:0,z:1}});
    expect(hides(view,sign(0,2.1))).toBe(1);expect(hides(view,sign(1,2.1))).toBe(0);expect(hides(view,sign(0,.5))).toBe(0);
  });
});
