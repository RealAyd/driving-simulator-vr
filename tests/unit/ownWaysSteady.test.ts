import {expect,it} from 'vitest';
import {inOneLane,ownWays} from '../../src/actors/ownWays';
import {parseLocation,type Vec2} from '../../src/contracts';
import {actorDefs} from '../../src/decision/actors';
import {ALL_ROUTES} from '../../src/decision/routes';
import {surfaceAt} from '../../src/world/roadGeometry';
import {loadScene} from './decisionDrive';

/** The sharpest a path turns one way and at once back the other (radians). */
const swerve=(path:readonly Vec2[])=>{
  const h=path.slice(1).map((p,i)=>Math.atan2(p.x-path[i]!.x,-(p.z-path[i]!.z))),d=h.slice(1).map((x,i)=>Math.atan2(Math.sin(x-h[i]!),Math.cos(x-h[i]!)));
  return Math.max(...d.slice(1).map((x,i)=>x*d[i]!<0?Math.min(Math.abs(x),Math.abs(d[i]!)):0));
};

it('a car whose path was planned on the line between two lanes goes to one of them and stays there',()=>{
  const place=parseLocation({schemaVersion:1,id:'s',name:'S',description:'',fidelity:'representative',drivingSide:'left',sources:[],reviewStatus:'unreviewed',
    roads:[{id:'street',name:'Street',centreline:[{x:-200,z:0},{x:200,z:0}],lanes:{count:4,width:3},pavementWidth:2}],spawn:{position:{x:-80,z:-1.5},headingDeg:90,roadId:'street'}});
  // (Eastwards, the line between its two lanes is z = -3: a hand to either side of it by turns.)
  const way=inOneLane(place,Array.from({length:60},(_,i)=>({x:-90+i*3,z:-3+(i%2?.05:-.05)})));
  expect(swerve(way)).toBeLessThan(.15);
  const across=way.slice(10,-10).map(p=>p.z);
  expect(Math.max(...across)-Math.min(...across)).toBeLessThan(.3);
});

it('the grey car on East Meadway does not swing from lane to lane (Garretts Green 3)',async()=>{
  const r=ALL_ROUTES.find(x=>x.id==='birmingham-garretts-green-3')!,{place}=await loadScene(r);
  expect(swerve(ownWays(place,actorDefs(r)).find(a=>a.id==='oncoming-car')!.path)).toBeLessThan(.3);
},60_000);

it('moved over to its lane, a car is not moved off the road (Chelmsford 1: over the roundabout\'s island for 16 m)',async()=>{
  const r=ALL_ROUTES.find(x=>x.id==='chelmsford-1')!,{place}=await loadScene(r),way=ownWays(place,actorDefs(r)).find(a=>a.id==='britvic-car')!.path;
  const by=way.filter(p=>Math.hypot(p.x+389,p.z-779)<12);
  expect(by.length).toBeGreaterThan(5);
  for(const p of by)expect(surfaceAt(place,p.x,p.z)?.kind,`${p.x.toFixed(0)}, ${p.z.toFixed(0)}`).toBe('carriageway');
},60_000);
