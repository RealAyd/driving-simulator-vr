import {describe,expect,it} from 'vitest';
import type {Location} from '../../src/contracts';
import {ALL_ROUTES} from '../../src/decision/routes';
import {hides,lightViews,polesOf} from '../../src/world/lightView';
import {oneWayEnds} from '../../src/world/oneWay';
import {pointAtAlong,sampleRoad,surfaceAt} from '../../src/world/roadGeometry';
import {onAlong} from '../../src/world/roadRun';
import {limitChangeInto} from '../../src/world/signage';
import {hiddenFrom} from '../../src/world/signView';
import {KERB_ROOM,onCrossing,roadWithin,zebraBeacons} from '../../src/world/zebraBeacons';
import {loadScene} from './decisionDrive';

/** Signs and posts as a driver sees them (every scene: tools/centres/signs_seen.mjs). */
const scene=(id:string)=>loadScene(ALL_ROUTES.find(r=>r.scene===id)!),LONG=90_000;
type Road=Location['roads'][number];
const road=(id:string,mph:number,points:[number,number][]):Road=>({id,name:id,speedLimitMph:mph,oneway:false,
  centreline:points.map(([x,z])=>({x,z})),lanes:{count:2,width:3},surfaceHeight:0,pavementWidth:2,kerbHeight:.12} as unknown as Road);
const at=(...roads:Road[])=>({roads} as unknown as Location);

describe('posts',()=>{
  it.each(['fort-william-route-1','wood-green-london-route-2','lanark-route-1'])('zebra beacons stand off every road and beside the crossing: %s',async id=>{
    const {place}=await scene(id),crossed=onCrossing(place),all=zebraBeacons(place);
    const zebras=place.crossings.filter(c=>c.kind==='zebra');
    expect(zebras.length).toBeGreaterThan(0);expect(zebras.every(c=>all.some(b=>b.crossing===c))).toBe(true);expect(all.length).toBeGreaterThan(1.6*zebras.length);
    for(const b of all){
      const road=place.roads.find(r=>r.id===b.crossing.roadId)!,p=pointAtAlong(road,b.crossing.along);
      expect(surfaceAt(place,b.x,b.z)?.kind,b.id).not.toBe('carriageway');
      expect(crossed(b.x,b.z),b.id).toBe(false);
      expect(Math.hypot(b.x-p.x,b.z-p.z),b.id).toBeLessThan(16);
    }
  },LONG);
  it('traffic lights keep off the kerb\'s edge and off where people walk on to a crossing',async()=>{
    const {place}=await scene('chelmsford-route-3'),crossed=onCrossing(place),plan=polesOf(place);
    const own=[...plan.primaries.filter(p=>p.pole),...plan.secondaries.filter(p=>!p.on)];
    expect(own.length).toBeGreaterThan(100);
    expect(own.filter(p=>roadWithin(place,p,.4)||crossed(p.x,p.z)).map(p=>p.stop.id)).toEqual([]);
  },LONG);
  it.each(['wood-green-london-route-2','bristol-kingswood-route-1'])('a bus stop mapped in a drive or a garden stands at the kerb: %s',async id=>{
    const {place,layout}=await scene(id),stops=layout!.town!.busStops;
    const off=stops.filter(s=>surfaceAt(place,s.x,s.z)?.kind!=='pavement');
    expect(stops.length).toBeGreaterThan(20);
    expect(off.length/stops.length).toBeLessThan(.06);
  },LONG);
  it('no lamp post in a traffic light, a beacon, a bus stop or a post box',async()=>{
    const {place,layout}=await scene('chelmsford-route-3'),plan=polesOf(place),posts=[...plan.primaries,...plan.secondaries,...zebraBeacons(place),...layout!.town!.busStops,...layout!.items];
    expect(layout!.lamps.filter(l=>posts.some(p=>Math.hypot(p.x-l.x,p.z-l.z)<.5))).toEqual([]);
  },LONG);
});

