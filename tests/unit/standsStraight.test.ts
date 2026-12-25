import {expect,it} from 'vitest';
import {routesWanted} from './routesWanted';
import {drive,loadScene} from './decisionDrive';
import {pointAtAlong,roadHalfWidth,roadsNear,sampleRoad} from '../../src/world/roadGeometry';

/**
 * Waiting in the middle to turn right, the car stands straight along its road: hit from behind, it is not pushed into the way of
 * those coming towards it. (Its steering looked past the stop and began the turn a metre early.)
 */
const PLACES:readonly (readonly [string,string])[]=[['cardiff-llanishen-1','caerphilly-right'],['northampton-1','heathfield-turn'],['newton-abbot-1','chapel-right']];
it.each(PLACES)('waits straight to turn right: %s, %s',async(id,challenge)=>{
  const route=routesWanted(id,undefined)[0]!,n=route.challenges.findIndex(c=>c.id===challenge),{place}=await loadScene(route);
  const r=await drive({},n,0,undefined,route),at=r.pauses.find(p=>p.at.challenge.id===challenge&&p.at.place.pause.kind==='stop')!.car;
  const {x,z}=at.position,f={x:Math.sin(at.heading),z:-Math.cos(at.heading)};
  const off=Math.min(...roadsNear(place.roads,x,z).filter(o=>sampleRoad(o,x,z).distance<roadHalfWidth(o)).map(o=>{const d=pointAtAlong(o,sampleRoad(o,x,z).along).direction;return Math.acos(Math.min(1,Math.abs(d.x*f.x+d.z*f.z)))*180/Math.PI}));
  expect(off).toBeLessThan(4);
},120_000);
