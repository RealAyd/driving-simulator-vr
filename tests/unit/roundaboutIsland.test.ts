import {describe,expect,it} from 'vitest';
import type {Location,Road,Vec2} from '../../src/contracts';
import {aroundRing,ISLAND_CLEAR,islandRoom,makeRingLanes,pointAt,project,setRingLanes} from '../../src/world/roundaboutLanes';
import {ringSplitters} from '../../src/world/splitters';
import type {Ring} from '../../src/world/roundabouts';
import {routeLanePath} from '../../src/test/routePath';
import {layoutSignage} from '../../src/world/signage';
import {layoutRoundabouts} from '../../src/world/roundaboutLayout';

/**
 * The geometry of a roundabout bigger than a mini, on made-up rings: the island is the inner edge of the ring's
 * carriageway, square to it (not drawn in towards the middle: on an oval ring that put it over the lanes); the ways
 * round keep clear of it; splitter islands only where a road meets the ring; and the ways on and off chosen to fit.
 */
const road=(id:string,centreline:Vec2[],lanes={count:2,width:3},oneway=false)=>
  ({id,name:id,oneway,lanes,centreline,surfaceHeight:0,pavementWidth:2,kerbHeight:.12}) as unknown as Road;
/** An oval ring round (0, 0), `a` by `b` metres, gone round clockwise seen from above (x east, z south), in `pieces`. */
function oval(a:number,b:number,lanes={count:2,width:3.5},pieces=4,anticlockwise=false):Road[]{
  const n=96,pts=Array.from({length:n+1},(_,k)=>{const t=(anticlockwise?-1:1)*2*Math.PI*k/n;return {x:a*Math.cos(t),z:b*Math.sin(t)}});
  return Array.from({length:pieces},(_,i)=>road(`ring-${i}`,pts.slice(i*n/pieces,(i+1)*n/pieces+1),lanes,true));
}
const segDistance=(p:Vec2,a:Vec2,b:Vec2)=>{
  const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l));
  return Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z);
};
const toLine=(p:Vec2,line:readonly Vec2[])=>Math.min(...line.map((a,i)=>segDistance(p,a,line[(i+1)%line.length]!)));

