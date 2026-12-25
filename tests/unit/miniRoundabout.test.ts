import {describe,expect,it} from 'vitest';
import {aroundMini,joinsJunction,miniBetween,throughMini} from '../../src/world/miniRoundabout';
import {parseLocation} from '../../src/contracts';
import {waysIn} from '../../src/world/roadGeometry';

// x east, z south. A car arriving from the south (heading north) in the left lane enters at the west side of its road.
const m={position:{x:0,z:0},radius:7,discDiameter:2.6};
const entryFromSouth={x:-1.8,z:7};
const exits={left:{x:-7,z:1.8},ahead:{x:-1.8,z:-7},right:{x:7,z:-1.8},back:{x:1.8,z:7}};
const angle=(p:{x:number;z:number})=>Math.atan2(p.z,p.x);
const radius=(p:{x:number;z:number})=>Math.hypot(p.x,p.z);
/** Total angle turned along the path (positive: clockwise from above). */
const swept=(pts:Array<{x:number;z:number}>)=>pts.slice(1).reduce((s,p,i)=>{let d=angle(p)-angle(pts[i]!);d=Math.atan2(Math.sin(d),Math.cos(d));return s+d},0);

describe('mini-roundabouts: clockwise round the painted disc',()=>{
  it('starts where the road in meets it and ends where the road out leaves',()=>{
    const p=aroundMini(m,entryFromSouth,exits.right);
    expect(p[0]!.x).toBeCloseTo(-1.8);expect(p[0]!.z).toBeCloseTo(7);
    expect(p.at(-1)!.x).toBeCloseTo(7);expect(p.at(-1)!.z).toBeCloseTo(-1.8);
  });

  it('always clockwise: left about a quarter, ahead about a half, right about three quarters, back the way it came all the way round',()=>{
    const deg=(e:{x:number;z:number})=>swept(aroundMini(m,entryFromSouth,e))*180/Math.PI;
    expect(deg(exits.left)).toBeGreaterThan(45);expect(deg(exits.left)).toBeLessThan(100);
    expect(deg(exits.ahead)).toBeGreaterThan(140);expect(deg(exits.ahead)).toBeLessThan(200);
    expect(deg(exits.right)).toBeGreaterThan(220);expect(deg(exits.right)).toBeLessThan(290);
    expect(deg(exits.back)).toBeGreaterThan(330);
  });

  it('turning right goes round the west and north sides of the disc (not across it), never touching it',()=>{
    const p=aroundMini(m,entryFromSouth,exits.right);
    expect(Math.min(...p.map(radius))).toBeGreaterThanOrEqual(1.3+2.4-1e-6);
    expect(p.some(q=>q.x<-3&&Math.abs(q.z)<1.5)).toBe(true);
    expect(p.some(q=>q.z<-3&&Math.abs(q.x)<1.5)).toBe(true);
  });

  it('a left turn keeps to the outside (no swing in towards the disc)',()=>{
    const p=aroundMini(m,entryFromSouth,exits.left);
    expect(Math.min(...p.map(radius))).toBeGreaterThan(6.5);
  });

  it('finds the mini-roundabout two roads meet at',()=>{
    expect(miniBetween([m],{x:-7,z:0},{x:0,z:-7})).toBe(m);
    expect(miniBetween([m],{x:12,z:0},{x:12,z:1})).toBeNull();
  });

  it('a bigger roundabout is joined at its ring only: not by a road ending inside it or beside it',()=>{
    // A long, narrow interchange (200 m by 80 m), as mapped: two halves, each its own piece of road.
    const half=(from:number)=>Array.from({length:13},(_,k)=>{const a=from+k*Math.PI/12;return {x:100*Math.cos(a),z:40*Math.sin(a)}});
    const ring={position:{x:0,z:0},radius:101,discDiameter:130,outline:[...half(0),...half(Math.PI)]};
    expect(joinsJunction(ring,{x:100,z:0})).toBe(true);
    expect(joinsJunction(ring,{x:1,z:-40.5})).toBe(true);
    // The main road underneath, mapped in two pieces that meet in the middle; a slip road's split beside the ring.
    expect(joinsJunction(ring,{x:5,z:3})).toBe(false);
    expect(joinsJunction(ring,{x:10,z:52})).toBe(false);
    expect(miniBetween([ring],{x:5,z:3},{x:5,z:3})).toBeNull();
    expect(miniBetween([ring],{x:-100,z:0},{x:0,z:40})).toBe(ring);
  });

  it('a car in its lane goes from lane to lane: clockwise, clear of the disc, never outside the junction on a left turn',()=>{
    const north={x:0,z:-1},ways={left:{b:{x:-7,z:1.8},out:{x:-1,z:0}},ahead:{b:{x:-1.8,z:-7},out:{x:0,z:-1}},right:{b:{x:7,z:-1.8},out:{x:1,z:0}},back:{b:{x:1.8,z:7},out:{x:0,z:1}}};
    for(const [name,{b,out}] of Object.entries(ways)){
      const p=throughMini(m,entryFromSouth,north,b,out);
      expect(Math.hypot(p[0]!.x-entryFromSouth.x,p[0]!.z-entryFromSouth.z),name).toBeLessThan(1e-6);
      expect(Math.hypot(p.at(-1)!.x-b.x,p.at(-1)!.z-b.z),name).toBeLessThan(1e-6);
      expect(swept(p),name).toBeGreaterThan(0);
      // Its right-hand wheels (.95 m from its middle) keep off the disc.
      expect(Math.min(...p.map(radius)),name).toBeGreaterThan(1.3+.95);
      // No sharp corner anywhere along it.
      for(let i=1;i<p.length-1;i++){
        const u={x:p[i]!.x-p[i-1]!.x,z:p[i]!.z-p[i-1]!.z},v={x:p[i+1]!.x-p[i]!.x,z:p[i+1]!.z-p[i]!.z};
        expect(Math.abs(Math.atan2(u.x*v.z-u.z*v.x,u.x*v.x+u.z*v.z)),`${name} ${i}`).toBeLessThan(.6);
      }
    }
    // Turning left it stays inside the corner between the two lanes (it used to swing out over the pavement).
    for(const q of throughMini(m,entryFromSouth,north,ways.left.b,ways.left.out)){expect(q.x).toBeGreaterThanOrEqual(-7-1e-6);expect(q.z).toBeLessThanOrEqual(7+1e-6);expect(Math.min(-q.x,q.z)).toBeGreaterThan(1.7)}
  });
});

