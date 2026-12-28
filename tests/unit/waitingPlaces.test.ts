import {describe,expect,it} from 'vitest';
import {parseLocation,type Location} from '../../src/contracts';
import {decisionPath,routeBlocks} from '../../src/decision/plan';
import {shifted} from '../../src/decision/shifts';
import {placeRoutePoints} from '../../src/decision/routePoints';
import {ALL_ROUTES,AUTHORED_ROUTES} from '../../src/decision/routes';
import {Way,behind,lineFor,linesOn,onWalk,openingAfter,shortOf,withStops} from '../../src/decision/stopLines';
import {centralReservations} from '../../src/world/dualCarriageway';
import {prepareRoundabouts} from '../../src/world/roundabouts';
import {settleSpawn} from '../../src/world/settleSpawn';
import {oneStopLine} from '../../src/world/signalLines';
import {TrafficSignals,type LiveStop} from '../../src/world/trafficSignals';

/** Where the learner waits, and the lights there, at real places: one for each thing that was wrong. */

const node=(m:string)=>import(/* @vite-ignore */ m);
async function at(id:string,challenge:string){
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs'),route=(AUTHORED_ROUTES.find(r=>r.id===id)??ALL_ROUTES.find(r=>r.id===id))!;
  const place:Location=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${route.scene}.json.gz`)).toString()).location);
  place.blocks.push(...routeBlocks(route));prepareRoundabouts(place);centralReservations(place);oneStopLine(place);settleSpawn(place);
  const path=decisionPath(place,route)!,way=new Way(path),app=withStops(place,route,path),c=app.challenges.find(q=>q.id===challenge)!,points=placeRoutePoints(app,path);
  const s=points.get(Object.values(c.place).find(p=>p.pause.kind==='stop')!.pause.at)!,p=way.at(s),dir=way.dir(s);
  /** The stops at lights within 40 m ahead of the car or beside it, and which way each faces (1: the car's own way). */
  const stops=(signals:TrafficSignals)=>signals.stops.map(stop=>({stop,on:(stop.lane.x-p.x)*dir.x+(stop.lane.z-p.z)*dir.z,off:Math.abs((stop.lane.x-p.x)*dir.z-(stop.lane.z-p.z)*dir.x),same:Math.sin(stop.heading)*dir.x-Math.cos(stop.heading)*dir.z})).filter(q=>q.on>-2&&q.on<40);
  return {place,way,c,s,stops};
}

describe('where the learner waits',()=>{
  it('to turn right: near the opening, on its own side, the oncoming car with room (Bala 1; 6.7 m short before)',async()=>{
    const {place,way,s}=await at('bala-1','ffordd-y-gerddi-right'),o=openingAfter(place,way,s)!;
    expect(shortOf(way,s,o)).toBeGreaterThan(-.1);expect(shortOf(way,s,o)).toBeLessThan(3);
  },60_000);
  it('before a zebra with no room for a car between it and the give way line, not on it (Hendon 2)',async()=>{
    const {place,way,s}=await at('hendon-london-2','gpw-roundabout');
    expect(onWalk(way,linesOn(place,way),s,false)).toBeNull();
  },60_000);
  it('at the line before the corner, not one round it that the front is level with (Goodmayes 1)',async()=>{
    const {place,way,s}=await at('goodmayes-london-1','goodmayes-lights'),line=lineFor(way,linesOn(place,way),s)!;
    expect(line.s-s).toBeLessThan(4);expect(line.line.id).toBe('signals-4-0');
  },60_000);
  it('at the give way line that only the front goes over, turning sharp left (Bradford Thornbury 1)',async()=>{
    const {place,way,s}=await at('bradford-thornbury-1','dick-lane-left'),line=lineFor(way,linesOn(place,way),s)!;
    expect(line.line.kind).toBe('give-way');expect(behind(way,s,line.line)).toBeCloseTo(.5,1);
  },60_000);
});

describe('the way moved over by hand',()=>{
  it('eases in and out over the length it says (Morden 1, the gap in the island)',()=>{
    const path=Array.from({length:101},(_,i)=>({x:i,z:0})),moved=(ease?:number)=>shifted(path,[{from:path[45]!,to:path[55]!,left:-1,...ease?{ease}:{}}]).filter(p=>Math.abs(p.z)>.001).map(p=>p.x);
    expect([moved(5)[0],moved(5).at(-1)]).toEqual([41,59]);expect([moved()[0],moved().at(-1)]).toEqual([32,68]);
  });
});

describe('the lights where the learner waits',()=>{
  it('face the car where people cross and the map gives one way only (Chelmsford 4)',async()=>{
    const {place,stops}=await at('chelmsford-4','van-diemans-crossing');
    expect(stops(new TrafficSignals(place)).filter(q=>q.same>.9&&q.off<2.5&&q.on<8)).toHaveLength(1);
  },60_000);
  it('none on the other half of the road for traffic that has left the junction (Wolverhampton 1)',async()=>{
    const {place,stops}=await at('wolverhampton-1','manor-road-lights'),near=stops(new TrafficSignals(place)).filter(q=>q.on<8&&q.off<8);
    expect(near.filter(q=>q.same>.9)).toHaveLength(1);expect(near.filter(q=>q.same<-.9)).toHaveLength(0);
  },60_000);
  it('and the learner keeps their own where a slip road ends just behind them (Llanelli 1)',async()=>{
    const {place,stops}=await at('llanelli-1','thomas-lights');
    expect(stops(new TrafficSignals(place)).filter(q=>q.same>.9&&q.on<8&&q.off<2.5)).toHaveLength(1);
  },60_000);
  it('a slip road beside the road shows what the road shows (Kettering 2)',async()=>{
    // (The line on Barton Road, coming to Windmill Avenue; no set waits there now.)
    const {place}=await at('kettering-2','london-road-crossing'),signals=new TrafficSignals(place),p={x:546,z:-298.3},dir={x:.947,z:.321};
    signals.hold({x:548.3,z:-293.8},'green',[],true);
    const here:LiveStop[]=signals.stops.filter(q=>{const x=q.lane.x-p.x,z=q.lane.z-p.z,on=x*dir.x+z*dir.z;return Math.sin(q.heading)*dir.x-Math.cos(q.heading)*dir.z>.8&&on>-2&&on<8&&Math.abs(x*dir.z-z*dir.x)<9});
    expect(here).toHaveLength(2);expect(here.map(q=>q.state)).toEqual(['green','green']);
  },60_000);
});
