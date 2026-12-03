import {describe,expect,it} from 'vitest';
import {limitChangeInto} from '../../src/world/signage';
import type {Location} from '../../src/contracts';

type Road=Location['roads'][number];
const road=(id:string,mph:number,points:[number,number][]):Road=>({id,name:id,speedLimitMph:mph,oneway:false,
  centreline:points.map(([x,z])=>({x,z})),lanes:{count:2,width:3},surfaceHeight:0,pavementWidth:2,kerbHeight:.12} as unknown as Road);
const at=(...roads:Road[])=>({roads} as unknown as Location);

describe('speed limit signs where the limit changes',()=>{
  // A 30 main road split at a T-junction, with a 20 side road ending at the split.
  const west=road('main-west',30,[[-100,0],[0,0]]),east=road('main-east',30,[[0,0],[100,0]]),side=road('side',20,[[0,-80],[0,0]]);
  const t=at(west,east,side);
  it('signs the 20 side road at its mouth, not the main road it leaves',()=>{
    expect(limitChangeInto(t,side,true)?.id).toMatch(/^main/);
    expect(limitChangeInto(t,west,true)).toBeNull();
    expect(limitChangeInto(t,east,false)).toBeNull();
  });
  it('signs both ways where a street runs straight on into a different limit',()=>{
    const a=road('a',30,[[-100,0],[0,0]]),b=road('b',20,[[0,0],[100,0]]);
    expect(limitChangeInto(at(a,b),b,false)?.id).toBe('a');
    expect(limitChangeInto(at(a,b),a,true)?.id).toBe('b');
  });
  it('at a crossroads signs the 20 arms, not the 30 road crossing them',()=>{
    const n=road('n',20,[[0,-80],[0,0]]),s=road('s',20,[[0,0],[0,80]]);
    const c=at(west,east,n,s);
    expect(limitChangeInto(c,n,true)).not.toBeNull();
    expect(limitChangeInto(c,s,false)).not.toBeNull();
    expect(limitChangeInto(c,west,true)).toBeNull();
  });
});
