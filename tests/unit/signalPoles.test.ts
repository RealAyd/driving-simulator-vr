import {describe,expect,it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {TrafficSignals} from '../../src/world/trafficSignals';
import {oneStopLine} from '../../src/world/signalLines';
import {planSignalPoles} from '../../src/world/signalLights';
import {onCrossing} from '../../src/world/zebraBeacons';
import {pointAtAlong,roadHalfWidth,surfaceAt} from '../../src/world/roadGeometry';

const node=(m:string)=>import(/* @vite-ignore */ m);

// Traffic light poles stand off the road (the owner's report, Wakefield: one stood in the middle of the lane, and the
// assisted car ran into it). Every built test centre with traffic lights.
describe('traffic light poles',()=>{
  it('never stand in a carriageway, at any test centre',async()=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync,readdirSync}=await node('node:fs');
    let checked=0,before=0;const inRoad:string[]=[];
    for(const file of (readdirSync('public/centres') as string[]).filter(f=>f.endsWith('.json.gz'))){
      const loc=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/centres/${file}`)).toString()).location);
      if(loc.signals.length===0)continue;
      oneStopLine(loc);
      const stops=new TrafficSignals(loc).stops;
      const onRoad=(x:number,z:number)=>surfaceAt(loc,x,z)?.kind==='carriageway';
      const plan=planSignalPoles(stops,onRoad,onCrossing(loc));
      const own=[...plan.primaries.filter(p=>p.pole),...plan.secondaries.filter(s=>!s.on)];
      for(const p of own){checked++;if(onRoad(p.x,p.z))inRoad.push(`${file} ${p.stop.id}`)}
      // (The old rule for a secondary with no opposing pole: 12 m past the line on the far side.)
      for(const s of stops){
        if(plan.secondaries.some(x=>x.stop===s&&x.on))continue;
        const fx=Math.sin(s.heading),fz=-Math.cos(s.heading),half=roadHalfWidth(s.road);
        if(onRoad(s.x+fx*12-fz*(half+.45),s.z+fz*12+fx*(half+.45)))before++;
      }
    }
    console.log(`SIGNAL-POLES ${checked} poles checked; in a carriageway before: ${before} secondaries; now: ${inRoad.length}`);
    expect(checked).toBeGreaterThan(50);
    expect(inRoad,inRoad.slice(0,10).join('\n')).toEqual([]);
  },600_000);
  it('stand before the crossing at their line, not beyond it',async()=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');let checked=0;const beyond:string[]=[];
    for(const id of ['upton-route-1','st-albans-route-1','forfar-route-1']){
      const loc=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${id}.json.gz`)).toString()).location);
      oneStopLine(loc);
      const own=new Set(loc.signals.flatMap(g=>g.crossings)),crossings=loc.crossings.filter(c=>own.has(c.id)).map(c=>({c,...pointAtAlong(loc.roads.find(r=>r.id===c.roadId)!,c.along)}));
      for(const p of planSignalPoles(new TrafficSignals(loc).stops,(x,z)=>surfaceAt(loc,x,z)?.kind==='carriageway',onCrossing(loc)).primaries){
        const fx=Math.sin(p.stop.heading),fz=-Math.cos(p.stop.heading);checked++;
        for(const q of crossings){
          const on=(q.x-p.stop.x)*fx+(q.z-p.stop.z)*fz,off=Math.abs((q.x-p.stop.x)*fz-(q.z-p.stop.z)*fx);
          if(on>0&&on<12&&off<3&&(p.x-p.stop.x)*fx+(p.z-p.stop.z)*fz>on-q.c.width/2)beyond.push(`${id} ${p.stop.id}`);
        }
      }
    }
    expect(checked).toBeGreaterThan(30);expect(beyond).toEqual([]);
  });
  it('one across the junction is in view of a driver stopped at the line (a quarter had none: too far aside, or none at all)',async()=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');let checked=0;const aside:string[]=[];
    for(const id of ['boston-route-1','hereford-route-1','upton-route-1','swansea-route-1']){
      const loc=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${id}.json.gz`)).toString()).location);
      oneStopLine(loc);
      const stops=new TrafficSignals(loc).stops,plan=planSignalPoles(stops,(x,z)=>surfaceAt(loc,x,z)?.kind==='carriageway',onCrossing(loc));
      for(const s of stops){
        const fx=Math.sin(s.heading),fz=-Math.cos(s.heading),x=s.lane.x-fx*2.7,z=s.lane.z-fz*2.7;checked++;
        // (Within 50 degrees of straight ahead: seen without turning the head.)
        if(!plan.secondaries.some(p=>p.stop===s&&((p.x-x)*fx+(p.z-z)*fz)>Math.hypot(p.x-x,p.z-z)*Math.cos(50*Math.PI/180)))aside.push(`${id} ${s.id}`);
      }
    }
    expect(checked).toBeGreaterThan(60);expect(aside).toEqual([]);
  });
});
