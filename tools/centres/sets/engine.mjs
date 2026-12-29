// The app's own modules the set builder works with, and a centre made ready for it.
import fs from 'node:fs';
import {engine,sceneFeatures} from '../draft/lib.mjs';
import {mouthsOf} from '../word_checks.mjs';
import {loadCentre} from './centre.mjs';
import {graphOf} from './loops.mjs';
import {wayOf,measured} from './ways.mjs';
import {offers,sidesOf} from './offers.mjs';
import {HELD} from './kinds.mjs';
import {oddSpot} from '../foot_spots.mjs';

export async function setEngine(){
  const E=await engine(),plan=await E.L('/src/decision/plan.ts');
  // (Roadworks, where the app has them.)
  if(fs.existsSync('src/world/roadworks/place.ts'))E.works={...await E.L('/src/world/roadworks/place.ts'),...await E.L('/src/world/roadworks/works.ts'),...await E.L('/src/decision/passingWorks.ts')};
  return Object.assign(E,{gap:await E.L('/src/decision/gap.ts'),approachLanes:plan.approachLanes,ringWays:plan.ringWays,laneOnRoad:(await E.L('/src/world/roundaboutLanes.ts')).laneOnRoad,
    roadGeometry:await E.L('/src/world/roadGeometry.ts'),sampleRoad:(await E.L('/src/world/roadGeometry.ts')).sampleRoad,surfaceAt:(await E.L('/src/world/roadGeometry.ts')).surfaceAt,routeLanePath:(await E.L('/src/test/routePath.ts')).routeLanePath});
}
export async function ready(E,key,quick=false){
  const C=await loadCentre(E,key,quick),{ownWays}=await E.L('/src/actors/ownWays.ts'),{joinsJunction}=await E.L('/src/world/miniRoundabout.ts');
  C.F=sceneFeatures(E,C.place);C.mouths=(await mouthsOf(E,C.place)).map(m=>m);C.own=list=>ownWays(C.place,list);C.joins=joinsJunction;C.G=graphOf(C);C.drives=new Map();C.rough=[];C.lent=[];
  return C;
}
/** Room the car needs beside a parked car, as tests/unit/kerbClear.test.ts has it (metres, to the parked car's middle or its box). */
const pinches=(W,k)=>{const fx=Math.sin(k.heading),fz=-Math.cos(k.heading);return W.near(k).d<k.halfWidth+1.22||[-1,-.5,0,.5,1].some(t=>W.near({x:k.x+fx*t*(k.halfLength-k.halfWidth),z:k.z+fz*t*(k.halfLength-k.halfWidth)}).d<k.halfWidth+1.36)};
/**
 * The centre with the parked cars taken away that its ways have to squeeze by (src/decision/kerbClear.json, as every
 * route built so far has had): `cleared` says which. `waysOf`: the ways, for a centre just loaded (loaded again each
 * time: taking one away moves the car's way over).
 */
export async function clearWays(E,key,C,waysOf,say=()=>{}){
  // (Along the roads themselves: the search for the same way through the set's points takes ten times as long.)
  const lane=r=>{const p=E.routeLanePath(r.legs,C.keepClear,E.drivingView(C.place).junctions,(x,z)=>E.surfaceAt(C.place,x,z)?.kind==='carriageway');return measured(C,p)};
  const data=(await E.L('/src/decision/kerbClear.json')).default,cleared=[];
  let still=null;
  for(let n=0;n<6;n++){
    const found=new Map(),bad=new Set();
    for(const [i,r] of waysOf(C).entries()){if(still&&!still.has(i))continue;const W=lane(r);for(const k of W.kerb)if(pinches(W,k)){bad.add(i);found.set(`${k.x.toFixed(1)},${k.z.toFixed(1)}`,[+k.x.toFixed(1),+k.z.toFixed(1)])}}
    if(!found.size)break;still=bad;
    cleared.push(...found.values());data[C.scene]=[...(data[C.scene]??[]),...found.values()];say(`${found.size} parked cars in the way taken out`);
    C=await ready(E,key);
  }
  C.cleared=cleared;return C;
}
/** Of those that count as one place (the same key) along a straight, three are enough, the first, the middle and the last: there were seven, one
 * every 9 m, most of all there is on a way, and with some hundred ways kept they filled the memory. */
const few=list=>{const by=new Map();for(const o of list)(by.get(o.key)??by.set(o.key,[]).get(o.key)).push(o);const keep=new Set([...by.values()].flatMap(l=>l.length>3?[l[0],l[l.length>>1],l.at(-1)]:l));return list.filter(o=>keep.has(o))};
/** Whether anyone would step into the road where a scenario has somebody on foot do it (foot_spots.mjs): on a crossing, or by a home, a
 * path, a shop; not in the mouth of a wide junction, nor where there is nothing to walk to. */
function there(E,C,o){
  const a=o.actors.find(a=>a.kind==='pedestrian');if(!a)return true;
  C.spots??=new Map();const k=`${a.path[0]}|${a.path.at(-1)}|${o.challenge.turn??''}`;
  if(!C.spots.has(k)){const rings=[...E.roundaboutRings(C.place),...C.place.junctions.filter(j=>j.kind==='mini-roundabout').map(j=>({position:j.position,reach:j.radius}))];
    C.spots.set(k,!oddSpot(C.place,E.roadGeometry,rings,o.challenge,{path:a.path.map(([x,z])=>({x,z}))}).length)}
  return C.spots.get(k);
}
/** A way round with its scenarios. Null when the planner cannot do it. */
export function survey(E,C,round,X={carFrom:0}){
  const W=wayOf(E,C,round);if(!W)return null;
  W.sides=sidesOf(C,W);W.rings=E.ringWays(C.place,W.path);
  return {W,offers:few(offers(E,C,W,X).filter(o=>!HELD.has(o.kind))).filter(o=>there(E,C,o))};
}
