import {expect,it} from 'vitest';
import {Traffic} from '../../src/actors/traffic';
import {wayKeyOf} from '../../src/world/bannedTurns';
import {roadLength} from '../../src/world/roadParts';
import type {Road} from '../../src/contracts';
import {centreMap} from '../../src/generator/centreMaps';
import {openFreeDrive} from './freeDrivePlace';

/** The everyday cars keep to the turns the map says are banned (content/bannedTurns), as the learner's guide does: ten minutes of them at two places. */
it('no everyday car makes a turn that is banned',async()=>{
  type Leg={road:Road|null;dir:1|-1;endAlong?:number;exit?:unknown};
  const made=(place:ConstructorParameters<typeof Traffic>[0],start:{position:{x:number;y:number;z:number};heading:number},bans:readonly (readonly string[])[])=>{
    let got=0;
    for(const seed of [1,2]){
      const traffic=new Traffic(place,{count:18,parked:[],seed,learner:()=>({pose:{position:start.position,heading:start.heading},speed:0})}),drivers=(traffic as unknown as {drivers:{leg:Leg}[]}).drivers;
      // The road each came by: a junction by that road and where, then the road taken.
      const was=new Map<object,Leg>();
      for(let k=0;k<600*10;k++){
        traffic.fixedUpdate(.1);
        for(const d of drivers){
          const from=was.get(d);if(from===d.leg||!d.leg.road)continue;
          const at=from?.road&&(from.exit?from.endAlong!:from.dir>0?roadLength(from.road):0);
          const keys=from?.road?[wayKeyOf(from.road,from.dir,at!),wayKeyOf(d.leg.road,d.leg.dir,d.leg.dir>0?0:roadLength(d.leg.road))]:[];
          if(keys.length&&bans.some(w=>w.length===2&&w[0]===keys[0]&&w[1]===keys[1]))got++;
          was.set(d,d.leg);
        }
      }
    }
    return got;
  };
  let before=0;
  for(const centre of ['Watford','Ashford (Kent)']){
    const {place,start}=await openFreeDrive(centre,centreMap(centre)),bans=place.bannedTurns!;
    expect(made(place,start,bans),centre).toBe(0);
    before+=made({...place,bannedTurns:undefined},start,bans);
  }
  expect(before).toBeGreaterThan(0);
},240_000);