describe('signs',()=>{
  it.each(['warwick-wedgenock-house-route-1','pembroke-dock-route-3'])('a signed give way has its sign where the map cuts the road short of the line: %s',async id=>{
    const {place,signs}=await scene(id),{junctionMouths}=await import('../../src/world/junctionControls');
    const signed=junctionMouths(place).filter(m=>m.signed),have=new Set(signs.panels.map(p=>p.id));
    expect(signed.length).toBeGreaterThan(0);
    expect(signed.filter(m=>!have.has(`${m.id}-sign`)).map(m=>m.id)).toEqual([]);
  },LONG);
  it('a street goes on over the map\'s cuts, back and on',()=>{
    const a=road('a',30,[[-100,0],[0,0]]),b=road('b',30,[[4,0],[0,0]]),l=at(a,b,road('side',30,[[0,50],[0,0]]));
    expect(onAlong(l,b,0,-1,-14)).toMatchObject({x:-10,road:{id:'a'}});
    expect(onAlong(l,a,90,1,12)).toMatchObject({x:2,road:{id:'b'},dir:{x:1}});
    expect(onAlong(l,b,0,1,6)).toMatchObject({x:-2,road:{id:'a'},dir:{x:-1}});
    expect(onAlong(l,a,90,1,30)).toBeNull();
  });
  it('a few metres of a street with another limit on the map are not signed: 30, 40 and 30 again within 24 m',()=>{
    const a=road('a',30,[[-100,0],[0,0]]),cut=road('cut',40,[[0,0],[24,0]]),b=road('b',30,[[24,0],[200,0]]),fast=road('fast',60,[[24,0],[200,0]]);
    for(const [r,end] of [[cut,false],[cut,true],[b,false],[a,true]] as const)expect(limitChangeInto(at(a,cut,b),r,end),`${r.id} ${end}`).toBeNull();
    // (Between two that do differ, the second is signed, once, against the first.)
    expect(limitChangeInto(at(a,cut,fast),cut,false)).toBeNull();
    expect(limitChangeInto(at(a,cut,fast),fast,false)?.id).toBe('a');
    const long=road('long',40,[[0,0],[80,0]]);
    expect(limitChangeInto(at(a,long,road('c',30,[[80,0],[200,0]])),long,false)?.id).toBe('a');
  });
  it('two ways in close by one another have one board of chevrons, not two in one place (King\'s Lynn)',async()=>{
    const {signs}=await scene('kings-lynn-route-1'),boards=signs.panels.filter(p=>p.face.kind==='chevrons');
    expect(boards.length).toBeGreaterThan(10);
    for(const [i,a] of boards.entries())for(const b of boards.slice(i+1))expect(Math.min(...a.posts.flatMap(p=>b.posts.map(q=>Math.hypot(p.x-q.x,p.z-q.z)))),`${a.id} ${b.id}`).toBeGreaterThan(.5);
  },LONG);
  it('a mini-roundabout sign stands where no other sign or lamp hides it (Clay Lane, South Yardley: a limit before it; Gayton Road, King\'s Lynn: a lamp)',async()=>{
    for(const [id,sign] of [['birmingham-south-yardley-route-2','mini-roundabout-mini-25549147-clay-lane-34619857'],['kings-lynn-route-1','mini-roundabout-mini-66484170-gayton-road-1545719840-0']] as const){
      const {signs,layout}=await scene(id),p=signs.panels.find(q=>q.id===sign)!;
      // (Down the kerb, where its drivers come from.)
      const eyes=[15,20,25,30].map(d=>({x:p.x+p.normal.x*d-p.normal.z*2.3,z:p.z+p.normal.z*d+p.normal.x*2.3}));
      expect(hiddenFrom({x:p.x,z:p.z,y:2.4,half:.3,eyes},[...signs.panels.filter(q=>q!==p&&q.posts.length).map(q=>({x:q.x,z:q.z,half:q.width/2,from:q.y-q.height/2,to:q.y+q.height/2})),...layout!.lamps.map(l=>({x:l.x,z:l.z,half:.09,from:0,to:6}))]),sign).toBe(0);
    }
  },LONG);
  it('a post before a sign hides it from where it covers half of it, one beside it does not',()=>{
    const sign={x:0,z:0,y:2.4,half:.3,eyes:[{x:0,z:10},{x:0,z:20},{x:4,z:20}]},board=(x:number,z:number)=>({x,z,half:.3,from:2.1,to:2.7});
    expect(hiddenFrom(sign,[board(0,2)])).toBe(2);
    expect(hiddenFrom(sign,[board(1,2)])).toBe(0);
    expect(hiddenFrom(sign,[{x:0,z:2,half:.05,from:0,to:6}])).toBe(0);
    expect(hiddenFrom(sign,[{...board(0,2),to:1.5,from:0}])).toBe(0);
  });
});

