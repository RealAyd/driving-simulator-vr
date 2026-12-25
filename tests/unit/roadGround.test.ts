import {describe,expect,it} from 'vitest';
import {parseLocation,type Location,type Road,type Vec2} from '../../src/contracts';
import {centralReservations} from '../../src/world/dualCarriageway';
import {junctionMouths,mouthLanes,mouthLine,mouthTriangles,zigzagMarks} from '../../src/world/junctionControls';
import {RoadGround,type GroundPart,type GroundPatch} from '../../src/world/roadGround';
import {insidePolygon,onOtherCarriageway,pavementWidthAt,roadHalfWidth,sampleRoad,surfaceAt} from '../../src/world/roadGeometry';
import {layoutRoundabouts} from '../../src/world/roundaboutLayout';
import {prepareRoundabouts,roundaboutRings} from '../../src/world/roundabouts';

const node=(m:string)=>import(/* @vite-ignore */ m);
const known=new Map<string,Location>();
async function place(scene:string):Promise<Location>{
  let l=known.get(scene);
  if(!l){
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    l=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${scene}.json.gz`)).toString()).location);
    prepareRoundabouts(l);centralReservations(l);known.set(scene,l);
  }
  return l;
}

const CELL=10,key=(x:number,z:number)=>Math.floor(x/CELL)*100003+Math.floor(z/CELL);
/** What is laid at a place: whether any piece of `part` covers a point. */
function laid(l:Location):(part:GroundPart,x:number,z:number)=>boolean{
  const ground=new RoadGround(l),cells=new Map<number,GroundPatch[]>();
  for(const p of l.roads.flatMap(r=>ground.of(r).patches)){
    const xs=p.ring.map(q=>q.x),zs=p.ring.map(q=>q.z);
    for(let i=Math.floor(Math.min(...xs)/CELL);i<=Math.floor(Math.max(...xs)/CELL);i++)for(let j=Math.floor(Math.min(...zs)/CELL);j<=Math.floor(Math.max(...zs)/CELL);j++){
      const k=i*100003+j;(cells.get(k)??cells.set(k,[]).get(k)!).push(p);
    }
  }
  const over=(ring:readonly Vec2[],x:number,z:number)=>ring.every((a,i)=>{const b=ring[(i+1)%ring.length]!;return (b.x-a.x)*(z-a.z)-(b.z-a.z)*(x-a.x)>=-.01*Math.hypot(b.x-a.x,b.z-a.z)});
  return (part,x,z)=>(cells.get(key(x,z))??[]).some(p=>p.part===part&&over(p.ring,x,z));
}
const STEP=.25;
/** Square metres round a point where what is drawn is not what the car drives on: bare ground in the road, pavement
 * missing, pavement on the road (each only where it is wide enough to see: not a line of single places). */
function wrong(l:Location,is:ReturnType<typeof laid>,at:Vec2,reach:number,round:number):{hole:number;gap:number;tongue:number}{
  const out={hole:0,gap:0,tongue:0},n=Math.ceil(reach/STEP);
  for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
    const x=at.x+i*STEP+.01,z=at.z+j*STEP+.02;
    if(Math.hypot(x-at.x,z-at.z)>reach)continue;
    const near=l.roads.filter(r=>r.centreline.some((p,k)=>k>0&&Math.abs(p.x-x)+Math.abs(p.z-z)<400)).map(r=>({r,s:sampleRoad(r,x,z)}));
    // (A road's round end counts only as wide as another road there: past that nothing goes on from it.)
    const beside=near.filter(({s})=>Math.abs(s.lateral)>s.distance-.01),road=beside.some(({r,s})=>s.distance<roadHalfWidth(r)-.15)||Math.hypot(x-at.x,z-at.z)<round-.15;
    const surface=surfaceAt(l,x,z)?.kind;
    if(road){if(is('pavement',x,z))out.tongue+=STEP*STEP;else if(!is('tarmac',x,z))out.hole+=STEP*STEP}
    else if(surface==='pavement'&&beside.some(({r,s})=>s.distance<roadHalfWidth(r)+pavementWidthAt(r,s.along,Math.sign(s.lateral))-.1)&&!is('pavement',x,z)&&!is('tarmac',x,z))out.gap+=STEP*STEP;
  }
  return out;
}

describe('the ground where roads meet',()=>{
  // The clearest places of each kind the look at every new centre found (faults I, J and E), and what was wrong there.
  const PLACES:ReadonlyArray<readonly [string,number,number,string]>=[
    ['airdrie-route-1',436,-7,'6 m of pavement missing opposite Hallcraig Street'],
    ['cambridge-brookmount-court-route-1',-730,-188,'pavement missing opposite and at the corners'],
    ['camborne-route-1',583,-92,'grass at the corners'],
    ['alness-route-1',1288,-603,'7 square metres of grass in the outside of a bend'],
    ['sunderland-route-1',-239,48,'the same, between two pieces of one street'],
    ['blackpool-route-1',-626,138,'a tongue of pavement on the road'],
    ['alnwick-route-1',976,286,'a tongue of pavement on the road'],
    ['arbroath-route-1',863,-797,'a tongue of pavement on the road']
  ];
  it.each(PLACES)('is all there, and nothing on the road: %s (%d, %d), %s',async(scene,x,z)=>{
    const l=await place(scene),is=laid(l);
    // The nearest point roads are mapped through (not a dead end), and how wide the second widest road there is.
    const every=l.roads.flatMap(r=>r.centreline.map((p,i)=>({p,r,end:i===0||i===r.centreline.length-1})));
    const points=every.filter(q=>Math.hypot(q.p.x-x,q.p.z-z)<30&&(!q.end||every.some(o=>o.r!==q.r&&Math.hypot(o.p.x-q.p.x,o.p.z-q.p.z)<.05))),at=points.reduce((a,b)=>Math.hypot(b.p.x-x,b.p.z-z)<Math.hypot(a.p.x-x,a.p.z-z)?b:a).p;
    const halves=points.filter(q=>Math.hypot(q.p.x-at.x,q.p.z-at.z)<.05).map(q=>roadHalfWidth(q.r)).sort((a,b)=>b-a);
    const w=wrong(l,is,at,8,halves[1]??halves[0]!);
    expect(w.hole,'bare ground in the road').toBeLessThan(.3);
    expect(w.gap,'pavement missing').toBeLessThan(.3);
    expect(w.tongue,'pavement on the road').toBeLessThan(.3);
  });

  it('goes round a corner in a curve, on both roads\' kerbs',async()=>{
    const l=await place('airdrie-route-1'),ground=new RoadGround(l),is=laid(l),at={x:435.6,z:-7.3};
    const kerbs=l.roads.flatMap(r=>ground.of(r).kerbs).filter(k=>Math.hypot(k.a.x-at.x,k.a.z-at.z)<12);
    // Every kerb face looks on to the road, away from its pavement; each corner has short pieces turning.
    for(const k of kerbs){const m={x:(k.a.x+k.b.x)/2,z:(k.a.z+k.b.z)/2};expect(is('pavement',m.x-k.out.x*.1,m.z-k.out.z*.1)).toBe(true);expect(is('tarmac',m.x+k.out.x*.1,m.z+k.out.z*.1)).toBe(true)}
    expect(kerbs.filter(k=>Math.hypot(k.b.x-k.a.x,k.b.z-k.a.z)<.7).length).toBeGreaterThan(4);
  });
});

describe('a roundabout\'s island',()=>{
  it('keeps clear of its carriageway however the ring is mapped',async()=>{
    const l=await place('east-kilbride-route-1'),{islands}=layoutRoundabouts(l);
    expect(islands.length).toBeGreaterThan(3);
    for(const i of islands)for(let k=0;k<i.outline.length;k++){
      const a=i.outline[k]!,b=i.outline[(k+1)%i.outline.length]!,m={x:(a.x+b.x)/2,z:(a.z+b.z)/2};
      const d=Math.min(...[...i.ring.roads].map(r=>sampleRoad(r,m.x,m.z).distance));
      expect(d,i.id).toBeGreaterThan(i.half-.25);
    }
  });
  it('its keep-left bollards stand on the island, none on the road (Cardiff Llanishen 3, High Wycombe, Enfield 2)',async()=>{
    for(const scene of ['cardiff-llanishen-route-3','high-wycombe-route-1','enfield-innova-route-2']){
      const l=await place(scene),noses=layoutRoundabouts(l).bollards.filter(b=>b.id.startsWith('nose-'));
      expect(noses.length,scene).toBeGreaterThan(0);
      expect(noses.filter(b=>onOtherCarriageway(l,b.at.x,b.at.z,'',.3)).map(b=>b.id),scene).toEqual([]);
    }
  },30_000);
});

describe('small roundabouts, and roads through big ones',()=>{
  it('an island\'s grass lies on no road: a ring wider in places, one through its middle (Farnborough, Queen\'s Roundabout)',async()=>{
    const l=await place('farnborough-route-1'),ground=new RoadGround(l),{islands}=layoutRoundabouts(l);
    let over=0;
    for(const i of islands){
      const {patches}=ground.island(i.outline,i.centre,i.y,.12);
      expect(patches.length,i.id).toBeGreaterThan(0);
      // Places all over the roads, a little in from their edges and ends.
      for(const r of l.roads)for(let s=1;s<r.centreline.length;s++){
        const a=r.centreline[s-1]!,b=r.centreline[s]!,len=Math.hypot(b.x-a.x,b.z-a.z),u={x:(b.x-a.x)/len,z:(b.z-a.z)/len},half=roadHalfWidth(r)-.2;
        if(Math.hypot(a.x-i.centre.x,a.z-i.centre.z)>i.ring.reach+len+10)continue;
        for(let t=.2;t<len-.1;t+=.7)for(let off=-half;off<=half;off+=half/5){
          const p={x:a.x+u.x*t-u.z*off,z:a.z+u.z*t+u.x*off};
          if(!insidePolygon(p,i.outline))continue;
          over++;
          expect(patches.some(q=>insidePolygon(p,q.ring)),`${i.id} ${r.id}`).toBe(false);
        }
      }
    }
    // (Its outline alone would lie on the road.)
    expect(over).toBeGreaterThan(20);
  });
  it('a mini-roundabout has its pavement and kerb all round, open where its roads come in (Basildon)',async()=>{
    const l=await place('basildon-route-1'),ground=new RoadGround(l);
    expect(l.junctions.length).toBeGreaterThan(2);
    for(const j of l.junctions){
      const {patches,kerbs}=ground.round(j);
      for(let k=0;k<72;k++){
        const a=k*Math.PI/36+.01,p={x:j.position.x+Math.cos(a)*(j.radius+.6),z:j.position.z+Math.sin(a)*(j.radius+.6)},road=Math.min(...l.roads.map(r=>sampleRoad(r,p.x,p.z).distance-roadHalfWidth(r)));
        if(Math.abs(road)>.1)expect(patches.some(q=>insidePolygon(p,q.ring)),`${j.id} ${k}`).toBe(road>0);
      }
      for(const k of kerbs)expect(Math.hypot((k.a.x+k.b.x)/2-j.position.x,(k.a.z+k.b.z)/2-j.position.z)).toBeLessThan(j.radius+.01);
    }
  });
});

describe('markings at junctions',()=>{
  const on=(p:Vec2,r:Road)=>sampleRoad(r,p.x,p.z).distance<roadHalfWidth(r)-.1;
  it('a give way line runs along the roundabout\'s edge, not across it (Crawley, Bellevue Drive)',async()=>{
    const l=await place('crawley-route-1'),rings=roundaboutRings(l),mouths=junctionMouths(l),bellevue=mouths.find(m=>m.road.id==='brighton-road-717379955')!;
    const ring=rings.find(g=>g.roads.has(bellevue.main))!,line=[...ring.roads].flatMap(r=>r.centreline);
    const marks=[.1,.55].flatMap(row=>mouthLine(bellevue,row,.6,.3)).flat();
    expect(marks.length).toBeGreaterThan(20);
    for(const p of marks){expect([...ring.roads].some(r=>on(p,r))).toBe(false);expect(insidePolygon(p,line)).toBe(false)}
  });
  it('and a slanting side road\'s along the main road\'s (Airdrie, South Bridge Street)',async()=>{
    for(const scene of ['airdrie-route-1','elgin-route-1']){
      const l=await place(scene),bad=junctionMouths(l).filter(m=>m.edge?.length!==0&&m.main!==m.road&&mouthLine(m,.1,.6,.3).some(([a,b])=>on(a,m.main)||on(b,m.main)));
      expect(bad.map(m=>m.id),scene).toEqual([]);
    }
  });
  it('no line across a roundabout for the traffic going round it (Elgin, Alexandra Road)',async()=>{
    const l=await place('elgin-route-1'),painted=junctionMouths(l).filter(m=>m.edge?.length!==0);
    const round=(id:string)=>/^alexandra-road-(138408252|133319864\d)$/.test(id);
    expect(painted.filter(m=>round(m.road.id)).map(m=>m.id)).toEqual([]);
    // Its ways in keep theirs.
    expect(painted.some(m=>m.road.id==='alexandra-road-62282922')).toBe(true);
  });
  it('a zebra\'s zigzags end before the line where its road gives way (Rhydypenau)',async()=>{
    const l=await place('cardiff-llanishen-route-2'),mouths=junctionMouths(l),zebra=l.crossings.find(c=>c.id==='zebra-8810214244')!;
    const mouth=mouths.find(m=>m.road.id===zebra.roadId&&!m.atEnd)!;
    const marks=[-1,1].flatMap(side=>zigzagMarks(l,zebra,side,mouths));
    expect(marks.length).toBeGreaterThan(9);
    for(const p of marks.flatMap(m=>[m.a,m.b]))expect((mouth.lineAlong-sampleRoad(mouth.road,p.x,p.z).along)*mouth.dir).toBeGreaterThan(.9);
  });
  it('no lane line runs through a give way triangle: each lane has its own (Elgin)',async()=>{
    const l=await place('elgin-route-1'),wide=junctionMouths(l).filter(m=>m.road.oneway&&m.road.lanes.count>1);
    expect(wide.length).toBeGreaterThan(5);
    for(const m of wide)for(let k=1;k<m.road.lanes.count;k++){
      const line=roadHalfWidth(m.road)-k*m.road.lanes.width;
      for(const lane of mouthLanes(m))expect(Math.abs(lane-line)).toBeGreaterThan(.75);
    }
  });
  it('no triangle is painted out on the road a short side road starts from (Malton, Peasey Hills Road)',async()=>{
    const l=await place('malton-route-1'),mouths=junctionMouths(l),triangles=mouths.flatMap(m=>m.short?[]:mouthTriangles(l,m).map(t=>({m,t})));
    expect(triangles.length).toBeGreaterThan(mouths.length/2);
    const crossed=triangles.filter(({m,t:[p]})=>l.roads.some(r=>r!==m.road&&(s=>s.distance<roadHalfWidth(r)-.1&&Math.abs(s.direction.x*p.dir.x+s.direction.z*p.dir.z)<.8)(sampleRoad(r,p.x,p.z))));
    expect(crossed.map(c=>c.m.id)).toEqual([]);
  });
});
