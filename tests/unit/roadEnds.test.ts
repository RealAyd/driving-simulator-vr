import {describe,expect,it} from 'vitest';
import {parseLocation,type Vec2} from '../../src/contracts';
import {closeRoadEnds,closedEnds,edgeStrips,openRoadEnds,openRoadsOut,roadEndAhead,stubEnds,ROAD_END_ID} from '../../src/world/roadEnds';
import {RoadGround} from '../../src/world/roadGround';
import {backFromKerb,clearOfRoad,insidePolygon,surfaceAt} from '../../src/world/roadGeometry';

/** A cul-de-sac off a through road: it ends at (0, 60) with whatever `more` puts round it. */
const place=(more:Record<string,unknown>={})=>parseLocation({schemaVersion:1,id:'ends',name:'Ends',description:'',fidelity:'representative',drivingSide:'left',sources:[],reviewStatus:'unreviewed',
  roads:[{id:'main',name:'Mill Lane',centreline:[{x:-200,z:0},{x:200,z:0}],lanes:{count:2,width:3},pavementWidth:2},{id:'close',name:'The Close',centreline:[{x:0,z:0},{x:0,z:60}],lanes:{count:2,width:3},pavementWidth:2}],
  spawn:{position:{x:-190,z:1.5},headingDeg:90,roadId:'main'},...more});
const at=(l:ReturnType<typeof place>)=>closedEnds(l).filter(e=>e.road.id==='close');
const box=(x0:number,x1:number,z0:number,z1:number)=>[{x:x0,z:z0},{x:x1,z:z0},{x:x1,z:z1},{x:x0,z:z1}];

describe('what is mapped on a pavement',()=>{
  it('stands clear of the kerb, on the same pavement, and stays where it is mapped otherwise',()=>{
    const l=place();
    for(const [z,to] of [[3.05,3.3],[3.2,3.3],[4,4]] as const){const p=backFromKerb(l,{x:-50,z});expect(p.z).toBeGreaterThan(to-.001);expect(p.z).toBeLessThan(to+.12);expect(clearOfRoad(l,p,.29)).toBe(true);expect(surfaceAt(l,p.x,p.z)?.kind).toBe('pavement')}
    // (Nothing on the road itself, or off the pavement, is moved by it.)
    for(const p of [{x:-50,z:1},{x:-50,z:9}])expect(backFromKerb(l,p)).toEqual(p);
  });
});