describe('one-way streets',()=>{
  const one=(id:string,points:[number,number][]):Road=>({...road(id,30,points),oneway:true}) as Road;
  const place=(...roads:Road[])=>({...at(...roads),junctions:[],crossings:[],signals:[]}) as unknown as Location;
  const main=road('main',30,[[-100,0],[0,0]]),east=road('main-2',30,[[0,0],[100,0]]),ends=(l:Location)=>oneWayEnds(l).map(e=>`${e.road.id} ${e.out?'out':'in'}`).sort();
  it('one between two roads: an arrow where it begins, no entry where it ends, over the map\'s cuts',()=>{
    const far=road('far',30,[[-100,90],[0,90]]),far2=road('far-2',30,[[0,90],[100,90]]);
    expect(ends(place(main,east,far,far2,one('a',[[0,0],[0,90]])))).toEqual(['a in','a out']);
    expect(ends(place(main,east,far,far2,one('a',[[0,0],[0,30]]),one('b',[[0,30],[0,90]])))).toEqual(['a in','b out']);
  });
  it('none for the two halves of a dual carriageway, nor for a corner cut off in a junction',()=>{
    expect(ends(place(main,one('out',[[0,0],[10,5],[200,5]]),one('back',[[200,-5],[10,-5],[0,0]]),road('on',30,[[200,5],[200,-5]])))).toEqual([]);
    expect(ends(place(main,east,road('side',30,[[20,20],[20,100]]),one('slip',[[0,0],[20,20]])))).toEqual([]);
  });
  it('stand on both sides of the way out, facing whoever would turn in, and hide no light and no other sign (Southport)',async()=>{
    const {place,signs}=await scene('southport-liverpool-route-1'),found=oneWayEnds(place),no=signs.panels.filter(p=>p.face.kind==='no-entry'),arrows=signs.panels.filter(p=>p.face.kind==='one-way');
    expect(found.length).toBeGreaterThan(10);expect(arrows.length).toBeGreaterThan(5);
    expect(no.length).toBeGreaterThan(1.5*found.filter(e=>e.out).length);
    for(const p of [...no,...arrows]){
      const road=place.roads.find(r=>p.id.includes(r.id)&&r.oneway)!,s=sampleRoad(road,p.x,p.z),with_=s.direction.x*p.normal.x+s.direction.z*p.normal.z;
      expect(p.face.kind==='no-entry'?with_:-with_,p.id).toBeGreaterThan(.7);
    }
    const views=lightViews(place);
    expect([...no,...arrows].filter(p=>views.some(v=>hides(v,{x:p.x,z:p.z,half:p.width/2,from:p.y-p.height/2,to:p.y+p.height/2,normal:p.normal})>0)).map(p=>p.id)).toEqual([]);
  },LONG);
});

describe('zig-zags at a crossing with lights',()=>{
  const marks=async(id:string,crossing:string,side:1|-1)=>{
    const {place}=await scene(id),{zigzagsAt,junctionMouths}=await import('../../src/world/junctionControls'),c=place.crossings.find(q=>q.id===crossing)!,road=place.roads.find(r=>r.id===c.roadId)!;
    const by=new Map<number,number[]>();
    for(const {mark,a,b} of zigzagsAt(place,c,side,junctionMouths(place)).marks)by.set(mark,[...by.get(mark)??[],sampleRoad(road,(a.x+b.x)/2,(a.z+b.z)/2).lateral].sort((x,y)=>x-y));
    return {by,road};
  };
  it('beside a side road only the line at its own kerb stops (White Hart Lane, Tottenham: all three did)',async()=>{
    const {by}=await marks('tottenham-route-1','signal-38458677',1);
    expect([...by.values()].map(l=>l.length)).toEqual([3,3,3,2,2,2,2,3]);
  },LONG);
  it('between two lanes that go the same way too, where the lane line is bare (Milton Road, Cambridge)',async()=>{
    const {by,road}=await marks('cambridge-brookmount-court-route-1','signal-513928669',1),{lanesEach}=await import('../../src/world/roadLanes'),{ahead,back}=lanesEach(road);
    expect(ahead+back).toBe(3);
    expect(by.get(0)).toHaveLength(4);
  },LONG);
});
