import {expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {hides,polesOf,type Upright} from '../../src/world/lightView';
import {treeParts} from '../../src/world/trees';
import {loadScene} from './decisionDrive';

/** What stands between a driver at `eyes` (25, 30 and 35 m before the line, on the road as it bends) and the lamps of the light at (x, z). */
async function between(route:string,x:number,z:number,eyes:[number,number][]){
  const {place,signs,layout}=await loadScene(ALL_ROUTES.find(r=>r.id===route)!),light=polesOf(place).primaries.find(p=>Math.hypot(p.x-x,p.z-z)<1)!;
  const normal={x:Math.sin(light.stop.heading),z:-Math.cos(light.stop.heading)},view={stop:light.stop,light:{x:light.x,z:light.z},eyes:eyes.map(([x,z])=>({x,z}))};
  const things:(Upright&{id:string})[]=[...signs.panels.map(p=>({id:p.id,x:p.x,z:p.z,half:p.width/2,from:p.y-p.height/2,to:p.y+p.height/2,normal:p.normal})),
    ...layout!.lamps.map(l=>({id:'lamp post',x:l.x,z:l.z,half:.09,from:0,to:6,normal})),
    ...layout!.trees.flatMap(t=>treeParts(t).map(part=>({id:'tree',x:t.x,z:t.z,...part,normal})))];
  return {signs,layout,hidden:things.filter(t=>Math.hypot(t.x-light.x,t.z-light.z)<45&&hides(view,t)>0).map(t=>t.id)};
}
it.each([
  ['isleworth-fleming-way-2',660.97,390.16,[[659.22,415.47],[658.28,420.38],[657.29,425.16]]],
  ['chelmsford-4',373.07,-629.32,[[360.51,-610.99],[356.71,-607.74],[352.93,-604.5]]],
] as [string,number,number,[number,number][]][])('no sign before a light for those who come to it round a bend: %s',async(route,x,z,eyes)=>{
  expect((await between(route,x,z,eyes)).hidden).toEqual([]);
},60_000);
it.each([
  ['portsmouth-1',-650.58,-454.28,[[-626.91,-445.91],[-623.21,-442.55],[-619.51,-439.19]]],
  ['livingston-1',-913.82,95.24,[[-933.82,111.29],[-938.21,113.68],[-942.6,115.98]]],
  ['rochdale-manchester-1',-693.42,787.84,[[-684.75,808.13],[-683.13,812.84],[-681.29,817.49]]],
  // (Their way in comes down off a bridge.)
  ['macclesfield-1',-85.14,369.62,[[-76.74,345.49],[-74.59,340.97],[-72.45,336.46]]],
  ['skipton-1',-253.36,-968.46,[[-276.76,-957.87],[-281.53,-956.38],[-286.3,-954.89]]],
] as [string,number,number,[number,number][]][])('no lamp post stands before a light: %s',async(route,x,z,eyes)=>{
  expect((await between(route,x,z,eyes)).hidden).toEqual([]);
},60_000);
// (Its place was looked for with the lights where they stood before some made way for a crossing.)
it.each([
  ['goodmayes-london-1',430.47,251.39,[[451.22,243.9],[464.91,240.85]]],
  ['hendon-london-2',-662.92,674.01,[[-638.91,695.82],[-637.35,697.77]]],
  ['canterbury-1',40.94,-291.28,[[29.44,-269.89]]],
  // (No place clear of the light within the usual reach of the corner; then two whose way in turns sharply.)
  ['sheffield-middlewood-road-1',1067.34,990.12,[[1089.81,1011.56],[1092.99,1015.42],[1096.18,1019.27]]],
  ['chadderton-1',556.91,592.14,[[539.76,606.97],[536.14,610.42],[532.75,613.74]]],
  ['pembroke-dock-1',1176.38,772.95,[[1193.42,784.53],[1195.56,789.08],[1197.7,793.6]]],
] as [string,number,number,[number,number][]][])('no street\'s name before a light where it stands now: %s',async(route,x,z,eyes)=>{
  expect((await between(route,x,z,eyes)).hidden).toEqual([]);
},60_000);
it('a bus stop\'s flag hangs over the pavement where over the kerb it would hide a light: tottenham-1',async()=>{
  const {signs,layout,hidden}=await between('tottenham-1',-192.35,-537.14,[[-168.44,-537.23],[-163.48,-536.54],[-158.53,-535.85]]);
  expect(hidden).toEqual([]);
  const over=layout!.town!.busStops.map(s=>{const f=signs.panels.find(p=>p.id===`${s.id}-flag`);return f?(f.x-s.x)*s.out.x+(f.z-s.z)*s.out.z:0}).filter(Boolean);
  expect(over.filter(o=>o<0).length,'the others over the kerb').toBeGreaterThan(over.filter(o=>o>0).length*3);
},60_000);
// (On the other side of its pole the flag was before the light too: the stop itself was right before it.)
it.each([
  ['crieff-1',-15.46,-460.48,[[-26.85,-461.91],[-36.33,-465.09],[-45.81,-468.27]]],
  ['preston-1',154.15,-418.44,[[163.67,-412.83],[171.04,-406.07],[178.41,-399.31]]],
  ['tottenham-2',883.79,492.91,[[894.41,489.47],[904.36,488.48],[914.31,487.49]]],
] as [string,number,number,[number,number][]][])('a bus stop makes way along the kerb for a light it would stand before: %s',async(route,x,z,eyes)=>{
  const {layout,hidden}=await between(route,x,z,eyes);
  expect(hidden).toEqual([]);
  const stops=layout!.town!.busStops,moved=stops.filter(s=>s.first&&Math.hypot(s.x-s.first.x,s.z-s.first.z)<19);
  expect(stops.length).toBeGreaterThan(0);
  expect(moved.length,'no stop is lost, one or more moved a few metres').toBeGreaterThan(0);
},60_000);
it.each([
  ['wolverhampton-1',545.63,-652.71,[[561.19,-638.54],[564.47,-634.76],[567.76,-630.99]]],
  ['southend-on-sea-1',734.77,-474.15,[[738.01,-453.42],[738.31,-448.43],[738.61,-443.44]]],
  ['cheltenham-1',-368.10,455.92,[[-361.69,476.15],[-361.89,481.18],[-363.84,485.85]]],
] as [string,number,number,[number,number][]][])('no tree stands before a light, and those that make way go no further than they must: %s',async(route,x,z,eyes)=>{
  expect((await between(route,x,z,eyes)).hidden).toEqual([]);
  const {place,layout}=await loadScene(ALL_ROUTES.find(r=>r.id===route)!),moved=layout!.trees.filter(t=>!place.trees.some(m=>Math.hypot(m.x-t.x,m.z-t.z)<.01));
  expect(moved.length,'few do').toBeLessThan(layout!.trees.length*.02);
  expect(moved.filter(t=>!place.trees.some(m=>Math.hypot(m.x-t.x,m.z-t.z)<=8.01))).toEqual([]);
},60_000);
