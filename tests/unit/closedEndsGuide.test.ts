import {expect,it} from 'vitest';
import {openFreeDrive} from './freeDrivePlace';

/**
 * The learner's guide keeps off road ends the map says are closed to cars (content/closedEnds.json), as the everyday traffic does. Warwick, the
 * old Birmingham Road: it led the learner out over the pavement at its end on to the A425, and round and round.
 */
it('the guide goes no further than an end closed to cars, and never in over one',async()=>{
  for(const [centre,id,dir] of [['Warwick (Wedgenock House)','birmingham-road-1210752221',1],['Colchester','whitehall-close-32647951',1]] as const){
    const {net}=await openFreeDrive(centre),road=net.location.roads.find(r=>r.id===id)!,length=net.length(road);
    const out=net.wayAhead({road,dir,along:dir>0?length-1:1},null);
    expect(out.ends,id).toBe(true);
    expect([...new Set(out.legs.map(l=>l.road.id))],id).toEqual([id]);
    for(const beside of net.location.roads)for(const way of beside.oneway?[1] as const:[1,-1] as const)for(const turn of ['left','right'] as const){
      const legs=net.wayAhead({road:beside,dir:way,along:way>0?0:net.length(beside)},turn).legs;
      expect(legs.some((l,i)=>i>0&&l.road===road&&l.dir===-dir&&Math.abs(l.from-(dir>0?length:0))<8),`${id} from ${beside.id}, ${turn}`).toBe(false);
    }
  }
},120_000);
