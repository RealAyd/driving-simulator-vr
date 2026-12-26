// Route points (stops, pauses, where an instruction is said) are placed on the pass of the path their challenge comes
// to: on a road driven both ways, a stop moved to the kerb on the way back can be nearer the way out's lane.
import {describe,expect,it} from 'vitest';
import {placeOnPath,placeRoutePoints} from '../../src/decision/routePoints';

describe('placeOnPath',()=>{
  // Out along z=0 for 200 m, round, and back along z=3.6 (the other lane).
  const path=[{x:0,z:0},{x:200,z:0},{x:200,z:3.6},{x:0,z:3.6}];
  it('takes the nearest pass when only one is near',()=>{
    expect(placeOnPath(path,{x:50,z:0.2})).toBeCloseTo(50,0);
  });
  it('takes the first pass at or after `from` when both lanes are near',()=>{
    // A stop on the way back moved to the kerb, but 0.1 m nearer the way out's lane.
    const stop={x:50,z:1.7};
    expect(placeOnPath(path,stop)).toBeCloseTo(50,0);
    expect(placeOnPath(path,stop,250)).toBeCloseTo(203.6+150,0);
  });
  it('keeps the nearest pass when the other is a road away',()=>{
    const far=[{x:0,z:0},{x:200,z:0},{x:200,z:30},{x:0,z:30}];
    expect(placeOnPath(far,{x:50,z:1},250)).toBeCloseTo(50,0);
  });
});

describe('placeRoutePoints',()=>{
  const path=[{x:0,z:0},{x:200,z:0},{x:200,z:3.6},{x:0,z:3.6}];
  const challenge=(instructAt:{x:number;z:number},stop:{x:number;z:number},endAt:{x:number;z:number})=>({
    id:'c',where:'',instruction:'',instructAt,starts:[],quiet:[],endAt,
    place:{s1:{pause:{kind:'stop' as const,at:stop},frame:{yaw:0,pitch:0}}}});
  it('puts a challenge on the way back on the way back, and the next after it',()=>{
    const out=challenge({x:20,z:0},{x:100,z:0},{x:150,z:0});
    const back=challenge({x:180,z:3.6},{x:120,z:1.7},{x:60,z:3.6});
    const at=placeRoutePoints({challenges:[out,back]} as never,path);
    expect(at.get(out.place.s1.pause.at)).toBeCloseTo(100,0);
    expect(at.get(back.place.s1.pause.at)).toBeCloseTo(203.6+80,0);
    expect(at.get(back.endAt)).toBeCloseTo(203.6+140,0);
  });
  it('ends a challenge after its last pause (a roundabout left by the road it was entered from)',()=>{
    // Instruction on the way out, the give way at the far end, the exit on the way back beside the instruction.
    const c=challenge({x:150,z:0},{x:199,z:0},{x:150,z:3.2});
    const at=placeRoutePoints({challenges:[c]} as never,path);
    expect(at.get(c.endAt)).toBeCloseTo(203.6+50,0);
  });
  // (Bromley 1, Burnt Ash Lane: the car drove on from the kerb, and was asked about moving off at the end of the route.)
  it('ends where the car pulls up, not the next time it comes by, where the end is written a metre short of the stop',()=>{
    const c=challenge({x:20,z:0},{x:101,z:0},{x:100,z:1.7});
    expect(placeRoutePoints({challenges:[c]} as never,path).get(c.endAt)).toBeCloseTo(100,0);
  });
  // (Kettering 1, Pytchley Road; Pontefract 1, Colorado Way: the car stood at the crossing for good. The person setting off from the far
  // side was put on the way back, and any traffic between here and there kept them at the kerb.)
  it('puts someone on foot on the pass their question is asked on, though they are nearer the way back',()=>{
    const c=challenge({x:20,z:0},{x:100,z:0},{x:150,z:0}),at={x:104,z:5};
    const route=(kind?:string)=>({actors:[{id:'walker',...(kind?{kind}:{})}],challenges:[{...c,place:{s1:{...c.place.s1,when:{actor:'walker',at}}}}]}) as never;
    expect(placeRoutePoints(route('pedestrian'),path).get(at)).toBeCloseTo(104,0);
  });
});
