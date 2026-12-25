import {describe,expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {pointAtAlong} from '../../src/world/roadGeometry';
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
});
