import {describe,expect,it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {surfaceAt} from '../../src/world/roadGeometry';
import {prepareRoundabouts} from '../../src/world/roundabouts';
import {RoadNetwork} from '../../src/test/route';
import {driveRoute} from './trafficDrive';
import {Traffic} from '../../src/actors/traffic';
import {kerbFootprints,layoutTownscape} from '../../src/world/townscape';
import goodmayesJson from '../../content/locations/goodmayes.json';

// (Node modules by name: the unit tests are type-checked for the browser.)
const node=(m:string)=>import(/* @vite-ignore */ m);

describe('Background traffic keeps to the road (one-lane streets, mini-roundabouts, overtaking)',()=>{
  // Before: cars in these towns had a wheel on the pavement 1.3 to 2.4% of the time (half a lane too far over on roads
  // one lane wide; round the outside of mini-roundabouts; round a bicycle where there is no room for it).
  // Swindon: into one-way streets off two-way roads, and turning round over a central reservation (.1% of the time, now none).
  for(const [scene,metres,most] of [['chorley-route-1',900,.008],['lanark-route-1',900,.008],['swindon-route-1',1500,.0005]] as const)it(scene,async()=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    const loc=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${scene}.json.gz`)).toString()).location);
    // As the app sets a scene up: its roundabouts prepared, the learner on the nearest road.
    prepareRoundabouts(loc);
    const b=new RoadNetwork(loc).startNear(loc.spawn.position.x,loc.spawn.position.z,loc.spawn.headingDeg*Math.PI/180)!;
    loc.spawn={...loc.spawn,position:{x:b.x,z:b.z},headingDeg:(b.heading*180/Math.PI+360)%360};
    const on=(x:number,z:number)=>surfaceAt(loc,x,z)?.kind==='carriageway';
    let step=0,seen=0,off=0;
    driveRoute(loc,5,{},metres,9,({traffic})=>{
      if(step++%6)return;
      for(const car of traffic.cars){
        if(!car.visible||car.parked||car.kind==='cycle')continue;
        const p=car.pose.position,fx=Math.sin(car.pose.heading),fz=-Math.cos(car.pose.heading),w=car.halfWidth-.45;
        seen++;
        if([-.6,.6].some(a=>[-1,1].some(s=>!on(p.x+fx*a*car.halfLength-fz*s*w,p.z+fz*a*car.halfLength+fx*s*w))))off++;
      }
    });
    expect(seen).toBeGreaterThan(500);
    expect(off/seen,`${(off/seen*100).toFixed(2)}% of the time over the edge`).toBeLessThan(most);
  },240_000);

  // Before: at each junction a car turned the whole corner in one step (569 in nine minutes here), to the far side of
  // the road it came into, and mostly without signalling.
  it('cars steer round a corner, on to their own side of the road they turn into, and signal first',()=>{
    const loc=parseLocation(goodmayesJson),parked=kerbFootprints(layoutTownscape(loc)!),sp=loc.spawn.position;
    prepareRoundabouts(loc);
    const learner={pose:{position:{x:sp.x,y:0,z:sp.z},heading:loc.spawn.headingDeg*Math.PI/180},speed:0};
    let spins=0,jumps=0,turns=0,signalled=0;
    for(const seed of [1,2]){
      const traffic=new Traffic(loc,{count:20,buses:1,cycles:2,parked,learner:()=>learner,seed}),was=new Map<string,Array<{t:number;x:number;z:number;h:number;sign:string;turned:boolean}>>();
      for(let t=0;t<120;t+=1/30){
        traffic.fixedUpdate(1/30);
        for(const c of traffic.cars){
          if(!c.visible){was.delete(c.id);continue}
          const {position:{x,z},heading:h}=c.pose,past=was.get(c.id)??[],last=past.at(-1),turn=(a:number)=>Math.atan2(Math.sin(h-a),Math.cos(h-a));
          // (Back elsewhere, out of sight: not a jump.)
          if(last&&Math.hypot(x-last.x,z-last.z)<20){if(Math.abs(turn(last.h))>.5)spins++;if(Math.hypot(x-last.x,z-last.z)>c.speed/30+.5)jumps++}
          else past.length=0;
          // (A right angle or so within 4 s: signalled in that time, or the 4 s before?)
          const from=past.find(p=>p.t>t-4),round=from?turn(from.h):0,turned=Math.abs(round)>1;
          if(turned&&!last!.turned){turns++;if(past.some(p=>p.sign===(round>0?'right':'left')))signalled++}
          past.push({t,x,z,h,sign:c.indicating??'off',turned});while(past[0]!.t<t-8)past.shift();
          was.set(c.id,past);
        }
      }
    }
    expect(turns).toBeGreaterThan(60);
    expect(spins/turns,`${spins} spins in ${turns} turns`).toBeLessThan(.05);
    expect(jumps/turns,`${jumps} jumps in ${turns} turns`).toBeLessThan(.05);
    expect(signalled/turns,`${signalled} of ${turns} signalled`).toBeGreaterThan(.9);
  },120_000);
});
