import {expect,it} from 'vitest';
import {layoutSignage} from '../../src/world/signage';
import type {Location} from '../../src/contracts';

type Road=Location['roads'][number];
const road=(name:string,points:[number,number][]):Road=>({id:name.toLowerCase().replace(/\W+/g,'-'),name,speedLimitMph:30,oneway:false,
  centreline:points.map(([x,z])=>({x,z})),lanes:{count:2,width:3},surfaceHeight:0,pavementWidth:2,kerbHeight:.12} as unknown as Road);

it('has a plate for a street with a name, and none for one that only has a number',()=>{
  const place={id:'t',roads:[road('Main Street',[[-100,0],[100,0]]),road('Mill Lane',[[-40,-80],[-40,0]]),road('C13',[[40,-80],[40,0]])],
    blocks:[],crossings:[],junctions:[],signals:[],buildings:[],trees:[],furniture:[],areas:[],items:[]} as unknown as Location;
  const plates=layoutSignage(place,null).panels.flatMap(p=>p.face.kind==='street-name'?[p.face.text]:[]);
  expect(plates).toContain('Mill Lane');
  expect(plates).not.toContain('C13');
});