describe('the ways in at a mini-roundabout',()=>{
  const c={x:0,z:0};
  const place=(roads:Array<{id:string;line:Array<[number,number]>;oneway?:boolean}>,entries=roads.map(r=>r.id))=>parseLocation({schemaVersion:1,id:'mini',name:'Mini',description:'',fidelity:'representative',drivingSide:'left',sources:[],reviewStatus:'unreviewed',
    roads:roads.map(r=>({id:r.id,name:r.id,centreline:r.line.map(([x,z])=>({x,z})),lanes:{count:r.oneway?1:2,width:3},pavementWidth:2,...(r.oneway?{oneway:true}:{})})),
    junctions:[{id:'mini-1',kind:'mini-roundabout',position:c,radius:7,discDiameter:2.6,entries}],crossings:[],buildings:[],spawn:{position:{x:0,z:60},headingDeg:0,roadId:roads[0]!.id}});
  const ways=(p:ReturnType<typeof place>)=>waysIn(p,p.junctions[0]!).map(w=>[w.road.id,...[w.x,w.z,w.direction.x,w.direction.z].map(v=>Math.round(v*10)/10+0)]);

  it('are where the road meets its edge, driven towards it, whichever way the map draws the road',()=>{
    expect(ways(place([{id:'south',line:[[0,60],[0,30],[0,0]]}]))).toEqual([['south',0,7,0,-1]]);
    expect(ways(place([{id:'south',line:[[0,0],[0,30],[0,60]]}]))).toEqual([['south',0,7,0,-1]]);
    // (A road cut off at the edge.)
    expect(ways(place([{id:'south',line:[[0,60],[0,7]]}]))).toEqual([['south',0,7,0,-1]]);
  });

  it('are both ends of a road that leaves it and comes back, and none on a one-way road out or one too short to reach the edge',()=>{
    expect(ways(place([{id:'loop',line:[[0,0],[0,40],[40,40],[40,0],[0,0]]}]))).toEqual([['loop',7,0,-1,0],['loop',0,7,0,-1]]);
    expect(ways(place([{id:'stub',line:[[0,0],[0,7],[0,8]]}]))).toEqual([['stub',0,7,0,-1]]);
    expect(ways(place([{id:'in',line:[[0,60],[0,0]],oneway:true},{id:'short',line:[[0,0],[5,0]]}]))).toEqual([['in',0,7,0,-1]]);
  });
});
