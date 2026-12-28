import {trafficIslandAt} from '../../src/world/trafficIslands';
import {describe,expect,it} from 'vitest';
import {parseLocation,type Location,type Road,type Vec2} from '../../src/contracts';
import {centralReservations} from '../../src/world/dualCarriageway';
import {junctionMouths,mouthLanes,mouthLine,mouthLinePoint,mouthTriangles,schoolFrontages,zigzagMarks} from '../../src/world/junctionControls';
import {RoadPaint,overlaps} from '../../src/world/roadPaint';
import {kerbCorners} from '../../src/world/kerbCorners';
import {kerbPoints} from '../../src/world/kerbPoints';
import {RoadGround,type GroundPart,type GroundPatch} from '../../src/world/roadGround';
import {insidePolygon,onOtherCarriageway,pavementWidthAt,pointAtAlong,roadHalfWidth,sampleRoad,surfaceAt} from '../../src/world/roadGeometry';
import {layoutRoundabouts} from '../../src/world/roundaboutLayout';
import {layoutSignage} from '../../src/world/signage';
import {layoutStreetscape} from '../../src/world/streetscape';
import {layoutTownscape} from '../../src/world/townscape';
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

  // A dozen places: streets of homes and shops, roundabouts, mini-roundabouts, a dual carriageway.
  it.each(['airdrie','birmingham-kingstanding','basildon','lanark','taunton','slough-london','oban','elgin','malton','blackpool','crawley','cardigan'])('round every corner what is drawn is what the car drives on: %s',async town=>{
    const l=await place(`${town}-route-1`),is=laid(l),corners=kerbCorners(l),every=Math.max(1,Math.floor(corners.length/40));
    let points=0,apart=0;
    corners.forEach((c,i)=>{
      if(i%every)return;
      expect(c.radius).toBeLessThan(6.01);
      for(const p of c.arc)for(const d of [-1.2,-.4,-.12,.12,.4,1.2]){
        const r=c.radius+d,x=c.centre.x+(p.x-c.centre.x)*r/c.radius,z=c.centre.z+(p.z-c.centre.z)*r/c.radius;
        if(r<=0)continue;
        points++;
        // (Grass is known where it is a traffic island's; not down the middle of a road in two halves.)
        const known=surfaceAt(l,x,z)?.kind;
        if((is('tarmac',x,z)?'carriageway':is('pavement',x,z)?'pavement':is('grass',x,z)&&known==='island'?'island':undefined)!==known)apart++;
      }
    });
    expect(points).toBeGreaterThan(1000);
    // (A few lie on an edge itself, or where three roads crowd together.)
    expect(apart/points).toBeLessThan(.02);
  });
  it('curves are the size real ones are, and leave a metre of pavement (Birmingham)',async()=>{
    const l=await place('birmingham-kingstanding-route-1'),sizes=kerbCorners(l).map(c=>c.radius).sort((a,b)=>a-b);
    expect(sizes[sizes.length>>1]).toBeCloseTo(4.5,1);
    for(const c of kerbCorners(l)){
      const p=c.arc[c.arc.length>>1]!,k=Math.min(.9,.9/c.radius);
      expect(surfaceAt(l,p.x+(c.centre.x-p.x)*k,p.z+(c.centre.z-p.z)*k)?.kind,`${c.at.x}, ${c.at.z}`).toMatch(/^(pavement|island)$/);
    }
  });

  it('the inside of a bend in one road is curved as well, clear of buildings (Blackpool, The Pavilions)',async()=>{
    const l=await place('blackpool-route-1'),bend=kerbCorners(l).filter(c=>Math.hypot(c.at.x+626,c.at.z-138)<12);
    expect(bend.length).toBeGreaterThan(0);
    expect(Math.max(...bend.map(c=>c.radius))).toBeGreaterThan(4);
    for(const c of kerbCorners(l))for(const p of c.arc)expect(l.buildings.some(b=>insidePolygon(p,b.footprint)),`${c.at.x},${c.at.z}`).toBe(false);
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
  it('an island\'s grass lies on no road: a ring wider in places, two roads through its middle (Farnborough, Middlesbrough)',async()=>{
    let over=0;
    for(const id of ['farnborough-route-1','middlesbrough-route-1']){
    const l=await place(id),ground=new RoadGround(l),{islands}=layoutRoundabouts(l);
    for(const i of islands){
      const {patches}=ground.island(i,.12);
      expect(patches.length,i.id).toBeGreaterThan(0);
      // Places all over the roads, a little in from their edges and ends.
      // (A road that only comes to the ring stops at the island's kerb, below.)
      for(const r of l.roads)if(!i.ring.roads.has(r)&&!i.through.has(r))continue;else for(let s=1;s<r.centreline.length;s++){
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
    }
    // (Its outline alone would lie on the road.)
    expect(over).toBeGreaterThan(20);
  });
  it('a roundabout\'s island is known all over, but where a road goes through it, and is drawn as it is known (Elgin, Farnborough, Middlesbrough)',async()=>{
    for(const id of ['elgin-route-1','farnborough-route-1','middlesbrough-route-1']){
      const l=await place(id),ground=new RoadGround(l),{islands}=layoutRoundabouts(l),on:string[]=[];
      if(id==='middlesbrough-route-1')expect(islands.some(i=>i.through.size>0)).toBe(true);
      const roads=l.roads.filter(r=>islands.some(i=>r.centreline.some(p=>Math.hypot(p.x-i.centre.x,p.z-i.centre.z)<i.ring.reach+5)));
      const tarmac=roads.flatMap(r=>ground.of(r).patches.filter(p=>p.part==='tarmac'));
      for(const i of islands){
        const grass=ground.island(i,.12).patches;
        for(const q of i.outline)for(const k of [.3,.6,.9]){
          const p={x:i.centre.x+(q.x-i.centre.x)*k+.013,z:i.centre.z+(q.z-i.centre.z)*k+.007},road=[...i.through].some(r=>sampleRoad(r,p.x,p.z).distance<=roadHalfWidth(r));
          if(surfaceAt(l,p.x,p.z)?.kind!==(road?'carriageway':'island'))on.push(`known ${i.id} ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`);
          if(tarmac.some(s=>insidePolygon(p,s.ring))!==road||grass.some(s=>insidePolygon(p,s.ring))===road)on.push(`drawn ${i.id} ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`);
        }
      }
      expect(on,id).toEqual([]);
    }
  },30_000);
  it('no pavement of a road that comes to a roundabout runs on across its island (Elgin)',async()=>{
    const l=await place('elgin-route-1'),ground=new RoadGround(l),{islands}=layoutRoundabouts(l);
    const paved=l.roads.flatMap(r=>ground.of(r).patches.filter(p=>p.part==='pavement'));
    expect(islands.length).toBeGreaterThan(4);
    for(const i of islands){
      const near=paved.filter(s=>s.ring.some(p=>Math.hypot(p.x-i.centre.x,p.z-i.centre.z)<i.ring.reach+20)),on:string[]=[];
      for(const q of i.outline)for(const k of [.3,.6,.9]){
        const p={x:i.centre.x+(q.x-i.centre.x)*k,z:i.centre.z+(q.z-i.centre.z)*k};
        if(near.some(s=>insidePolygon(p,s.ring)))on.push(`${p.x.toFixed(0)}, ${p.z.toFixed(0)}`);
      }
      expect(on,i.id).toEqual([]);
    }
  });
  it('a narrow strip between two carriageways is level with the road where people cross (Newton Abbot, the station)',async()=>{
    const l=await place('newton-abbot-route-1'),ground=new RoadGround(l);let strips=0;
    for(const c of l.crossings.filter(c=>c.id==='zebra-9237618353'||c.id==='zebra-148518050')){
      const road=l.roads.find(r=>r.id===c.roadId)!,p=pointAtAlong(road,c.along),off=roadHalfWidth(road)+.08,at=(on:number)=>({x:p.x-p.direction.z*off+p.direction.x*on,z:p.z+p.direction.x*off+p.direction.z*on});
      const over=(q:Vec2)=>ground.of(road).patches.filter(s=>insidePolygon(q,s.ring)).map(s=>s.part);
      for(const on of [-1.5,0,1.5])expect([...new Set(over(at(on)))],c.id).toEqual(['tarmac']);
      // (Raised there: kerbstone, or the top of the island it is part of, which any road round it lays.)
      strips+=[-7,7].filter(on=>l.roads.some(r=>sampleRoad(r,p.x,p.z).distance<60&&ground.of(r).patches.some(s=>s.part!=='tarmac'&&insidePolygon(at(on),s.ring)))).length;
    }
    expect(strips).toBeGreaterThan(0);
  });
  it('a mini-roundabout has its pavement and kerb all round, open where its roads come in (Basildon)',async()=>{
    const l=await place('basildon-route-1'),ground=new RoadGround(l);
    expect(l.junctions.length).toBeGreaterThan(2);
    for(const j of l.junctions){
      const {patches,kerbs}=ground.round(j);
      for(let k=0;k<72;k++){
        const a=k*Math.PI/36+.01,p={x:j.position.x+Math.cos(a)*(j.radius+.6),z:j.position.z+Math.sin(a)*(j.radius+.6)},road=Math.min(...l.roads.map(r=>sampleRoad(r,p.x,p.z).distance-roadHalfWidth(r)));
        // (Not on a curve's own edge, where a hair either way is the other.)
        const kinds=[[0,0],[.1,0],[-.1,0],[0,.1],[0,-.1]].map(([u,v])=>surfaceAt(l,p.x+u!,p.z+v!)?.kind);
        if(Math.abs(road)>.1&&kinds.every(x=>x===kinds[0]))expect(patches.some(q=>insidePolygon(p,q.ring)),`${j.id} ${k}`).toBe(surfaceAt(l,p.x,p.z)?.kind==='pavement'&&road>0);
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
    const marks=([-1,1] as const).flatMap(side=>zigzagMarks(l,zebra,side,mouths));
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
  it('a side road has its line where its last few metres are a piece of their own (Oban, Glenshellach Road), and where only its width says it is the side road (Worksop, Sandy Lane)',async()=>{
    const oban=junctionMouths(await place('oban-route-1')).find(m=>m.id==='mouth-lochavulin-road-1089749551-end')!;
    expect(oban.road.id).toBe('lochavulin-road-104496353');expect(oban.main.id).toBe('glenshellach-road-565567704');
    for(const [a,b] of mouthLine(oban,.1,.6,.3)){expect(on(a,oban.main)).toBe(false);expect(on(b,oban.main)).toBe(false)}
    expect(junctionMouths(await place('worksop-route-1')).map(m=>m.id)).toContain('mouth-sandy-lane-28507735-start');
  });
  it('the line goes on to the kerb round the corner\'s curve',async()=>{
    const l=await place('birmingham-kingstanding-route-1'),mouths=junctionMouths(l).filter(m=>m.edge?.length!==0);
    const met=mouths.filter(m=>{const p=mouthLinePoint(m,0,m.span[1]+.35);return surfaceAt(l,p.x,p.z)?.kind!=='carriageway'});
    expect(mouths.filter(m=>m.span[1]>roadHalfWidth(m.road)+1).length).toBeGreaterThan(mouths.length/3);
    expect(met.length/mouths.length).toBeGreaterThan(.9);
  });
  it('a middle line is kept out of the triangles (Swindon, Sparcells)',async()=>{
    const l=await place('swindon-route-2'),paint=new RoadPaint(l),triangles=paint.markings.filter(m=>m.kind==='triangle'),lines=l.roads.map(r=>paint.laneLines(r));
    expect(triangles.length).toBeGreaterThan(20);
    expect(overlaps([...triangles,...lines])).toEqual([]);
  });
  it('a school\'s yellow zig-zags are not painted over a zebra\'s white ones (Aberdeen South 2, Charleston Road)',async()=>{
    const l=await place('aberdeen-south-cove-route-2'),fronts=schoolFrontages(l),over=fronts.filter(f=>l.crossings.some(c=>c.roadId===f.road.id&&Math.abs(c.along-f.along)<f.length/2));
    expect(over.length).toBeGreaterThan(0);
    const paint=new RoadPaint(l).markings,yellow=(id:string)=>paint.filter(m=>m.id===`${id}-zigzag`||m.id===`${id}-words`);
    expect(overlaps(paint).filter(o=>[o.over,o.under].some(m=>m.kind==='school'||m.words?.text==='SCHOOL KEEP CLEAR')).map(o=>o.over.id)).toEqual([]);
    // (Left where there is room for them.)
    const clear=new RoadPaint({...l,crossings:[]}).markings;
    for(const f of over)expect(yellow(f.id).flatMap(m=>m.strokes).length,f.id).toBeLessThan(clear.find(m=>m.id===`${f.id}-zigzag`)!.strokes.length);
  });
  it('a give way triangle is not painted over a zebra just before the line (Hendon 2, the Grahame Park Way roundabout)',async()=>{
    const l=await place('hendon-london-route-2'),mouths=junctionMouths(l).filter(m=>m.kind==='give-way'&&!m.short&&m.edge?.length!==0);let near=0;
    for(const m of mouths)for(const c of l.crossings.filter(c=>c.roadId===m.road.id)){
      near+=Math.abs(m.lineAlong-c.along)<12?1:0;
      for(const t of mouthTriangles(l,m))for(const p of t)expect(Math.abs(sampleRoad(m.road,p.x,p.z).along-c.along),c.id).toBeGreaterThan(c.width/2);
    }
    expect(near).toBeGreaterThan(0);
  });
  it('no triangle is painted out on the road a short side road starts from (Malton, Peasey Hills Road)',async()=>{
    const l=await place('malton-route-1'),mouths=junctionMouths(l),triangles=mouths.flatMap(m=>m.short?[]:mouthTriangles(l,m).map(t=>({m,t})));
    expect(triangles.length).toBeGreaterThan(mouths.length/2);
    const crossed=triangles.filter(({m,t:[p]})=>l.roads.some(r=>r!==m.road&&(s=>s.distance<roadHalfWidth(r)-.1&&Math.abs(s.direction.x*p.dir.x+s.direction.z*p.dir.z)<.8)(sampleRoad(r,p.x,p.z))));
    expect(crossed.map(c=>c.m.id)).toEqual([]);
  });
  it('no scrap of grass between a corner\'s pavement and the square behind it (Worthing, Goring Road)',async()=>{
    const l=await place('worthing-route-1');
    for(const p of [{x:367.2,z:761.3},{x:367.8,z:760.9}])expect(surfaceAt(l,p.x,p.z)?.kind,`${p.x}, ${p.z}`).toBe('pavement');
  });
  it('no sign stands at the very kerb, where a car close to it would touch it (Enniskillen, Coa Road)',async()=>{
    const l=await place('enniskillen-route-1'),posts=layoutSignage(l,layoutStreetscape(l)??layoutTownscape(l)).colliders.filter(c=>/^(speed|mouth)-.*-post$/.test(c.id));
    expect(posts.length).toBeGreaterThan(10);
    const near=({x,z}:Vec2)=>Array.from({length:32},(_,k)=>k*Math.PI/16).some(a=>surfaceAt(l,x+Math.cos(a)*.3,z+Math.sin(a)*.3)?.kind==='carriageway');
    expect(posts.filter(c=>near(c.position)).map(c=>c.id)).toEqual([]);
  },60_000);
  it('the middle of a crossroads of two dual carriageways is road all over (Loughborough, Meadow Lane); the island of a road in halves stays (Ipswich, Ashfield)',async()=>{
    const l=await place('loughborough-route-2'),ground=new RoadGround(l),patches=l.roads.filter(r=>/^(meadow-lane|station-boulevard)/.test(r.id)).flatMap(r=>ground.of(r).patches);
    for(const p of [{x:1036.4,z:-113.1},{x:1038.8,z:-111.6}]){
      expect(surfaceAt(l,p.x,p.z)?.kind).toBe('carriageway');
      expect(patches.filter(t=>insidePolygon(p,t.ring)).map(t=>t.part).filter(t=>t!=='tarmac')).toEqual([]);
    }
    expect(surfaceAt(await place('ipswich-route-1'),-977.4,79.1)?.kind).not.toBe('carriageway');
    expect(surfaceAt(await place('ashfield-route-1'),811.2,217.3)?.kind).not.toBe('carriageway');
  });
  it('a scrap of ground between three roads is road, driven and drawn (Morden, Epsom Road); an island between the halves of a road stays (Ballymena, Granville Drive)',async()=>{
    const morden=await place('morden-route-1'),ground=new RoadGround(morden),tarmac=morden.roads.flatMap(r=>ground.of(r).patches);
    for(const p of [{x:-719.3,z:147},{x:-719.1,z:147.5}]){
      expect(surfaceAt(morden,p.x,p.z)?.kind).toBe('carriageway');
      expect(tarmac.some(t=>t.part==='tarmac'&&insidePolygon(p,t.ring))).toBe(true);
      expect(tarmac.some(t=>t.part==='pavement'&&insidePolygon(p,t.ring))).toBe(false);
    }
    expect(surfaceAt(await place('ballymena-route-1'),-202.3,-1040.1)?.kind).not.toBe('carriageway');
  });
  it('a scrap cut off a pavement with road all round it is road, and no kerb stands there (Greenford, Whitton Avenue West; Enfield, Great Cambridge Road)',async()=>{
    for(const [scene,x,z] of [['greenford-horsenden-lane-route-1',-333.5,-248.3],['enfield-innova-route-4',-1460.5,1429.7]] as const){
      const l=await place(scene),ground=new RoadGround(l),laid=l.roads.map(r=>ground.of(r)),near=(p:Vec2)=>Math.hypot(p.x-x,p.z-z)<2;
      expect(laid.flatMap(g=>g.patches).filter(p=>p.part!=='tarmac'&&p.ring.every(near)).length,scene).toBe(0);
      expect(laid.flatMap(g=>g.kerbs).filter(k=>near(k.a)&&near(k.b)).length,scene).toBe(0);
    }
  },60_000);
  it('a give way line follows the main road on past the end of a short piece of it, and does not run out into the road (Tolworth, Hollyfield Road)',async()=>{
    const m=junctionMouths(await place('tolworth-route-1')).find(m=>m.id==='mouth-hollyfield-road-5405596-start')!,step=(m.span[1]-m.span[0])/(m.edge!.length-1);
    expect(Math.min(...m.edge!)).toBeGreaterThan(-.5);
    m.edge!.slice(1).forEach((b,i)=>expect(Math.abs(b-m.edge![i]!)/step,String(i)).toBeLessThan(1));
  });
  it('the pavement round a mini-roundabout is not laid over a traffic island that comes up to it (Cardiff, Fidlas Road)',async()=>{
    const l=await place('cardiff-llanishen-route-2'),mini=l.junctions.find(j=>Math.hypot(j.position.x-284.5,j.position.z+767.2)<1)!,patches=new RoadGround(l).round(mini).patches;let grass=0;
    for(let k=0;k<96;k++)for(const r of [.3,.9,1.5]){
      const p={x:mini.position.x+Math.cos(k*Math.PI/48)*(mini.radius+r),z:mini.position.z+Math.sin(k*Math.PI/48)*(mini.radius+r)};
      if(trafficIslandAt(l,p.x,p.z)?.part!=='grass'||surfaceAt(l,p.x,p.z)?.kind!=='island')continue;
      grass++;expect(patches.some(q=>insidePolygon(p,q.ring)),JSON.stringify(p)).toBe(false);
    }
    expect(grass).toBeGreaterThan(10);expect(patches.length).toBeGreaterThan(10);
  });
  it('a large place drawn in squares has all of its ground: an island\'s top too, where it reaches further than the road it is laid with (Ashfield, the A38)',async()=>{
    const l=await place('ashfield-route-1'),ground=new RoadGround(l),k=(v:number)=>Math.floor(v/300);
    for(const road of l.roads){
      const b=ground.squares(road,300),drawn=ground.of(road,(x,z)=>k(x)>=b.i0&&k(x)<=b.i1&&k(z)>=b.j0&&k(z)<=b.j1).patches.length;
      expect(drawn,road.id).toBe(ground.of(road).patches.length);
    }
  },60_000);
  it('no road\'s kerb stands on a roundabout\'s island it does not go through (Crawley, Brighton Road and Pease Pottage)',async()=>{
    const l=await place('crawley-route-1'),ground=new RoadGround(l),{islands}=layoutRoundabouts(l),by=islands.filter(i=>[{x:228,z:-619},{x:287,z:-321}].some(p=>i.outline.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<8)));
    expect(by.length).toBe(2);
    const on=l.roads.flatMap(r=>ground.of(r).kerbs).filter(k=>{const m={x:(k.a.x+k.b.x)/2+k.out.x*.3,z:(k.a.z+k.b.z)/2+k.out.z*.3},n={x:(k.a.x+k.b.x)/2-k.out.x*.05,z:(k.a.z+k.b.z)/2-k.out.z*.05};return by.some(i=>!i.through.size&&insidePolygon(m,i.outline)&&insidePolygon(n,i.outline))});
    expect(on.map(k=>k.a)).toEqual([]);
  });
  it('no kerb comes to a point where two roads meet at two places on the map, or in halves (Tolworth, Knaresborough, Fort William, Cardiff, Enfield)',async()=>{
    for(const [scene,x,z] of [['tolworth-route-1',-447.2,77.6],['knaresborough-route-1',-758.3,-305.3],['carmarthen-route-1',-604.3,618.4],['scunthorpe-route-1',85.9,-276.3],['fort-william-route-1',-169.2,10.8],['cardiff-llanishen-route-1',-260,852],['enfield-innova-route-1',583,-271.5]] as const){
      const l=await place(scene),near=kerbPoints(l).filter(p=>p.between<1.3&&Math.hypot(p.at.x-x,p.at.z-z)<3);
      const sharp=near.filter(({at,a,b})=>{
        const way=(w:typeof a)=>{const p=w.road.centreline[w.piece-1]!,q=w.road.centreline[w.piece]!,k=Math.hypot(q.x-p.x,q.z-p.z);return {x:(q.x-p.x)/k*w.dir,z:(q.z-p.z)/k*w.dir}},u=way(a),v=way(b),k=Math.hypot(u.x+v.x,u.z+v.z);
        return surfaceAt(l,at.x+(u.x+v.x)/k*.6,at.z+(u.z+v.z)/k*.6)?.kind!=='carriageway';
      });
      expect(sharp.map(p=>p.at),scene).toEqual([]);
    }
  },60_000);
});
