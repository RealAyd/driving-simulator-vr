import {expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {polesOf} from '../../src/world/lightView';
import {loadScene} from './decisionDrive';

// Leeds, York Road: a one-way plate 1.5 m before the light a car waiting in the junction to turn right looks at.
it('no sign stands right before a light where it has another place (Leeds, Gipton Approach)',async()=>{
  const {place,signs}=await loadScene(ALL_ROUTES.find(r=>r.id==='leeds-old-fire-station-2')!),plan=polesOf(place);
  const light=plan.primaries.find(p=>Math.hypot(p.x+542.5,p.z-486.1)<1)!,sign=signs.panels.find(p=>p.id==='one-way-gipton-approach-84547941'&&Math.hypot(p.x-light.x,p.z-light.z)<8)!;
  expect(sign,'still there').toBeTruthy();
  const eye={x:-528.2,z:490.5},dx=light.x-eye.x,dz=light.z-eye.z,far=Math.hypot(dx,dz);
  expect(Math.abs((sign.x-eye.x)*dz-(sign.z-eye.z)*dx)/far,'beside the line to it').toBeGreaterThan(sign.width/2+.11);
},60_000);