describe('roundabout island and ways round',()=>{
  it('the island is the inner edge of the carriageway, square to it, on an oval ring either way round',()=>{
    for(const anticlockwise of [false,true]){
      const r=makeRingLanes(oval(40,20,undefined,4,anticlockwise),[]);
      // Every point of the island's edge the carriageway's half-width (3.5 m) from its centreline.
      for(const p of r.island)expect(toLine(p,r.line)).toBeCloseTo(3.5,1);
      // The centreline outside the island, by that half-width; the middle of the ring inside it.
      for(const p of r.line)expect(islandRoom(r,p)).toBeCloseTo(3.5,1);
      expect(islandRoom(r,{x:0,z:0})).toBeLessThan(-10);
    }
    // (Drawn in towards the ring's middle by the half-width, as it was, the island came within 2 m of the centreline
    // at the oval's sides: over the inner lane.)
    const r=makeRingLanes(oval(60,20),[]),radial=r.line.map(p=>{const d=Math.hypot(p.x,p.z);return {x:p.x*(d-3.5)/d,z:p.z*(d-3.5)/d}});
    expect(Math.min(...radial.map(p=>toLine(p,r.line)))).toBeLessThan(2.5);
  });

  it('where the stretches of a ring are of different widths, the island follows each',()=>{
    const pieces=oval(30,30,{count:2,width:3});
    pieces[1]={...pieces[1]!,lanes:{count:3,width:3.5}} as Road;
    const r=makeRingLanes(pieces,[]);
    // At the middle of each piece, the island its own half-width in: 3 m, and 5.25 m on the wide one.
    for(const piece of pieces){
      const m=piece.centreline[Math.floor(piece.centreline.length/2)]!;
      expect(islandRoom(r,m)).toBeCloseTo(piece.lanes.count*piece.lanes.width/2,1);
    }
  });

  it('the way round keeps ISLAND_CLEAR from the island, where the inner lane would come nearer',()=>{
    // Lanes 2.4 m wide: the inner lane's middle is 1.2 m from the island, a car's side 0.3 m.
    const r=makeRingLanes(oval(30,22,{count:2,width:2.4}),[]);
    r.exits=[0,r.length/4,r.length/2,3*r.length/4];
    const a=pointAt(r,2,0),b=pointAt(r,3*r.length/4+2,0);
    const way=aroundRing(r,a,b,a.dir,b.dir);
    expect(way.lane).toBe(2);
    for(const p of way.points)expect(islandRoom(r,p)).toBeGreaterThan(ISLAND_CLEAR-.05);
  });

  it('the way off is chosen to fit: kept clear of the corner of the kerb where the way out leaves the ring square to it',()=>{
    // A small ring (11 m to its middle line, two 3 m lanes) and a way out to the east, its kerb meeting the ring's
    // outer edge at a sharp corner.
    const ring=makeRingLanes(oval(11,11,{count:2,width:3}),[]);
    ring.exits=[project(ring,{x:11,z:0}).along];
    const corner={x:Math.sqrt(14*14-9),z:-3};
    // (How badly a way fits: each point with the car's middle within 2 m of the corner.)
    const tight=(pts:readonly Vec2[])=>pts.filter(p=>Math.hypot(p.x-corner.x,p.z-corner.z)<2).length;
    // On from the south, three quarters of the way round, off to the east in the way out's left lane.
    const a={x:-1.5,z:14.5},b={x:15,z:-1.5};
    const plain=aroundRing(ring,a,b,{x:0,z:-1},{x:1,z:0});
    const fitted=aroundRing(ring,a,b,{x:0,z:-1},{x:1,z:0},undefined,undefined,undefined,pts=>({hard:tight(pts),soft:0}));
    expect(tight(plain.points)).toBeGreaterThan(0);
    expect(tight(fitted.points)).toBeLessThan(tight(plain.points));
    // From where it comes on to where it goes off, in the same lane as the plain way round (the lane rules hold).
    expect(fitted.points[0]).toEqual(a);
    expect(fitted.points.at(-1)).toEqual(b);
    expect(fitted.lane).toBe(plain.lane);
  });

  it('the chevrons stand on the island, their posts half a metre or more inside its edge, whichever way the road comes in',()=>{
    for(const angle of [0,25,50]){
      const t=angle*Math.PI/180,pieces=oval(40,32,{count:1,width:3.5},6);
      // A road meeting the ring's east end, coming in at `angle` to the ring's radius there.
      const way=road('way',[{x:40+60*Math.cos(t),z:-60*Math.sin(t)},{x:40,z:0}]);
      const location={roads:[...pieces,way],junctions:[],signals:[],crossings:[],buildings:[],blocks:[],furniture:[]} as unknown as Location;
      const island=layoutRoundabouts(location).islands[0]!;
      const chevrons=layoutSignage(location,null).panels.filter(p=>p.id.endsWith('-chevrons'));
      expect(chevrons.length,`${angle} degrees`).toBeGreaterThan(0);
      for(const post of chevrons.flatMap(c=>c.posts))expect(islandRoom({island:island.outline},post),`${angle} degrees`).toBeLessThan(-.49);
    }
  });

  it('splitter islands only on roads that meet the ring, measured from the ring itself',()=>{
    const pieces=oval(60,25,{count:2,width:3.5});
    // A road meeting the ring at its east end, and one ending 15 m out from its long side (within the ring's
    // farthest reach of its middle, 60 m, but nowhere near the ring): a junction of its own.
    const meets=road('meets',[{x:60,z:0},{x:110,z:0}]);
    const apart=road('apart',[{x:0,z:-40},{x:0,z:-100}]);
    const location={roads:[...pieces,meets,apart],junctions:[],buildings:[],blocks:[],furniture:[]} as unknown as Location;
    const ring:Ring={position:{x:0,z:0},radius:42,reach:60,roads:new Set(pieces)};
    const {splitters,bollards}=ringSplitters(location,ring,0);
    expect(splitters.map(s=>s.road.id)).toEqual(['meets']);
    expect(bollards).toHaveLength(1);
    // The nose just beyond the ring's carriageway (its outer edge 63.5 m east of the middle).
    expect(bollards[0]!.at.x).toBeGreaterThan(63.5);
    expect(bollards[0]!.at.x).toBeLessThan(66);
  });

  it('no splitter island is made up on a road marked as having none (a centre\'s map fix); the others are unchanged',()=>{
    const pieces=oval(60,25,{count:2,width:3.5});
    const east=road('east',[{x:60,z:0},{x:110,z:0}]),west=road('west',[{x:-60,z:0},{x:-110,z:0}]);
    const location=(w:Road)=>({roads:[...pieces,east,w],junctions:[],buildings:[],blocks:[],furniture:[]}) as unknown as Location;
    const ring=()=>({position:{x:0,z:0},radius:42,reach:60,roads:new Set(pieces)}) as Ring;
    const plain=ringSplitters(location(west),ring(),0);
    expect(plain.splitters.map(s=>s.road.id).sort()).toEqual(['east','west']);
    // (As on Paisley 1's West Avenue: 3 m lanes, no island on the map, and one made up left the car turning off the
    // ring no room between the kerb and its bollard.)
    const marked=ringSplitters(location({...west,splitter:'none'}),ring(),0);
    expect(marked.splitters.map(s=>s.road.id)).toEqual(['east']);
    expect(marked.bollards.map(b=>b.id)).toEqual(plain.bollards.filter(b=>b.road.id==='east').map(b=>b.id));
    expect(marked.bollards[0]!.at).toEqual(plain.bollards.find(b=>b.road.id==='east')!.at);
    // Marked at one end only (`no:start` or `no:end`): none at that end, and still one at the other. (West starts at
    // the ring.)
    expect(ringSplitters(location({...west,splitter:'none-at-start'}),ring(),0).splitters.map(s=>s.road.id)).toEqual(['east']);
    expect(ringSplitters(location({...west,splitter:'none-at-end'}),ring(),0).splitters.map(s=>s.road.id).sort()).toEqual(['east','west']);
  });

  it('on the way in, the island chevrons are not taken for the kerb, and the splitter bollard is passed on its left',()=>{
    // A ring 12 m to its middle line (two 3 m lanes, the island 9 m from its middle), a road coming in from the south.
    const ring=makeRingLanes(oval(12,12,{count:2,width:3}),[]),junction={id:'ring-0',kind:'mini-roundabout',position:{x:0,z:0},radius:16,discDiameter:14,entries:[],outline:ring.line};
    // The splitter's bollard on the road's centre line just outside the ring; a chevron post on the island ahead,
    // a little left of the line of the road.
    ring.bollards=[{x:0,z:16,travel:{x:0,z:-1}}];
    setRingLanes(junction,ring);
    const way=road('way',[{x:0,z:80},{x:0,z:12}]);
    const things=[{x:0,z:16,heading:0,halfWidth:.8,halfLength:.8},{x:-.6,z:7,heading:0,halfWidth:.65,halfLength:.65}];
    const path=routeLanePath([{road:way,dir:1,from:0,to:66}],things,[junction as never]);
    // In the lane's middle (1.5 m left of the centre line, west, going north) or a little left of it, all the way to
    // the ring's edge: not pulled towards the chevrons, nor out to the kerb by the bollard.
    for(const p of path)if(p.z>15&&p.z<40){expect(p.x).toBeLessThan(-1.45);expect(p.x).toBeGreaterThan(-1.75)}
  });
});
