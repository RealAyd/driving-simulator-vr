import {expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {TrafficSignals} from '../../src/world/trafficSignals';
import {loadScene} from './decisionDrive';

it('Wetherby Road waits at red while the learner turns out across its lane (Knaresborough 1, the York Road lights: green for both, and a car drove into the learner\'s)',async()=>{
  const route=ALL_ROUTES.find(r=>r.id==='knaresborough-1')!,c=route.challenges.find(x=>x.id==='york-road-lights')!,{place}=await loadScene(route);
  const lights=new TrafficSignals(place),at=(x:number,z:number)=>lights.stops.reduce((a,b)=>Math.hypot(b.lane.x-x,b.lane.z-z)<Math.hypot(a.lane.x-x,a.lane.z-z)?b:a);
  lights.hold(c.lights!,c.lightsAll?'all-green':'green',[],true);
  expect(at(c.lights!.x,c.lights!.z).state,'the learner\'s').toBe('green');
  expect(at(-762,-300).state,'Wetherby Road\'s').toBe('red');
},60_000);
