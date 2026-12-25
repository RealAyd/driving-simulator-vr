import {describe,expect,it} from 'vitest';
import {freeDriveCentre} from './freeDrive';
import {openFreeDrive} from './freeDrivePlace';
import type {Pose} from '../../src/contracts';
import {FreeDriveAssist} from '../../src/test/freeDriveAssist';
import {LEARNER_CAR} from '../../src/vehicle/kinematics';
import {roadHalfWidth,surfaceAt} from '../../src/world/roadGeometry';
import {ROAD_END_ID,closedEnds} from '../../src/world/roadEnds';

// The owner's report (Brentwood, free drive, assisted steering, from a phone): "ended roads and drive offs". The car
// ran off the end of a road at 25 mph where the way ahead went straight on into the last metres before the edge of the
// area (Warley Hill to the station, Kings Road), and roads the map data stops on ended in grass (Cromwell Road past
// The Badgers, Victoria Road short of Warley Hill). Ten minutes at 25 mph with the accelerator held, as the app drives
// it: the car stays on the road, hits nothing, and stops before a road's end where the way ahead only ends.
describe('free drive with assisted steering',()=>{
  it('Brentwood, no signal: 5 km on the carriageway without running off a road end',{timeout:300_000},async()=>{
    const {drive}=await freeDriveCentre('brentwood-london');
    const r=drive(1,false,600);
    expect(r.offRoad).toEqual([]);
    expect(r.kerb).toEqual([]);
    expect(r.hits).toEqual([]);
    // (Never down a road that only ends: no stop for one.)
    expect(r.stops).toBe(0);
    expect(r.metres).toBeGreaterThan(5000);
  });

  it('Brentwood, signals at random: on the road, stopped before a road that ends',{timeout:300_000},async()=>{
    const {drive}=await freeDriveCentre('brentwood-london');
    let stops=0,metres=0;const kerb:string[]=[];
    for(const seed of [1,2,3,4]){
      const r=drive(seed,true,600);
      expect(r.offRoad,`seed ${seed}`).toEqual([]);
      expect(r.hits,`seed ${seed}`).toEqual([]);
      stops+=r.stops;metres+=r.metres;kerb.push(...r.kerb);
    }
    console.log(`FREE-DRIVE brentwood, signals: ${(metres/1000).toFixed(1)} km, ${stops} stops before a road's end, ${kerb.length} corners cut over the kerb\n${kerb.join('\n')}`);
    // (Signalled into a cul-de-sac, the car is stopped before its end and turned round.)
    expect(stops).toBeGreaterThan(0);
    expect(metres).toBeGreaterThan(15000);
  });

  it('other centres: on the road, with and without signals',{timeout:600_000},async()=>{
    for(const id of ['goodmayes-london','morden-london','sidcup-london']){
      const {drive}=await freeDriveCentre(id);
      for(const [seed,signals] of [[1,false],[1,true],[2,true]] as const){
        const r=drive(seed,signals,600);
        expect(r.offRoad,`${id}, seed ${seed}, signals ${signals}`).toEqual([]);
        expect(r.hits,`${id}, seed ${seed}, signals ${signals}`).toEqual([]);
        expect(r.metres,`${id}, seed ${seed}, signals ${signals}`).toBeGreaterThan(4000);
      }
    }
  });

  it('signalling left off a roundabout, the way goes on down the road, not to a stop before the hairpin round its island (Chichester, The Street)',async()=>{
    const {net,kerb}=await openFreeDrive('Chichester');
    // (On the way off the roundabout, and at the very tip of the island.)
    for(const [x,z,heading] of [[-95.4,-275.3,37],[-90.9,-290.3,6],[-90.1,-296,6]] as const)for(const signal of ['off','left'] as const){
      const pose={position:{x,y:0,z},heading:heading/57.3} as Pose,a=new FreeDriveAssist(net,kerb,LEARNER_CAR);
      expect(net.locate(x,z,pose.heading,true)?.road.id).toBe('the-street-3173938');
      a.update(pose,signal,5);
      expect(a.roomToEnd(pose),`${z} ${signal}`).toBeGreaterThan(100);
      // On down The Street, to the south-west, not back up the other side.
      expect(a.assist.pointAt(40).z,`${z} ${signal}`).toBeLessThan(-308);
    }
  });

  it('closes the roads that just end at Brentwood with something behind the end, and no junction',async()=>{
    const {location}=await freeDriveCentre('brentwood-london');
    const closed=location.blocks.filter(b=>b.id.startsWith(ROAD_END_ID)),ends=closedEnds(location);
    const at=(x:number,z:number)=>closed.some(b=>Math.hypot(b.position.x-x,b.position.z-z)<8);
    // Cromwell Road past The Badgers, Victoria Road short of Warley Hill, Kings Road at the station.
    expect(at(-333,-249)).toBe(true);
    expect(at(118,-307)).toBe(true);
    expect(at(162,-376)).toBe(true);
    for(const b of closed){
      // Behind one road's end: on no carriageway, and clear of the start.
      expect(surfaceAt(location,b.position.x,b.position.z)?.kind,b.id).not.toBe('carriageway');
      expect(Math.min(...ends.map(({road,end})=>Math.hypot(end.x-b.position.x,end.z-b.position.z)-roadHalfWidth(road)-road.pavementWidth)),b.id).toBeLessThan(1.5);
      expect(Math.hypot(b.position.x-location.spawn.position.x,b.position.z-location.spawn.position.z),b.id).toBeGreaterThan(15);
    }
    // (The edge barriers the area came with are kept, none doubled.)
    const barriers=location.blocks.filter(b=>b.id.startsWith('edge-barrier-')&&!b.id.startsWith('edge-barrier-hedge')&&!b.id.startsWith(ROAD_END_ID));
    for(const a of barriers)for(const b of barriers)if(a!==b)expect(Math.hypot(a.position.x-b.position.x,a.position.z-b.position.z),`${a.id} ${b.id}`).toBeGreaterThan(5);
  });
});