describe('a street that ends',()=>{
  it('ends round, its kerb and pavement going round it, with something standing behind',()=>{
    const l=place();closeRoadEnds(l);
    expect(at(l)).toHaveLength(1);
    const {patches,kerbs}=new RoadGround(l).of(l.roads[1]!);
    // Drawn as `surfaceAt` says: the tarmac half a circle on, then pavement.
    const over=(part:string,p:Vec2)=>patches.some(q=>q.part===part&&q.ring.every((a,i)=>{const b=q.ring[(i+1)%q.ring.length]!;return (b.x-a.x)*(p.z-a.z)-(b.z-a.z)*(p.x-a.x)>=-1e-6}));
    for(const [p,part] of [[{x:0,z:62},'tarmac'],[{x:1.5,z:61.5},'tarmac'],[{x:0,z:64},'pavement'],[{x:3,z:63},'pavement']] as const){
      expect(over(part,p),JSON.stringify(p)).toBe(true);
      expect(surfaceAt(l,p.x,p.z)!.kind).toBe(part==='tarmac'?'carriageway':'pavement');
    }
    expect(kerbs.some(k=>k.a.z>62.5&&Math.abs(k.a.x)<1.5)).toBe(true);
    const strips=edgeStrips(l).filter(s=>Math.hypot(s.a.x,s.a.z-60)<9);
    expect(strips.length).toBeGreaterThan(3);
    // Nothing of it on the road or the pavement, and straight on is stopped.
    for(const s of strips)for(const p of [s.a,s.b])expect(surfaceAt(l,p.x,p.z)).toBeNull();
    expect(l.blocks.some(b=>b.id.startsWith(ROAD_END_ID)&&Math.abs(b.position.x)<1.6&&b.position.z>65)).toBe(true);
  });
  it('has no hedge across it where it leaves the map, in a scene a route is driven in',()=>{
    const l=place({blocks:[{id:'edge-barrier-0',kind:'wall',position:{x:199,z:0},headingDeg:90,size:{width:12,depth:.5,height:1.1}},{id:'edge-barrier-hedge-0',kind:'hedge',position:{x:201,z:60},headingDeg:0,size:{width:.6,depth:80,height:1.6}}]});
    closeRoadEnds(l);openRoadsOut(l);
    const ends=l.blocks.filter(b=>Math.hypot(b.position.x-200,b.position.z)<10);
    expect(ends).toEqual([]);
    expect(edgeStrips(l).filter(s=>Math.hypot((s.a.x+s.b.x)/2-200,(s.a.z+s.b.z)/2)<10)).toEqual([]);
    // (The cul-de-sac is closed all the same, and the hedge along the map's edge stays.)
    expect(at(l)).toHaveLength(1);
    expect(l.blocks.some(b=>b.id==='edge-barrier-hedge-0')).toBe(true);
  });
  it('is left open where a route goes on past it, or a yard or a car park does',()=>{
    const l=place();closeRoadEnds(l,[[{x:0,z:30},{x:0,z:80}]]);expect(at(l)).toEqual([]);
    for(const kind of ['yard','parking']){const y=place({areas:[{kind,polygon:box(-20,20,55,90)}]});closeRoadEnds(y);expect(at(y),kind).toEqual([]);expect(edgeStrips(y).some(s=>Math.abs(s.a.x)<9)).toBe(false);
      // (Each pavement ends in a rounded corner with a kerb, not a cut-off slab.)
      const {patches,kerbs}=new RoadGround(y).of(y.roads[1]!),past=(z:number)=>z>60.3;
      for(const side of [-1,1]){expect(patches.some(p=>p.part==='pavement'&&p.ring.some(q=>past(q.z)&&Math.sign(q.x)===side)),kind).toBe(true);expect(kerbs.some(k=>past(k.b.z)||past(k.a.z)&&Math.sign(k.a.x)===side)).toBe(true)}}
  });
  it('has bollards where paving goes on, and no hedge through a house',()=>{
    const l=place({areas:[{kind:'paved',polygon:box(-20,20,55,90)}]});closeRoadEnds(l);
    expect(l.items.filter(i=>i.kind==='bollard').length).toBeGreaterThan(2);expect(edgeStrips(l).filter(s=>Math.abs(s.a.x)<9)).toEqual([]);
    const h=place({buildings:[{id:'h',use:'residential',height:6,levels:2,footprint:box(-1,12,64,74)}]});closeRoadEnds(h);
    for(const s of edgeStrips(h))for(const p of [s.a,s.b])expect(p.x>-1&&p.x<12&&p.z>64&&p.z<74).toBe(false);
  });
  it('a short end just past the road it joins goes round with its pavement, nothing behind it; one that stops at another road\'s pavement stays square, and one where something stands',()=>{
    const main={id:'main',name:'Mill Lane',centreline:[{x:-200,z:0},{x:200,z:0}],lanes:{count:2,width:3},pavementWidth:2},end=(z:number,more:Record<string,unknown>={})=>{
      const l=place({roads:[main,{id:'stub',name:'The Close',centreline:[{x:0,z:0},{x:0,z}],lanes:{count:2,width:3},pavementWidth:2},...(more['roads'] as unknown[]??[])],...Object.fromEntries(Object.entries(more).filter(([k])=>k!=='roads'))});
      closeRoadEnds(l);return {l,round:stubEnds(l).some(e=>e.road.id==='stub')};
    };
    const {l,round}=end(6.5);
    expect(round).toBe(true);expect(closedEnds(l).some(e=>e.road.id==='stub')).toBe(false);
    expect(edgeStrips(l).filter(s=>Math.hypot(s.a.x,s.a.z-6.5)<12)).toEqual([]);
    const ground=new RoadGround(l),patches=l.roads.flatMap(r=>ground.of(r).patches),on=(p:Vec2)=>patches.filter(q=>insidePolygon(p,q.ring)).sort((a,b)=>b.y-a.y)[0]?.part;
    for(const [p,part] of [[{x:.1,z:8.6},'tarmac'],[{x:.1,z:10.5},'pavement'],[{x:2.5,z:10},'pavement']] as const){expect(on(p),JSON.stringify(p)).toBe(part);expect(surfaceAt(l,p.x,p.z)?.kind).toBe(part==='tarmac'?'carriageway':'pavement')}
    expect(end(6.5,{roads:[{...main,id:'other',centreline:[{x:-200,z:15},{x:200,z:15}]}]}).round).toBe(false);
    expect(end(6.5,{trees:[{x:0,z:10.5}]}).round).toBe(false);
    expect(end(6.5,{buildings:[{id:'h',use:'residential',height:6,levels:2,footprint:box(-4,4,10,18)}]}).round).toBe(false);
  });
  it('the join of a roundabout\'s ring is no end',()=>{
    const ring=Array.from({length:17},(_,i)=>({x:100+15*Math.cos(i*Math.PI/8),z:-80+15*Math.sin(i*Math.PI/8)}));
    const l=place();l.roads.push({...l.roads[0]!,id:'ring',centreline:ring});
    expect(openRoadEnds(l).some(e=>e.road.id==='ring')).toBe(false);
  });
  it('is only spoken of to a car driving down it',()=>{
    const l=place();closeRoadEnds(l);
    expect(roadEndAhead(l,{x:-1.5,z:40},Math.PI,35)).toBe(true);
    expect(roadEndAhead(l,{x:-1.5,z:40},0,35)).toBe(false);
    expect(roadEndAhead(l,{x:-5,z:-1.5},Math.PI/2,80)).toBe(false);
  });
  it('the hedge at the edge of the area is drawn in pieces, with the rest of the streets',()=>{
    const l=place({blocks:[{id:'edge-barrier-hedge-0',kind:'hedge',position:{x:0,z:-90},headingDeg:0,size:{width:400,depth:.8,height:1.4},occludes:false}]}),s=edgeStrips(l);
    expect(s.length).toBeGreaterThan(10);expect(s.every(p=>p.kind==='hedge'&&Math.abs(p.a.z+90)<.01)).toBe(true);
  });
});
