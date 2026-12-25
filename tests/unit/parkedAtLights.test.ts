import {describe,expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {pointAtAlong} from '../../src/world/roadGeometry';
import {RoadPaint} from '../../src/world/roadPaint';
import {layoutTownscape} from '../../src/world/townscape';
import {loadScene} from './decisionDrive';

describe('cars parked at the kerb',()=>{
  it('keep clear of traffic lights (Hartlepool 1, Burn Road: a van on the crossing)',async()=>{
    const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='hartlepool-1')!),cars=layoutTownscape(place)!.cars.filter(c=>c.id.startsWith('kerb-car'));
    const lines=place.signals.flatMap(g=>g.stops).flatMap(s=>{const road=place.roads.find(r=>r.id===s.roadId);return road?[pointAtAlong(road,s.along)]:[]});
    expect(cars.length).toBeGreaterThan(0);
    expect(lines.length).toBeGreaterThan(0);
    expect(cars.filter(c=>lines.some(p=>Math.hypot(p.x-c.x,p.z-c.z)<8)).map(c=>[c.x,c.z])).toEqual([]);
  },60_000);
  it('and of the zigzags at a crossing and outside a school (Chesterfield 2, Bletchley 2)',async()=>{
    for(const id of ['chesterfield-2','bletchley-2']){
      const {place}=await loadScene(ALL_ROUTES.find(r=>r.id===id)!),cars=layoutTownscape(place)!.cars.filter(c=>c.id.startsWith('kerb-car'));
      const marks=new RoadPaint(place).markings.filter(m=>m.kind==='zigzag'||m.kind==='school').flatMap(m=>m.strokes).map(({a,b})=>({x:(a.x+b.x)/2,z:(a.z+b.z)/2}));
      expect(marks.length).toBeGreaterThan(200);
      expect(cars.filter(c=>marks.some(p=>Math.hypot(p.x-c.x,p.z-c.z)<2.2)).map(c=>[c.x,c.z]),id).toEqual([]);
    }
  },60_000);
});
