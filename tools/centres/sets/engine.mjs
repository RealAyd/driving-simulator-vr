// The app's own modules the set builder works with, and a centre made ready for it.
import {engine,sceneFeatures} from '../draft/lib.mjs';
import {mouthsOf} from '../word_checks.mjs';
import {loadCentre} from './centre.mjs';
import {graphOf} from './loops.mjs';
import {wayOf} from './ways.mjs';
import {offers,sidesOf} from './offers.mjs';

export async function setEngine(){
  const E=await engine(),plan=await E.L('/src/decision/plan.ts');
  return Object.assign(E,{gap:await E.L('/src/decision/gap.ts'),approachLanes:plan.approachLanes,ringWays:plan.ringWays,laneOnRoad:(await E.L('/src/world/roundaboutLanes.ts')).laneOnRoad,
    sampleRoad:(await E.L('/src/world/roadGeometry.ts')).sampleRoad,surfaceAt:(await E.L('/src/world/roadGeometry.ts')).surfaceAt,routeLanePath:(await E.L('/src/test/routePath.ts')).routeLanePath});
}
export async function ready(E,key){
  const C=await loadCentre(E,key),{ownWays}=await E.L('/src/actors/ownWays.ts'),{joinsJunction}=await E.L('/src/world/miniRoundabout.ts');
  C.F=sceneFeatures(E,C.place);C.mouths=(await mouthsOf(E,C.place)).map(m=>m);C.own=list=>ownWays(C.place,list);C.joins=joinsJunction;C.G=graphOf(C);C.drives=new Map();C.corners=new Map();
  return C;
}
/** A way round with its scenarios. Null when the planner cannot do it. */
export function survey(E,C,round,X={carFrom:0}){
  const W=wayOf(E,C,round,round.shifts??[]);if(!W)return null;
  W.sides=sidesOf(C,W);W.rings=E.ringWays(C.place,W.path);
  return {W,offers:offers(E,C,W,X)};
}
