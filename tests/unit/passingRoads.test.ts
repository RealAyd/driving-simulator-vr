import {describe,expect,it} from 'vitest';
import {parseLocation,type Location} from '../../src/contracts';
import {passingRoads} from '../../src/world/passingRoads';
import {prepareRoundabouts,roundaboutRings} from '../../src/world/roundabouts';

type P={x:number;z:number};
const R=40;
const at=(deg:number,r=R):P=>({x:Math.sin(deg*Math.PI/180)*r,z:-Math.cos(deg*Math.PI/180)*r});
const road=(id:string,centreline:P[],more:Record<string,unknown>={})=>({id,centreline,lanes:{count:2,width:3.4},oneway:true,...more});
/** A roundabout 40 m in radius, driven clockwise, in four pieces; those to the east and west are bridges (`level` 1). */
const ring=(bridge=1)=>[0,90,180,270].map(a=>road(`ring-${a}`,Array.from({length:7},(_,i)=>at(a-45+i*15)),{level:a===90||a===270?bridge:0,name:'Test Roundabout'}));
/** The main road from west to east, one side of it, with the slip road off it before the bridge and the one back on after. */
const main=(level:number)=>[
  road('main-in',[{x:-400,z:0},{x:-150,z:0}]),
  road('main',[{x:-150,z:0},{x:150,z:0}],{level}),
  road('main-out',[{x:150,z:0},{x:400,z:0}]),
  road('off-slip',[{x:-150,z:0},{x:-80,z:-25},at(-45)]),
  road('on-slip',[at(45),{x:80,z:-25},{x:150,z:0}])
];
const place=(roads:unknown[]):Location=>parseLocation({schemaVersion:1,id:'passing-test',name:'Passing test',fidelity:'representative',drivingSide:'left',sources:[],reviewStatus:'unreviewed',
  roads:[road('street',[{x:0,z:-200},at(0)],{oneway:false}),...roads],
  spawn:{position:{x:0,z:-180},headingDeg:180,roadId:'street'}});
/** The roads with any of their length on the island. */
const inside=(l:Location)=>l.roads.filter(r=>!r.id.startsWith('ring-')&&r.centreline.slice(1).some((b,i)=>{
  const a=r.centreline[i]!;return Array.from({length:101},(_,k)=>Math.hypot(a.x+(b.x-a.x)*k/100,a.z+(b.z-a.z)*k/100)).some(d=>d<R-6)}));
const parapets=(l:Location)=>l.blocks.filter(b=>b.id.startsWith('bridge-parapet'));

describe('main roads that pass under or over a roundabout, and tunnels',()=>{
  it('stops the main road at the bridge, with its parapets both sides, closed back to the slip roads',()=>{
    const l=place([...ring(),...main(0)]);
    prepareRoundabouts(l);
    expect(roundaboutRings(l)).toHaveLength(1);
    // Nothing of it is left on the island or across the roundabout.
    expect(inside(l)).toEqual([]);
    const ends=l.roads.filter(r=>r.id.startsWith('main')).map(r=>r.id).sort();
    expect(ends).toEqual(['main','main-in','main-out','main-past-1']);
    // Closed from the bridge back to the slip roads; the slip roads, and the main road beyond them, are not.
    expect([...passingRoads(l)].sort()).toEqual(['main','main-past-1']);
    // Parapets on both sides of the roundabout at both bridges, off its carriageway.
    for(const side of [-1,1])for(const inner of [true,false])
      expect(parapets(l).some(b=>Math.sign(b.position.x)===side&&(Math.hypot(b.position.x,b.position.z)<R)===inner),`${side} ${inner}`).toBe(true);
    for(const b of parapets(l))expect(Math.abs(Math.hypot(b.position.x,b.position.z)-R)).toBeGreaterThan(3.4);
  });

  it('does the same for a flyover drawn in pieces, the middle one on its own over the island',()=>{
    const [first,,last,...slips]=main(1);
    const l=place([...ring(0),first!,road('over-1',[{x:-150,z:0},{x:-20,z:0}],{level:1}),road('over-2',[{x:-20,z:0},{x:20,z:0}],{level:1}),road('over-3',[{x:20,z:0},{x:150,z:0}],{level:1}),last!,...slips]);
    prepareRoundabouts(l);
    expect(inside(l)).toEqual([]);
    expect(l.roads.some(r=>r.id==='over-2')).toBe(false);
    expect([...passingRoads(l)].sort()).toEqual(['over-1','over-3']);
  });

  it('leaves a way through the middle on the same level as it is',()=>{
    const l=place([...ring(0),...main(0)]);
    prepareRoundabouts(l);
    expect(inside(l).map(r=>r.id)).toEqual(['main']);
    expect(passingRoads(l).size).toBe(0);
    expect(parapets(l)).toEqual([]);
  });

  it('takes a long tunnel out and walls its mouth; a short arch stays',()=>{
    const l=place([road('to-tunnel',[{x:-300,z:50},{x:-100,z:50}],{oneway:false}),road('tunnel',[{x:-100,z:50},{x:100,z:50}],{level:-1,oneway:false}),
      road('arch-in',[{x:-50,z:90},{x:0,z:90}]),road('arch',[{x:0,z:90},{x:20,z:90}],{level:-1})]);
    prepareRoundabouts(l);
    expect(l.roads.map(r=>r.id).sort()).toEqual(['arch','arch-in','street','to-tunnel']);
    expect([...passingRoads(l)]).toEqual(['to-tunnel']);
    expect(parapets(l)).toHaveLength(1);
    expect(parapets(l)[0]!.position).toEqual({x:-100,z:50});
  });
});
