import {expect,it} from 'vitest';
import {decisionPath} from '../../src/decision/plan';
import {placeRoutePoints} from '../../src/decision/routePoints';
import {ALL_ROUTES} from '../../src/decision/routes';
import {linesOn,passes,shortOf,standFor,Way,withStops} from '../../src/decision/stopLines';
import {dividerOf} from '../../src/world/roadLanes';
import {roadsNear,sampleRoad} from '../../src/world/roadGeometry';
import {loadScene} from './decisionDrive';

/** Where the car stands for a scenario's first question at a standstill, as the app has it. */
async function stands(id:string,scenario:string){
  const route=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!;
  const way=new Way(path),written=route.challenges.find(c=>c.id===scenario)!,stage=written.stages.find(st=>written.place[st.id]!.pause.kind==='stop')!.id;
  const app=withStops(place,route,path),s=placeRoutePoints(app,path).get(app.challenges.find(c=>c.id===scenario)!.place[stage]!.pause.at)!;
  const {opening}=standFor(place,way,linesOn(place,way),written,stage,placeRoutePoints(route,path).get(written.place[stage]!.pause.at)!);
  return {route,place,way,s,opening};
}

// The way first planned was too tight for the car and was widened after the turn had been squared up: the car waited 5.7 and 6.1 m short
// of the side road. Sidcup 2's turn, back on itself, was drawn wider than it need be: 4.6 m.
it.each([['bredbury-manchester-1','ashton-lights',4],['bradford-thornbury-1','nottingham-right',5],['sidcup-london-2','centre-right',3.5]] as const)
('%s, %s: the car waits to turn right within %d m of the side road',async(id,scenario,most)=>{
  const {way,s,opening}=await stands(id,scenario);
  expect(shortOf(way,s,opening!)).toBeLessThan(most);
},120_000);

// The car it waits for came by along the middle of the road, where the lanes had been moved apart since: it left no room to wait further
// forward (9.7 and 6.4 m short), and at Garretts Green 3 it went through the learner's car.
it.each([['hull-1','reservoir-right','oncoming-car',3.5],['bristol-avonmouth-2','kwl-lights','sta-car',2],['birmingham-garretts-green-3','cooks-lights','oncoming-car',5]] as const)
('%s, %s: the oncoming car has room to go by the car waiting to turn right',async(id,scenario,actor,most)=>{
  const {route,way,s,opening}=await stands(id,scenario);
  expect(passes(way,s,route.actors.find(a=>a.id===actor)!)).toBeGreaterThan(.45);
  expect(shortOf(way,s,opening!)).toBeLessThan(most);
},120_000);

// Turning left at the lights, its side was 10 cm from the middle line, and as it stood a corner was over it.
it('uxbridge-london-1, hillingdon-lights: the car stands clear of the middle line',async()=>{
  const {place,way,s}=await stands('uxbridge-london-1','hillingdon-lights'),p=way.at(s),f=way.dir(s);
  const {road,k}=roadsNear(place.roads,p.x,p.z).map(road=>({road,k:sampleRoad(road,p.x,p.z)})).sort((a,b)=>a.k.distance-b.k.distance)[0]!;
  const same=Math.sign(k.direction.x*f.x+k.direction.z*f.z);
  expect(-same*(k.lateral+dividerOf(road))-.875).toBeGreaterThan(.4);
},120_000);
