import {describe,expect,it} from 'vitest';
import {centreMap} from '../../src/generator/centreMaps';
import {canTurn} from '../../src/test/canTurn';
import {planMock} from '../../src/test/examiner';
import {RoadNetwork,type RouteLeg} from '../../src/test/route';
import {openFreeDrive} from './freeDrivePlace';

/** Ten mock tests planned at a centre: how many go from the one road to the other, straight on from it, and whether the car gets round there. */
async function planned(centre:string,from:string,to:string){
  const {place,start:s}=await openFreeDrive(centre,centreMap(centre)),net=new RoadNetwork(place),start=net.locate(s.position.x,s.position.z,s.heading)!;
  let took=0;
  for(let seed=1;seed<=10;seed++){
    const {legs,length}=planMock(net,start,3000,seed*104729);
    expect(length,`${centre} ${seed}`).toBeGreaterThan(2400);
    if(legs.some((l,i)=>l.road.id===to&&legs[i-1]?.road.id===from))took++;
  }
  const a=place.roads.find(r=>r.id===from)!,b=place.roads.find(r=>r.id===to)!,L=net.length(a);
  const round:RouteLeg[]=[{road:a,dir:1,from:0,to:L},{road:b,dir:1,from:0,to:net.length(b)}];
  return {took,gets:canTurn(net,round)};
}

// Before: in by one half of a road split at a mini-roundabout, round it and off by the other half, over the pavement (and a street's name) at the corner.
describe('a mock test goes round a mini-roundabout and back only where the car gets round',()=>{
  it('not at Hendon, Lismore Boulevard, nor at Stevenage, Walkern Road',async()=>{
    expect(await planned('Hendon (London)','residential-1447116052','lismore-boulevard-551043828')).toEqual({took:0,gets:false});
    expect(await planned('Stevenage','walkern-road-52532156','walkern-road-52532157')).toEqual({took:0,gets:false});
  },200_000);
  it('nor round the tip where a road splits in two, with no roundabout there: Hartlepool, Church Street',async()=>{
    expect(await planned('Hartlepool','church-street-1040152013','church-street-1040152012')).toEqual({took:0,gets:false});
  },200_000);
  it('still at Leighton Buzzard, Stanbridge Road, where there is room',async()=>{
    const {took,gets}=await planned('Leighton Buzzard (Stanbridge Road)','stanbridge-road-9838759','stanbridge-road-1044038702');
    expect(gets).toBe(true);expect(took).toBeGreaterThan(0);
  },200_000);
});
