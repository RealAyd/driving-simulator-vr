import {expect,it} from 'vitest';
import {PassingVehicle} from '../../src/actors/passingVehicle';
import type {PassingVehicleActorDef,Pose} from '../../src/contracts';
import {ownWays} from '../../src/actors/ownWays';
import {actorDefs} from '../../src/decision/actors';
import {ALL_ROUTES} from '../../src/decision/routes';
import {loadScene} from './decisionDrive';

it('a question\'s own vehicle turns at a corner as one on two axles does, not in a step (Brentwood 2, Jasons Close: its tail went into the car waiting there)',async()=>{
  const r=ALL_ROUTES.find(q=>q.id==='brentwood-2')!,{place}=await loadScene(r),def=ownWays(place,actorDefs(r)).find(a=>a.id==='pullup-van')!;
  const van=new PassingVehicle({...def,delaySeconds:0} as PassingVehicleActorDef);
  let was:Pose|null=null,most=0;
  for(let s=0;s<van.length;s+=.2){
    van.placeAt(s);
    if(was)most=Math.max(most,Math.abs(Math.atan2(Math.sin(van.pose.heading-was.heading),Math.cos(van.pose.heading-was.heading))));
    was=van.pose;
  }
  // (0.2 m on, the tightest a van turns is 3 degrees or so; a path is drawn in pieces, so some more. It was 46.)
  expect(most*180/Math.PI).toBeLessThan(12);
},60_000);
