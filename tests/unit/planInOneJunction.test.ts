import {expect,it} from 'vitest';
import {centreMap} from '../../src/generator/centreMaps';
import {planMock} from '../../src/test/examiner';
import {RoadNetwork,wayKey} from '../../src/test/route';
import {routeLanePath} from '../../src/test/routePath';
import {drivingView} from '../../src/world/roundabouts';
import {openFreeDrive} from './freeDrivePlace';

// Before: 8 m of Holmer Road, both ends in the mini-roundabout's own junction, was taken for a way out of it: the car's way jumped 12 m across the
// junction, and the car went over the pavement. At Tolworth it came after the last direction, as the car drives on until it is asked to pull up.
it('the way of a mock test never jumps: a few metres of road inside one junction are no way out of it (Hereford, Glasgow, Tolworth)',async()=>{
  for(const centre of ['Hereford','Glasgow (Anniesland)','Tolworth (London)']){
    const {place,start:s}=await openFreeDrive(centre,centreMap(centre)),net=new RoadNetwork(place),start=net.locate(s.position.x,s.position.z,s.heading)!;
    expect(net.scraps.size,centre).toBeGreaterThan(0);
    for(let seed=1;seed<=10;seed++){
      const {legs,length}=planMock(net,start,3000,seed*104729),way=routeLanePath(legs,[],drivingView(place).junctions);
      expect(length,`${centre} ${seed}`).toBeGreaterThan(2000);
      expect(legs.filter(l=>net.scraps.has(wayKey(l))).map(l=>l.road.id),`${centre} ${seed}`).toEqual([]);
      if(centre==='Hereford')expect(Math.max(...way.slice(1).map((p,i)=>Math.hypot(p.x-way[i]!.x,p.z-way[i]!.z))),`${centre} ${seed}`).toBeLessThan(8);
    }
  }
},200_000);
